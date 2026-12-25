CREATE TABLE users (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    phone          VARCHAR(20)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role           VARCHAR(10)  NOT NULL,
    active         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_users_role CHECK (role IN ('OWNER', 'WORKER'))
);

CREATE TABLE cars (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    brand           VARCHAR(50)  NOT NULL,
    model           VARCHAR(50)  NOT NULL,
    year            SMALLINT,
    color           VARCHAR(30),
    plate_number    VARCHAR(20)  UNIQUE,
    vin             VARCHAR(30)  UNIQUE,
    fuel_type       VARCHAR(10),
    transmission    VARCHAR(10),
    mileage_km      INT,
    purpose         VARCHAR(10)  NOT NULL,
    status          VARCHAR(12)  NOT NULL DEFAULT 'AVAILABLE',
    purchase_price  BIGINT,
    asking_price    BIGINT,
    daily_rate      BIGINT,
    arrived_at      DATE         NOT NULL DEFAULT (CURRENT_DATE),
    notes           TEXT,
    created_by      BIGINT       NOT NULL,
    created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    version         INT          NOT NULL DEFAULT 0,
    CONSTRAINT fk_cars_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT chk_cars_year CHECK (year BETWEEN 1950 AND 2100),
    CONSTRAINT chk_cars_fuel CHECK (fuel_type IN ('PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC')),
    CONSTRAINT chk_cars_trans CHECK (transmission IN ('MANUAL', 'AUTOMATIC')),
    CONSTRAINT chk_cars_mileage CHECK (mileage_km >= 0),
    CONSTRAINT chk_cars_purpose CHECK (purpose IN ('SALE', 'RENT', 'BOTH')),
    CONSTRAINT chk_cars_status CHECK (status IN ('AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE', 'SOLD')),
    CONSTRAINT chk_cars_purchase CHECK (purchase_price >= 0),
    CONSTRAINT chk_cars_asking CHECK (asking_price >= 0),
    CONSTRAINT chk_cars_daily CHECK (daily_rate >= 0)
);
CREATE INDEX idx_cars_status ON cars(status);

CREATE TABLE car_photos (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    car_id      BIGINT       NOT NULL,
    url         VARCHAR(500) NOT NULL,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_car_photos_car FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);
CREATE INDEX idx_car_photos_car ON car_photos(car_id);

CREATE TABLE customers (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name          VARCHAR(100) NOT NULL,
    phone              VARCHAR(20)  NOT NULL,
    national_id        VARCHAR(20)  UNIQUE,
    license_number     VARCHAR(30),
    id_photo_url       VARCHAR(500),
    license_photo_url  VARCHAR(500),
    blacklisted        BOOLEAN      NOT NULL DEFAULT FALSE,
    blacklist_reason   VARCHAR(255),
    notes              TEXT,
    created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_customers_phone ON customers(phone);

CREATE TABLE sales (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    car_id           BIGINT      NOT NULL,
    customer_id      BIGINT      NOT NULL,
    seller_id        BIGINT      NOT NULL,
    status           VARCHAR(10) NOT NULL,
    payment_terms    VARCHAR(12) NOT NULL,
    sale_price       BIGINT      NOT NULL,
    reserved_at      DATETIME,
    sold_at          DATETIME,
    balance_due_date DATE,
    notes            TEXT,
    created_at       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- Partial-index substitute: NULL for cancelled sales, and UNIQUE ignores NULLs
    active_car_id    BIGINT GENERATED ALWAYS AS (CASE WHEN status <> 'CANCELLED' THEN car_id END) STORED,
    CONSTRAINT fk_sales_car FOREIGN KEY (car_id) REFERENCES cars(id),
    CONSTRAINT fk_sales_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_sales_seller FOREIGN KEY (seller_id) REFERENCES users(id),
    CONSTRAINT chk_sales_status CHECK (status IN ('RESERVED', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT chk_sales_terms CHECK (payment_terms IN ('CASH', 'INSTALLMENT')),
    CONSTRAINT chk_sales_price CHECK (sale_price > 0),
    CONSTRAINT uq_sales_car_active UNIQUE (active_car_id)
);
CREATE INDEX idx_sales_customer ON sales(customer_id);

CREATE TABLE rentals (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    car_id              BIGINT      NOT NULL,
    customer_id         BIGINT      NOT NULL,
    opened_by           BIGINT      NOT NULL,
    closed_by           BIGINT,
    status              VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
    start_at            DATETIME    NOT NULL,
    expected_return_at  DATETIME    NOT NULL,
    actual_return_at    DATETIME,
    daily_rate          BIGINT      NOT NULL,
    deposit             BIGINT      NOT NULL DEFAULT 0,
    start_mileage_km    INT         NOT NULL,
    end_mileage_km      INT,
    start_fuel_percent  SMALLINT,
    end_fuel_percent    SMALLINT,
    damage_notes        TEXT,
    damage_amount       BIGINT      NOT NULL DEFAULT 0,
    fuel_charge         BIGINT      NOT NULL DEFAULT 0,
    total_amount        BIGINT,
    notes               TEXT,
    created_at          DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    active_car_id       BIGINT GENERATED ALWAYS AS (CASE WHEN status = 'ACTIVE' THEN car_id END) STORED,
    CONSTRAINT fk_rentals_car FOREIGN KEY (car_id) REFERENCES cars(id),
    CONSTRAINT fk_rentals_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_rentals_opened_by FOREIGN KEY (opened_by) REFERENCES users(id),
    CONSTRAINT fk_rentals_closed_by FOREIGN KEY (closed_by) REFERENCES users(id),
    CONSTRAINT chk_rentals_status CHECK (status IN ('ACTIVE', 'CLOSED', 'CANCELLED')),
    CONSTRAINT chk_rentals_rate CHECK (daily_rate > 0),
    CONSTRAINT chk_rentals_deposit CHECK (deposit >= 0),
    CONSTRAINT chk_rentals_smileage CHECK (start_mileage_km >= 0),
    CONSTRAINT chk_rentals_emileage CHECK (end_mileage_km >= 0),
    CONSTRAINT chk_rentals_sfuel CHECK (start_fuel_percent BETWEEN 0 AND 100),
    CONSTRAINT chk_rentals_efuel CHECK (end_fuel_percent BETWEEN 0 AND 100),
    CONSTRAINT chk_rentals_damage CHECK (damage_amount >= 0),
    CONSTRAINT chk_rentals_fuelchg CHECK (fuel_charge >= 0),
    CONSTRAINT chk_rentals_total CHECK (total_amount >= 0),
    CONSTRAINT chk_rentals_dates CHECK (expected_return_at > start_at),
    CONSTRAINT chk_rentals_return CHECK (actual_return_at IS NULL OR actual_return_at >= start_at),
    CONSTRAINT uq_rentals_car_active UNIQUE (active_car_id)
);
CREATE INDEX idx_rentals_customer ON rentals(customer_id);
CREATE INDEX idx_rentals_status_return ON rentals(status, expected_return_at);

CREATE TABLE payments (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    sale_id      BIGINT,
    rental_id    BIGINT,
    type         VARCHAR(16) NOT NULL,
    amount       BIGINT      NOT NULL,
    method       VARCHAR(14) NOT NULL,
    reference    VARCHAR(50),
    paid_at      DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    received_by  BIGINT      NOT NULL,
    notes        VARCHAR(255),
    CONSTRAINT fk_payments_sale FOREIGN KEY (sale_id) REFERENCES sales(id),
    CONSTRAINT fk_payments_rental FOREIGN KEY (rental_id) REFERENCES rentals(id),
    CONSTRAINT fk_payments_received_by FOREIGN KEY (received_by) REFERENCES users(id),
    CONSTRAINT chk_payments_type CHECK (type IN ('DEPOSIT', 'DOWN_PAYMENT', 'INSTALLMENT', 'FULL_PAYMENT', 'RENTAL_FEE', 'REFUND')),
    CONSTRAINT chk_payments_amount CHECK (amount > 0),
    CONSTRAINT chk_payments_method CHECK (method IN ('CASH', 'BANKILY', 'MASRVI', 'SEDAD', 'BANK_TRANSFER', 'OTHER')),
    CONSTRAINT chk_payments_owner CHECK ((sale_id IS NULL) <> (rental_id IS NULL))
);
CREATE INDEX idx_payments_sale ON payments(sale_id);
CREATE INDEX idx_payments_rental ON payments(rental_id);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);

CREATE TABLE expenses (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    car_id       BIGINT,
    category     VARCHAR(18)  NOT NULL,
    amount       BIGINT       NOT NULL,
    spent_at     DATE         NOT NULL DEFAULT (CURRENT_DATE),
    description  VARCHAR(255),
    created_by   BIGINT       NOT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_expenses_car FOREIGN KEY (car_id) REFERENCES cars(id),
    CONSTRAINT fk_expenses_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT chk_expenses_cat CHECK (category IN ('REPAIR', 'WASH', 'PAPERS', 'INSURANCE', 'BROKER_COMMISSION', 'OTHER')),
    CONSTRAINT chk_expenses_amount CHECK (amount > 0)
);
CREATE INDEX idx_expenses_car ON expenses(car_id);
