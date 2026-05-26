package com.yalu.chatbot.controller;

import com.yalu.chatbot.dto.ChatRequest;
import com.yalu.chatbot.dto.ChatResponse;
import com.yalu.chatbot.model.ChatSession;
import com.yalu.chatbot.repository.ChatSessionRepository;
import com.yalu.chatbot.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatbotController {

    private final ChatbotService chatbotService;
    private final ChatSessionRepository chatSessionRepository;

    @PostMapping("/message")
    public ResponseEntity<ChatResponse> sendMessage(@RequestBody ChatRequest request) {
        return ResponseEntity.ok(chatbotService.processMessage(request));
    }

    @GetMapping("/history/{orderId}")
    public ResponseEntity<List<ChatSession>> getHistory(@PathVariable Long orderId) {
        return ResponseEntity.ok(chatSessionRepository.findByOrderIdOrderByCreatedAtDesc(orderId));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ms-chatbot-soporte OK");
    }
}