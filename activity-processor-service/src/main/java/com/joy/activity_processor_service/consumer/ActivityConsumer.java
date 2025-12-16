package com.joy.activity_processor_service.consumer;

import com.joy.activity_processor_service.model.UserActivity;
import com.joy.activity_processor_service.repository.UserActivityRepository;
import com.joy.shared.events.ActivityEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ActivityConsumer {

    private final UserActivityRepository repository;

    @KafkaListener(topics = "user-activity", groupId = "activity-group-3")
    public void consume(ActivityEvent event) {

        UserActivity userActivity = mapToUserActivity(event);

        System.out.println("<<< Получено событие: " + userActivity);

        // Сохраняем полученное событие в базу данных PostgreSQL
        repository.save(userActivity);

        System.out.println(">>> Событие сохранено в PostgreSQL.");
    }

    // ⚙️ Функция-маппер
    private UserActivity mapToUserActivity(ActivityEvent event) {
        // Предполагая, что UserActivity имеет конструктор или сеттеры,
        // соответствующие полям ActivityEvent
        UserActivity userActivity = new UserActivity();

        // Пример преобразования полей
        userActivity.setUserId(event.getUserId());
        userActivity.setTrackId(event.getTrackId());
        userActivity.setTimestamp(event.getTimestamp());
        // Если у вас есть другие поля в UserActivity, которые нужно заполнить, сделайте это здесь

        return userActivity;
    }
}
