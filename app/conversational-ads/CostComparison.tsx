import { comparisonFor, type Listing, returnFee, tripOptions, type Trips, usd } from "./scenario";
import styles from "./cost.module.css";

export default function CostComparison({ offer, trips, onSelect }: {
  offer: Listing;
  trips: Trips;
  onSelect: (next: Trips) => void;
}) {
  const { fees, verdict } = comparisonFor(trips, offer.price);
  // A fixed axis keeps the one-time purchase in place while the fee bar grows.
  const maximum = Math.max(offer.price, returnFee * Math.max(...tripOptions));

  return (
    <div className={styles.cost} role="group" aria-label="Trip cost comparison">
      <div className={styles.controls}>
        <p>Example fee · {usd(returnFee)} per flight home</p>
        <div role="group" aria-label="Number of trips" className={styles.choices}>
          {tripOptions.map(count => (
            <button key={count} aria-pressed={count === trips} onClick={() => onSelect(count)}>
              {count} {count === 1 ? "trip" : "trips"}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true" className={styles.result}>
        <div className={styles.row}>
          <span>Bag fees</span>
          <div className={styles.track} aria-hidden="true">
            <div style={{ width: (fees / maximum) * 100 + "%" }} />
          </div>
          <strong>{usd(fees)}</strong>
        </div>
        <div className={styles.row}>
          <span>{offer.name}</span>
          <div className={styles.track} aria-hidden="true">
            <div style={{ width: (offer.price / maximum) * 100 + "%" }} />
          </div>
          <strong>{usd(offer.price)}</strong>
        </div>
        <p>{verdict}</p>
      </div>
    </div>
  );
}
