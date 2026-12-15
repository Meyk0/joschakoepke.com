import { dimensions, fits, margins, type Limit, type Measurements } from "./fit";
import type { Placement } from "./scenario";
import styles from "./demo.module.css";

function widthOf(size: Measurements) {
  return size[size.length - 2];
}

function clearance(value: number) {
  if (value === 0) return "Exact fit";
  return Math.abs(value) + (value > 0 ? " in left" : " in over");
}

// A single scale across all targets and both products. The outline represents
// the front view. Floor-space checks only draw width guides, never a height limit.
function Frame({ limit, listing, owned, showingMine, scale, index }: {
  limit: Limit;
  listing: Placement["listing"];
  owned: Placement["owned"];
  showingMine: boolean;
  scale: number;
  index: number;
}) {
  const selected = showingMine ? owned : listing;
  const ok = fits(selected.size, limit.limit);
  const differences = margins(selected.size, limit.limit)!;
  const footprint = limit.limit.length === 2;
  const height = footprint ? scale * .92 : limit.limit[0];
  const width = widthOf(limit.limit);
  const outline = footprint
    ? `M${-width / 2} 0v${-height} M${width / 2} 0v${-height}`
    : `M${-width / 2} 0v${-height}h${width}v${height}Z`;
  const artHeight = (size: Measurements) => size.length === 3 ? size[0] : widthOf(size) * .8;
  const imageProps = (size: Measurements) => ({
    x: -widthOf(size) / 2, y: -artHeight(size), width: widthOf(size), height: artHeight(size),
    preserveAspectRatio: "none",
  });
  const axis = ["Width", "Depth"];
  const pattern = "over-" + index;
  const clip = (size: Measurements) => {
    const w = widthOf(size), h = artHeight(size);
    return `M${-w / 2} ${-h}h${w}v${h}h${-w}Z M${-width / 2} ${-height}h${width}v${height}h${-width}Z`;
  };

  return (
    <div className={styles.flight} data-fits={ok} data-mine={showingMine} data-floor={footprint}>
      <div className={styles.carrier}>{limit.label} <span>· {limit.detail}</span></div>
      <div className={styles.measurement}>{dimensions(limit.limit)}</div>
      <svg className={styles.drawing} viewBox={[-scale * .66, -scale * 1.1, scale * 1.32, scale * 1.22].join(" ")} aria-hidden="true">
        <defs>
          <radialGradient id={"floor-" + index}>
            <stop stopOpacity=".28" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
          <pattern id={pattern} width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="1" height="1" fill="#ff5146" fillOpacity=".36" />
            <path d="M0 0V1" stroke="#ffafa6" strokeWidth=".35" />
          </pattern>
          <clipPath id={"crop-" + index}><rect {...imageProps(owned.size)} /></clipPath>
        </defs>
        <ellipse cx="0" cy=".2" rx={scale * .54} ry={scale * .07} fill={`url(#floor-${index})`} />
        <g className={styles.original}>
          <image href={owned.image} {...imageProps(owned.size)} />
          {!fits(owned.size, limit.limit) && (
            <path clipPath={`url(#crop-${index})`} fill={`url(#${pattern})`} fillRule="evenodd" d={clip(owned.size)} />
          )}
        </g>
        <image className={styles.mini} href={listing.image} {...imageProps(listing.size)} />
        <path d={outline}
          fill="none" className={styles.outline} strokeWidth="1.7" vectorEffect="non-scaling-stroke" strokeDasharray="4 3" />
      </svg>
      {footprint && (
        <div className={styles.margins}>
          {differences.map((difference, i) => (
            <div key={axis[i]} data-fits={difference >= 0}>
              <span>{axis[i]}</span><strong>{clearance(difference)}</strong>
            </div>
          ))}
        </div>
      )}
      <Verdict ok={ok} />
    </div>
  );
}

export default function Comparison({ placement, showingMine }: { placement: Placement; showingMine: boolean }) {
  const { listing, owned, limits } = placement;
  const selected = showingMine ? owned : listing;
  const scale = Math.max(...[listing.size, owned.size, ...limits.map(item => item.limit)].flat());
  return (
    <div className={styles.compare} aria-live="polite" aria-atomic="true">
      <p className={styles.checking}>
        <strong>{selected.name}</strong> · {dimensions(selected.size)}{selected.size.length === 2 && " footprint"}
      </p>
      <div className={styles.pair} style={{ gridTemplateColumns: `repeat(${limits.length}, minmax(0, 1fr))` }}>
        {limits.map((limit, index) => (
          <Frame key={limit.label} limit={limit} listing={listing} owned={owned} showingMine={showingMine} scale={scale} index={index} />
        ))}
      </div>
    </div>
  );
}

export function Verdict({ ok }: { ok: boolean }) {
  return (
    <span className={styles.badge} data-fits={ok}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7.5" fill="currentColor" />
        <path d={ok ? "M4.5 8l2.3 2.3 4.7-4.7" : "M5.5 5.5l5 5m0-5-5 5"} stroke="white" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      {ok ? "Fits" : "Too large"}
    </span>
  );
}
