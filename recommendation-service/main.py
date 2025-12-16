import threading
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI
from confluent_kafka import Consumer, KafkaException, KafkaError
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import time
import redis

# --- ГЛОБАЛЬНЫЕ НАСТРОЙКИ ---
KAFKA_BOOTSTRAP_SERVERS = "localhost:9092"
KAFKA_TOPIC = "user-activity"
# Новая, уникальная группа (для уверенности, что начнем с последних сообщений)
KAFKA_GROUP_ID = "recommendation-group-py-3"

r = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)



def consume_kafka_blocking():
    # Настройки Consumer для confluent-kafka
    conf = {
        "bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS,
        "group.id": KAFKA_GROUP_ID,
        "auto.offset.reset": "latest",
        "enable.auto.commit": False
    }

    consumer = Consumer(conf)
    consumer.subscribe([KAFKA_TOPIC])
    print(f"Confluent-Kafka Consumer стартовал для группы {KAFKA_GROUP_ID}!")

    try:
        while True:
# poll() - блокирующая операция, ждет новое сообщение (таймаут 1.0 сек)
                msg = consumer.poll(3.0)

                if msg is None:
                    continue
                if msg.error():
                    if msg.error().code() == KafkaError._PARTITION_EOF:
                        continue
                    else:
                        print(f"❌ Consumer error: {msg.error()}")
                        continue

                try:
                    event = json.loads(msg.value().decode("utf-8"))
                    user_id = event.get('userId')  # Например "u1"
                    track_id = event.get('trackId')

                    print(f"📝 Обработка: User {user_id} послушал Track {track_id}")

                    # А. Увеличиваем глобальный счетчик популярности трека
                    # ZINCRBY global_top 1 "101" -> У трека 101 рейтинг вырос на 1
                    r.zincrby("global_top", 1, str(track_id))

                    if user_id:
                        key = f"user:{user_id}:history"
                        r.lpush(key, str(track_id))
                        r.ltrim(key, 0, 99)

                    consumer.commit(message=msg)

                except json.JSONDecodeError as e:
                    print(f"❌ Ошибка декодирования JSON: {e}")
                    # Коммитим, чтобы пропустить поврежденное сообщение
                    consumer.commit(message=msg)
                except Exception as e:
                    print(f"❌ неизвестная ошибка в парсинге: {e}")

    except Exception as e:
        print(f"❌ критическая ошибка Kafka!")
    finally:
        consumer.close()
        print("🔴 Confluent-Kafka Consumer остановлен.")

@asynccontextmanager
async def lifespan(app: FastAPI):
    kafka_thread = threading.Thread(target=consume_kafka_blocking, daemon=True)
    kafka_thread.start()

    yield

app = FastAPI(
    title="Recommendation Service (Python)",
    lifespan=lifespan,
)

# 🟢 КОНФИГУРАЦИЯ CORS ДЛЯ FASTAPI
origins = [
    "http://localhost:5173",
    "https://devotedly-perpetual-squirrelfish.cloudpub.ru", # <-- Добавить HTTPS-адрес
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Разрешаем все методы (GET, POST, etc.)
    allow_headers=["*"], # Разрешаем все заголовки
)

@app.get("/recommendations/personal/{user_id}")
async def get_personal_recommendations(user_id: str):
    history = r.lrange(f"user:{user_id}:history", 0, 9)

    if not history:
        return {"message": "У этого пользователя пока нет истории. Слушайте больше музыки!"}

    popular = r.zrevrange("global_top", 0, 4, withscores=True)

    recommendations = []
    for track, score in popular:
        if track not in history:
            recommendations.append({"track_id": int(track), "score": int(score)})

    return {
        "user_history_last_10": [int(t) for t in history],
        "recommendations_for_you": recommendations
    }

@app.get("/recommendations/popular")
async def get_popular_tracks(limit: int = 10):

    # Берем топ из Redis (ZREVRANGE - с конца, от самых популярных)
    top_list = r.zrevrange("global_top", 0, limit - 1, withscores=True)

    results = [
        {"track_id": int(track_id), "listen_count": int(score)}
        for track_id, score in top_list
    ]
    return {"top_tracks": results}