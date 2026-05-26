package com.yalu.notifications.repository;

import com.yalu.notifications.model.Notification;
import com.yalu.notifications.model.RecipientType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientTypeAndRecipientIdOrderByCreatedAtDesc(
        RecipientType recipientType, Long recipientId);
    List<Notification> findByRecipientTypeAndIsReadFalse(RecipientType recipientType);
    long countByRecipientTypeAndIsReadFalse(RecipientType recipientType);
}