import { apiClient } from '../../../shared/api/client';

export interface Booking {
  id: string;
  pnr: string;
  flightId: string;
  origin: string;
  destination: string;
  departureTime: string;
  totalPaidInr: number;
  status: string;
}

export async function getMyBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>('/bookings');
  return data;
}
