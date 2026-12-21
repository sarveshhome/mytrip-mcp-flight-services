using FlightBooking.Application.DTOs;
using FlightBooking.Application.Interfaces;

namespace FlightBooking.Application.Services;

public class FlightAppService
{
    private readonly IAgentClient _agentClient;
    public FlightAppService(IAgentClient agentClient) => _agentClient = agentClient;

    public Task<AgentSearchResponse> SearchAsync(SearchFlightsRequest req, string corrId, CancellationToken ct = default)
        => _agentClient.SearchFlightsAsync(req, corrId, ct);
}