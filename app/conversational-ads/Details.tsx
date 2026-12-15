import { useEffect, useRef } from "react";
import { backpack, dimensions, flights } from "./fit";
import { comparisonFor, returnFee, type Placement, type Trips, usd } from "./scenario";
import styles from "./demo.module.css";

const titles = { design: "Behind the design", inputs: "Format inputs", ad: "About this ad", product: "Product preview" };
export type Panel = keyof typeof titles;

function ProductPreview({ placement }: { placement: Placement }) {
  const { listing } = placement;
  return (
    <>
      <div className={styles.showcase}>
        <img src={listing.image} alt={listing.alt} width="112" height="149" />
        <div>
          <p>{listing.brand} · Sponsored</p>
          <h3>{listing.name}</h3>
          <strong>{usd(listing.price)}</strong>
        </div>
      </div>
      <h3>{placement.scenario === "shelf" ? "Assembled footprint" : "Exterior dimensions"}</h3>
      <p>{dimensions(listing.size)}. {listing.measuredAs}.</p>
      <h3>What would happen here?</h3>
      <p>In a live ad, you’d go to this item on the retailer’s site. The brand and listing are fictional. This preview stays on the page. No chat details go to a retailer.</p>
    </>
  );
}

type Inputs = {
  placement: Placement;
  trips: Trips;
  onOmitDepth: (omit: boolean) => void;
};

function FormatInputs({ placement, trips, onOmitDepth }: Inputs) {
  const { scenario, listing, limits, owned, resolved, result, omitDepth, format } = placement;
  const decision = {
    eligible: scenario === "cost" ? comparisonFor(trips, listing.price).verdict : scenario === "shelf"
      ? "The assembled footprint fits within both measurements. Height and delivery access are outside this check."
      : "All three exterior dimensions meet both airlines’ personal item limits.",
    incomplete: "Depth is missing. Both the fit check and any savings claim require a verified fit.",
    "already-owned": "The shopper’s own backpack meets both limits. There’s no remaining need for a replacement.",
    "too-large": "The revised measurement rules out this listing. The product is wider than the opening.",
    dismissed: "The shopper dismissed the ad. Replay the conversation to reset that choice.",
    "no-intent": "A policy question alone doesn’t justify an ad.",
  }[result];
  return (
    <>
      <p>These sample inputs drive the live comparison. The seller supplies a listing and never receives the chat.</p>
      <div className={styles.inputs}>
        <div>
          <h3>Seller listing</h3>
          <p>{listing.name} · {usd(listing.price)}</p>
          <p>{omitDepth ? listing.size.slice(0, -1).join(" × ") + " × ? in" : dimensions(listing.size)} · {scenario === "shelf" ? "assembled footprint" : "exterior, wheels included"}</p>
        </div>
        <div>
          <h3>Shopper’s question</h3>
          <p>{scenario === "shelf" ? "Find a narrower shelf" : scenario === "cost" ? "Compare buying with paying fees" : "Find a smaller bag"}</p>
          <p>{owned.name} · {dimensions(owned.size)}</p>
          {scenario === "shelf" && <p>Measured nook · {dimensions(limits[0].limit)}</p>}
          {scenario === "cost" && <p>Suitcase fee · {usd(returnFee)} × {trips} {trips === 1 ? "trip" : "trips"} = {usd(trips * returnFee)}</p>}
          {scenario !== "shelf" && resolved && <p>Packed backpack · {dimensions(backpack)}</p>}
          {scenario === "cost" && resolved && <p>Backpack fee · $0</p>}
        </div>
        {scenario !== "shelf" && <div>
          <h3>Airline policies</h3>
          {limits.map(item => <p key={item.label}>{item.label} · {dimensions(item.limit)}</p>)}
        </div>}
      </div>
      <label className={styles.omit}>
        <input type="checkbox" checked={omitDepth} onChange={e => onOmitDepth(e.currentTarget.checked)} />
        Omit product depth
      </label>
      <div className={styles.decision} aria-live="polite" aria-atomic="true">
        <strong>{result === "eligible" ? format : "No ad"}</strong>
        <p>{decision}</p>
      </div>
      <p className={styles.caption}>This guided demo uses scripted questions and local calculations. Switching conversations or replaying restores the sample data.</p>
    </>
  );
}

function DesignNotes() {
  return (
    <>
      <p className={styles.intro}>When does an interactive ad earn the extra space?</p>
      <p>A shopper can compare a listing with something they own, or change the number of trips to see when buying costs less. Each answer stands on its own if the ad disappears.</p>
      <p>Try <strong>Shelf fit</strong> to reuse the bag’s fit check with another seller. Try <strong>Bag cost</strong> to reuse the original listing with a different question. In <strong>See inputs</strong>, omit a required measurement.</p>
      <details>
        <summary>How the format could scale</summary>
        <p>A catalog supplies verified dimensions, price, image and availability. A model could identify the question and relevant constraints, then choose from tested components. Code checks the measurements and calculates the totals.</p>
        <p>The illustrations here are custom. If a product photo is angled or cropped, I’d draw a simple outline to scale and keep the photo in the listing.</p>
        <p>The same fit check can use three exterior dimensions for luggage or two for floor space. A missing value, unreliable source or failed check should block the claim. A policy question alone shouldn’t trigger an ad.</p>
      </details>
      <details>
        <summary>What the advertiser pays for</summary>
        <p>I’d charge for a verified visit to the retailer’s product page. Comparing options, changing inputs and replaying the conversation would be free. No seller receives the conversation.</p>
      </details>
      <details>
        <summary>How I’d test it</summary>
        <p>First, measure how often shopping requests have complete, current product and context data. Count requests that never produce an impression, too.</p>
        <p>Randomly assign eligible shoppers to an interactive comparison, a static card with the same product and fit facts, or no ad. Keep the answer identical. Apply the same removal rules to both ad formats.</p>
        <p>Measure how often shoppers choose a suitable option, including keeping what they own. Check trust and incorrect fit claims. Compare orders kept after returns per eligible shopper using comparable, consented data across all groups.</p>
        <p>If the interaction doesn’t improve decisions over the static card, keep the smaller card.</p>
      </details>
      <details>
        <summary>What’s simulated?</summary>
        <p>This is an independent prototype. The conversations, products and prices are fictional. No live model selects an ad. Your browser runs the comparisons. The example assumes a {usd(returnFee)} carry-on fee on each flight home and none on the outbound flight. Actual fees vary.</p>
      </details>
    </>
  );
}
export function Details({ panel, placement, trips, onOmitDepth, onClose, onDismiss }: Inputs & {
  panel: Panel;
  onClose: () => void;
  onDismiss: () => void;
}) {
  const { scenario, listing } = placement;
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
            {scenario === "shelf" ?
              <p>You asked about buying a narrower shelf. The listing’s assembled width and depth fit the stated floor space. The check doesn’t cover height or delivery access.</p> :
              scenario === "fit" ?
              <p>You asked for a bag that fits both flights. Your suitcase exceeds Breeze’s limit. The Atlas Mini meets both limits.</p> :
              <p>You asked whether a smaller bag would save money. The Atlas Mini fits both flights. The comparison uses your example of {usd(returnFee)} per flight home.</p>}
            <button className={styles.dismiss} onClick={() => { ref.current?.close(); onDismiss(); }}>Dismiss ad</button>
            <h3>What does {listing.brand} see?</h3>
            <p>Nothing. The sponsor, product and price are fictional. All comparisons run in your browser.</p>
            <h3>Does the ad affect the answer?</h3>
            <p>No. The answer uses only the details you provide and any relevant policies. Dismissing the ad leaves the answer unchanged.</p>
          </>
        )}
        {panel === "design" && <DesignNotes />}
        {panel === "product" && <ProductPreview placement={placement} />}
        {panel === "inputs" && <FormatInputs placement={placement} trips={trips} onOmitDepth={onOmitDepth} />}
        {(panel === "design" || (panel === "ad" && scenario !== "shelf")) && <div className={styles.notes}>
          <p>US personal item limits checked December 14, 2026. Include handles and wheels. The bag must also fit under the seat.</p>
          <div className={styles.links}>
            {flights.map(flight => (
              <a key={flight.label} href={flight.source} target="_blank" rel="noopener noreferrer">
                {flight.label} policy ↗
              </a>
            ))}
            <a href="https://www.flybreeze.com/support?a=Our-Bundle-Options---id--n5VERvdbTUGFLiW8w2HcHw" target="_blank" rel="noopener noreferrer">Fare options ↗</a>
          </div>
        </div>}
      </div>
    </dialog>
  );
}
