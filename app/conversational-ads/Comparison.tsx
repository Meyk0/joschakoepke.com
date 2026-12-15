import { caseArt } from "./artwork";
import { atlas, dimensions, fits, suitcase, type Flight } from "./fit";
import styles from "./demo.module.css";

export default function Comparison({ flight, trying }: { flight: Flight; trying: boolean }) {
  const { carrier, leg, limit } = flight;
  const ok = fits(trying ? atlas : suitcase, limit);
  const [height, width] = limit;
  // One coordinate unit is one centimetre. Align each bag to the floor.
  // Both cases have the same 20 cm depth, also checked by fits().
  const pattern = "over-" + carrier;
  const over = !fits(suitcase, limit);

  return (
    <div className={styles.flight} data-fits={ok} data-trying={trying}>
      <div className={styles.carrier}>{carrier} <span>· {leg}</span></div>
      <div className={styles.measurement}>{dimensions(limit)}</div>
      <svg className={styles.drawing} viewBox="-31 -50 62 56" aria-hidden="true">
        <defs>
          <radialGradient id={"floor-" + carrier}>
            <stop stopOpacity=".28" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
          <pattern id={pattern} width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2.6" height="2.6" fill="#ff5146" fillOpacity=".36" />
            <path d="M0 0V2.6" stroke="#ffafa6" strokeWidth=".9" />
          </pattern>
        </defs>
        <ellipse cx="0" cy="0.6" rx="24" ry="3.7" fill={`url(#floor-${carrier})`} />
        <g className={styles.original}>
          <image href={caseArt.original} x={-suitcase[1] / 2} y={-suitcase[0]} width={suitcase[1]} height={suitcase[0]} />
          {over && (
            <path fill={`url(#${pattern})`} fillRule="evenodd"
              d={`M${-suitcase[1] / 2} ${-suitcase[0]} h${suitcase[1]} v${suitcase[0]} h${-suitcase[1]}Z M${-width / 2} ${-height}h${width}v${height}h${-width}Z`} />
          )}
        </g>
        <image className={styles.mini} href={caseArt.atlas} x={-atlas[1] / 2} y={-atlas[0]} width={atlas[1]} height={atlas[0]} />
        <rect x={-width / 2} y={-height} width={width} height={height} rx="1.6"
          fill="none" className={styles.outline} strokeWidth="1.7" vectorEffect="non-scaling-stroke" strokeDasharray="4 3" />
      </svg>
      <Verdict ok={ok} />
    </div>
  );
}

export function Verdict({ ok }: { ok: boolean }) {
  return (
    <span className={styles.badge} data-fits={ok}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7.5" fill="currentColor" />
        <path d={ok ? "M4.5 8l2.3 2.3 4.7-4.7" : "M5.5 5.5l5 5m0-5-5 5"} stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {ok ? "Fits" : "Too large"}
    </span>
  );
}
