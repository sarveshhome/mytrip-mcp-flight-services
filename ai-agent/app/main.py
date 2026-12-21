import time, uuid
from fastapi import FastAPI, Header, HTTPException, Request
from app.schemas import SearchRequest, BookingRequest
from app.mcp_client import FlightMCPClient
from app.agent_service import FlightAIAgent
from app.config import settings

app = FastAPI(title="Python AI Flight Agent (MCP Client)", version="1.0.0")
client = FlightMCPClient()
agent = FlightAIAgent(client)

def verify_agent_key(x_api_key: str | None = Header(None)):
    if x_api_key != settings.agent_api_key:
        raise HTTPException(status_code=401, detail="Invalid Agent API Key")

@app.middleware("http")
async def add_correlation_id(request: Request, call_next):
    corr_id = request.headers.get("X-Correlation-ID", str(uuid.uuid4()))
    start = time.time()
    response = await call_next(request)
    response.headers["X-Correlation-ID"] = corr_id
    response.headers["X-Process-Time-Ms"] = str(round((time.time() - start) * 1000, 2))
    return response

@app.get("/health")
def health():
    return {"status": "ok", "service": "python-ai-agent"}

@app.post("/api/agent/search")
async def search(req: SearchRequest, x_api_key: str | None = Header(None)):
    verify_agent_key(x_api_key)
    return await agent.plan_and_search(req.origin, req.destination, req.date, req.bank_code)

@app.post("/api/agent/book")
async def book(req: BookingRequest, x_api_key: str | None = Header(None)):
    verify_agent_key(x_api_key)
    return await agent.execute_booking(req.model_dump())