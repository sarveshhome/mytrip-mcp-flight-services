using FlightBooking.Application.DTOs;
namespace FlightBooking.Application.Interfaces;

public interface IAgentClient
{
    Task<AgentSearchResponse> SearchFlightsAsync(SearchFlightsRequest request, string correlationId, CancellationToken ct = default);
    Task<AgentBookingResponse> BookFlightAsync(AgentBookingRequest request, string correlationId, CancellationToken ct = default);
}