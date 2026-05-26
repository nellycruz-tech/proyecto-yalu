package com.yalu.notifications.controller;

import com.yalu.notifications.dto.NotificationRequest;
import com.yalu.notifications.model.Notification;
import com.yalu.notifications.model.RecipientType;
import com.yalu.notifications.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody NotificationRequest request) {
        return ResponseEntity.ok(notificationService.create(request));
    }

    @GetMapping("/admin/unread")
    public ResponseEntity<List<Notification>> getUnreadAdmin() {
        return ResponseEntity.ok(notificationService.getUnreadAdmin());
    }

    @GetMapping("/admin/count")
    public ResponseEntity<Map<String, Long>> countUnreadAdmin() {
        return ResponseEntity.ok(Map.of("unread", notificationService.countUnreadAdmin()));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<Notification>> getForClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(
            notificationService.getForRecipient(RecipientType.CLIENTE, clientId));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ms-notifications OK");
    }
}