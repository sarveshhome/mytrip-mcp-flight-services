import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    agent_api_key: str = os.getenv("AGENT_API_KEY", "dev-agent-secret-key")
    mcp_server_command: str = os.getenv(
        "MCP_SERVER_COMMAND",
        os.path.join(os.path.dirname(__file__), "..", "..", "mcp-server", ".venv", "bin", "python3")
    )
    mcp_server_script: str = os.getenv("MCP_SERVER_SCRIPT", os.path.join(os.path.dirname(__file__), "..", "..", "mcp-server", "mcp_server.py"))
    flight_api_base_url: str = os.getenv("FLIGHT_API_BASE_URL", "http://localhost:8002")
    flight_api_key: str = os.getenv("FLIGHT_API_KEY", "dev-flight-api-key")

settings = Settings()