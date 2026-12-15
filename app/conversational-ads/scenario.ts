import { caseArt, shelfArt } from "./artwork";
import {
  atlas, backpack, correctedNook, evaluateFit, flights, nook, originalShelf, suitcase,
  type Footprint, type Intent, type Limit, type Measurements,
} from "./fit";

export type Scenario = "fit" | "cost" | "shelf";
export type Listing = {
  name: string;
  brand: string;
  size: Measurements;
  price: number;
  image: string;
  alt: string;
  measuredAs: string;
};

export const offer = {
  name: "Atlas Mini", brand: "Atlas Travel", size: atlas, price: 75,
  image: caseArt.atlas, alt: "Orange hard-shell suitcase with wheels",
  measuredAs: "Exterior height, width and depth including the handle and wheels",
} satisfies Listing;

export const bookcase = {
  name: "Linden shelf", brand: "Grove Home", size: [28, 12] as Footprint, price: 129,
  image: shelfArt.linden, alt: "Low oak bookcase with two tiers and tapered legs",
  measuredAs: "Assembled width and depth at the widest points",
} satisfies Listing;

const roller = { name: "Your suitcase", size: suitcase, image: caseArt.original, action: "Compare my bag" };
const shelf = { name: "Your shelf", size: originalShelf, image: shelfArt.original, action: "Compare my shelf" };

// These scenarios represent already-interpreted requests. No model or seller endpoint
// receives the conversation. Both travel requests use the very same catalog record.
export const scenarios = {
  fit: { label: "Bag fit", listing: offer, owned: roller, intent: "find-alternative" },
  shelf: { label: "Shelf fit", listing: bookcase, owned: shelf, intent: "find-alternative" },
  cost: { label: "Bag cost", listing: offer, owned: roller, intent: "compare-cost" },
} as const satisfies Record<Scenario, {label: string; listing: Listing; owned: typeof roller | typeof shelf; intent: Intent}>;

export const returnFee = 45; // Illustrative carry-on fee on the flight home only.
export const tripOptions = [1, 2, 3] as const;
export type Trips = (typeof tripOptions)[number];

export function usd(value: number) {
  return "$" + value;
}

export function comparisonFor(trips: Trips, price: number) {
  const fees = returnFee * trips;
  const difference = Math.abs(fees - price);
  const verdict = fees === price
    ? "Both options cost the same."
    : (fees < price ? "Paying the fee" : "Buying the bag") + " costs " + usd(difference) + " less.";
  return { fees, verdict };
}

export function placementFor(scenario: Scenario, resolved: boolean, dismissed: boolean, omitDepth: boolean) {
  const { listing, owned, intent } = scenarios[scenario];
  const limits: readonly Limit[] = scenario === "shelf"
    ? [{ label: "Nook", detail: "Floor space", limit: resolved ? correctedNook : nook, source: "Shopper" }]
    : flights;
  const available = resolved && scenario !== "shelf" ? [owned.size, backpack] : [owned.size];
  // An incomplete 3D listing must never silently become a 2D footprint.
  // The request covers a single nook or both legs of a round trip.
  const requiredLimits = scenario === "shelf" ? 1 : 2;
  const result = dismissed ? "dismissed" : evaluateFit(available, omitDepth ? null : listing.size, intent, limits, requiredLimits);
  const format = intent === "compare-cost" ? "Cost comparison" : "Fit check";
  return { scenario, listing, owned, limits, format, result, omitDepth, resolved };
}
export type Placement = ReturnType<typeof placementFor>;
