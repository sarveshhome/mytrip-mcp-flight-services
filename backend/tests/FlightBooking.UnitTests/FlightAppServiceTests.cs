using FlightBooking.Application.DTOs;
using FlightBooking.Application.Interfaces;
using FlightBooking.Application.Services;
using Moq;
using Xunit;

namespace FlightBooking.UnitTests;

public class FlightAppServiceTests
{
    [Fact]
    public async Task SearchAsync_DelegatesToAgentClient_AndReturnsResults()
    {
        var mockAgent = new Mock<IAgentClient>();
        var expected = new AgentSearchResponse(
            new List<string> { "search_flights", "get_card_offers" },
            "Found 1 flight", "FL-6E-1000",
            new List<FlightItemDto> { new("FL-6E-1000", "IndiGo", "6E", "6E-2145",
                "Hyderabad", "Delhi", "2026-12-25T06:15:00", "2026-12-25T08:10:00",
                "1h 55m", 0, 4890m, 14, 7, 15, false) },
            new List<CardOfferDto> { new("HDFC Bank", "HDFC10", "10% up to INR 1,000", 4500) });

        mockAgent.Setup(a => a.SearchFlightsAsync(It.IsAny<SearchFlightsRequest>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
                 .ReturnsAsync(expected);

        var service = new FlightAppService(mockAgent.Object);
        var res = await service.SearchAsync(new SearchFlightsRequest("Hyderabad", "Delhi", "2026-12-25"), "corr-1");

        Assert.Equal(1, res.Flights.Count);
        Assert.Equal("FL-6E-1000", res.RecommendedFlightId);
        Assert.Equal(4890m, res.Flights[0].PriceInr);
    }
}