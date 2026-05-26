package com.yalu.ordertracking.service;

import com.yalu.ordertracking.dto.OrderStatusRequest;
import com.yalu.ordertracking.model.OrderTracking;
import com.yalu.ordertracking.repository.OrderTrackingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrderTrackingService {

    private final OrderTrackingRepository orderTrackingRepository;

    public OrderTracking updateStatus(OrderStatusRequest request) {
        OrderTracking tracking = new OrderTracking();
        tracking.setOrderId(request.getOrderId());
        tracking.setStatus(request.getStatus());
        tracking.setDescription(request.getDescription());
        return orderTrackingRepository.save(tracking);
    }

    public Optional<OrderTracking> getCurrentStatus(Long orderId) {
        return orderTrackingRepository.findTopByOrderIdOrderByUpdatedAtDesc(orderId);
    }

    public List<OrderTracking> getHistory(Long orderId) {
        return orderTrackingRepository.findByOrderIdOrderByUpdatedAtAsc(orderId);
    }
}