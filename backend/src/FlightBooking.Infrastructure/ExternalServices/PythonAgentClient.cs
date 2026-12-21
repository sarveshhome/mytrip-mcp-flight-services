using System.Net.Http.Json;
using System.Text.Json;
using FlightBooking.Application.DTOs;
using FlightBooking.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace FlightBooking.Infrastructure.ExternalServices;

public class PythonAgentClient : IAgentClient
{
    private readonly HttpClient _http;
    private readonly string _apiKey;
    private static readonly JsonSerializerOptions _json = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
    };

    public PythonAgentClient(HttpClient http, IConfiguration config)
    {
        _http = http;
        _apiKey = config["Agent:ApiKey"] ?? "dev-agent-secret-key";
    }

    public async Task<AgentSearchResponse> SearchFlightsAsync(SearchFlightsRequest request, string correlationId, CancellationToken ct = default)
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/agent/search")
        {
            Content = JsonContent.Create(request, options: _json)
        };
        req.Headers.Add("X-API-KEY", _apiKey);
        req.Headers.Add("X-Correlation-ID", correlationId);

        var res = await _http.SendAsync(req, ct);
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<AgentSearchResponse>(_json, cancellationToken: ct))!;
    }

    public async Task<AgentBookingResponse> BookFlightAsync(AgentBookingRequest request, string correlationId, CancellationToken ct = default)
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, "/api/agent/book")
        {
            Content = JsonContent.Create(request, options: _json)
        };
        req.Headers.Add("X-API-KEY", _apiKey);
        req.Headers.Add("X-Correlation-ID", correlationId);

        var res = await _http.SendAsync(req, ct);
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<AgentBookingResponse>(_json, cancellationToken: ct))!;
    }
}
