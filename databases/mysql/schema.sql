-- ==========================================================================
-- MAXIFY MySQL Schema
-- Supports Order Command Center, Wishlist, Member Lounge, Notifications,
-- and Bundle Builder when the corresponding services are connected.
-- ==========================================================================

USE roboshop;

-- Membership tiers (business-rule framework; user tiers stored per user)
CREATE TABLE IF NOT EXISTS member_tiers (
    tier_id     VARCHAR(32) PRIMARY KEY,
    name        VARCHAR(64) NOT NULL,
    description VARCHAR(255) NOT NULL
);

-- Benefits per tier
CREATE TABLE IF NOT EXISTS tier_benefits (
    tier_id     VARCHAR(32) NOT NULL,
    benefit     VARCHAR(160) NOT NULL,
    PRIMARY KEY (tier_id, benefit),
    FOREIGN KEY (tier_id) REFERENCES member_tiers(tier_id)
);

-- User membership (only meaningful when accounts connect)
CREATE TABLE IF NOT EXISTS user_membership (
    user_id     VARCHAR(64) PRIMARY KEY,
    tier_id     VARCHAR(32),
    max_points  INT NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tier_id) REFERENCES member_tiers(tier_id)
);

-- Wishlist items
CREATE TABLE IF NOT EXISTS wishlist_items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     VARCHAR(64) NOT NULL,
    product_id  VARCHAR(32) NOT NULL,
    added_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY (user_id, product_id)
);

-- Wishlist price/stock alerts
CREATE TABLE IF NOT EXISTS wishlist_alerts (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     VARCHAR(64) NOT NULL,
    product_id  VARCHAR(32) NOT NULL,
    alert_type  ENUM('price_drop', 'back_in_stock') NOT NULL,
    target_price DECIMAL(12,2),
    active      BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders (Order Command Center)
CREATE TABLE IF NOT EXISTS orders (
    order_id        VARCHAR(64) PRIMARY KEY,
    user_id         VARCHAR(64) NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'PAID',
    total           DECIMAL(12,2) NOT NULL,
    payment_status  VARCHAR(32) NOT NULL DEFAULT 'CONFIRMED',
    estimated_delivery DATE NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    VARCHAR(64) NOT NULL,
    product_id  VARCHAR(32) NOT NULL,
    name        VARCHAR(160) NOT NULL,
    price       DECIMAL(12,2) NOT NULL,
    quantity    INT NOT NULL DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- Order timeline
CREATE TABLE IF NOT EXISTS order_timeline (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    VARCHAR(64) NOT NULL,
    step        VARCHAR(64) NOT NULL,
    done        BOOLEAN DEFAULT FALSE,
    step_order  INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- Notification preferences (per user)
CREATE TABLE IF NOT EXISTS notification_prefs (
    user_id         VARCHAR(64) PRIMARY KEY,
    price_drops     BOOLEAN DEFAULT TRUE,
    back_in_stock   BOOLEAN DEFAULT TRUE,
    order_updates   BOOLEAN DEFAULT TRUE,
    delivery_updates BOOLEAN DEFAULT TRUE,
    wishlist        BOOLEAN DEFAULT TRUE,
    rewards         BOOLEAN DEFAULT TRUE,
    drops           BOOLEAN DEFAULT FALSE
);

-- Notifications queue
CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     VARCHAR(64) NOT NULL,
    type        VARCHAR(64) NOT NULL,
    title       VARCHAR(160) NOT NULL,
    body        TEXT NOT NULL,
    read_at     DATETIME NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bundle Builder definitions
CREATE TABLE IF NOT EXISTS bundles (
    bundle_id   VARCHAR(32) PRIMARY KEY,
    name        VARCHAR(160) NOT NULL,
    description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bundle_slots (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    bundle_id   VARCHAR(32) NOT NULL,
    slot_id     VARCHAR(32) NOT NULL,
    label       VARCHAR(64) NOT NULL,
    default_product VARCHAR(32) NOT NULL,
    FOREIGN KEY (bundle_id) REFERENCES bundles(bundle_id)
);

CREATE TABLE IF NOT EXISTS bundle_slot_options (
    bundle_id   VARCHAR(32) NOT NULL,
    slot_id     VARCHAR(32) NOT NULL,
    product_id  VARCHAR(32) NOT NULL,
    PRIMARY KEY (bundle_id, slot_id, product_id),
    FOREIGN KEY (bundle_id) REFERENCES bundles(bundle_id)
);

-- Smart Shopping Memory (recent signals; privacy-first, no sensitive data)
CREATE TABLE IF NOT EXISTS shopping_memory (
    user_id         VARCHAR(64) PRIMARY KEY,
    recent_searches JSON,
    recently_viewed JSON,
    last_category   VARCHAR(64),
    last_visit_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================================
-- Default seed data
-- ==========================================================================
INSERT IGNORE INTO member_tiers (tier_id, name, description) VALUES
    ('MINI', 'MINI', 'Entry tier for new members. Standard perks.'),
    ('MAX', 'MAX', 'For active shoppers.'),
    ('MAX+', 'MAX+', 'For loyal members.'),
    ('ELITE', 'MAXIFY ELITE', 'Top tier, invitation only.');

INSERT IGNORE INTO tier_benefits (tier_id, benefit) VALUES
    ('MINI', 'Standard delivery'),
    ('MINI', 'Member pricing on select items'),
    ('MAX', 'Free standard delivery'),
    ('MAX', 'Early access to member drops'),
    ('MAX+', 'Free express delivery'),
    ('MAX+', 'Members-only collections'),
    ('MAX+', 'Priority support'),
    ('ELITE', 'Concierge priority'),
    ('ELITE', 'Exclusive events'),
    ('ELITE', 'Private previews');

INSERT IGNORE INTO bundles (bundle_id, name, description) VALUES
    ('gaming-setup', 'Gaming Setup', 'Performance hardware for immersive play. Catalogue picks only; no invented compatibility claims.'),
    ('home-setup', 'Home & Living Setup', 'A curated home edit. No compatibility claims.');

INSERT IGNORE INTO bundle_slots (bundle_id, slot_id, label, default_product) VALUES
    ('gaming-setup', 'laptop', 'Laptop', 'p2'),
    ('gaming-setup', 'mouse', 'Mouse', 'p10'),
    ('gaming-setup', 'keyboard', 'Keyboard', 'p9'),
    ('gaming-setup', 'headset', 'Headset', 'p3'),
    ('home-setup', 'light', 'Lighting', 'p11'),
    ('home-setup', 'decor', 'Decor', 'p16');

INSERT IGNORE INTO bundle_slot_options (bundle_id, slot_id, product_id) VALUES
    ('gaming-setup', 'laptop', 'p2'),
    ('gaming-setup', 'laptop', 'p1'),
    ('gaming-setup', 'mouse', 'p10'),
    ('gaming-setup', 'keyboard', 'p9'),
    ('gaming-setup', 'headset', 'p3'),
    ('home-setup', 'light', 'p11'),
    ('home-setup', 'decor', 'p16');

-- Default notification preferences
INSERT IGNORE INTO notification_prefs (user_id) VALUES ('__default__');