import { apiClient } from '../../../shared/api/client';
import type { AgentSearchResponse, FlightItem } from '../types/flight';

export async function ensureAuth() {
  if (localStorage.getItem('ct_token')) return;
  const creds = { email: 'guest@mytrip.com', password: 'Guest@1234', fullName: 'Guest User' };
  try {
    const { data } = await apiClient.post('/auth/login', creds);
    localStorage.setItem('ct_token', data.token);
  } catch {
    const { data } = await apiClient.post('/auth/register', creds);
    localStorage.setItem('ct_token', data.token);
  }
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
  bankCode: string;
}

export async function searchFlights(params: SearchParams): Promise<AgentSearchResponse> {
  const { data } = await apiClient.post<AgentSearchResponse>('/flights/search', {
    origin: params.origin,
    destination: params.destination,
    date: params.date,
    bankCode: params.bankCode,
  });
  return data;
}

export async function createBooking(payload: {
  flight: FlightItem;
  passengerName: string;
  passengerEmail: string;
  cardCode: string;
}) {
  const { data } = await apiClient.post('/bookings', {
    flightId: payload.flight.flightId,
    passengerName: payload.passengerName,
    passengerEmail: payload.passengerEmail,
    origin: payload.flight.origin,
    destination: payload.flight.destination,
    departureTime: payload.flight.departureTime,
    priceInr: payload.flight.priceInr,
    cardCode: payload.cardCode,
  });
  return data;
}