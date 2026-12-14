// Packed exterior dimensions, including wheels and handles, in centimetres.
export type Size = readonly [height: number, width: number, depth: number];
export type Flight = {
  carrier: string;
  leg: string;
  limit: Size;
  source: string;
};

export const flights: readonly Flight[] = [
  {
    carrier: "easyJet",
    leg: "Outbound",
    limit: [45, 36, 20],
    source: "https://www.easyjet.com/en/help/baggage/cabin-bags",
  },
  {
    carrier: "Ryanair",
    leg: "Return",
    limit: [40, 30, 20],
    source: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy",
  },
];

export const suitcase: Size = [45, 36, 20];
export const backpack: Size = [38, 28, 18];
export const atlas: Size = [40, 30, 20];

export function dimensions(size: Size) {
  return size.join(" × ") + " cm";
}

function valid(size: Size) {
  return size.length === 3 && size.every((value) => Number.isFinite(value) && value > 0);
}

export function fits(size: Size, limit: Size) {
  return valid(size) && valid(limit) && size.every((value, i) => value <= limit[i]);
}

export function limitForBoth([outbound, inbound]: readonly Flight[]): Size {
  return [
    Math.min(outbound.limit[0], inbound.limit[0]),
    Math.min(outbound.limit[1], inbound.limit[1]),
    Math.min(outbound.limit[2], inbound.limit[2]),
  ];
}

// Sponsorship is evaluated separately from the conversation and never changes the answer.
export function eligible(
  owned: readonly Size[],
  offer: Size | null,
  itinerary: readonly Flight[] = flights
) {
  return (
    itinerary.length === 2 &&
    owned.length > 0 &&
    offer !== null &&
    itinerary.every((flight) => Boolean(flight.source) && fits(offer, flight.limit)) &&
    owned.every((bag) => valid(bag) && itinerary.some((flight) => !fits(bag, flight.limit)))
  );
}
