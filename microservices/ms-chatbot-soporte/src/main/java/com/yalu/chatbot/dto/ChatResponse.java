package com.yalu.chatbot.dto;

import lombok.Data;

@Data
public class ChatResponse {
    private String response;
    private String category;

    public ChatResponse(String response, String category) {
        this.response = response;
        this.category = category;
    }
}