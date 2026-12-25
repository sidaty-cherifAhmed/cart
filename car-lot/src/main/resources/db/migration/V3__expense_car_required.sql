-- Every expense belongs to a car. The foreign key to cars stays as it is.
-- This fails if some expense rows already have no car: fix or delete those rows first.
ALTER TABLE expenses MODIFY car_id BIGINT NOT NULL;
