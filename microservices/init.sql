-- ============================================================
-- YALU Microservicios - Tablas en yalu_db
-- Ejecutar una sola vez en PostgreSQL
-- ============================================================

-- Chatbot
CREATE TABLE IF NOT EXISTS chatbot_sessions (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT,
    user_message TEXT NOT NULL,
    bot_response TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Order Tracking
CREATE TABLE IF NOT EXISTS order_tracking (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    recipient_type VARCHAR(20) NOT NULL,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(255),
    message TEXT,
    type VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory_items (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL UNIQUE,
    product_name VARCHAR(255),
    stock INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER DEFAULT 5,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indices para rendimiento
CREATE INDEX IF NOT EXISTS idx_chatbot_order ON chatbot_sessions(order_id);
CREATE INDEX IF NOT EXISTS idx_tracking_order ON order_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_notif_recipient ON notifications(recipient_type, recipient_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory_items(product_id);