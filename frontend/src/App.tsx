import { useState } from 'react';
import './App.css';

// URL вашего Java API Gateway
const API_GATEWAY_URL = "https://civilly-profound-titmouse.cloudpub.ru";
// URL вашего Python Recommendation Service
const RECOMMENDATION_API_URL = "https://receptively-immediate-bat.cloudpub.ru/recommendations/personal";

// 🟢 НОВЫЙ ТИП: Интерфейсы для данных от Python API
interface RecommendationItem {
    track_id: number;
    score: number;
}

interface RecommendationData {
    user_history_last_10: number[];
    recommendations_for_you: RecommendationItem[];
    message?: string; // Если данных нет
}

function App() {
    const [userId, setUserId] = useState('user_1');
    const [currentTrackId, setCurrentTrackId] = useState(100);
    const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);

    // --- 1. Отправка события (Listen Event) ---
    const handleListen = async () => {
        // Выбираем случайный трек для имитации прослушивания
        // eslint-disable-next-line react-hooks/purity
        const newTrackId = Math.floor(Math.random() * 10) + 100;
        setCurrentTrackId(newTrackId);

        // eslint-disable-next-line react-hooks/purity
        const currentTimestamp = Date.now(); // Вычисление времени

        const event = {
            userId: userId,
            trackId: newTrackId,
            timestamp: currentTimestamp // Используем вычисленную переменную
        };

        try {
            const response = await fetch(`${API_GATEWAY_URL}/api/v1/activity/listen`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(event),
            });

            if (response.ok) {
                console.log(`✅ Событие отправлено: Track ${newTrackId} для ${userId}`);
                // Сразу же обновляем рекомендации
                fetchRecommendations();
            } else {
                console.error("❌ Ошибка отправки события:", response.status);
            }
        } catch (error) {
            console.error("❌ Ошибка сети при отправке:", error);
        }
    };

    // --- 2. Получение персональных рекомендаций ---
    const fetchRecommendations = async () => {
        try {
            const response = await fetch(`${RECOMMENDATION_API_URL}/${userId}`);
            if (response.ok) {
                const data = await response.json();
                setRecommendations(data);
                console.log("🟢 Рекомендации получены");
            } else {
                console.error("❌ Ошибка получения рекомендаций:", response.status);
            }
        } catch (error) {
            console.error("❌ Ошибка сети при получении рекомендаций:", error);
        }
    };

    return (
        <div className="container">
            <h1>🎧 Music Recommender (React Frontend)</h1>
            <div className="user-input">
                <label>
                    Ваш ID:
                    <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                    />
                </label>
            </div>

            <div className="player-area">
                <h2>Текущий трек: **{currentTrackId}**</h2>
                <button onClick={handleListen}>
                    Слушать следующий трек (Отправить событие)
                </button>
            </div>

            <button onClick={fetchRecommendations} style={{ margin: '20px 0' }}>
                Обновить рекомендации
            </button>

            {/* --- Вывод рекомендаций --- */}
            {/* ✅ ИСПРАВЛЕНИЕ: Проверяем, что recommendations существует
            И что существует массив recommendations.recommendations_for_you
            */}
            {recommendations && recommendations.recommendations_for_you && (
                <div className="recommendations-area">
                    <h3>Рекомендовано для Вас ({userId}):</h3>
                    {recommendations.recommendations_for_you.length > 0 ? (
                        <ul>
                            {recommendations.recommendations_for_you.map((rec: RecommendationItem) => (
                                <li key={rec.track_id}>
                                    Трек **{rec.track_id}** (Популярность: {rec.score})
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>{recommendations.message || "Нет новых рекомендаций."}</p>
                    )}

                    {recommendations.user_history_last_10.length > 0 && (
                        <>
                            <h4>Последние прослушанные:</h4>
                            <p>{recommendations.user_history_last_10.join(', ')}</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default App;