-- Initial development schema, already installed manually in classiiee-cookiiee-dev.
-- Do not re-run blindly on existing databases. No customer data.
CREATE TABLE customers (id TEXT PRIMARY KEY, auth_subject TEXT NOT NULL UNIQUE, email TEXT NOT NULL COLLATE NOCASE UNIQUE, display_name TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE products (id TEXT PRIMARY KEY, title TEXT NOT NULL, price_cents INTEGER NOT NULL CHECK(price_cents >= 0), active INTEGER NOT NULL DEFAULT 0 CHECK(active IN (0,1)));
CREATE TABLE orders (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers(id), currency TEXT NOT NULL DEFAULT 'USD' CHECK(currency='USD'), subtotal_cents INTEGER NOT NULL CHECK(subtotal_cents >= 0), discount_cents INTEGER NOT NULL DEFAULT 0 CHECK(discount_cents >= 0 AND discount_cents <= subtotal_cents), total_cents INTEGER NOT NULL CHECK(total_cents=subtotal_cents-discount_cents), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed','refunded','disputed')), paypal_order_id TEXT UNIQUE, paypal_capture_id TEXT UNIQUE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE order_items (order_id TEXT NOT NULL REFERENCES orders(id), product_id TEXT NOT NULL REFERENCES products(id), unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents>=0), PRIMARY KEY(order_id,product_id));
CREATE TABLE entitlements (order_id TEXT NOT NULL, product_id TEXT NOT NULL, granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, revoked_at TEXT, PRIMARY KEY(order_id,product_id), FOREIGN KEY(order_id,product_id) REFERENCES order_items(order_id,product_id));
CREATE TABLE referrals (id TEXT PRIMARY KEY, referrer_id TEXT NOT NULL REFERENCES customers(id), referred_id TEXT NOT NULL UNIQUE REFERENCES customers(id), verified_at TEXT, CHECK(referrer_id<>referred_id));
CREATE TABLE payment_events (provider_event_id TEXT PRIMARY KEY, event_type TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE email_preferences (customer_id TEXT PRIMARY KEY REFERENCES customers(id), marketing_opt_in INTEGER NOT NULL DEFAULT 0 CHECK(marketing_opt_in IN (0,1)), consent_at TEXT, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX orders_customer_idx ON orders(customer_id);
CREATE INDEX referrals_referrer_idx ON referrals(referrer_id);
