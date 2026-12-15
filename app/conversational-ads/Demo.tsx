"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { caseArt } from "./artwork";
import Comparison, { Verdict } from "./Comparison";
import CostComparison from "./CostComparison";
import Rationale from "./Rationale";
import { Details, type Panel } from "./Details";
import { backpack, dimensions, eligible, fits, flights, limitForBoth, suitcase } from "./fit";
import { offer, returnFee, type Scenario, type Trips, usd } from "./scenario";
import styles from "./demo.module.css";

const sharedLimit = limitForBoth(flights);
const panelEvents = { ad: "ads_demo_about", design: "ads_demo_design", product: "ads_demo_product" };

function ReplayIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 5v5.5H9" /><path d="M3.5 10.5a8.5 8.5 0 1 1 1.3 6.2" />
  </svg>;
}

function Answer({ scenario }: { scenario: Scenario }) {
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
          {flights.map(({ carrier, limit, source }) => (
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
  const [dismissed, setDismissed] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const thread = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLButtonElement>(null);
  // Both scripted prompts explicitly ask about a replacement.
  const intent = scenario === "fit" ? "find-alternative" : "compare-cost";
  const showAd = !dismissed && eligible(resolved ? [suitcase, backpack] : [suitcase], offer.size, intent);

  function open(panel: Panel) {
    setPanel(panel);
    trackEvent(panelEvents[panel]);
  }

  function resetConversation() {
    setResolved(false);
    setShowingMine(false);
    setTrips(1);
    thread.current?.scrollTo(0, 0);
  }

  function choose(next: Scenario) {
    if (next === scenario) return;
    resetConversation();
    setScenario(next);
    trackEvent(next === "fit" ? "ads_demo_fit" : "ads_demo_cost");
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
      <Rationale scenario={scenario} onChoose={choose} showingMine={showingMine} trips={trips} resolved={resolved} dismissed={dismissed} />
      <div ref={thread} className={styles.thread} role="region" aria-label="Travel conversation" tabIndex={0}>
        <div className={styles.column}>
          <p className={styles.bubble}>
            {scenario === "fit" ? (
              <>American out, Breeze back. Is my <span className={styles.size}>{dimensions(suitcase)}</span> roller a free personal item on both? If not, what size should I buy?</>
            ) : (
              <>My <span className={styles.size}>{dimensions(suitcase)}</span> bag flies free on American. If Breeze charges {usd(returnFee)} to bring it home, should I buy a smaller one?</>
            )}
          </p>
          <Answer scenario={scenario} />
          {showAd && (
            <aside aria-label={"Sponsored by " + offer.brand} className={styles.ad}>
              <div className={styles.adTop}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="24" height="24" rx="7" fill="#1a2b43"/>
                  <path d="M3 17 10 6l4.4 7-2.5 4L10 13l-2.4 4Z" fill="#fff"/>
                  <path d="m13 17 4-7 4 7Z" fill="#ff8846"/>
                </svg>
                <strong>{offer.brand}</strong>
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
                  {showingMine ? "Show Atlas Mini" : "Compare my bag"}
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3.5 8h17L16 3.5M20.5 16h-17L8 20.5" />
                  </svg>
                </button>}
                <div className={styles.productInfo}>
                  <img width="34" height="45" src={caseArt.atlas} alt="" />
                  <div>
                    <h2>{offer.name} <span>·</span> {usd(offer.price)}</h2>
                    {scenario === "fit" ? (
                      <button className={styles.view} onClick={() => open("product")} aria-haspopup="dialog">
                        View product <span aria-hidden="true">›</span>
                      </button>
                    ) : <p>{dimensions(offer.size)}</p>}
                  </div>
                </div>
              </div>
              {scenario === "cost" ? (
                <CostComparison trips={trips} onSelect={selectTrips} />
              ) : (
                <div className={styles.compare} aria-live="polite" aria-atomic="true">
                  <p className={styles.checking}>
                    <strong>{showingMine ? "Your suitcase" : offer.name}</strong> · {dimensions(showingMine ? suitcase : offer.size)}
                  </p>
                  <div className={styles.pair}>
                    {flights.map(flight => <Comparison key={flight.carrier} flight={flight} showingMine={showingMine} />)}
                  </div>
                </div>
              )}
            </aside>
          )}
          <div role="status" aria-atomic="true">
            {resolved && <BackpackAnswer scenario={scenario} />}
          </div>
        </div>
      </div>
      <footer className={styles.footer}>
        <button ref={composer} className={styles.composer} data-replay={resolved} onClick={resolved ? replay : send}>
          {resolved ? <><ReplayIcon /> Replay the conversation</> : <>
            <BackpackIcon />
            <strong className={styles.suggestion}>Check my backpack</strong>
            <span className={styles.arrow}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20V4m-7 7 7-7 7 7" />
              </svg>
            </span>
          </>}
        </button>
        <small>Independent prototype by <a href="/">Joscha Koepke</a>{showAd && " · Fictional ad"}</small>
      </footer>
      {panel && <Details panel={panel} scenario={scenario} onClose={() => setPanel(null)} onDismiss={() => {
        setPanel(null);
        setDismissed(true);
        composer.current?.focus({ preventScroll: true });
        trackEvent("ads_demo_dismiss");
      }} />}
    </main>
  );
}
