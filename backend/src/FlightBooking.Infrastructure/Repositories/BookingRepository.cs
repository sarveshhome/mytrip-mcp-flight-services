using FlightBooking.Domain.Entities;
using FlightBooking.Domain.Interfaces;
using FlightBooking.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FlightBooking.Infrastructure.Repositories;

public class BookingRepository : IBookingRepository
{
    private readonly AppDbContext _db;
    public BookingRepository(AppDbContext db) => _db = db;

    public async Task AddAsync(Booking booking, CancellationToken ct = default)
        => await _db.Bookings.AddAsync(booking, ct);

    public async Task<List<Booking>> GetByUserIdAsync(Guid userId, CancellationToken ct = default)
        => await _db.Bookings.Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAtUtc).ToListAsync(ct);

    public async Task SaveChangesAsync(CancellationToken ct = default)
        => await _db.SaveChangesAsync(ct);
}