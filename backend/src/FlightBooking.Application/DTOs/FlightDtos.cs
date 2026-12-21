namespace FlightBooking.Application.DTOs;

public record SearchFlightsRequest(string Origin, string Destination, string Date, string BankCode = "HDFC");
public record AgentBookingRequest(string FlightId, string PassengerName, string PassengerEmail,
    string Origin, string Destination, string DepartureTime, decimal PriceInr, string CardCode = "");

public record FlightItemDto(
    string FlightId, string Airline, string AirlineCode, string FlightNumber,
    string Origin, string Destination, string DepartureTime, string ArrivalTime,
    string Duration, int Stops, decimal PriceInr, int SeatsAvailable,
    int CabinBaggageKg, int CheckinBaggageKg, bool Refundable);

public record CardOfferDto(string Bank, string Code, string DiscountType, decimal MinSpend);

public record AgentSearchResponse(
    List<string> DiscoveredTools, string AgentSummary, string? RecommendedFlightId,
    List<FlightItemDto> Flights, List<CardOfferDto> CardOffers);

public record AgentBookingResponse(
    string Pnr, string Status, string FlightId, string PassengerName, string PassengerEmail,
    string Origin, string Destination, string DepartureTime,
    decimal BaseFareInr, decimal DiscountInr, decimal TotalPaidInr, string CardCode);