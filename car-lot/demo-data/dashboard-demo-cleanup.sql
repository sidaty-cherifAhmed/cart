-- REMOVES the demo data created by dashboard-demo.sql, and nothing else.
-- Every demo row carries the word DEMO. The order matters: a payment points to a sale or a rental, an expense and a
-- sale and a rental point to a car, so the things that point are deleted before the things they point to.
--
-- How to run (Windows, from the car-lot folder):   mysql -u root car_lot < demo-data\dashboard-demo-cleanup.sql

DELETE FROM payments  WHERE notes = 'DEMO';
DELETE FROM expenses  WHERE description LIKE 'DEMO%';
DELETE FROM sales     WHERE notes = 'DEMO';
DELETE FROM rentals   WHERE notes = 'DEMO';
DELETE FROM cars      WHERE notes = 'DEMO';
DELETE FROM customers WHERE notes = 'DEMO';
DELETE FROM users     WHERE phone LIKE 'D-%';
