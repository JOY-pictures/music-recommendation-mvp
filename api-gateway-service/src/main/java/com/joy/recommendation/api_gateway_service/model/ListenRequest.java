package com.joy.recommendation.api_gateway_service.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data // Геттеры и сеттеры от Lombok
@NoArgsConstructor
@AllArgsConstructor
public class ListenRequest {
    private String userId;
    private Long trackId;
    private Long timestamp; // Принимаем время из Frontend
}