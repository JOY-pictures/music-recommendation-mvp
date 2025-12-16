package com.joy.shared.events;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActivityEvent {
    private String userId;
    private Long trackId;
    private Long timestamp;
}
