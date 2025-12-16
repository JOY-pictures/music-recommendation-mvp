package com.joy.recommendation.api_gateway_service.controller;

import com.joy.recommendation.api_gateway_service.model.ListenRequest;
import com.joy.recommendation.api_gateway_service.service.EventProducerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/activity")
@RequiredArgsConstructor
// ✅ ДОБАВЛЯЕМ CORS: Разрешаем запросы с порта 5173 (React)
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://devotedly-perpetual-squirrelfish.cloudpub.ru" // <-- Добавить HTTPS-адрес
})
public class ActivityController {

    private final EventProducerService eventProducerService;

    @PostMapping("/listen")
    public ResponseEntity<String> recordListen(
            @RequestBody ListenRequest request) { // 🟢 ИЗМЕНЕНИЕ: Принимаем JSON-тело

        // Используем данные из DTO
        eventProducerService.sendUserActivity(request.getUserId(), request.getTrackId(), request.getTimestamp());

        return ResponseEntity.ok("Активность принята и передана в Kafka.");
    }
}
