from pydantic import BaseModel, Field

class SearchRequest(BaseModel):
    origin: str = Field(..., min_length=2)
    destination: str = Field(..., min_length=2)
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    bank_code: str = "HDFC"

class BookingRequest(BaseModel):
    flight_id: str
    passenger_name: str = Field(..., min_length=2)
    passenger_email: str
    origin: str
    destination: str
    departure_time: str
    price_inr: float = Field(..., gt=0)
    card_code: str = ""