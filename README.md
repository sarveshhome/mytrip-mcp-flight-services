# ✈️ Mytrip-Style Flight Booking with MCP Server

> **End-to-end flight booking platform demonstrating Model Context Protocol (MCP)** — a React (Vite + TypeScript) Mytrip-style frontend, a .NET 8 Clean Architecture API Gateway, a Python AI Agent acting as an **MCP Client**, a **FastMCP Server** exposing flight tools, and an External Flight API mock service.

---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Architecture](#-architecture)
3. [End-to-End Request Flow](#-end-to-end-request-flow)
4. [Tech Stack](#-tech-stack)
5. [Repository Structure](#-repository-structure)
6. [Prerequisites](#-prerequisites)
7. [Quick Start](#-quick-start)
8. [Service Port Map](#-service-port-map)
9. [Environment Variables](#-environment-variables)
10. [API Reference](#-api-reference)
11. [MCP Tools](#-mcp-tools)
12. [Database Schema](#-database-schema)
13. [Testing](#-testing)
14. [Security](#-security)
15. [Observability](#-observability)
16. [Troubleshooting](#-troubleshooting)
17. [Roadmap](#-roadmap)
18. [License](#-license)

---

## 🧭 Overview

This project demonstrates how a **Python AI Agent** uses the **Model Context Protocol (MCP)** to discover and invoke external tools (`search_flights`, `get_card_offers`, `book_flight`) exposed by an MCP Server, which in turn calls a real-world Flight API over HTTP.

The user interacts with a Mytrip-style web UI. A **.NET 8 API Gateway** authenticates the user and forwards the search/booking request to the **Python AI Agent**. The agent uses an **MCP Client** to call tools on the **FastMCP Server**, which calls the **External Flight API** and returns JSON results back to the frontend.

### Key Features

- ✈️ **Flight Search** with dynamic pricing by date/route
- 💳 **Bank Card Offers** (HDFC, ICICI, Axis, SBI) auto-applied at booking
- 🤖 **AI Agent** ranks & recommends the cheapest flight
- 🧩 **MCP Protocol (JSON-RPC over stdio)** for standardized tool integration
- 🔐 **JWT Auth + API Keys + Rate Limiting**
- 📊 **Observability** via Correlation IDs, structured logs, and health checks
- 🧪 **Unit tests** for every layer (xUnit, Vitest, Pytest)

---

## 🏛️ Architecture

### High-Level Component Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          ✈️  Flight Booking with MCP Server                  │
│                    How Python Agent Calls the External Flight API            │
└──────────────────────────────────────────────────────────────────────────────┘

  ┌─────────┐      ┌─────────────────┐      ┌──────────────┐
  │ 1. User │─────▶│ 2. Frontend     │─────▶│ 3. .NET API  │
  │         │      │ (Angular/Web)   │      │   (Gateway)  │
  │ "Find   │      │  React + Vite   │      │  JWT Auth    │
  │ flights │      │                 │      │  Rate Limit  │
  │ HYD→DEL │      └─────────────────┘      └──────┬───────┘
  │ 25 Dec" │                                       │
  └─────────┘                                       │
                                                    ▼
                                           ┌────────────────────┐
                                           │ 4. Python AI Agent │
                                           │   (with MCP Client)│
                                           │   FastAPI + MCP SDK│
                                           └────────┬───────────┘
                                                    │  ▲
                          MCP Protocol              │  │  JSON Results
                          (JSON-RPC via stdio)      │  │
                                                    ▼  │
                                     ┌─────────────────────────────┐
                                     │ 5. MCP Server (FastMCP)     │
                                     │  ┌───────────────────────┐  │
                                     │  │ search_flights  tool  │  │
                                     │  │ get_card_offers tool  │  │
                                     │  │ book_flight     tool  │  │
                                     │  └───────────────────────┘  │
                                     └──────────────┬──────────────┘
                                                    │
                                                    ▼
                                     ┌─────────────────────────────┐
                                     │ 6. Flight API (External)    │
                                     │   Mock Mytrip Flights    │
                                     │   HTTP/JSON                 │
                                     └──────────────┬──────────────┘
                                                    │
                                                    └──────▶ Flight Results (JSON)
```

### Layered View (Clean Architecture Backend)

```
┌─────────────────────────────────────────────────────────────┐
│                    FlightBooking.Api                       │  ← Controllers, Middleware, Program.cs
│         (JWT, Rate Limit, CORS, Swagger, Correlation)       │
└──────────────────────────────┬──────────────────────────────┘
                               │ depends on ↓
┌─────────────────────────────────────────────────────────────┐
│                FlightBooking.Application                    │  ← DTOs, Interfaces, Services, Validators
│              FlightAppService, BookingService               │
│         IAgentClient, IJwtTokenService  (abstractions)      │
└──────────────────────────────┬──────────────────────────────┘
                               │ depends on ↓
┌─────────────────────────────────────────────────────────────┐
│                  FlightBooking.Domain                       │  ← Entities, Enums, Repository Interfaces
│              User, Booking, IBookingRepository              │
│                          (no dependencies)                  │
└─────────────────────────────────────────────────────────────┘
                               ▲ implements
┌─────────────────────────────────────────────────────────────┐
│               FlightBooking.Infrastructure                  │  ← EF Core, Repositories, External Clients
│           AppDbContext, BookingRepository,                  │
│           PythonAgentClient, JwtTokenService                │
└─────────────────────────────────────────────────────────────┘
```

### Frontend Feature Architecture (React)

```
frontend/src/
├── app/                         ← App shell, Router
│   ├── App.tsx
│   └── router.tsx
├── features/                    ← Feature modules (self-contained)
│   ├── flights/
│   │   ├── components/          ← SearchForm, FlightCard, FlightResults, BookingModal
│   │   ├── hooks/               ← useFlights
│   │   ├── api/                 ← flightsApi.ts
│   │   ├── types/               ← flight.ts
│   │   └── utils/               ← formatters
│   ├── auth/
│   │   ├── components/          ← LoginModal
│   │   ├── hooks/               ← useAuth
│   │   └── api/                 ← authApi.ts
│   └── bookings/
│       ├── components/          ← MyBookings
│       └── api/                 ← bookingsApi.ts
├── shared/                      ← Cross-cutting concerns
│   ├── components/              ← Header, Footer
│   ├── api/                     ← axios client, interceptors
│   ├── config/                  ← env.ts
│   └── utils/                   ← format.ts
└── tests/                       ← Vitest + Testing Library
```

---

## 🔄 End-to-End Request Flow

| # | Step | Actor | Description |
|---|------|-------|-------------|
| 1 | **User Request** | User | Types *"Find flights from Hyderabad to Delhi on 25 Dec"* |
| 2 | **Frontend** | React UI | Calls `POST /api/flights/search` on .NET Gateway |
| 3 | **.NET Backend** | API Gateway | Authenticates, applies rate limit, forwards to Python Agent |
| 4 | **Agent Decides** | Python Agent | LLM-style planning → selects `search_flights` tool |
| 5 | **MCP Communication** | MCP Client | Calls `session.call_tool("search_flights", {...})` over stdio |
| 6 | **MCP Server** | FastMCP | Invokes implementation, calls Flight API via HTTP |
| 7 | **Flight API Call** | External API | `POST /api/flights/search` returns matching flights |
| 8 | **Response** | Flight API | Returns JSON with flight data (price, seats, schedule) |
| 9 | **Agent Processes** | Python Agent | Ranks flights, attaches best offers, recommends cheapest |
| 10 | **Response to User** | Frontend | Renders `FlightCard` list + card offer strip + AI summary |

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18, Vite 5, TypeScript 5.6, Tailwind CSS 3.4, Axios, React Router 6 | Mytrip-style UI |
| **API Gateway** | .NET 8, ASP.NET Core, EF Core 8, JWT Bearer, Serilog, Swashbuckle | Clean Architecture API |
| **AI Agent** | Python 3.11, FastAPI 0.115, `mcp` SDK 1.2, httpx, Pydantic | MCP Client + LLM-style planner |
| **MCP Server** | Python 3.11, `mcp` (FastMCP) | Tool registry (stdio/JSON-RPC) |
| **Flight API** | Python 3.11, FastAPI | Mock External Service |
| **Database** | SQLite (dev) / PostgreSQL (prod) via EF Core | Persistence |
| **Testing** | xUnit + Moq (.NET), Vitest + RTL (React), Pytest (Python) | Unit tests |
| **Observability** | Serilog, Correlation IDs, `/health`, `X-Process-Time-Ms` | Structured logging |

---

## 📂 Repository Structure

```
Mytrip-mcp-flight-booking/
├── frontend/                       # React + Vite (Feature Architecture)
│   ├── src/
│   │   ├── app/                    # App shell, router
│   │   ├── features/
│   │   │   ├── flights/            # Search, results, booking
│   │   │   ├── auth/               # Login/Register
│   │   │   └── bookings/           # My bookings
│   │   ├── shared/                 # Shared components, api client, config
│   │   └── tests/                  # Vitest + Testing Library
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.example
│
├── backend/                        # .NET 8 Clean Architecture
│   ├── FlightBooking.sln
│   ├── src/
│   │   ├── FlightBooking.Domain/          # Entities, Enums, Interfaces
│   │   ├── FlightBooking.Application/     # DTOs, Services, Validators
│   │   ├── FlightBooking.Infrastructure/  # EF Core, Repositories, External Clients
│   │   └── FlightBooking.Api/             # Controllers, Middleware, Program.cs
│   └── tests/
│       └── FlightBooking.UnitTests/       # xUnit + Moq
│
├── ai-agent/                       # Python AI Agent (MCP Client)
│   ├── app/
│   │   ├── main.py                 # FastAPI entrypoint
│   │   ├── config.py               # Settings
│   │   ├── mcp_client.py           # MCP Client (stdio)
│   │   ├── agent_service.py        # Planner + tool caller
│   │   └── schemas.py              # Pydantic models
│   ├── tests/
│   └── requirements.txt
│
├── mcp-server/                     # FastMCP Server
│   ├── mcp_server.py               # Tools: search_flights, get_card_offers, book_flight
│   ├── mcpserver.json              # MCP config (referenced by client)
│   └── tests/
│
├── flight-service/                 # External Flight API (Mock)
│   ├── main.py
│   └── tests/
│
├── database/
│   ├── schema.sql                  # Users, Bookings, FlightSearchLogs
│   └── seed.sql                    # Optional seed data
│
├── scripts/                        # Dev scripts (start-all.sh, etc.)
├── README.md
└── .gitignore
```

---

## ✅ Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| **Node.js** | ≥ 20.x | https://nodejs.org |
| **npm** | ≥ 10.x | Bundled with Node |
| **.NET SDK** | ≥ 8.0 | https://dotnet.microsoft.com/download |
| **Python** | ≥ 3.11 | https://www.python.org/downloads |
| **pip** | ≥ 23.x | Bundled with Python |
| **Git** | Latest | https://git-scm.com |
| **VS Code** | Latest | https://code.visualstudio.com |

---

## 🚀 Quick Start

### 1. Clone & Enter Repository

```bash
git clone <your-repo-url> Mytrip-mcp-flight-booking
cd Mytrip-mcp-flight-booking
```

### 2. Start the External Flight API (`:8002`)

```bash
cd flight-service
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install fastapi uvicorn pydantic httpx
uvicorn main:app --port 8002 --reload
```

### 3. Start the MCP Server (stdio — no port)

The MCP server is launched by the AI Agent via `stdio_client`. You can test it standalone:

```bash
cd mcp-server
python -m venv venv && source venv/bin/activate
pip install mcp httpx
python mcp_server.py              # Runs on stdio
```

### 4. Start the Python AI Agent (`:8001`)

```bash
cd ai-agent
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

export AGENT_API_KEY="dev-agent-secret-key"        # Windows: $env:AGENT_API_KEY="..."
export FLIGHT_API_KEY="dev-flight-api-key"
export FLIGHT_API_BASE_URL="http://localhost:8002"
export MCP_SERVER_SCRIPT="../mcp-server/mcp_server.py"

uvicorn app.main:app --port 8001 --reload
```

### 5. Start the .NET API Gateway (`:5000`)

```bash
cd backend/src/FlightBooking.Api
dotnet restore
dotnet run --urls "http://localhost:5000"
```

> The SQLite database (`flightbooking.db`) is auto-created on first run via `EnsureCreated()`.

### 6. Start the React Frontend (`:5173`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173** and search *Hyderabad → Delhi → 2026-12-25*.

---

## 🗺️ Service Port Map

| Service | Port | Protocol | Health |
|---------|------|----------|--------|
| **React Frontend** | `5173` | HTTP | — |
| **.NET API Gateway** | `5000` | HTTP | `/health` |
| **Python AI Agent** | `8001` | HTTP | `/health` |
| **External Flight API** | `8002` | HTTP | `/health` |
| **MCP Server** | *(stdio)* | JSON-RPC over stdio | — |

---

## 🔑 Environment Variables

### `frontend/.env`
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### `backend/src/FlightBooking.Api/appsettings.json`
```json
{
  "ConnectionStrings": { "Default": "Data Source=flightbooking.db" },
  "Jwt": {
    "Key": "SuperSecretEnterpriseKey_ChangeInProd_32Chars!",
    "Issuer": "MytripMCP",
    "Audience": "MytripUsers",
    "ExpiryHours": 8
  },
  "Agent": {
    "BaseUrl": "http://localhost:8001",
    "ApiKey": "dev-agent-secret-key"
  }
}
```

### `ai-agent/.env`
```env
AGENT_API_KEY=dev-agent-secret-key
MCP_SERVER_COMMAND=python
MCP_SERVER_SCRIPT=../mcp-server/mcp_server.py
FLIGHT_API_BASE_URL=http://localhost:8002
FLIGHT_API_KEY=dev-flight-api-key
```

### `mcp-server/mcpserver.json`
```json
{
  "mcpServers": {
    "flight": {
      "command": "python",
      "args": ["-m", "mcp_server"],
      "env": {
        "FLIGHT_API_KEY": "dev-flight-api-key",
        "FLIGHT_API_BASE_URL": "http://localhost:8002"
      }
    }
  }
}
```

> ⚠️ **Never commit real secrets.** Rotate keys in production and use Azure Key Vault / AWS Secrets Manager.

---

## 📡 API Reference

### .NET Gateway (`http://localhost:5000`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Create user account |
| `POST` | `/api/auth/login` | ❌ | Login → returns JWT |
| `POST` | `/api/flights/search` | ❌ | Search flights via AI Agent |
| `POST` | `/api/bookings` | ✅ JWT | Create booking |
| `GET` | `/api/bookings/my` | ✅ JWT | List user's bookings |
| `GET` | `/health` | ❌ | Health check |

#### Sample: `POST /api/flights/search`

**Request**
```json
{
  "origin": "Hyderabad",
  "destination": "Delhi",
  "date": "2026-12-25",
  "bankCode": "HDFC"
}
```

**Response**
```json
{
  "discoveredTools": ["search_flights", "get_card_offers", "book_flight"],
  "agentSummary": "Found 7 flights from Hyderabad to Delhi on 2026-12-25. Cheapest option is Air India Express (IX-1942) at INR 3890.",
  "recommendedFlightId": "FL-IX-1006",
  "flights": [
    {
      "flightId": "FL-6E-1000",
      "airline": "IndiGo",
      "airlineCode": "6E",
      "flightNumber": "6E-2145",
      "origin": "Hyderabad",
      "destination": "Delhi",
      "departureTime": "2026-12-25T06:15:00",
      "arrivalTime": "2026-12-25T08:10:00",
      "duration": "1h 55m",
      "stops": 0,
      "priceInr": 4890.0,
      "seatsAvailable": 14,
      "cabinBaggageKg": 7,
      "checkinBaggageKg": 15,
      "refundable": false
    }
  ],
  "cardOffers": [
    { "bank": "HDFC Bank", "code": "HDFC10", "discountType": "10% up to INR 1,000", "minSpend": 4500 }
  ]
}
```

### Python AI Agent (`http://localhost:8001`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/agent/search` | `X-API-KEY` | Plan & invoke `search_flights` + `get_card_offers` |
| `POST` | `/api/agent/book` | `X-API-KEY` | Invoke `book_flight` |
| `GET` | `/health` | ❌ | Health check |

### External Flight API (`http://localhost:8002`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/flights/search` | `x-api-key` | Search flights |
| `GET` | `/api/flights/{flight_id}` | `x-api-key` | Flight details + fare rules |
| `GET` | `/health` | ❌ | Health check |

---

## 🧩 MCP Tools

The FastMCP Server exposes three tools in `mcp-server/mcp_server.py`:

| Tool | Input | Output | Purpose |
|------|-------|--------|---------|
| **`search_flights`** | `origin: str`, `destination: str`, `date: str` | `List[Flight]` | Search flights via Flight API |
| **`get_card_offers`** | `bank_code: str`, `amount_inr: float` | `List[CardOffer]` | Return applicable bank discounts |
| **`book_flight`** | `flight_id`, `passenger_name`, `passenger_email`, `origin`, `destination`, `departure_time`, `price_inr`, `card_code` | `BookingConfirmation` | Creates PNR, applies discount |

### MCP Protocol Details

- **Transport**: `stdio` (child process launched by MCP Client)
- **Framing**: JSON-RPC 2.0
- **Lifecycle**:
  1. Client spawns `python mcp_server.py`
  2. `session.initialize()` — capability negotiation
  3. `session.list_tools()` — discovers available tools
  4. `session.call_tool(name, args)` — invokes a tool
  5. Client tears down stdio on request completion

### Example MCP Client Call (`ai-agent/app/mcp_client.py`)

```python
@asynccontextmanager
async def session(self):
    async with stdio_client(self.server_params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            yield session

async def call_tool(self, name: str, arguments: dict):
    async with self.session() as session:
        result = await session.call_tool(name, arguments=arguments)
        texts = [c.text for c in result.content if hasattr(c, "text")]
        return json.loads(texts[0]) if texts else {}
```

---

## 🗄️ Database Schema

EF Core entities mapped to SQLite (dev) / PostgreSQL (prod).

```sql
CREATE TABLE Users (
    Id            TEXT PRIMARY KEY,
    Email         TEXT NOT NULL UNIQUE,
    FullName      TEXT NOT NULL,
    PasswordHash  TEXT NOT NULL,           -- BCrypt
    CreatedAtUtc  TEXT NOT NULL
);

CREATE TABLE Bookings (
    Id             TEXT PRIMARY KEY,
    Pnr            TEXT NOT NULL UNIQUE,
    UserId         TEXT NOT NULL REFERENCES Users(Id),
    FlightId       TEXT NOT NULL,
    Airline        TEXT NOT NULL,
    Origin         TEXT NOT NULL,
    Destination    TEXT NOT NULL,
    DepartureTime  TEXT NOT NULL,
    PassengerName  TEXT NOT NULL,
    PassengerEmail TEXT NOT NULL,
    BaseFareInr    REAL NOT NULL,
    DiscountInr    REAL NOT NULL,
    TotalPaidInr   REAL NOT NULL,
    CardCode       TEXT NOT NULL DEFAULT 'NONE',
    Status         TEXT NOT NULL DEFAULT 'CONFIRMED',
    CreatedAtUtc   TEXT NOT NULL
);

CREATE TABLE FlightSearchLogs (
    Id                   TEXT PRIMARY KEY,
    CorrelationId        TEXT NOT NULL,
    Origin               TEXT NOT NULL,
    Destination          TEXT NOT NULL,
    TravelDate           TEXT NOT NULL,
    RecommendedFlightId  TEXT,
    ResultCount          INTEGER NOT NULL,
    CreatedAtUtc         TEXT NOT NULL
);
```

### Switch to PostgreSQL

```csharp
// Program.cs
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
```

```json
// appsettings.json
"ConnectionStrings": {
  "Default": "Host=localhost;Database=flightbooking;Username=postgres;Password=postgres"
}
```

---

## 🧪 Testing

### Backend (.NET)

```bash
cd backend/tests/FlightBooking.UnitTests
dotnet test
```

**Coverage:**
- `FlightAppServiceTests` — mocks `IAgentClient`, verifies delegation
- `JwtTokenServiceTests` — verifies `IJwtTokenService` mockability
- `BookingServiceTests` — verifies repository + agent orchestration

### Frontend (Vitest + Testing Library)

```bash
cd frontend
npm test
```

**Coverage:**
- `SearchForm.test.tsx` — verifies `onSearch` callback args
- `FlightCard.test.tsx` — verifies price/airline rendering

### Python (Pytest)

```bash
# MCP Server
cd mcp-server && pytest

# AI Agent
cd ai-agent && pytest

# Flight API
cd flight-service && pytest
```

---

## 🔐 Security

| Layer | Control | Location |
|-------|---------|----------|
| **Authentication** | JWT Bearer (HS256, 8h expiry) | `AuthController`, `JwtTokenService` |
| **Password Storage** | BCrypt (work factor 11) | `AuthController.Register` |
| **Service-to-Service** | `X-API-KEY` header | `.NET → Python Agent` |
| **External API** | `x-api-key` header | `MCP Server → Flight API` |
| **Rate Limiting** | Fixed window 60 req/min | `Program.cs` (`AddRateLimiter`) |
| **CORS** | Origin allowlist (`localhost:5173`) | `Program.cs` (`AddCors`) |
| **Input Validation** | Pydantic + DataAnnotations | Python schemas, DTOs |
| **SQL Injection** | EF Core parameterization | `AppDbContext` |
| **Secret Rotation** | Env vars / Key Vault | Never commit secrets |

### Production Hardening Checklist

- [ ] Rotate `Jwt:Key` and API keys — use Azure Key Vault / AWS Secrets Manager
- [ ] Use **RSA-256** or **ES-256** JWT signing (asymmetric) instead of HMAC
- [ ] Enable HTTPS (`UseHttpsRedirection`) + HSTS
- [ ] Add refresh tokens + token revocation list
- [ ] Enable ASP.NET Core Data Protection for cookies
- [ ] Add `[Authorize(Policy = "...")]` role-based policies for admin endpoints
- [ ] Configure `ForwardedHeaders` behind a reverse proxy (nginx/YARP)
- [ ] Enable `RequireHttpsMetadata = true` on JwtBearer

---

## 📊 Observability

### Correlation ID Propagation

Every request carries `X-Correlation-ID` end-to-end:

```
React (crypto.randomUUID) → .NET middleware → Python Agent → MCP Client → MCP Server → Flight API
```

### Structured Logging (Serilog)

```csharp
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .Enrich.FromLogContext()
    .CreateLogger();
```

Add JSON sink for production:

```csharp
.WriteTo.File(new Serilog.Formatting.Compact.CompactJsonFormatter(), "logs/log-.json", rollingInterval: RollingInterval.Day)
```

### Health Endpoints

| Service | Endpoint | Expected |
|---------|----------|----------|
| .NET | `GET /health` | `{ "status": "Healthy" }` |
| Python Agent | `GET /health` | `{ "status": "ok", "service": "python-ai-agent" }` |
| Flight API | `GET /health` | `{ "status": "ok", "service": "flight-api" }` |

### Timing Headers

Python Agent appends `X-Process-Time-Ms` to every response for latency tracking:

```
X-Correlation-ID: 8f1c2b4a-...
X-Process-Time-Ms: 142.37
```

### OpenTelemetry (Recommended Add-on)

```bash
dotnet add backend/src/FlightBooking.Api package OpenTelemetry.Extensions.Hosting
dotnet add backend/src/FlightBooking.Api package OpenTelemetry.Instrumentation.AspNetCore
dotnet add backend/src/FlightBooking.Api package OpenTelemetry.Exporter.Otlp
```

```csharp
builder.Services.AddOpenTelemetry()
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddOtlpExporter())
    .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddOtlpExporter());
```

---

## 🩺 Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `401 Invalid Agent API Key` | `AGENT_API_KEY` mismatch | Verify `.NET appsettings.json` `Agent:ApiKey` == `ai-agent/.env` `AGENT_API_KEY` |
| `401 Invalid Flight API key` | `FLIGHT_API_KEY` mismatch | Verify `mcp-server/.env` and `flight-service` env vars match |
| `FileNotFoundError: mcp_server.py` | Wrong `MCP_SERVER_SCRIPT` path | Set absolute path or run from `ai-agent/` dir with `../mcp-server/mcp_server.py` |
| MCP `ClientSession` timeout | Python venv mismatch | Ensure `mcp` package installed **inside** the same venv that `MCP_SERVER_COMMAND` points to |
| `CORS error` in browser | Wrong `Origin` | Ensure frontend runs on `http://localhost:5173` and is allowlisted |
| `flightbooking.db` not created | Missing `EnsureCreated()` | Confirm `Program.cs` includes `db.Database.EnsureCreated()` |
| Frontend gets `Network Error` | Backend not running | Verify `dotnet run` is live on `:5000` and `VITE_API_BASE_URL` matches |
| C# `Using directive not found` | NuGet restore missing | Run `dotnet restore` at solution root |
| Vitest `Cannot find module` | Missing `vitest` config | Add `test.environment = 'jsdom'` in `vite.config.ts` |
| MCP Server prints JSON-RPC to stdout mixed with logs | `print()` statements in tool | Remove all `print()` calls — stdout is reserved for MCP protocol |

### Verify all services in one command

```bash
curl -s http://localhost:5000/health && echo
curl -s http://localhost:8001/health && echo
curl -s http://localhost:8002/health && echo
```

---

## 🗺️ Roadmap

- [ ] **Multi-tool agents** — Hotel + Payment MCP tools (as shown in diagram section 10)
- [ ] **LLM integration** — Replace rule-based planner with OpenAI / Claude function-calling
- [ ] **Streaming responses** — SSE for real-time flight search
- [ ] **Payment gateway** — Razorpay / Stripe integration
- [ ] **Seat selection** — Interactive seat map
- [ ] **Admin dashboard** — MCP tool usage analytics
- [ ] **Docker Compose** — One-command stack startup
- [ ] **Kubernetes manifests** — Helm charts for prod
- [ ] **OpenTelemetry + Jaeger** — Distributed tracing UI
- [ ] **Grafana dashboards** — Prometheus metrics for MCP tool latency
- [ ] **Refresh tokens** — Short-lived access + long-lived refresh
- [ ] **Rate limiting per user** — Not just per IP
- [ ] **Message queue** — RabbitMQ for async booking confirmation emails

---

## 🐳 Docker Compose (Coming Soon)

```yaml
version: "3.9"
services:
  flight-api:
    build: ./flight-service
    ports: ["8002:8002"]
  ai-agent:
    build: ./ai-agent
    ports: ["8001:8001"]
    depends_on: [flight-api]
    environment:
      FLIGHT_API_BASE_URL: http://flight-api:8002
  mcp-server:
    build: ./mcp-server
  api-gateway:
    build: ./backend
    ports: ["5000:5000"]
    depends_on: [ai-agent]
    environment:
      Agent__BaseUrl: http://ai-agent:8001
  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    environment:
      VITE_API_BASE_URL: http://localhost:5000/api
```

---

## 📚 References

- **Model Context Protocol (MCP)** — https://modelcontextprotocol.io
- **FastMCP Python SDK** — https://github.com/modelcontextprotocol/python-sdk
- **ASP.NET Core Clean Architecture** — https://learn.microsoft.com/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures
- **React Feature Architecture** — https://feature-sliced.design
- **JWT Best Practices (RFC 8725)** — https://datatracker.ietf.org/doc/html/rfc8725

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/hotel-mcp-tool`
3. Commit changes: `git commit -m "feat: add hotel search MCP tool"`
4. Push: `git push origin feature/hotel-mcp-tool`
5. Open a Pull Request

Please follow **Conventional Commits** and ensure all tests pass before submitting.

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.

---

## 🙏 Acknowledgments

- **Anthropic** for the Model Context Protocol specification
- **Mytrip** for UI/UX inspiration
- The open-source community for FastAPI, FastMCP, .NET, and React

---

<div align="center">

**Built with ❤️ to demonstrate MCP in enterprise flight booking**

[⬆ Back to Top](#️-Mytrip-style-flight-booking-with-mcp-server)

</div>