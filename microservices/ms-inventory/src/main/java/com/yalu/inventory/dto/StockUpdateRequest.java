package com.yalu.inventory.dto;

import lombok.Data;

@Data
public class StockUpdateRequest {
    private Long productId;
    private String productName;
    private Integer quantity;
    private String operation; // ADD o SUBTRACT
}