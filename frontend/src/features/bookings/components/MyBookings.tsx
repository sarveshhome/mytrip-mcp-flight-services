import React, { useEffect, useState } from 'react';
import { getMyBookings, type Booking } from '../api/bookingsApi';

export const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBookings().then(setBookings).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading bookings...</p>;
  if (!bookings.length) return <p className="text-sm text-slate-500">No bookings found.</p>;

  return (
    <div className="space-y-3">
      {bookings.map(b => (
        <div key={b.id} className="bg-white border rounded-xl p-4 shadow-sm">
          <div className="font-bold text-slate-800">PNR: {b.pnr}</div>
          <div className="text-sm text-slate-600">{b.origin} → {b.destination}</div>
          <div className="text-xs text-slate-400">{new Date(b.departureTime).toLocaleString()} • ₹{b.totalPaidInr} • {b.status}</div>
        </div>
      ))}
    </div>
  );
};
