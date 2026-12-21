from fastapi import FastAPI, Header, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timedelta
import uuid, os

app = FastAPI(title="External Flight API", version="1.0.0")
API_KEY = os.getenv("FLIGHT_API_KEY", "dev-flight-api-key")

class FlightSearchRequest(BaseModel):
    origin: str = Field(..., min_length=2, max_length=50)
    destination: str = Field(..., min_length=2, max_length=50)
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")

class FlightResponse(BaseModel):
    flight_id: str
    airline: str
    airline_code: str
    flight_number: str
    origin: str
    destination: str
    departure_time: str
    arrival_time: str
    duration: str
    stops: int
    price_inr: float
    seats_available: int
    cabin_baggage_kg: int
    checkin_baggage_kg: int
    refundable: bool

BASE_FLIGHTS = [
    ("IndiGo", "6E", "6E-2145", "06:15", "08:10", "1h 55m", 0, 4890.0, 14, 7, 15, False),
    ("Air India", "AI", "AI-403", "08:30", "10:35", "2h 05m", 0, 5640.0, 9, 7, 25, True),
    ("Vistara", "UK", "UK-995", "11:00", "12:55", "1h 55m", 0, 6120.0, 6, 7, 15, True),
    ("Akasa Air", "QP", "QP-1128", "14:20", "16:25", "2h 05m", 0, 4450.0, 18, 7, 15, False),
    ("SpiceJet", "SG", "SG-8164", "17:45", "19:50", "2h 05m", 0, 4190.0, 11, 7, 15, False),
    ("IndiGo", "6E", "6E-6182", "20:10", "22:05", "1h 55m", 0, 5310.0, 21, 7, 15, True),
    ("Air India Express", "IX", "IX-1942", "09:15", "13:30", "4h 15m", 1, 3890.0, 8, 7, 20, False),
]

def verify_key(x_api_key: Optional[str] = Header(None)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid Flight API key")

@app.get("/health")
def health():
    return {"status": "ok", "service": "flight-api"}

@app.post("/api/flights/search", response_model=List[FlightResponse])
def search_flights(payload: FlightSearchRequest, x_api_key: Optional[str] = Header(None)):
    verify_key(x_api_key)
    origin = payload.origin.strip().title()
    dest = payload.destination.strip().title()
    results = []
    # Simulate date pricing multiplier
    day_seed = sum(ord(c) for c in payload.date) % 7
    for idx, f in enumerate(BASE_FLIGHTS):
        airline, code, fno, dep, arr, dur, stops, price, seats, cab, chk, ref = f
        adjusted_price = round(price + day_seed * 110 + (idx * 35), 2)
        results.append(FlightResponse(
            flight_id=f"FL-{code}-{1000 + idx}",
            airline=airline, airline_code=code, flight_number=fno,
            origin=origin, destination=dest,
            departure_time=f"{payload.date}T{dep}:00",
            arrival_time=f"{payload.date}T{arr}:00",
            duration=dur, stops=stops, price_inr=adjusted_price,
            seats_available=seats, cabin_baggage_kg=cab,
            checkin_baggage_kg=chk, refundable=ref
        ))
    return sorted(results, key=lambda x: x.price_inr)

@app.get("/api/flights/{flight_id}")
def get_flight_details(flight_id: str, x_api_key: Optional[str] = Header(None)):
    verify_key(x_api_key)
    for idx, f in enumerate(BASE_FLIGHTS):
        code = f[1]
        if flight_id == f"FL-{code}-{1000 + idx}":
            return {
                "flight_id": flight_id, "airline": f[0], "flight_number": f[2],
                "price_inr": f[7], "seats_available": f[8], "refundable": f[11],
                "fare_rules": "Standard Cancellation Fee INR 3,000 + Taxes"
            }
    raise HTTPException(status_code=404, detail="Flight not found")