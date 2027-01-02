CREATE TABLE trip_destinations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id         UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    place_id        VARCHAR(512) NOT NULL,
    city            VARCHAR(255) NOT NULL,
    country         VARCHAR(255) NOT NULL,
    country_code    VARCHAR(2) NOT NULL,
    latitude        DOUBLE PRECISION NOT NULL,
    longitude       DOUBLE PRECISION NOT NULL,
    arrival_date    DATE NOT NULL,
    departure_date  DATE NOT NULL,
    position        INT NOT NULL,
    CONSTRAINT destination_dates_valid CHECK (departure_date >= arrival_date)
);

CREATE INDEX idx_destination_trip_pos ON trip_destinations (trip_id, position);
