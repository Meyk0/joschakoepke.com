// Orthographic artwork. The outermost edges (including the feet) span the
// viewBox, so the same asset works at any scale in the comparison and preview.
function suitcaseArtwork(mini: boolean) {
  const paint = mini
    ? ["#8f2e0d", "#e75b17", "#ff9852", "#ff762a", "#eb5716", "#c44211", "#7c2f14"]
    : ["#162031", "#39495e", "#677992", "#495972", "#394861", "#29374e", "#152035"];
  const ribs = mini ? 6 : 7;
  const width = mini ? 150 : 180;
  const height = mini ? 200 : 225;
  const center = width / 2;
  const relief = Array.from({ length: ribs }, (_, index) => {
    const x = center + (index - (ribs - 1) / 2) * 20;
    return `<rect x="${x - 6}" y="25" width="12" height="${height - 57}" rx="6" fill="url(#rib)"/>
      <rect x="${x - 4.2}" y="26.2" width="8" height="${height - 59.5}" rx="4" fill="url(#glint)"/>`;
  }).join("");
  const wheels = [20, width - 20].map(x => `
    <g transform="translate(${x} ${height})">
      <rect x="-11" y="-24" width="22" height="13" rx="5" fill="url(#rubber)"/>
      <rect x="-5" y="-14" width="10" height="9" rx="3" fill="url(#steel)"/>
      <rect x="-8" y="-13" width="16" height="13" rx="4" fill="url(#rubber)"/>
      <path d="M-2 -12V0 M3 -12V0" stroke="#080e17" stroke-width="1.6"/>
    </g>`).join("");
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="shell">${paint.map((color, i) =>
        `<stop offset="${[0, 0.04, 0.14, 0.37, 0.74, 0.96, 1][i]}" stop-color="${color}"/>`).join("")}</linearGradient>
      <linearGradient id="rubber">
        <stop stop-color="#080d14"/><stop offset=".25" stop-color="#3c4350"/>
        <stop offset=".58" stop-color="#171d26"/><stop offset=".8" stop-color="#373d48"/><stop offset="1" stop-color="#080c13"/>
      </linearGradient>
      <linearGradient id="steel">
        <stop stop-color="#555a64"/><stop offset=".23" stop-color="#eee"/><stop offset=".5" stop-color="#aaaeb4"/><stop offset="1" stop-color="#484f5c"/>
      </linearGradient>
      <linearGradient id="rib">
        <stop stop-color="#fff" stop-opacity=".32"/><stop offset=".2" stop-color="#fff" stop-opacity=".02"/>
        <stop offset=".52" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#100d16" stop-opacity=".36"/>
        <stop offset="1" stop-color="#fff" stop-opacity=".15"/>
      </linearGradient>
      <linearGradient id="glint" x2="0" y2="1">
        <stop stop-color="#fff" stop-opacity=".5"/><stop offset=".022" stop-color="#fff" stop-opacity=".07"/>
        <stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/>
      </linearGradient>
      <linearGradient id="edge" x2="0" y2="1">
        <stop stop-color="#fff" stop-opacity=".68"/><stop offset=".035" stop-color="#fff" stop-opacity=".12"/>
        <stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".87" stop-color="#000" stop-opacity=".07"/>
        <stop offset=".98" stop-color="#120e1a" stop-opacity=".36"/><stop offset="1" stop-color="#000" stop-opacity=".68"/>
      </linearGradient>
    </defs>
    ${wheels}
    <g transform="translate(${center} 0)">
      <rect x="-33" y="5" width="66" height="9" rx="4" fill="url(#rubber)"/>
      <path d="M-25 11V6Q-25 2  -20 2H20Q25 2 25 6V11" fill="none" stroke="#171b22" stroke-width="4"/>
      <rect x="-22" y="0.5" width="44" height="5" rx="2.5" fill="#303644"/>
      <path d="M-21 1.4H21" stroke="#717887"/>
    </g>
    <rect y="9" width="${width}" height="${height - 26}" rx="19" fill="url(#shell)"/>
    <rect x="2" y="11" width="${width - 4}" height="${height - 30}" rx="17" fill="none" stroke="#150d13" stroke-opacity=".45" stroke-width="2"/>
    <rect x="5" y="13" width="${width - 10}" height="${height - 35}" rx="15" fill="url(#shell)" stroke="white" stroke-opacity=".27"/>
    ${relief}
    <rect y="9" width="${width}" height="${height - 26}" rx="19" fill="url(#edge)"/>
    <g transform="translate(${center} 43)">
      <rect x="-16" y="-5" width="32" height="12" rx="2" fill="#14191e" opacity=".45"/>
      <rect x="-15" y="-5" width="30" height="10" rx="2" fill="${mini ? "#272322" : "url(#steel)"}"/>
      ${mini ? '<path d="M-7 3L-2 -3L1 1L4 -2L8 3Z" fill="#faf7f2"/>' : '<rect x="-10" y="-.8" width="20" height="1.6" fill="#4a535c"/>'}
    </g>
    <rect x="${width - 3}" y="54" width="3" height="26" rx="1.5" fill="url(#rubber)"/>
    <rect x="${width - 3}" y="57" width="2" height="11" rx="1" fill="url(#steel)"/>
  </svg>`;
  return "data:image/svg+xml;base64," + btoa(source);
}

export const caseArt = { original: suitcaseArtwork(false), atlas: suitcaseArtwork(true) };
