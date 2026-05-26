# Yalu - Microservicios Spring Boot

## Arquitectura

```
Django (cerebro) ---> API Gateway :8080
                           |
         +-----------------+-----------------+
         |                 |                 |
  ms-chatbot:8081  ms-order:8082  ms-notif:8083  ms-inventory:8084
         |                 |                 |
         +---------- yalu_db (PostgreSQL) ---+
```

## Microservicios

| Servicio | Puerto | Descripcion |
|---|---|---|
| api-gateway | 8080 | Punto de entrada unico |
| ms-chatbot-soporte | 8081 | Chatbot de atencion al cliente |
| ms-order-tracking | 8082 | Seguimiento de pedidos |
| ms-notifications | 8083 | Notificaciones admin y clientes |
| ms-inventory | 8084 | Control de inventario |

## Setup inicial

### 1. Crear las tablas en PostgreSQL
```bash
psql -h localhost -p 5433 -U yalu_user -d yalu_db -f init.sql
```

### 2. Asegurarse que la red de Docker existe
```bash
docker network create yalu-network
```

### 3. Levantar los microservicios
```bash
docker-compose up --build
```

## Endpoints principales

### Chatbot
- POST /api/chatbot/message
- GET  /api/chatbot/history/{orderId}

### Order Tracking
- POST /api/orders/status
- GET  /api/orders/status/{orderId}
- GET  /api/orders/history/{orderId}

### Notifications
- POST /api/notifications
- GET  /api/notifications/admin/unread
- GET  /api/notifications/admin/count
- GET  /api/notifications/client/{clientId}
- PATCH /api/notifications/{id}/read

### Inventory
- PUT  /api/inventory/stock
- GET  /api/inventory/product/{productId}
- GET  /api/inventory
- GET  /api/inventory/low-stock

## Variables de entorno

Todas configuradas en docker-compose.yml.
Para desarrollo local usar los defaults en application.properties.

## Conectar desde Django

```python
import requests

GATEWAY_URL = "http://localhost:8080"

# Consultar estado de pedido
r = requests.get(f"{GATEWAY_URL}/api/orders/status/{order_id}")

# Enviar notificacion
r = requests.post(f"{GATEWAY_URL}/api/notifications", json={
    "recipientType": "ADMIN",
    "recipientId": 1,
    "title": "Nuevo pedido",
    "message": "Se recibio un nuevo pedido #123",
    "type": "NUEVO_PEDIDO"
})
```