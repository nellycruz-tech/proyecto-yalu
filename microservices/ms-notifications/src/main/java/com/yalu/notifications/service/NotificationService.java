package com.yalu.notifications.service;

import com.yalu.notifications.dto.NotificationRequest;
import com.yalu.notifications.model.Notification;
import com.yalu.notifications.model.RecipientType;
import com.yalu.notifications.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public Notification create(NotificationRequest request) {
        Notification n = new Notification();
        n.setRecipientType(request.getRecipientType());
        n.setRecipientId(request.getRecipientId());
        n.setTitle(request.getTitle());
        n.setMessage(request.getMessage());
        n.setType(request.getType());
        return notificationRepository.save(n);
    }

    public List<Notification> getForRecipient(RecipientType type, Long recipientId) {
        return notificationRepository
            .findByRecipientTypeAndRecipientIdOrderByCreatedAtDesc(type, recipientId);
    }

    public List<Notification> getUnreadAdmin() {
        return notificationRepository.findByRecipientTypeAndIsReadFalse(RecipientType.ADMIN);
    }

    public long countUnreadAdmin() {
        return notificationRepository.countByRecipientTypeAndIsReadFalse(RecipientType.ADMIN);
    }

    public void markAsRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }
}