package com.yalu.notifications.dto;

import com.yalu.notifications.model.NotificationType;
import com.yalu.notifications.model.RecipientType;
import lombok.Data;

@Data
public class NotificationRequest {
    private RecipientType recipientType;
    private Long recipientId;
    private String title;
    private String message;
    private NotificationType type;
}