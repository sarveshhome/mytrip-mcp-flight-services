using FlightBooking.Application.DTOs;
using FlightBooking.Application.Interfaces;
using FlightBooking.Domain.Entities;
using FlightBooking.Domain.Interfaces;

namespace FlightBooking.Application.Services;

public class BookingService
{
    private readonly IAgentClient _agentClient;
    private readonly IBookingRepository _repository;

    public BookingService(IAgentClient agentClient, IBookingRepository repository)
    {
        _agentClient = agentClient;
        _repository = repository;
    }

    public async Task<Booking> BookAsync(AgentBookingRequest req, Guid userId, string corrId, CancellationToken ct = default)
    {
        var agentResult = await _agentClient.BookFlightAsync(req, corrId, ct);
        var booking = new Booking
        {
            Pnr = agentResult.Pnr,
            UserId = userId,
            FlightId = agentResult.FlightId,
            Airline = req.FlightId,
            Origin = agentResult.Origin,
            Destination = agentResult.Destination,
            DepartureTime = DateTime.TryParse(agentResult.DepartureTime, out var dt) ? dt : DateTime.UtcNow,
            PassengerName = agentResult.PassengerName,
            PassengerEmail = agentResult.PassengerEmail,
            BaseFareInr = agentResult.BaseFareInr,
            DiscountInr = agentResult.DiscountInr,
            TotalPaidInr = agentResult.TotalPaidInr,
            CardCode = agentResult.CardCode,
            Status = agentResult.Status
        };
        await _repository.AddAsync(booking, ct);
        await _repository.SaveChangesAsync(ct);
        return booking;
    }

    public Task<List<Booking>> GetUserBookingsAsync(Guid userId, CancellationToken ct = default)
        => _repository.GetByUserIdAsync(userId, ct);
}