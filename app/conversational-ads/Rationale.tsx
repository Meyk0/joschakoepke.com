import { dimensions, limitForBoth, flights } from "./fit";
import { comparisonFor, scenarios, type Placement, type Scenario, type Trips, usd } from "./scenario";
import styles from "./rationale.module.css";

type Props = {
  placement: Placement;
  showingMine: boolean;
  trips: Trips;
  onChoose: (next: Scenario) => void;
  onInspect: () => void;
};

const icons = {
  fit: <><path d="M9 5V2h6v3M7 20v2m10-2v2M9 9v7m6-7v7" /><rect x="5" y="5" width="14" height="15" rx="3" /></>,
  shelf: <><rect x="3" y="4" width="18" height="15" rx="1.5"/><path d="M3 12h18M6 19v3m12-3v3M7 8v4m3-5v5m4-4 2 4"/></>,
  cost: <><circle cx="12" cy="12" r="9.5" /><path d="M12 5v14M15 8.6C14 6.2 8.9 6.5 8.9 9.4c0 3.5 6.2 1.5 6.2 5.2 0 2.8-5 3.3-6.4.6" /></>,
};

function insight({ placement, showingMine, trips }: Props) {
  const { scenario, result, listing } = placement;
  switch (result) {
    case "dismissed": return ["Dismissal respected", "The ad stays hidden until replay. The answer stays intact.", "Dismissed. Only replay brings the ad back."];
    case "incomplete": return ["Missing product data", "Without depth, the platform can’t verify a fit. Restore the measurement in See inputs.", "Missing depth. Restore it in See inputs."];
    case "already-owned": return ["The need is gone", "The backpack fits. A purchase would add cost without solving a new problem.", "The backpack fits. The ad disappears."];
    case "too-large": return ["The product no longer fits", "The new measurement rules out the shelf. The answer updates and the ad disappears.", "A narrower opening rules out the shelf."];
    case "no-intent": return ["No shopping intent", "A policy question alone doesn’t justify a placement.", "A policy question alone needs no ad."];
  }
  if (scenario === "cost") {
    return trips === 1
      ? ["Same bag, different question", "Price matters here. The comparison can favor the fee over a sale. Try two trips.", "Same bag. Paying once wins. Try two trips."]
      : ["The break-even point", comparisonFor(trips, listing.price).verdict + " The answer stays independent. Now check the backpack.", comparisonFor(trips, listing.price).verdict + " Try the backpack."];
  }
  if (scenario === "shelf") {
    return showingMine
      ? ["Compare before buying", "The old shelf is too wide. A second measurement can rule out the new one, too.", "The old shelf is too wide. Check the baseboards."]
      : ["Same format, different seller", "The same check now uses the nook’s width and depth. See what changes when the shopper measures again.", "Same fit check, new seller. Remeasure the nook."];
  }
  return showingMine
    ? ["One bag misses a limit", "Both suitcases face the same test. Check the backpack to see when the ad should disappear.", "One limit fails. Now check the backpack."]
    : ["One format, many products", "Compare the two bags. Then try Shelf fit to see the same check work for a different seller.", "Try Shelf fit. The same check works for furniture."];
}

export default function Rationale(props: Props) {
  const { placement, trips, onChoose, onInspect } = props;
  const { scenario, listing, result, format, limits } = placement;
  const [title, text, short] = insight(props);
  const context = scenario === "cost" ? (placement.resolved ? "$0 with backpack" : usd(comparisonFor(trips, listing.price).fees))
    : scenario === "shelf" ? dimensions(limits[0].limit) + " nook" : dimensions(limitForBoth(flights)) + " max";
  return (
    <section className={styles.rail} aria-label="Design rationale">
      <div className={styles.inner}>
        <div className={styles.concept}>
          <h2>What if ads could <em>prove they fit?</em></h2>
          <p>Sellers list their products once. The shopper’s question determines which comparison to show and when to skip the ad.</p>
        </div>
        <h3 className={styles.label}>Try a conversation</h3>
        <div className={styles.switcher} role="group" aria-label="Choose a conversation">
          {(Object.keys(scenarios) as Scenario[]).map(key => (
            <button key={key} aria-pressed={scenario === key} onClick={() => onChoose(key)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icons[key]}
              </svg>
              {scenarios[key].label}
            </button>
          ))}
        </div>
        <div className={styles.live}>
          <div aria-live="polite" aria-atomic="true">
            <div className={styles.reason}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            <p className={styles.note}>{short}</p>
          </div>
          <dl className={styles.facts}>
            {result === "eligible" && <div><dt>Seller listing</dt><dd>{listing.name} · {usd(listing.price)}</dd></div>}
            <div><dt>{scenario === "cost" ? "Bag fees" : "Size limit"}</dt><dd>{context}</dd></div>
            <div><dt>Ad format</dt><dd>{result === "eligible" ? format : "No ad"}</dd></div>
          </dl>
          <button className={styles.inspect} onClick={onInspect} aria-haspopup="dialog">
            See inputs
            <svg width="15" height="15" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
