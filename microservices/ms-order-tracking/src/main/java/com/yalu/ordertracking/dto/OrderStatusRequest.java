package com.yalu.ordertracking.dto;

import com.yalu.ordertracking.model.OrderStatus;
import lombok.Data;

@Data
public class OrderStatusRequest {
    private Long orderId;
    private OrderStatus status;
    private String description;
}