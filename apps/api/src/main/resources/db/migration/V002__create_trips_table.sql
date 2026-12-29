CREATE TABLE trips(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        VARCHAR(64) NOT NULL,
    title           VARCHAR(255) NOT NULL,
    type            VARCHAR(255) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    budget          NUMERIC(12, 2),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT trips_date_valid CHECK (end_date >= start_date),
    CONSTRAINT trips_budget_valid CHECK (budget IS NULL or budget >= 0),
    CONSTRAINT type_valid CHECK (type IN ('FRIENDS', 'FAMILY', 'SOLO', 'WORK', 'COUPLE', 'OTHER'))
); 

CREATE INDEX idx_trips_owner ON trips (owner_id);

CREATE TABLE trip_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id         UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    category        VARCHAR(32) NOT NULL,
    start_time      TIME,
    description     VARCHAR(2000),
    day_date        DATE, -- NULL = unscheduled ideas
    position        INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(), 
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT items_category_valid CHECK (category IN ('FOOD', 'ACTIVITY', 'TRANSPORT', 'LODGING', 'OTHER'))
);

CREATE INDEX idx_item_trip_day_pos ON trip_items (trip_id, day_date, position);