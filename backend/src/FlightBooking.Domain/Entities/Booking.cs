namespace FlightBooking.Domain.Entities;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Pnr { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string FlightId { get; set; } = string.Empty;
    public string Airline { get; set; } = string.Empty;
    public string Origin { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public DateTime DepartureTime { get; set; }
    public string PassengerName { get; set; } = string.Empty;
    public string PassengerEmail { get; set; } = string.Empty;
    public decimal BaseFareInr { get; set; }
    public decimal DiscountInr { get; set; }
    public decimal TotalPaidInr { get; set; }
    public string CardCode { get; set; } = "NONE";
    public string Status { get; set; } = "CONFIRMED";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}