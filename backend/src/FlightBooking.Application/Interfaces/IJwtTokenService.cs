using FlightBooking.Domain.Entities;

namespace FlightBooking.Application.Interfaces;

public interface IJwtTokenService
{
    /// <summary>
    /// Generates a signed JWT access token for the given user.
    /// Implementation lives in Infrastructure so token signing details
    /// (issuer, audience, signing algorithm, expiry) stay out of the API layer.
    /// </summary>
    string GenerateToken(User user);

    /// <summary>
    /// Optional: token expiry in seconds, useful for returning to clients.
    /// </summary>
    int GetExpirySeconds();
}