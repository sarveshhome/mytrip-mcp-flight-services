import React from 'react';
import type { FlightItem } from '../types/flight';

interface Props {
  flight: FlightItem;
  isRecommended: boolean;
  onBook: (flight: FlightItem) => void;
}

export const FlightCard: React.FC<Props> = ({ flight, isRecommended, onBook }) => {
  const depTime = new Date(flight.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const arrTime = new Date(flight.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`bg-white rounded-xl shadow-sm hover:shadow-md transition p-4 border ${isRecommended ? 'border-sky-500 ring-1 ring-sky-500' : 'border-slate-200'}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center">
            {flight.airlineCode}
          </div>
          <div>
            <div className="font-semibold text-slate-800">{flight.airline}</div>
            <div className="text-xs text-slate-500">{flight.flightNumber} • {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop`}</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="font-bold text-slate-900">{depTime}</div>
            <div className="text-xs text-slate-500">{flight.origin}</div>
          </div>
          <div className="text-xs text-slate-400 flex flex-col items-center">
            <span>{flight.duration}</span>
            <div className="w-16 h-px bg-slate-300 my-1" />
            <span className="text-emerald-600 font-medium">Direct</span>
          </div>
          <div className="text-center">
            <div className="font-bold text-slate-900">{arrTime}</div>
            <div className="text-xs text-slate-500">{flight.destination}</div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-2xl font-extrabold text-slate-900">₹{flight.priceInr.toLocaleString('en-IN')}</div>
          <div className="text-xs text-emerald-600">{flight.seatsAvailable} seats left</div>
          <div className="text-[11px] text-slate-400">Cabin {flight.cabinBaggageKg}kg • Check-in {flight.checkinBaggageKg}kg</div>
        </div>

        <button onClick={() => onBook(flight)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-lg shadow">
          BOOK NOW
        </button>
      </div>
      {isRecommended && (
        <div className="mt-2 text-xs font-semibold text-sky-700 bg-sky-50 px-3 py-1 rounded inline-block">
          ★ AI Agent Recommended (Best Price)
        </div>
      )}
    </div>
  );
};