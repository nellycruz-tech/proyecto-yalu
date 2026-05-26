package com.yalu.chatbot.service;

import com.yalu.chatbot.dto.ChatRequest;
import com.yalu.chatbot.dto.ChatResponse;
import com.yalu.chatbot.model.ChatSession;
import com.yalu.chatbot.repository.ChatSessionRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final ChatSessionRepository chatSessionRepository;

    public ChatResponse processMessage(ChatRequest request) {
        String msg = request.getMessage().toLowerCase();
        ChatResponse response = resolveResponse(msg);

        ChatSession session = new ChatSession();
        session.setOrderId(request.getOrderId());
        session.setUserMessage(request.getMessage());
        session.setBotResponse(response.getResponse());
        chatSessionRepository.save(session);

        return response;
    }

    private ChatResponse resolveResponse(String msg) {
        if (msg.contains("no llego") || msg.contains("no llego") || msg.contains("no recibi")) {
            return new ChatResponse(
                "Lamentamos que tu pedido no haya llegado. " +
                "Estamos revisando tu caso con el equipo de logistica. " +
                "Te contactaremos en menos de 24 horas.",
                "pedido_no_llegado"
            );
        }
        if (msg.contains("incompleto") || msg.contains("falta") || msg.contains("faltante")) {
            return new ChatResponse(
                "Recibimos tu reporte de pedido incompleto. " +
                "Por favor indicanos que producto falta y lo gestionamos de inmediato.",
                "pedido_incompleto"
            );
        }
        if (msg.contains("devolucion") || msg.contains("devolver") || msg.contains("reembolso")) {
            return new ChatResponse(
                "Para procesar tu devolucion necesitamos el numero de pedido y el motivo. " +
                "El proceso tarda entre 3 a 5 dias habiles.",
                "devolucion"
            );
        }
        if (msg.contains("danado") || msg.contains("roto") || msg.contains("mal estado")) {
            return new ChatResponse(
                "Sentimos mucho que tu producto llego danado. " +
                "Tomaremos foto del problema y te enviaremos uno nuevo sin costo.",
                "producto_danado"
            );
        }
        if (msg.contains("cancelar") || msg.contains("cancelacion")) {
            return new ChatResponse(
                "Para cancelar tu pedido necesitamos que sea dentro de las primeras 2 horas. " +
                "Indica tu numero de pedido para proceder.",
                "cancelacion"
            );
        }
        if (msg.contains("hola") || msg.contains("buenas") || msg.contains("buenos")) {
            return new ChatResponse(
                "Hola! Soy el asistente de soporte de Yalu. " +
                "Puedo ayudarte con: pedidos no llegados, pedidos incompletos, " +
                "devoluciones, productos danados o cancelaciones. En que te ayudo?",
                "saludo"
            );
        }
        return new ChatResponse(
            "Entiendo tu consulta. Un agente de soporte se pondra en contacto contigo " +
            "en las proximas horas. Tu numero de atencion es #" + System.currentTimeMillis() % 10000,
            "otro"
        );
    }
}