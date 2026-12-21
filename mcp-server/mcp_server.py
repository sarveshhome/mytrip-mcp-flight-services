import os
import httpx
from typing import Any, Dict, List
from mcp.server.fastmcp import FastMCP

FLIGHT_API_BASE_URL = os.getenv("FLIGHT_API_BASE_URL", "http://localhost:8002")
FLIGHT_API_KEY = os.getenv("FLIGHT_API_KEY", "dev-flight-api-key")

mcp = FastMCP("FlightBooking")

def _headers() -> Dict[str, str]:
    return {"x-api-key": FLIGHT_API_KEY, "Content-Type": "application/json"}

@mcp.tool()
async def search_flights(origin: str, destination: str, date: str) -> List[Dict[str, Any]]:
    """Search available flights between origin and destination on a given YYYY-MM-DD date."""
    url = f"{FLIGHT_API_BASE_URL}/api/flights/search"
    payload = {"origin": origin, "destination": destination, "date": date}
    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.post(url, json=payload, headers=_headers())
        response.raise_for_status()
        return response.json()

@mcp.tool()
async def get_card_offers(bank_code: str = "HDFC", amount_inr: float = 5000.0) -> List[Dict[str, Any]]:
    """Get applicable mytrip-style bank card offers for a given fare amount."""
    offers = [
        {"bank": "HDFC Bank", "code": "HDFC10", "discount_type": "10% up to INR 1,000", "min_spend": 4500},
        {"bank": "ICICI Bank", "code": "ICICI750", "discount_type": "Flat INR 750 off", "min_spend": 4000},
        {"bank": "Axis Bank", "code": "AXIS12", "discount_type": "12% up to INR 1,200", "min_spend": 5000},
        {"bank": "SBI Card", "code": "SBI500", "discount_type": "Flat INR 500 off", "min_spend": 3500},
    ]
    result = []
    for o in offers:
        if amount_inr >= o["min_spend"]:
            if o["bank"].lower().startswith(bank_code.lower()):
                result.insert(0, o)
            else:
                result.append(o)
    return result

@mcp.tool()
async def book_flight(
    flight_id: str,
    passenger_name: str,
    passenger_email: str,
    origin: str,
    destination: str,
    departure_time: str,
    price_inr: float,
    card_code: str = ""
) -> Dict[str, Any]:
    """Create a flight booking confirmation via the external Flight API."""
    url = f"{FLIGHT_API_BASE_URL}/api/flights/{flight_id}"
    async with httpx.AsyncClient(timeout=20.0) as client:
        details = await client.get(url, headers=_headers())
        details.raise_for_status()
    booking_ref = f"CT-{flight_id.split('-')[-1]}-{passenger_name[:3].upper()}"
    discount = 1000.0 if card_code == "HDFC10" else (750.0 if card_code == "ICICI750" else 0.0)
    final_amount = max(0.0, price_inr - discount)
    return {
        "pnr": booking_ref,
        "status": "CONFIRMED",
        "flight_id": flight_id,
        "passenger_name": passenger_name,
        "passenger_email": passenger_email,
        "origin": origin,
        "destination": destination,
        "departure_time": departure_time,
        "base_fare_inr": price_inr,
        "discount_inr": discount,
        "total_paid_inr": final_amount,
        "card_code": card_code or "NONE"
    }

if __name__ == "__main__":
    mcp.run()