package com.yalu.ordertracking.controller;

import com.yalu.ordertracking.dto.OrderStatusRequest;
import com.yalu.ordertracking.model.OrderTracking;
import com.yalu.ordertracking.service.OrderTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class OrderTrackingController {

    private final OrderTrackingService orderTrackingService;

    @PostMapping("/status")
    public ResponseEntity<OrderTracking> updateStatus(@RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(orderTrackingService.updateStatus(request));
    }

    @GetMapping("/status/{orderId}")
    public ResponseEntity<?> getCurrentStatus(@PathVariable Long orderId) {
        return orderTrackingService.getCurrentStatus(orderId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/history/{orderId}")
    public ResponseEntity<List<OrderTracking>> getHistory(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderTrackingService.getHistory(orderId));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ms-order-tracking OK");
    }
}