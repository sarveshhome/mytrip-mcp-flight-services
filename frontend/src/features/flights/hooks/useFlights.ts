import { useState } from 'react';
import { searchFlights, type SearchParams } from '../api/flightsApi';
import type { AgentSearchResponse } from '../types/flight';

export function useFlights() {
  const [data, setData] = useState<AgentSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (params: SearchParams) => {
    setLoading(true);
    setError(null);
    try {
      setData(await searchFlights(params));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, search };
}
