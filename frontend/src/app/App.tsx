import React, { useState } from 'react';
import { SearchForm } from '../features/flights/components/SearchForm';
import { FlightCard } from '../features/flights/components/FlightCard';
import { BookingModal } from '../features/flights/components/BookingModal';
import { searchFlights, createBooking, ensureAuth } from '../features/flights/api/flightsApi';
import type { AgentSearchResponse, FlightItem } from '../features/flights/types/flight';

export default function App() {
  React.useEffect(() => { ensureAuth(); }, []);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AgentSearchResponse | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<FlightItem | null>(null);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (origin: string, destination: string, date: string, bankCode: string) => {
    setLoading(true); setError(null); setBookingResult(null);
    try {
      const res = await searchFlights({ origin, destination, date, bankCode });
      setData(res);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to fetch flights via MCP Agent');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBooking = async (name: string, email: string, cardCode: string) => {
    if (!selectedFlight) return;
    const res = await createBooking({
      flight: selectedFlight,
      passengerName: name,
      passengerEmail: email,
      cardCode,
    });
    setBookingResult(res);
    setSelectedFlight(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* mytrip-style Top Nav */}
      <header className="bg-gradient-to-r from-sky-700 to-sky-900 text-white px-6 py-4 shadow">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold text-2xl tracking-tight">
            <span className="bg-orange-500 px-2 py-0.5 rounded text-white">My</span>trip
            <span className="text-xs font-normal bg-white/15 px-2 py-1 rounded ml-2">MCP Flight Booking</span>
          </div>
          <div className="text-xs text-sky-100">.NET Gateway → Python AI Agent → FastMCP → Flight API</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 -mt-6 pb-16">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-sky-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg mb-4">
          <h1 className="text-2xl font-extrabold">Find flights from Hyderabad to Delhi on 25 Dec</h1>
          <p className="text-sky-100 text-sm mt-1">AI Agent discovers <code>search_flights</code>, <code>get_card_offers</code>, and <code>book_flight</code> via Model Context Protocol.</p>
        </div>

        <SearchForm onSearch={handleSearch} loading={loading} />

        {error && <div className="mt-4 bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

        {/* Booking Confirmation Banner */}
        {bookingResult && (
          <div className="mt-5 bg-emerald-50 border border-emerald-300 rounded-xl p-4">
            <div className="font-bold text-emerald-800">🎉 Booking Confirmed! PNR: {bookingResult.pnr}</div>
            <div className="text-sm text-emerald-700 mt-1">
              {bookingResult.passengerName} • {bookingResult.origin} → {bookingResult.destination} • Paid: ₹{bookingResult.totalPaidInr}
            </div>
          </div>
        )}

        {/* Card Offers Strip */}
        {data?.cardOffers && data.cardOffers.length > 0 && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-3">
            {data.cardOffers.map(o => (
              <div key={o.code} className="bg-white border border-orange-200 rounded-xl p-3 shadow-sm">
                <div className="text-xs font-bold text-orange-600">{o.bank}</div>
                <div className="text-sm font-bold text-slate-800">{o.discountType}</div>
                <div className="text-xs text-slate-500">Code: <span className="font-mono font-semibold">{o.code}</span></div>
              </div>
            ))}
          </div>
        )}

        {/* Agent Summary + Results */}
        {data && (
          <section className="mt-6">
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-sm text-sky-900 mb-4">
              <strong>AI Agent:</strong> {data.agentSummary}
              <div className="text-xs text-sky-700 mt-1">
                MCP Tools Discovered: {data.discoveredTools.join(', ')}
              </div>
            </div>

            <div className="space-y-3">
              {data.flights.map(f => (
                <FlightCard
                  key={f.flightId}
                  flight={f}
                  isRecommended={f.flightId === data.recommendedFlightId}
                  onBook={setSelectedFlight}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {selectedFlight && (
        <BookingModal
          flight={selectedFlight}
          onClose={() => setSelectedFlight(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}