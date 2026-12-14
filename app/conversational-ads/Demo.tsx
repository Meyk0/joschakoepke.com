"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { caseArt } from "./artwork";
import Comparison from "./Comparison";
import { Details, type Panel } from "./Details";
import { atlas, backpack, dimensions, eligible, fits, flights, limitForBoth, suitcase } from "./fit";
import styles from "./demo.module.css";

const followUp = `Actually, I have a backpack that’s ${dimensions(backpack)}.`;
const sharedLimit = limitForBoth(flights);

function ReplayIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 5v5.5H9" /><path d="M3.5 10.5a8.5 8.5 0 1 1 1.3 6.2" />
  </svg>;
}

function Answer() {
  return (
    <div className={styles.answer}>
      <p>Your suitcase fits <a href={flights[0].source} target="_blank" rel="noopener noreferrer">easyJet’s limit</a>, but it’s <strong>5 cm too tall and 6 cm too wide</strong> for <a href={flights[1].source} target="_blank" rel="noopener noreferrer">Ryanair</a>.</p>
      <p>For both flights, go with <strong className={styles.size}>{dimensions(sharedLimit)}</strong> or smaller. If you already have a small backpack, check that first.</p>
    </div>
  );
}

export default function Demo() {
  const [trying, setTrying] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const thread = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLButtonElement>(null);
  const showAd = !dismissed && eligible(resolved ? [suitcase, backpack] : [suitcase], atlas);

  function open(panel: Panel) {
    setPanel(panel);
    trackEvent(panel === "ad" ? "ads_demo_about" : "ads_demo_design");
  }

  function replay() {
    setResolved(false);
    setTrying(false);
    setDismissed(false);
    thread.current?.scrollTo(0, 0);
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
      <div ref={thread} className={styles.thread} role="region" aria-label="Travel conversation" tabIndex={0}>
        <div className={styles.column}>
          <p className={styles.bubble}>
            I’m flying to Barcelona with easyJet and back with Ryanair. Will my <span className={styles.size}>{dimensions(suitcase)}</span> suitcase fit as a free underseat bag? If not, what would?
          </p>
          <Answer />
          {showAd && (
            <aside aria-label="Sponsored by Atlas Travel" className={styles.ad}>
              <div className={styles.adTop}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="24" height="24" rx="7" fill="#1a2b43"/>
                  <path d="M3 17 10 6l4.4 7-2.5 4L10 13l-2.4 4Z" fill="#fff"/>
                  <path d="m13 17 4-7 4 7Z" fill="#ff8846"/>
                </svg>
                <strong>Atlas Travel</strong>
                <span>·</span> Sponsored
                <button className={styles.icon} onClick={() => open("ad")} aria-label="About this ad" aria-haspopup="dialog" title="About this ad">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true">
                    {[5, 11, 17].map(cx => <circle key={cx} cx={cx} cy="11" r="1.55" />)}
                  </svg>
                </button>
              </div>
              <h2>One bag for both flights</h2>
              <div className={styles.compare} aria-live="polite" aria-atomic="true">
                <p className={styles.checking}>
                  {trying ? <><strong>Atlas Mini</strong> · {dimensions(atlas)}</> :
                    <><strong>Your suitcase</strong> · {dimensions(suitcase)}</>}
                </p>
                <div className={styles.pair}>
                  {flights.map(flight => <Comparison key={flight.carrier} flight={flight} trying={trying} />)}
                </div>
              </div>
              <div className={styles.product}>
                <img width="34" height="45" src={caseArt.atlas} alt="" />
                <div>
                  <strong>Atlas Mini 24L <span>·</span> £39</strong>
                  <p aria-live="polite">{trying ? "Meets both published size limits." : dimensions(atlas)}</p>
                </div>
                <button className={styles.try} data-trying={trying} onClick={() => {
                  setTrying(!trying);
                  trackEvent(trying ? "ads_demo_restore" : "ads_demo_try");
                }}>
                  {trying ? "Compare my bag" : "Try the Atlas Mini"}
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3.5 8h17L16 3.5M20.5 16h-17L8 20.5" />
                  </svg>
                </button>
              </div>
            </aside>
          )}
          <div role="status" aria-atomic="true">
            {resolved && (
              <div className={styles.resolution}>
                <p className={styles.bubble}>{followUp}</p>
                <p className={styles.answer}>
                  {fits(backpack, sharedLimit) && <><strong>That works for both flights.</strong> Your backpack is within both airlines’ size limits. I’d take the one you already own.</>}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className={styles.footer}>
        <button ref={composer} className={styles.composer} data-replay={resolved} onClick={resolved ? replay : send}>
          {resolved ? <><ReplayIcon /> Replay the conversation</> : <>
            <span>{followUp}</span>
            <span className={styles.arrow}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20V4m-7 7 7-7 7 7" />
              </svg>
            </span>
          </>}
        </button>
        <small>Independent prototype by <a href="/">Joscha Koepke</a>{!resolved && !dismissed && " · Fictional sponsor"}</small>
      </footer>
      {panel && <Details panel={panel} onClose={() => setPanel(null)} onDismiss={() => {
        setPanel(null);
        setDismissed(true);
        composer.current?.focus({ preventScroll: true });
        trackEvent("ads_demo_dismiss");
      }} />}
    </main>
  );
}
