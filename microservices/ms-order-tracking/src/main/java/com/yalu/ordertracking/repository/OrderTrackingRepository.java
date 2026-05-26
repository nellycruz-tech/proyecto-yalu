package com.yalu.ordertracking.repository;

import com.yalu.ordertracking.model.OrderTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface OrderTrackingRepository extends JpaRepository<OrderTracking, Long> {
    Optional<OrderTracking> findTopByOrderIdOrderByUpdatedAtDesc(Long orderId);
    List<OrderTracking> findByOrderIdOrderByUpdatedAtAsc(Long orderId);
}