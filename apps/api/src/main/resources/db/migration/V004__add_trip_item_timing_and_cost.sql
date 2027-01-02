ALTER TABLE trip_items
    ADD COLUMN end_time   TIME,
    ADD COLUMN end_date   DATE,
    ADD COLUMN cost       NUMERIC(12, 2),
    ADD COLUMN source_key VARCHAR(255),
    ADD CONSTRAINT items_cost_valid CHECK (cost IS NULL OR cost >= 0),
    ADD CONSTRAINT items_source_unique UNIQUE (trip_id, source_key);
