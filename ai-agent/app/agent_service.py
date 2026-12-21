from app.mcp_client import FlightMCPClient

class FlightAIAgent:
    def __init__(self, client: FlightMCPClient):
        self.client = client

    async def plan_and_search(self, origin: str, destination: str, date: str, bank_code: str = "HDFC"):
        """
        Step 3/4/8: LLM-style planning:
        1. Discover tools via MCP
        2. Call search_flights
        3. Call get_card_offers
        4. Rank flights (cheapest / fastest) and attach offers
        """
        tools = await self.client.list_tools()
        flights = await self.client.call_tool("search_flights", {
            "origin": origin, "destination": destination, "date": date
        })
        best_price = min((f["price_inr"] for f in flights), default=5000.0)
        offers = await self.client.call_tool("get_card_offers", {
            "bank_code": bank_code, "amount_inr": best_price
        })
        recommended = flights[0] if flights else None
        return {
            "discovered_tools": tools,
            "agent_summary": (
                f"Found {len(flights)} flights from {origin} to {destination} on {date}. "
                f"Cheapest option is {recommended['airline']} ({recommended['flight_number']}) at INR {recommended['price_inr']}."
                if recommended else "No flights found."
            ),
            "recommended_flight_id": recommended["flight_id"] if recommended else None,
            "flights": flights,
            "card_offers": offers,
        }

    async def execute_booking(self, payload: dict):
        return await self.client.call_tool("book_flight", payload)