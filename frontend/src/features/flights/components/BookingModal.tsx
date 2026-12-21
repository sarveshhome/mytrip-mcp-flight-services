import React, { useState } from 'react';
import type { FlightItem } from '../types/flight';

interface Props {
  flight: FlightItem;
  onClose: () => void;
  onConfirm: (name: string, email: string, cardCode: string) => Promise<void>;
}

export const BookingModal: React.FC<Props> = ({ flight, onClose, onConfirm }) => {
  const [name, setName] = useState('Rahul Sharma');
  const [email, setEmail] = useState('rahul@example.com');
  const [cardCode, setCardCode] = useState('HDFC10');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try { await onConfirm(name, email, cardCode); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-900">Complete Booking</h3>
        <p className="text-xs text-slate-500 mb-4">
          {flight.airline} ({flight.flightNumber}) • {flight.origin} → {flight.destination} • ₹{flight.priceInr}
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">Passenger Name</label>
            <input value={name} onChange={e => setName(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Apply Card Offer</label>
            <select value={cardCode} onChange={e => setCardCode(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm mt-1 bg-white">
              <option value="">No Offer</option>
              <option value="HDFC10">HDFC10 - 10% up to ₹1,000</option>
              <option value="ICICI750">ICICI750 - Flat ₹750 off</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border">Cancel</button>
            <button type="submit" disabled={submitting}
              className="px-5 py-2 text-sm rounded-lg bg-sky-600 text-white font-semibold disabled:opacity-50">
              {submitting ? 'Booking...' : 'Confirm & Pay'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};