import { useEffect, useRef } from "react";
import { atlas, dimensions, flights } from "./fit";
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
          <p>Atlas Travel · Sponsored</p>
          <h3>Atlas Mini 24L</h3>
          <strong>£39</strong>
        </div>
      </div>
      <h3>Exterior dimensions</h3>
      <p>{dimensions(atlas)}, including the handle and wheels.</p>
      <h3>What would happen here?</h3>
      <p>In a live ad, you’d go to this bag on the retailer’s site. Atlas Travel and its product are fictional. This preview stays on the page. No chat details go to a retailer.</p>
    </>
  );
}

function DesignNotes() {
  return (
    <>
      <p className={styles.intro}>The advertiser supplies the product. The conversation supplies the constraints. The platform builds the comparison.</p>
      <p>In this guided demo, the trip is scripted. Your browser checks all three dimensions against each airline’s limits. The assistant’s advice stays the same if you dismiss the ad.</p>
      <h3>When should the ad disappear?</h3>
      <p>Check the backpack. The advertised bag still fits both flights. What changed is that the traveler already owns one that works. The comparison helps them skip a purchase.</p>
      <details>
        <summary>How the format could scale</summary>
        <p>A retailer supplies verified dimensions, current price, availability and a product link. The platform selects a comparison only when it can verify the match. Missing data or an unsuitable item means no placement.</p>
        <ul className={styles.examples}>
          <li><strong>Furniture</strong> Compare a boxed sofa with a doorway.</li>
          <li><strong>Electronics</strong> Check charger compatibility with a laptop.</li>
          <li><strong>Hotels</strong> Compare travel times to stops on an itinerary.</li>
        </ul>
      </details>
      <details>
        <summary>What the advertiser pays for</summary>
        <p>I’d charge for a verified visit to the retailer’s product page. Checking a fit, switching bags and replaying the conversation would be free. This prototype only opens a local product preview.</p>
      </details>
      <details>
        <summary>How I’d test it</summary>
        <p>Randomly assign eligible travelers to this comparison, a static ad for the same bag or no ad. Measure suitable bag choices, unnecessary purchases and trust in each group.</p>
        <p>Compare orders kept after returns per eligible traveler using consented purchase data across all three groups. Clicks alone can’t tell us which sales the ad caused.</p>
      </details>
    </>
  );
}
export function Details({ panel, onClose, onDismiss }: {
  panel: Panel;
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
            <p>You asked for a bag that fits both flights. Your suitcase exceeds Ryanair’s limit. The Atlas Mini meets both limits.</p>
            <button className={styles.dismiss} onClick={() => { ref.current?.close(); onDismiss(); }}>Dismiss ad</button>
            <h3>What does Atlas Travel see?</h3>
            <p>Nothing. The sponsor, product and price are fictional. The fit check runs in your browser.</p>
            <h3>Does the ad affect the answer?</h3>
            <p>No. The answer depends only on the trip and the bags you own.</p>
          </>
        )}
        {panel === "design" && <DesignNotes />}
        {panel === "product" && <ProductPreview />}
        {panel !== "product" && <div className={styles.notes}>
          <p>Free underseat allowances checked December 14, 2026. Measurements include handles and wheels. Size alone doesn’t guarantee boarding.</p>
          <div className={styles.links}>
            {flights.map(flight => (
              <a key={flight.carrier} href={flight.source} target="_blank" rel="noopener noreferrer">
                {flight.carrier} policy ↗
              </a>
            ))}
          </div>
        </div>}
      </div>
    </dialog>
  );
}
