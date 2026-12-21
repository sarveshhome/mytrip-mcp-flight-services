using FlightBooking.Application.DTOs;
using FlightBooking.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace FlightBooking.Api.Controllers;

[ApiController]
[Route("api/flights")]
[EnableRateLimiting("fixed")]
public class FlightsController : ControllerBase
{
    private readonly FlightAppService _flightService;
    public FlightsController(FlightAppService flightService) => _flightService = flightService;

    [HttpPost("search")]
    [AllowAnonymous]
    public async Task<IActionResult> Search([FromBody] SearchFlightsRequest request, CancellationToken ct)
    {
        var corrId = HttpContext.Items["CorrelationId"]?.ToString() ?? Guid.NewGuid().ToString();
        var result = await _flightService.SearchAsync(request, corrId, ct);
        return Ok(result);
    }
}