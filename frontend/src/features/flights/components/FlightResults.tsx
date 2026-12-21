import React from 'react';
import type { AgentSearchResponse, FlightItem } from '../types/flight';
import { FlightCard } from './FlightCard';

interface Props {
  data: AgentSearchResponse;
  onBook: (flight: FlightItem) => void;
}

export const FlightResults: React.FC<Props> = ({ data, onBook }) => (
  <div className="space-y-3">
    {data.flights.map(f => (
      <FlightCard
        key={f.flightId}
        flight={f}
        isRecommended={f.flightId === data.recommendedFlightId}
        onBook={onBook}
      />
    ))}
  </div>
);
