import { type Scenario, type Trips } from "./scenario";
import styles from "./rationale.module.css";

type Props = {
  scenario: Scenario;
  showingMine: boolean;
  trips: Trips;
  resolved: boolean;
  dismissed: boolean;
  onChoose: (next: Scenario) => void;
};

function insight({ scenario, showingMine, trips, resolved, dismissed }: Props) {
  if (resolved) return {
    step: 3,
    text: "The advertised suitcase still fits. The traveler already owns a bag that works for free, so the ad disappears.",
    short: "The backpack fits. The traveler no longer needs a new bag, so the ad disappears.",
  };
  if (dismissed) return {
    step: 3,
    text: "The traveler dismissed the ad. The answer stays intact, even when you switch questions.",
    short: "Dismiss the ad and the independent advice stays.",
  };
  if (scenario === "cost") {
    if (trips === 1) return {
      step: 1,
      text: "The traveler asks about price. The ad shows when paying a fee is cheaper than buying its own product. Try two trips.",
      short: "Same listing, now a cost comparison. Paying once is cheaper. Try two trips.",
    };
    return {
      step: 2,
      text: "Over " + trips + " trips, buying costs less. The fees changed the math. The assistant’s answer stayed independent. Now check the backpack.",
      short: "Buying costs less over " + trips + " trips. What if you already own a bag that fits?",
    };
  }
  if (showingMine) return {
    step: 2,
    text: "The same limits apply to both bags. The traveler can see why their suitcase misses one limit. Now check the backpack.",
    short: "Same test, different bag. The suitcase misses one limit. Try the backpack.",
  };
  return {
    step: 1,
    text: "The traveler asks for an alternative. The ad shows how it fits both airlines. Compare it with the traveler’s suitcase.",
    short: "One listing, two ad formats. Compare your bag with the one that fits both.",
  };
}

export default function Rationale(props: Props) {
  const { step, text, short } = insight(props);
  const { scenario, onChoose, dismissed, resolved } = props;
  const steps = ["Understand intent", "Demonstrate relevance", dismissed && !resolved ? "Respect the dismissal" : "Know when to disappear"];

  return (
    <section className={styles.rail} aria-label="Design rationale">
      <div className={styles.inner}>
        <div className={styles.concept}>
          <h2>What if ads could <em>prove they fit?</em></h2>
          <p>The seller lists one bag. The platform turns the same listing into a fit check or a cost comparison, depending on the question.</p>
        </div>
        <h3 className={styles.label}>Same product. Different conversation.</h3>
        <div className={styles.switcher} role="group" aria-label="Choose a conversation">
          <button aria-pressed={scenario === "fit"} onClick={() => onChoose("fit")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5V2h6v3M7 20v2m10-2v2M9 9v7m6-7v7" />
              <rect x="5" y="5" width="14" height="15" rx="3" />
            </svg>
            Will it fit?
          </button>
          <button aria-pressed={scenario === "cost"} onClick={() => onChoose("cost")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 5v14M15 8.6C14 6.2 8.9 6.5 8.9 9.4c0 3.5 6.2 1.5 6.2 5.2 0 2.8-5 3.3-6.4.6" />
            </svg>
            Is it worth it?
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <ol className={styles.steps}>
            {steps.map((label, i) => (
              <li key={i} aria-current={i + 1 === step ? "step" : undefined}>
                <span aria-hidden="true">0{i + 1}</span>
                <div>
                  <h3>{label}</h3>
                  {i + 1 === step && <p>{text}</p>}
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.note}>
            <span aria-hidden="true">0{step}</span>
            <p>{short}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
