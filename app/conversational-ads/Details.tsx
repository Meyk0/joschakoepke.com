import { useEffect, useRef } from "react";
import { flights } from "./fit";
import styles from "./demo.module.css";

export type Panel = "design" | "ad";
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
          <h2 id="panel-title">{panel === "ad" ? "About this ad" : "Behind the design"}</h2>
          <button className={styles.icon} onClick={close} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12m0-12L4 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
          </button>
        </div>
        {panel === "ad" ? (
          <>
            <h3>Why this ad?</h3>
            <p>You asked for an alternative if your suitcase was too big. It exceeds Ryanair’s limit by 5 cm in height and 6 cm in width. The Atlas Mini meets both airlines’ published size limits.</p>
            <h3>What does Atlas Travel see?</h3>
            <p>Nothing. This guided demo checks dimensions in your browser. The advertiser, product and price are fictional. No chat text or measurements go to an advertiser.</p>
            <h3>Does the ad affect the answer?</h3>
            <p>No. The answer uses only the trip and your own bags. You can dismiss this ad and keep the same advice.</p>
          </>
        ) : (
          <>
            <p className={styles.intro}>What if an ad could prove it solves your problem?</p>
            <p>This independent prototype explores a sponsored interaction inside a conversation. The trip is scripted. The size comparisons are calculated in your browser.</p>
            <h3>Answer the question first</h3>
            <p>The assistant gives the same advice with or without a sponsor, including the option to take a bag you already own.</p>
            <h3>Let people check the claim</h3>
            <p>The two flights set the constraints. Try the advertised suitcase to see it against both limits at the same scale. You can switch back, inspect the match or dismiss the ad.</p>
            <h3>Know when to stop</h3>
            <p>Send the backpack follow-up. Once you have a bag that fits, the reason to show the ad disappears.</p>
            <h3>How I’d test it</h3>
            <p>Randomly show eligible travelers this interaction, a static ad for the same bag or no ad. Measure how often they choose a suitable bag, including one they own. Compare incremental orders kept after returns, unnecessary purchases and reported trust across groups.</p>
          </>
        )}
        <div className={styles.notes}>
          <p>Free underseat allowances checked December 14, 2026. Measurements include handles and wheels. Size alone doesn’t guarantee boarding.</p>
          <div className={styles.links}>
            {flights.map(flight => (
              <a key={flight.carrier} href={flight.source} target="_blank" rel="noopener noreferrer">
                {flight.carrier} policy ↗
              </a>
            ))}
          </div>
        </div>
        {panel === "ad" && (
          <button className={styles.dismiss} onClick={() => { ref.current?.close(); onDismiss(); }}>Dismiss ad</button>
        )}
      </div>
    </dialog>
  );
}
