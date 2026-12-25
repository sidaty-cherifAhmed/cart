-- A phone number can belong to only one customer.
-- The unique constraint creates its own index, so the old plain index is no longer needed.
ALTER TABLE customers DROP INDEX idx_customers_phone;
ALTER TABLE customers ADD CONSTRAINT uq_customers_phone UNIQUE (phone);
