// Dimensions in inches, with the product in the stated orientation. The two-axis
// comparison only checks floor space. It makes no promises about height or access.
export type Size = readonly [height: number, width: number, depth: number];
export type Footprint = readonly [width: number, depth: number];
export type Measurements = Size | Footprint;

export type Limit = {
  label: string;
  detail: string;
  limit: Measurements;
  source: string;
};

export const flights = [
  {
    label: "American",
    detail: "Outbound",
    limit: [18, 14, 8],
    source: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html",
  },
  {
    label: "Breeze",
    detail: "Return",
    limit: [17, 13, 8],
    source: "https://www.flybreeze.com/support?a=Bag-Allowance-and-Dimensions---id--EvTT15-VRZWup0Ivwy_VhA",
  },
] as const satisfies readonly [Limit, Limit];

export const suitcase: Size = [18, 14, 8];
export const backpack: Size = [15, 11, 7];
export const atlas: Size = [16, 12, 7];
export const originalShelf: Footprint = [32, 13];
export const nook: Footprint = [30, 14];
export const correctedNook: Footprint = [27, 14];

export function dimensions(size: Measurements) {
  return size.join(" × ") + " in";
}

function valid(size: Measurements) {
  return (size.length === 2 || size.length === 3) &&
    Array.from(size).every(value => Number.isFinite(value) && value > 0);
}

// A positive margin is unused space. Missing axes or mismatched scopes are unknown.
export function margins(size: Measurements, limit: Measurements) {
  if (size.length !== limit.length || !valid(size) || !valid(limit)) return null;
  return limit.map((max, i) => max - size[i]);
}

export function fits(size: Measurements, limit: Measurements) {
  return margins(size, limit)?.every(inches => inches >= 0) ?? false;
}

export function limitForBoth([outbound, inbound]: readonly [{ limit: Size }, { limit: Size }]): Size {
  return [
    Math.min(outbound.limit[0], inbound.limit[0]),
    Math.min(outbound.limit[1], inbound.limit[1]),
    Math.min(outbound.limit[2], inbound.limit[2]),
  ];
}

export type Intent = "check-policy" | "find-alternative" | "compare-cost";

export function evaluateFit(
  owned: readonly Measurements[],
  offer: Measurements | null,
  intent: Intent,
  limits: readonly Limit[],
  requiredLimits: number,
) {
  if (intent !== "find-alternative" && intent !== "compare-cost") return "no-intent";
  if (!offer || !valid(offer) || !owned.length || !limits.length || limits.length !== requiredLimits ||
      !limits.every(item => item.source.trim() && margins(offer, item.limit)) ||
      !owned.every(item => valid(item) && item.length === offer.length)) return "incomplete";
  const meetsAll = (size: Measurements) => limits.every(item => fits(size, item.limit));
  if (owned.some(meetsAll)) return "already-owned";
  return meetsAll(offer) ? "eligible" : "too-large";
}
