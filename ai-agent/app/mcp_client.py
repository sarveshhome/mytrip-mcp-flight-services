import json
import os
from contextlib import asynccontextmanager
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from app.config import settings

class FlightMCPClient:
    """Discovers and invokes tools from the FlightBooking FastMCP server."""
    def __init__(self):
        self.server_params = StdioServerParameters(
            command=settings.mcp_server_command,
            args=[settings.mcp_server_script],
            env={
                **os.environ,
                "FLIGHT_API_KEY": settings.flight_api_key,
                "FLIGHT_API_BASE_URL": settings.flight_api_base_url,
            },
        )

    @asynccontextmanager
    async def session(self):
        async with stdio_client(self.server_params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                yield session

    async def list_tools(self):
        async with self.session() as session:
            result = await session.list_tools()
            return [t.name for t in result.tools]

    async def call_tool(self, name: str, arguments: dict):
        async with self.session() as session:
            result = await session.call_tool(name, arguments=arguments)
            texts = [c.text for c in result.content if hasattr(c, "text")]
            if not texts:
                return {}
            if len(texts) == 1:
                try:
                    return json.loads(texts[0])
                except Exception:
                    return {"raw": texts[0]}
            parsed = []
            for t in texts:
                try:
                    parsed.append(json.loads(t))
                except Exception:
                    parsed.append({"raw": t})
            return parsed