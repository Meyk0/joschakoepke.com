// Packed exterior dimensions, including wheels and handles, in inches.
export type Size = readonly [height: number, width: number, depth: number];
export type Flight = {
  carrier: string;
  leg: string;
  limit: Size;
  source: string;
};

export const flights: readonly Flight[] = [
  {
    carrier: "American",
    leg: "Outbound",
    limit: [18, 14, 8],
    source: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html",
  },
  {
    carrier: "Breeze",
    leg: "Return",
    limit: [17, 13, 8],
    source: "https://www.flybreeze.com/support?a=Bag-Allowance-and-Dimensions---id--EvTT15-VRZWup0Ivwy_VhA",
  },
];

export const suitcase: Size = [18, 14, 8];
export const backpack: Size = [15, 11, 7];
export const atlas: Size = [16, 12, 7];

export function dimensions(size: Size) {
  return size.join(" × ") + " in";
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
  intent: "check-policy" | "find-alternative" | "compare-cost",
  itinerary: readonly Flight[] = flights
) {
  return (
    (intent === "find-alternative" || intent === "compare-cost") &&
    itinerary.length === 2 &&
    owned.length > 0 &&
    offer !== null &&
    itinerary.every((flight) => Boolean(flight.source) && fits(offer, flight.limit)) &&
    owned.every((bag) => valid(bag) && itinerary.some((flight) => !fits(bag, flight.limit)))
  );
}
