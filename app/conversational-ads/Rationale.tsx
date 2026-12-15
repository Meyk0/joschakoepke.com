import { type Scenario, type Trips } from "./scenario";
import styles from "./rationale.module.css";

type Props = {
  scenario: Scenario;
  trying: boolean;
  trips: Trips;
  resolved: boolean;
  dismissed: boolean;
  onChoose: (next: Scenario) => void;
};

function insight({ scenario, trying, trips, resolved, dismissed }: Props) {
  if (resolved) return {
    step: 3,
    text: "The product still fits. The traveler already owns a bag that works, so the ad disappears.",
    short: "The backpack works. The need for an ad disappears.",
  };
  if (dismissed) return {
    step: 3,
    text: "The traveler dismissed the ad. The answer stays intact, even when you switch questions.",
    short: "Dismiss the ad and the independent advice stays.",
  };
  if (scenario === "cost") {
    if (trips === 1) return {
      step: 1,
      text: "Same bag, different question. A cost comparison shows that paying the fee once is cheaper. Try two trips.",
      short: "Same listing, now a cost comparison. What changes after two trips?",
    };
    return {
      step: 2,
      text: "Over " + trips + " trips, buying costs less. The ad can show when its own product is the wrong choice, too. What if you already own a bag that fits?",
      short: "Buying costs less over " + trips + " trips. What if you already own a bag that fits?",
    };
  }
  if (trying) return {
    step: 2,
    text: "The retailer supplies the dimensions. The platform checks them against both airlines. Now try the backpack you already own.",
    short: "The product fits both flights. Now check the bag you already own.",
  };
  return {
    step: 1,
    text: "Two airlines set different limits. The traveler needs proof that one bag fits both. Try the smaller suitcase.",
    short: "One listing, two ad formats. Try the smaller bag against both airlines’ limits.",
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
          <p>The advertiser supplies the product. The conversation sets the constraints. The platform builds the comparison.</p>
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
              <path d="M15.5 8.5C15 5.6 9 5.8 10 10c.6 2.6 1.2 4.8-1.4 7h7.1M8 12h6" />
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
