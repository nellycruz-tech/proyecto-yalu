package com.yalu.chatbot.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private Long orderId;
    private String message;
}