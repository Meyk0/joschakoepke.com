"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import Comparison, { Verdict } from "./Comparison";
import CostComparison from "./CostComparison";
import Rationale from "./Rationale";
import { Details, type Panel } from "./Details";
import { backpack, correctedNook, dimensions, fits, flights, limitForBoth, nook, originalShelf, suitcase } from "./fit";
import { placementFor, returnFee, type Scenario, type Trips, usd } from "./scenario";
import styles from "./demo.module.css";

const sharedLimit = limitForBoth(flights);
// The shopper supplies this target width independently of the seller's listing.
const requestedWidth = 28;
const panelEvents = { inputs: "ads_demo_inputs", ad: "ads_demo_about", design: "ads_demo_design", product: "ads_demo_product" };

function ReplayIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 5v5.5H9" /><path d="M3.5 10.5a8.5 8.5 0 1 1 1.3 6.2" />
  </svg>;
}

function Answer({ scenario }: { scenario: Scenario }) {
  if (scenario === "shelf") return (
    <div className={styles.answer}>
      <p>A {requestedWidth}-inch shelf would leave <strong>{nook[0] - requestedWidth} inches of width</strong> to spare. Look for a depth of {nook[1]} inches or less.</p>
      <p>Measure between the baseboards first. They can narrow the opening.</p>
    </div>
  );
  if (scenario === "cost") return (
    <div className={styles.answer}>
      <p>You’d save money with a bag under <strong>{usd(returnFee)} for one trip or {usd(2 * returnFee)} for two</strong>.</p>
      <p>First check for a backpack within <a href={flights[1].source} target="_blank" rel="noopener noreferrer">Breeze’s limit</a> of <span className={styles.size}>{dimensions(sharedLimit)}</span>.</p>
    </div>
  );
  return (
    <div className={styles.answer}>
      <p>Your suitcase fits <a href={flights[0].source} target="_blank" rel="noopener noreferrer">American’s limit</a> but is <strong>1 inch too tall and 1 inch too wide</strong> for <a href={flights[1].source} target="_blank" rel="noopener noreferrer">Breeze</a>.</p>
      <p>For both, look for <strong className={styles.size}>{dimensions(sharedLimit)}</strong> or smaller, wheels included.</p>
    </div>
  );
}

function ShelfAnswer() {
  return (
    <div className={styles.resolution}>
      <p className={styles.bubble}>
        I measured again. It’s only {correctedNook[0]} in wide between the baseboards. The depth is still {correctedNook[1]} in.
      </p>
      <div className={styles.answer}>
        <p><strong>A {requestedWidth}-inch shelf is {requestedWidth - correctedNook[0]} inch too wide.</strong> Look for one under {correctedNook[0]} inches wide to leave a little room on each side.</p>
      </div>
    </div>
  );
}

function RulerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="2" y="8" width="20" height="8" rx="1.6" transform="rotate(-45 12 12)"/>
      <path d="M6 8v3m4-3v2m4-2v3m4-3v2" transform="rotate(-45 12 12)"/>
    </svg>
  );
}

function BackpackAnswer({ scenario }: { scenario: Scenario }) {
  return (
    <div className={styles.resolution}>
      <p className={styles.bubble}>
        My backpack holds everything. It’s <span className={styles.size}>{dimensions(backpack)}</span> packed. Would that work?
      </p>
      <div className={styles.answer}>
        {fits(backpack, sharedLimit) && (
          <p><strong>Your backpack fits both flights.</strong> I’d take the one you already own.{scenario === "cost" && " That brings your bag fees to $0."}</p>
        )}
        <ul className={styles.verdicts} aria-label="Backpack size check">
          {flights.map(({ label: carrier, limit, source }) => (
            <li key={carrier}>
              <a href={source} target="_blank" rel="noopener noreferrer">{carrier}</a>
              <span>{dimensions(limit)} limit</span>
              <Verdict ok={fits(backpack, limit)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function BackpackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5V4a3 3 0 0 1 6 0v1M4 12a8 8 0 0 1 16 0v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>
      <path d="M7.5 22v-6.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V22M8 16.5h8M10.5 9H13.5"/>
    </svg>
  );
}

export default function Demo() {
  const [scenario, setScenario] = useState<Scenario>("fit");
  const [trips, setTrips] = useState<Trips>(1);
  const [showingMine, setShowingMine] = useState(false);
  const [omitDepth, setOmitDepth] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const thread = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLButtonElement>(null);
  const placement = placementFor(scenario, resolved, dismissed, omitDepth);
  const { listing, owned } = placement;
  const showAd = placement.result === "eligible";
  const furniture = scenario === "shelf";

  function open(panel: Panel) {
    setPanel(panel);
    trackEvent(panelEvents[panel]);
  }

  function resetConversation() {
    setOmitDepth(false);
    setResolved(false);
    setShowingMine(false);
    setTrips(1);
    thread.current?.scrollTo(0, 0);
  }

  function choose(next: Scenario) {
    if (next === scenario) return;
    resetConversation();
    setScenario(next);
    trackEvent("ads_demo_" + next);
  }

  function selectTrips(next: Trips) {
    if (next === trips) return;
    setTrips(next);
    trackEvent("ads_demo_trips");
  }

  function replay() {
    resetConversation();
    setDismissed(false);
    trackEvent("ads_demo_replay");
  }

  function send() {
    setResolved(true);
    trackEvent("ads_demo_follow_up");
    requestAnimationFrame(() => {
      const el = thread.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  return (
    <main className={styles.demo}>
      <header className={styles.top}>
        <h1>
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.8 11.2a9 9 0 0 1-9.2 9.1 10 10 0 0 1-4.4-1L2.8 21l1.3-4.8a9.2 9.2 0 1 1 16.7-5Z" />
            <path d="M8 11.5h.2m3.6 0h.2m3.6 0h.2" strokeWidth="2.3" strokeLinecap="round"/>
          </svg>
          Conversational Ads
        </h1>
        <div className={styles.tools}>
          <button onClick={() => open("design")} className={styles.behind} aria-haspopup="dialog">Behind the design</button>
          <button onClick={replay} className={styles.icon} aria-label="Replay demo" title="Replay demo"><ReplayIcon /></button>
        </div>
      </header>
      <Rationale placement={placement} onChoose={choose} showingMine={showingMine} trips={trips}
        onInspect={() => open("inputs")} />
      <div ref={thread} className={styles.thread} role="region" aria-label={furniture ? "Furniture conversation" : "Travel conversation"} tabIndex={0}>
        <div className={styles.column}>
          <p className={styles.bubble}>
            {furniture ? (
              <>My <span className={styles.size}>{dimensions(originalShelf)}</span> shelf is too wide for a <span className={styles.size}>{dimensions(nook)}</span> nook. Should I buy a {requestedWidth}-inch shelf instead?</>
            ) : scenario === "fit" ? (
              <>American out, Breeze back. Is my <span className={styles.size}>{dimensions(suitcase)}</span> roller a free personal item on both? If not, what size should I buy?</>
            ) : (
              <>My <span className={styles.size}>{dimensions(suitcase)}</span> bag flies free on American. If Breeze charges {usd(returnFee)} to bring it home, should I buy a smaller one?</>
            )}
          </p>
          <Answer scenario={scenario} />
          {showAd && (
            <aside aria-label={"Sponsored by " + listing.brand} className={styles.ad}>
              <div className={styles.adTop}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  {furniture ? <>
                    <rect width="24" height="24" rx="7" fill="#30554b" />
                    <path d="M12 4l7 6v9H5v-9zm0 4-4 3v5h8v-5z" fillRule="evenodd" fill="#f5e4ba"/>
                  </> : <>
                  <rect width="24" height="24" rx="7" fill="#1a2b43"/>
                  <path d="M3 17 10 6l4.4 7-2.5 4L10 13l-2.4 4Z" fill="#fff"/>
                  <path d="m13 17 4-7 4 7Z" fill="#ff8846"/>
                </>}
                </svg>
                <strong>{listing.brand}</strong>
                <span>·</span> Sponsored
                <button className={styles.icon} onClick={() => open("ad")} aria-label="About this ad" aria-haspopup="dialog" title="About this ad">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true">
                    {[5, 11, 17].map(cx => <circle key={cx} cx={cx} cy="11" r="1.55" />)}
                  </svg>
                </button>
              </div>
              <div className={styles.product}>
                {scenario === "cost" ? (
                  <button className={styles.preview} onClick={() => open("product")} aria-haspopup="dialog">View product</button>
                ) : <button className={styles.try} onClick={() => {
                  setShowingMine(!showingMine);
                  trackEvent(showingMine ? "ads_demo_try" : "ads_demo_restore");
                }}>
                  {showingMine ? "Show " + listing.name : owned.action}
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3.5 8h17L16 3.5M20.5 16h-17L8 20.5" />
                  </svg>
                </button>}
                <div className={styles.productInfo}>
                  <img width="34" height="45" src={listing.image} alt="" />
                  <div>
                    <h2>{listing.name} <span>·</span> {usd(listing.price)}</h2>
                    {scenario !== "cost" ? (
                      <button className={styles.view} onClick={() => open("product")} aria-haspopup="dialog">
                        View product <span aria-hidden="true">›</span>
                      </button>
                    ) : <p>{dimensions(listing.size)}</p>}
                  </div>
                </div>
              </div>
              {scenario === "cost" ? (
                <CostComparison offer={listing} trips={trips} onSelect={selectTrips} />
              ) : (
                <Comparison placement={placement} showingMine={showingMine} />
              )}
            </aside>
          )}
          <div role="status" aria-atomic="true">
            {resolved && (furniture ? <ShelfAnswer /> : <BackpackAnswer scenario={scenario} />)}
          </div>
        </div>
      </div>
      <footer className={styles.footer}>
        <button ref={composer} className={styles.composer} data-replay={resolved} onClick={resolved ? replay : send}>
          {resolved ? <><ReplayIcon /> Replay the conversation</> : <>
            {furniture ? <RulerIcon /> : <BackpackIcon />}
            <strong className={styles.suggestion}>{furniture ? "Account for baseboards" : "Check my backpack"}</strong>
            <span className={styles.arrow}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20V4m-7 7 7-7 7 7" />
              </svg>
            </span>
          </>}
        </button>
        <small>Independent prototype by <a href="/">Joscha Koepke</a>{showAd && " · Fictional ad"}</small>
      </footer>
      {panel && <Details panel={panel} placement={placement} trips={trips} onOmitDepth={setOmitDepth} onClose={() => setPanel(null)} onDismiss={() => {
        setPanel(null);
        setDismissed(true);
        composer.current?.focus({ preventScroll: true });
        trackEvent("ads_demo_dismiss");
      }} />}
    </main>
  );
}
