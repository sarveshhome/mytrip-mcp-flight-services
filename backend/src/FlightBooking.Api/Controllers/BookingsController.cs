using System.Security.Claims;
using FlightBooking.Application.DTOs;
using FlightBooking.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FlightBooking.Api.Controllers;

[ApiController]
[Route("api/bookings")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly BookingService _bookingService;
    public BookingsController(BookingService bookingService) => _bookingService = bookingService;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AgentBookingRequest request, CancellationToken ct)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var corrId = HttpContext.Items["CorrelationId"]?.ToString() ?? Guid.NewGuid().ToString();
        var booking = await _bookingService.BookAsync(request, userId, corrId, ct);
        return CreatedAtAction(nameof(MyBookings), new { id = booking.Id }, booking);
    }

    [HttpGet("my")]
    public async Task<IActionResult> MyBookings(CancellationToken ct)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        return Ok(await _bookingService.GetUserBookingsAsync(userId, ct));
    }
}