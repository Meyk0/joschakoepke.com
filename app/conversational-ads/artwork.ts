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

// Front-facing catalog illustrations for the two bookcases.
function shelving(oak: boolean) {
  const wood = oak ? ["#a46638", "#d8a467", "#efc58a", "#9c6232"] : ["#293a47", "#596c79", "#7c929e", "#263641"];
  const books = (x: number, y: number, paints: string[]) => paints.map((paint, i) => {
    const h = [53, 56, 49, 57, 58, 42][i];
    return `<g transform="translate(${x+i*12} ${y-h})">
      <rect width="12" height="${h}" rx="1.7" fill="${paint}"/>
      <path stroke="#fef6da" stroke-width="1.8" opacity=".7" d="M2 6h8 M2 ${h-8}h8"/>
      <rect width="12" height="${h}" fill="url(#shade)"/></g>`;
  }).join("");
  const plank = (y: number) => `<rect y="${y}" width="280" height="12" rx="1" fill="url(#grain)"/>
    <path d="M1 ${y+1}h278" stroke="#fff" opacity=".35"/>`;
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="224" viewBox="0 0 280 224">
    <defs>
      <linearGradient id="grain"><stop stop-color="${wood[0]}"/><stop offset=".04" stop-color="${wood[1]}"/>
      <stop offset=".33" stop-color="${wood[2]}"/><stop offset=".76" stop-color="${wood[1]}"/><stop offset="1" stop-color="${wood[0]}"/></linearGradient>
      <linearGradient id="dark" x2="0" y2="1"><stop stop-color="#170e08" stop-opacity=".61"/><stop offset=".42" stop-color="#22130b" stop-opacity=".18"/><stop offset=".94" stop-color="#22130b" stop-opacity=".07"/><stop offset="1" stop-color="#22130b" stop-opacity=".34"/></linearGradient>
      <linearGradient id="shade"><stop stop-color="#030d12" stop-opacity=".35"/><stop offset=".42" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#0d1723" stop-opacity=".25"/></linearGradient>
      <linearGradient id="clay"><stop stop-color="#bda586"/><stop offset=".32" stop-color="#fff9e7"/><stop offset="1" stop-color="#b0a083"/></linearGradient>
    </defs>
    <path d="M16 187h21l-7 37H18z M243 187h21l-2 37h-12z" fill="${wood[3]}"/>
    <rect y="3" width="280" height="193" rx="3" fill="url(#grain)"/>
    <rect x="12" y="10" width="256" height="176" fill="${wood[1]}"/>
    <rect x="12" y="10" width="256" height="82" fill="url(#dark)"/>
    <rect x="12" y="102" width="256" height="82" fill="url(#dark)"/>
    <path fill="${wood[0]}" d="M12 12h6v172h-6z M262 12h6v172h-6z"/>
    ${books(26,92,["#cf7249","#29585e","#e5ce9a","#f7ecd2","#344759"])}
    <path fill="#faf0de" d="M90 37l13-4 15 55-13 4z"/>
    <path d="M173 64q13-7 13-18V37h22v9q1 11 13 18c7 8 3 23-6 28h-36q-13-10-6-28z" fill="url(#clay)"/>
    <path d="M196 38q-3-16-14-19 1 13 14 13m0-2q6-15 17-12-4 10-17 12" fill="#495f47"/>
    <rect x="29" y="135" width="93" height="49" rx="6" fill="#c89a67"/>
    <path stroke="#8c5e3c" d="M30 141h91m-91 8h91m-91 8h91m-91 8h91m-91 8h91m-91 8h91" stroke-width="3" opacity=".48"/>
    <rect x="62" y="143" width="24" height="8" rx="4" fill="#513725"/>
    ${books(175,184,["#324553","#f1e9d1","#6c8b80","#e1b85d","#eff2e6","#995443"])}
    ${plank(0)}${plank(92)}${plank(184)}
  </svg>`;
  return "data:image/svg+xml;base64," + btoa(source);
}

export const shelfArt = { linden: shelving(true), original: shelving(false) };
