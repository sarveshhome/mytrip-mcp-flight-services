CREATE TABLE IF NOT EXISTS Users (
    Id TEXT PRIMARY KEY,
    Email TEXT NOT NULL UNIQUE,
    FullName TEXT NOT NULL,
    PasswordHash TEXT NOT NULL,
    CreatedAtUtc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Bookings (
    Id TEXT PRIMARY KEY,
    Pnr TEXT NOT NULL UNIQUE,
    UserId TEXT NOT NULL REFERENCES Users(Id),
    FlightId TEXT NOT NULL,
    Airline TEXT NOT NULL,
    Origin TEXT NOT NULL,
    Destination TEXT NOT NULL,
    DepartureTime TEXT NOT NULL,
    PassengerName TEXT NOT NULL,
    PassengerEmail TEXT NOT NULL,
    BaseFareInr REAL NOT NULL,
    DiscountInr REAL NOT NULL,
    TotalPaidInr REAL NOT NULL,
    CardCode TEXT NOT NULL DEFAULT 'NONE',
    Status TEXT NOT NULL DEFAULT 'CONFIRMED',
    CreatedAtUtc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS FlightSearchLogs (
    Id TEXT PRIMARY KEY,
    CorrelationId TEXT NOT NULL,
    Origin TEXT NOT NULL,
    Destination TEXT NOT NULL,
    TravelDate TEXT NOT NULL,
    RecommendedFlightId TEXT,
    ResultCount INTEGER NOT NULL,
    CreatedAtUtc TEXT NOT NULL
);