import { useEffect, useRef } from "react";
import { dimensions, flights } from "./fit";
import { offer, returnFee, type Scenario, usd } from "./scenario";
import { caseArt } from "./artwork";
import styles from "./demo.module.css";

const titles = { design: "Behind the design", ad: "About this ad", product: "Product preview" };
export type Panel = keyof typeof titles;

function ProductPreview() {
  return (
    <>
      <div className={styles.showcase}>
        <img src={caseArt.atlas} alt="Orange hard-shell suitcase with wheels" width="112" height="149" />
        <div>
          <p>{offer.brand} · Sponsored</p>
          <h3>{offer.name}</h3>
          <strong>{usd(offer.price)}</strong>
        </div>
      </div>
      <h3>Exterior dimensions</h3>
      <p>{dimensions(offer.size)}, including the handle and wheels. It meets both airlines’ underseat size limits.</p>
      <h3>What would happen here?</h3>
      <p>In a live ad, you’d go to this bag on the retailer’s site. Atlas Travel and its product are fictional. This preview stays on the page. No chat details go to a retailer.</p>
    </>
  );
}

function DesignNotes() {
  return (
    <>
      <p className={styles.intro}>One product listing can answer two very different questions.</p>
      <p>Ask about fit and the ad checks three dimensions against two airlines’ limits. Ask about value and it compares a one-time purchase with repeated fees. It can even show you when to skip the purchase.</p>
      <p>This is a guided simulation. Your browser runs both comparisons using a fictional product. The example assumes one {usd(returnFee)} carry-on fee on the Breeze flight home each trip, and none on American. Actual fees vary by fare and flight.</p>
      <h3>When does an ad belong?</h3>
      <p>A baggage policy question alone shouldn’t trigger an ad. Here the traveler asks about buying an alternative. Once their own packed backpack fits, the reason to show the ad is gone.</p>
      <details>
        <summary>How the format could scale</summary>
        <p>A retailer supplies verified dimensions, current price, availability and a product link. The platform picks a reusable comparison based on the traveler’s question. The retailer never needs the chat or a custom app.</p>
        <p>The platform would check the data and run the math. If the limits are unknown or the product fails a check, it should skip the ad.</p>
        <ul className={styles.examples}>
          <li><strong>Furniture</strong> Compare a boxed sofa with a doorway.</li>
          <li><strong>Electronics</strong> Check charger compatibility with a laptop.</li>
          <li><strong>Hotels</strong> Compare travel times to stops on an itinerary.</li>
        </ul>
      </details>
      <details>
        <summary>What the advertiser pays for</summary>
        <p>I’d charge for a verified visit to the retailer’s product page. Checking a fit, comparing costs and replaying the conversation would be free. This prototype only opens a local product preview.</p>
      </details>
      <details>
        <summary>How I’d test it</summary>
        <p>Randomly assign eligible travelers to this comparison, a static ad for the same bag or no ad. Measure suitable bag choices, unnecessary purchases and trust in each group.</p>
        <p>Compare orders kept after returns per eligible traveler using consented purchase data across all three groups. Clicks alone can’t tell us which sales the ad caused.</p>
      </details>
    </>
  );
}
export function Details({ panel, scenario, onClose, onDismiss }: {
  panel: Panel;
  scenario: Scenario;
  onClose: () => void;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function close() {
    // Close while still connected so the browser can restore keyboard focus.
    ref.current?.close();
    onClose();
  }

  return (
    <dialog ref={ref} aria-labelledby="panel-title" className={styles.dialog}
      onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 id="panel-title">{titles[panel]}</h2>
          <button className={styles.icon} onClick={close} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12m0-12L4 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
          </button>
        </div>
        {panel === "ad" && (
          <>
            <h3>Why this ad?</h3>
            {scenario === "fit" ?
              <p>You asked for a bag that fits both flights. Your suitcase exceeds Breeze’s limit. The Atlas Mini meets both limits.</p> :
              <p>You asked whether a smaller bag would save money. The Atlas Mini fits both flights. The comparison uses your example of {usd(returnFee)} per flight home.</p>}
            <button className={styles.dismiss} onClick={() => { ref.current?.close(); onDismiss(); }}>Dismiss ad</button>
            <h3>What does Atlas Travel see?</h3>
            <p>Nothing. The sponsor, product and price are fictional. Both comparisons run in your browser.</p>
            <h3>Does the ad affect the answer?</h3>
            <p>No. The answer uses only the trip details and the bags you own. Dismissing the ad leaves the answer unchanged.</p>
          </>
        )}
        {panel === "design" && <DesignNotes />}
        {panel === "product" && <ProductPreview />}
        {panel !== "product" && <div className={styles.notes}>
          <p>US personal item limits checked December 14, 2026. Include handles and wheels. The bag must also fit under the seat.</p>
          <div className={styles.links}>
            {flights.map(flight => (
              <a key={flight.carrier} href={flight.source} target="_blank" rel="noopener noreferrer">
                {flight.carrier} policy ↗
              </a>
            ))}
            <a href="https://www.flybreeze.com/support?a=Our-Bundle-Options---id--n5VERvdbTUGFLiW8w2HcHw" target="_blank" rel="noopener noreferrer">Fare options ↗</a>
          </div>
        </div>}
      </div>
    </dialog>
  );
}
