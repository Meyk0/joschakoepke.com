import { atlas } from "./fit";

export type Scenario = "fit" | "cost";
export const offer = {
  name: "Atlas Mini",
  brand: "Atlas Travel",
  size: atlas,
  price: 75,
} as const;

// Illustrative charges for the return leg only. These are not airline prices.
export const returnFee = 45;
export function usd(value: number) {
  return "$" + value;
}

export const tripOptions = [1, 2, 3] as const;
export type Trips = (typeof tripOptions)[number];

export function comparisonFor(trips: Trips) {
  const fees = returnFee * trips;
  const difference = Math.abs(fees - offer.price);
  const verdict = fees === offer.price
    ? "Both options cost the same."
    : (fees < offer.price ? "Paying the fee" : "Buying the bag") + " costs " + usd(difference) + " less.";
  return { fees, verdict };
}
