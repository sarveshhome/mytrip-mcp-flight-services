export interface FlightItem {
  flightId: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  priceInr: number;
  seatsAvailable: number;
  cabinBaggageKg: number;
  checkinBaggageKg: number;
  refundable: boolean;
}

export interface CardOffer {
  bank: string;
  code: string;
  discountType: string;
  minSpend: number;
}

export interface AgentSearchResponse {
  discoveredTools: string[];
  agentSummary: string;
  recommendedFlightId: string | null;
  flights: FlightItem[];
  cardOffers: CardOffer[];
}