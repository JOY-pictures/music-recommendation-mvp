package com.joy.recommendation.api_gateway_service.service;

import com.joy.shared.events.ActivityEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EventProducerService {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    private static final String TOPIC = "user-activity";

    public void sendUserActivity(String userId, Long trackId, Long timestamp) {
        com.joy.shared.events.ActivityEvent event = new ActivityEvent(userId, trackId, timestamp);

        kafkaTemplate.send(TOPIC, userId, event);

        System.out.println("--> Событие отправлено: " + event);
    }
}
