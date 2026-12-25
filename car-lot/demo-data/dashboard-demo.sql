-- DEMO DATA for the dashboard. It fills every card and every chart with real numbers.
--
-- Every row it creates is marked with the word DEMO (notes or description), so dashboard-demo-cleanup.sql can remove
-- exactly these rows and nothing else. Dates are relative to the day you run it (CURDATE() and NOW()).
-- It needs at least one OWNER in the users table (the app creates one at the first start).
-- Run it ONCE: a second run stops at the first line, because the customer phone numbers must be unique.
--
-- How to run (Windows, from the car-lot folder):   mysql -u root car_lot < demo-data\dashboard-demo.sql
-- Or in phpMyAdmin / HeidiSQL: choose the car_lot database, then import or paste this file.

SET @owner := (SELECT id FROM users WHERE role = 'OWNER' ORDER BY id LIMIT 1);

-- Users: an active demo worker (seller of some sales) and a disabled one. They use the same password as the first owner.
INSERT INTO users (full_name, phone, password_hash, role, active)
SELECT 'Demo Worker', 'D-2001', password_hash, 'WORKER', TRUE FROM users WHERE id = @owner;
INSERT INTO users (full_name, phone, password_hash, role, active)
SELECT 'Demo Disabled', 'D-2002', password_hash, 'WORKER', FALSE FROM users WHERE id = @owner;
SET @worker := (SELECT id FROM users WHERE phone = 'D-2001');

-- ---------------------------------------------------------------------------------------------------------------
-- Customers
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO customers (full_name, phone, notes) VALUES
  ('Demo Omar',    'D-1001', 'DEMO'),
  ('Demo Aisha',   'D-1002', 'DEMO'),
  ('Demo Brahim',  'D-1003', 'DEMO');

INSERT INTO customers (full_name, phone, national_id, license_number, blacklisted, blacklist_reason, notes) VALUES
  ('Demo Fatima', 'D-1004', 'DEMO-ID-1', 'DEMO-LIC-1', FALSE, NULL, 'DEMO'),
  ('Demo Blocked', 'D-1005', 'DEMO-ID-2', NULL, TRUE, 'Returned a rented car damaged and refused to pay', 'DEMO');

SET @c4 := (SELECT id FROM customers WHERE phone = 'D-1004');

SET @c1 := (SELECT id FROM customers WHERE phone = 'D-1001');
SET @c2 := (SELECT id FROM customers WHERE phone = 'D-1002');
SET @c3 := (SELECT id FROM customers WHERE phone = 'D-1003');

-- ---------------------------------------------------------------------------------------------------------------
-- Cars (13). Statuses: 4 available, 2 reserved, 3 rented, 1 in maintenance, 3 sold.
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO cars (brand, model, year, plate_number, mileage_km, purpose, status, asking_price, daily_rate, arrived_at, notes, created_by) VALUES
  -- available, for sale. A1 and A2 arrived long ago: they are the "old stock".
  ('Toyota',  'Corolla',  2018, 'DEMO-A1',  90000, 'SALE', 'AVAILABLE', 600000, NULL, CURDATE() - INTERVAL 120 DAY, 'DEMO', @owner),
  ('Hyundai', 'Tucson',   2019, 'DEMO-A2',  70000, 'SALE', 'AVAILABLE', 450000, NULL, CURDATE() - INTERVAL 75 DAY,  'DEMO', @owner),
  ('Kia',     'Rio',      2020, 'DEMO-A3',  40000, 'SALE', 'AVAILABLE', 300000, NULL, CURDATE() - INTERVAL 10 DAY,  'DEMO', @owner),
  -- sold (a completed sale each, spread over the last months)
  ('Nissan',  'Sunny',    2015, 'DEMO-S1', 150000, 'SALE', 'SOLD',      250000, NULL, CURDATE() - INTERVAL 130 DAY, 'DEMO', @owner),
  ('Suzuki',  'Alto',     2016, 'DEMO-S2', 110000, 'SALE', 'SOLD',      180000, NULL, CURDATE() - INTERVAL 100 DAY, 'DEMO', @owner),
  ('Honda',   'Fit',      2017, 'DEMO-S3',  95000, 'SALE', 'SOLD',      220000, NULL, CURDATE() - INTERVAL 70 DAY,  'DEMO', @owner),
  -- reserved (open sales)
  ('Mazda',   '3',        2019, 'DEMO-V1',  60000, 'SALE', 'RESERVED',  500000, NULL, CURDATE() - INTERVAL 30 DAY,  'DEMO', @owner),
  ('Ford',    'Focus',    2018, 'DEMO-V2',  85000, 'SALE', 'RESERVED',  420000, NULL, CURDATE() - INTERVAL 25 DAY,  'DEMO', @owner),
  -- for rent
  ('Toyota',  'Vitz',     2017, 'DEMO-R1',  30000, 'RENT', 'RENTED',    NULL, 5000, CURDATE() - INTERVAL 50 DAY,  'DEMO', @owner),
  ('Kia',     'Picanto',  2019, 'DEMO-R2',  25000, 'RENT', 'RENTED',    NULL, 4000, CURDATE() - INTERVAL 50 DAY,  'DEMO', @owner),
  ('Suzuki',  'Swift',    2018, 'DEMO-R3',  20000, 'RENT', 'RENTED',    NULL, 4500, CURDATE() - INTERVAL 50 DAY,  'DEMO', @owner),
  ('Peugeot', '208',      2020, 'DEMO-R4',  15000, 'RENT', 'MAINTENANCE', NULL, 3500, CURDATE() - INTERVAL 40 DAY, 'DEMO', @owner),
  ('Fiat',    'Panda',    2019, 'DEMO-R5',  35000, 'RENT', 'AVAILABLE', NULL, 4000, CURDATE() - INTERVAL 40 DAY,  'DEMO', @owner);

SET @a1 := (SELECT id FROM cars WHERE plate_number = 'DEMO-A1');
SET @a2 := (SELECT id FROM cars WHERE plate_number = 'DEMO-A2');
SET @a3 := (SELECT id FROM cars WHERE plate_number = 'DEMO-A3');
SET @s1 := (SELECT id FROM cars WHERE plate_number = 'DEMO-S1');
SET @s2 := (SELECT id FROM cars WHERE plate_number = 'DEMO-S2');
SET @s3 := (SELECT id FROM cars WHERE plate_number = 'DEMO-S3');
SET @v1 := (SELECT id FROM cars WHERE plate_number = 'DEMO-V1');
SET @v2 := (SELECT id FROM cars WHERE plate_number = 'DEMO-V2');
SET @r1 := (SELECT id FROM cars WHERE plate_number = 'DEMO-R1');
SET @r2 := (SELECT id FROM cars WHERE plate_number = 'DEMO-R2');
SET @r3 := (SELECT id FROM cars WHERE plate_number = 'DEMO-R3');
SET @r5 := (SELECT id FROM cars WHERE plate_number = 'DEMO-R5');
SET @r4 := (SELECT id FROM cars WHERE plate_number = 'DEMO-R4');

-- ---------------------------------------------------------------------------------------------------------------
-- Sales: 3 completed (about 95, 62 and 33 days ago), and 2 open reservations
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, sold_at, notes)
VALUES (@s1, @c1, @owner, 'COMPLETED', 'CASH', 250000, NOW() - INTERVAL 95 DAY, NOW() - INTERVAL 95 DAY, 'DEMO');
SET @sl1 := LAST_INSERT_ID();

INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, sold_at, notes)
VALUES (@s2, @c2, @worker, 'COMPLETED', 'CASH', 180000, NOW() - INTERVAL 62 DAY, NOW() - INTERVAL 62 DAY, 'DEMO');
SET @sl2 := LAST_INSERT_ID();

INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, sold_at, notes)
VALUES (@s3, @c3, @worker, 'COMPLETED', 'CASH', 220000, NOW() - INTERVAL 33 DAY, NOW() - INTERVAL 33 DAY, 'DEMO');
SET @sl3 := LAST_INSERT_ID();

-- A reservation that has blocked a car for 10 days (the limit is 7): shows in "Reservations waiting"
INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, notes)
VALUES (@v1, @c1, @owner, 'RESERVED', 'CASH', 500000, NOW() - INTERVAL 10 DAY, 'DEMO');
SET @sl4 := LAST_INSERT_ID();

-- An installment sale whose balance was due 3 days ago: shows in "Late installments"
INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, balance_due_date, notes)
VALUES (@v2, @c2, @owner, 'RESERVED', 'INSTALLMENT', 420000, NOW() - INTERVAL 6 DAY, CURDATE() - INTERVAL 3 DAY, 'DEMO');
SET @sl5 := LAST_INSERT_ID();

-- ---------------------------------------------------------------------------------------------------------------
-- Rentals
--   RN1: still out and 2 days late            -> "Cars not back yet"
--   RN2: out, on time                          -> nothing (it is just a rented car)
--   RN3: returned 2 days ago, 10,000 unpaid    -> "Waiting for payment" and the tile "Owed to us"
--   RN4: closed and fully paid (history)       -> money in the charts
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO rentals (car_id, customer_id, opened_by, status, start_at, expected_return_at, daily_rate, start_mileage_km, notes)
VALUES (@r1, @c1, @owner, 'ACTIVE', NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 2 DAY, 5000, 30000, 'DEMO');
SET @rn1 := LAST_INSERT_ID();

INSERT INTO rentals (car_id, customer_id, opened_by, status, start_at, expected_return_at, daily_rate, start_mileage_km, notes)
VALUES (@r2, @c2, @owner, 'ACTIVE', NOW() - INTERVAL 1 DAY, NOW() + INTERVAL 3 DAY, 4000, 25000, 'DEMO');
SET @rn2 := LAST_INSERT_ID();

-- Returned 2 days ago after 2 days: 2 x 4,500 = 9,000, plus 6,000 of damage = a total of 15,000
INSERT INTO rentals (car_id, customer_id, opened_by, status, start_at, expected_return_at, actual_return_at, daily_rate,
                     start_mileage_km, end_mileage_km, damage_notes, damage_amount, total_amount, notes)
VALUES (@r3, @c3, @owner, 'ACTIVE', NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 2 DAY, 4500,
        20000, 20500, 'Scratch on the bumper', 6000, 15000, 'DEMO');
SET @rn3 := LAST_INSERT_ID();

-- Closed 18 days ago: 2 days x 4,000 = 8,000, fully paid
INSERT INTO rentals (car_id, customer_id, opened_by, closed_by, status, start_at, expected_return_at, actual_return_at,
                     daily_rate, start_mileage_km, end_mileage_km, total_amount, notes)
VALUES (@r5, @c1, @owner, @owner, 'CLOSED', NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 18 DAY, NOW() - INTERVAL 18 DAY,
        4000, 34000, 35000, 8000, 'DEMO');
SET @rn4 := LAST_INSERT_ID();

-- ---------------------------------------------------------------------------------------------------------------
-- Payments. The first three complete the sales; SL4 and SL5 have a part paid; today there are two payments.
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO payments (sale_id, rental_id, type, amount, method, reference, paid_at, received_by, notes) VALUES
  (@sl1, NULL, 'FULL_PAYMENT', 250000, 'CASH',    NULL,          NOW() - INTERVAL 95 DAY, @owner, 'DEMO'),
  (@sl2, NULL, 'FULL_PAYMENT', 180000, 'CASH',    NULL,          NOW() - INTERVAL 62 DAY, @owner, 'DEMO'),
  (@sl3, NULL, 'FULL_PAYMENT', 220000, 'CASH',    NULL,          NOW() - INTERVAL 33 DAY, @owner, 'DEMO'),
  (@sl4, NULL, 'DEPOSIT',       50000, 'CASH',    NULL,          NOW() - INTERVAL 10 DAY, @owner, 'DEMO'),
  (@sl5, NULL, 'DEPOSIT',      100000, 'CASH',    NULL,          NOW() - INTERVAL 6 DAY,  @owner, 'DEMO'),
  -- today
  (@sl4, NULL, 'DEPOSIT',       20000, 'CASH',    NULL,          NOW(),                   @owner, 'DEMO'),
  (@sl5, NULL, 'DEPOSIT',       30000, 'BANKILY', 'DEMO-BK-1',   NOW(),                   @owner, 'DEMO'),
  -- rentals
  (NULL, @rn3, 'RENTAL_FEE',     5000, 'CASH',    NULL,          NOW() - INTERVAL 2 DAY,  @owner, 'DEMO'),
  (NULL, @rn4, 'RENTAL_FEE',     8000, 'CASH',    NULL,          NOW() - INTERVAL 18 DAY, @owner, 'DEMO');

-- ---------------------------------------------------------------------------------------------------------------
-- Expenses: three today (so "this month" has bars on the first day too), three in the past months
-- ---------------------------------------------------------------------------------------------------------------
INSERT INTO expenses (car_id, category, amount, spent_at, description, created_by) VALUES
  (@a1, 'REPAIR',            12000, CURDATE(),                   'DEMO engine service', @owner),
  (@a3, 'WASH',               1500, CURDATE(),                   'DEMO wash',           @owner),
  (@a2, 'PAPERS',             4000, CURDATE(),                   'DEMO papers',         @owner),
  (@s3, 'INSURANCE',          9000, CURDATE() - INTERVAL 40 DAY, 'DEMO insurance',      @owner),
  (@s2, 'REPAIR',            15000, CURDATE() - INTERVAL 70 DAY, 'DEMO repair',         @owner),
  (@s1, 'BROKER_COMMISSION', 20000, CURDATE() - INTERVAL 100 DAY,'DEMO commission',     @owner);

-- ---------------------------------------------------------------------------------------------------------------
-- EXTRAS: the features the data above does not touch (car details, "both" purpose, cancelled sale, refund,
-- cancelled rental, deposit and fuel, every payment method and payment type, "other" expenses)
-- ---------------------------------------------------------------------------------------------------------------

-- Car details: colour, fuel, gearbox, VIN and the purchase price (what the car cost us)
UPDATE cars SET color = 'White',  fuel_type = 'PETROL',   transmission = 'AUTOMATIC', vin = 'DEMOVIN0000000001', purchase_price = 480000 WHERE plate_number = 'DEMO-A1';
UPDATE cars SET color = 'Grey',   fuel_type = 'DIESEL',   transmission = 'AUTOMATIC', vin = 'DEMOVIN0000000002', purchase_price = 350000 WHERE plate_number = 'DEMO-A2';
UPDATE cars SET color = 'Red',    fuel_type = 'PETROL',   transmission = 'MANUAL',    vin = 'DEMOVIN0000000003', purchase_price = 230000 WHERE plate_number = 'DEMO-A3';
UPDATE cars SET color = 'Silver', fuel_type = 'HYBRID',   transmission = 'AUTOMATIC', vin = 'DEMOVIN0000000004', purchase_price = 190000 WHERE plate_number = 'DEMO-S1';
UPDATE cars SET color = 'Blue',   fuel_type = 'PETROL',   transmission = 'MANUAL',    purchase_price = 130000 WHERE plate_number = 'DEMO-S2';
UPDATE cars SET color = 'Black',  fuel_type = 'ELECTRIC', transmission = 'AUTOMATIC', purchase_price = 170000 WHERE plate_number = 'DEMO-S3';
UPDATE cars SET color = 'Black',  fuel_type = 'PETROL',   transmission = 'AUTOMATIC', purchase_price = 400000 WHERE plate_number = 'DEMO-V1';
UPDATE cars SET color = 'White',  fuel_type = 'PETROL',   transmission = 'MANUAL',    purchase_price = 330000 WHERE plate_number = 'DEMO-V2';
UPDATE cars SET color = 'Yellow', fuel_type = 'PETROL',   transmission = 'MANUAL'     WHERE plate_number LIKE 'DEMO-R%';

-- A car for BOTH sale and rent
INSERT INTO cars (brand, model, year, color, plate_number, fuel_type, transmission, mileage_km, purpose, status, purchase_price, asking_price, daily_rate, arrived_at, notes, created_by)
VALUES ('Renault', 'Duster', 2021, 'Orange', 'DEMO-B1', 'DIESEL', 'MANUAL', 18000, 'BOTH', 'AVAILABLE', 380000, 520000, 6000, CURDATE() - INTERVAL 5 DAY, 'DEMO', @owner);
SET @b1 := (SELECT id FROM cars WHERE plate_number = 'DEMO-B1');

-- A cancelled sale (car A3 is free again). The customer paid a deposit, then got all of it back: net 0, so it could be cancelled.
INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, notes)
VALUES (@a3, @c4, @worker, 'CANCELLED', 'CASH', 300000, NOW() - INTERVAL 50 DAY, 'DEMO');
SET @sl6 := LAST_INSERT_ID();
INSERT INTO payments (sale_id, rental_id, type, amount, method, reference, paid_at, received_by, notes) VALUES
  (@sl6, NULL, 'DEPOSIT', 20000, 'MASRVI', 'DEMO-MS-1', NOW() - INTERVAL 50 DAY, @worker, 'DEMO'),
  (@sl6, NULL, 'REFUND',  20000, 'CASH',    NULL,        NOW() - INTERVAL 49 DAY, @owner,  'DEMO');

-- An installment sale on the "both" car, paid with a down payment and one installment (every other method shows up too)
INSERT INTO sales (car_id, customer_id, seller_id, status, payment_terms, sale_price, reserved_at, balance_due_date, notes)
VALUES (@b1, @c4, @worker, 'RESERVED', 'INSTALLMENT', 520000, NOW() - INTERVAL 4 DAY, CURDATE() + INTERVAL 30 DAY, 'DEMO');
SET @sl7 := LAST_INSERT_ID();
UPDATE cars SET status = 'RESERVED' WHERE id = @b1;
INSERT INTO payments (sale_id, rental_id, type, amount, method, reference, paid_at, received_by, notes) VALUES
  (@sl7, NULL, 'DOWN_PAYMENT', 150000, 'BANK_TRANSFER', 'DEMO-BT-1', NOW() - INTERVAL 4 DAY, @worker, 'DEMO'),
  (@sl7, NULL, 'INSTALLMENT',   50000, 'SEDAD',         'DEMO-SD-1', NOW() - INTERVAL 1 DAY, @worker, 'DEMO');

-- A cancelled rental: the customer never came (car R4 is in maintenance, so it is free)
INSERT INTO rentals (car_id, customer_id, opened_by, status, start_at, expected_return_at, daily_rate, start_mileage_km, notes)
VALUES (@r5, @c3, @worker, 'CANCELLED', NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 10 DAY, 4000, 35000, 'DEMO');

-- The on-time rental RN2 also has a deposit and fuel levels
UPDATE rentals SET deposit = 20000, start_fuel_percent = 75 WHERE id = @rn2;

-- A closed rental with a fuel charge, paid with BANKILY
INSERT INTO rentals (car_id, customer_id, opened_by, closed_by, status, start_at, expected_return_at, actual_return_at,
                     daily_rate, deposit, start_mileage_km, end_mileage_km, start_fuel_percent, end_fuel_percent, fuel_charge, total_amount, notes)
VALUES (@r5, @c1, @worker, @owner, 'CLOSED', NOW() - INTERVAL 9 DAY, NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 7 DAY,
        4000, 10000, 35000, 35800, 100, 40, 1500, 9500, 'DEMO');
SET @rn5 := LAST_INSERT_ID();
INSERT INTO payments (sale_id, rental_id, type, amount, method, reference, paid_at, received_by, notes)
VALUES (NULL, @rn5, 'RENTAL_FEE', 9500, 'BANKILY', 'DEMO-BK-2', NOW() - INTERVAL 7 DAY, @worker, 'DEMO');

-- More expenses: "other", and one for a car that is for rent
INSERT INTO expenses (car_id, category, amount, spent_at, description, created_by) VALUES
  (@b1, 'OTHER',    2500, CURDATE() - INTERVAL 3 DAY,  'DEMO plates and stickers', @worker),
  (@r1, 'REPAIR',   7000, CURDATE() - INTERVAL 20 DAY, 'DEMO brakes',              @worker),
  (@r4, 'INSURANCE',6000, CURDATE() - INTERVAL 15 DAY, 'DEMO rental insurance',    @owner);
