import React, { useState } from 'react';

interface Props {
  onSearch: (origin: string, destination: string, date: string, bankCode: string) => void;
  loading: boolean;
}

export const SearchForm: React.FC<Props> = ({ onSearch, loading }) => {
  const [origin, setOrigin] = useState('Hyderabad');
  const [destination, setDestination] = useState('Delhi');
  const [date, setDate] = useState('2026-12-25');
  const [bankCode, setBankCode] = useState('HDFC');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(origin, destination, date, bankCode);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end border border-slate-100">
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase">From</label>
        <input value={origin} onChange={e => setOrigin(e.target.value)} required
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="Hyderabad" />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase">To</label>
        <input value={destination} onChange={e => setDestination(e.target.value)} required
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="Delhi" />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase">Departure Date</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} required
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none" />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase">Bank Offer</label>
        <select value={bankCode} onChange={e => setBankCode(e.target.value)}
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white">
          <option value="HDFC">HDFC Bank</option>
          <option value="ICICI">ICICI Bank</option>
          <option value="AXIS">Axis Bank</option>
          <option value="SBI">SBI Card</option>
        </select>
      </div>
      <button type="submit" disabled={loading}
        className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg shadow transition">
        {loading ? 'Searching...' : 'Search Flights'}
      </button>
    </form>
  );
};