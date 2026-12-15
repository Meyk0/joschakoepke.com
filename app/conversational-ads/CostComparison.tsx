import { comparisonFor, offer, returnFee, tripOptions, type Trips } from "./scenario";
import styles from "./cost.module.css";

export default function CostComparison({ trips, onSelect }: {
  trips: Trips;
  onSelect: (next: Trips) => void;
}) {
  const { fees, verdict } = comparisonFor(trips);
  // A fixed axis keeps the one-time purchase in place while the fee bar grows.
  const maximum = Math.max(offer.price, returnFee * Math.max(...tripOptions));

  return (
    <div className={styles.cost} role="group" aria-label="Trip cost comparison">
      <div className={styles.controls}>
        <p>Example fee · £{returnFee} per return flight</p>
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
          <strong>£{fees}</strong>
        </div>
        <div className={styles.row}>
          <span>Atlas Mini</span>
          <div className={styles.track} aria-hidden="true">
            <div style={{ width: (offer.price / maximum) * 100 + "%" }} />
          </div>
          <strong>£{offer.price}</strong>
        </div>
        <p>{verdict}</p>
      </div>
    </div>
  );
}
