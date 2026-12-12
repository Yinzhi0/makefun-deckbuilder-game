// Original drawn art: stroke icons, the courier, and every creature are
// inline SVG shapes — no image files, no fonts, no network.
const PATHS = {
  flame: 'M12 2c1 5-4 7-4 11a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5 3 1.5 5 4.5 5 8a8 8 0 1 1-16 0c0-6 6-8 8-14z',
  shield: 'M12 3l7 3v6c0 5-3 7.5-7 9-4-1.5-7-4-7-9V6z',
  leaf: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19c3-6 7-9 11-11',
  arc: 'M4 18a10 10 0 0 1 16-8M17 4l3 6-6-1',
  stamp: 'M9 21h6M12 21v-4M8 17h8a2 2 0 0 0 2-2v-1H6v1a2 2 0 0 0 2 2zM12 14V8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  umbrella: 'M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v6a3 3 0 0 0 6 0',
  cards: 'M8 4h11v14H8zM5 7H4v13h11v-1',
  drop: 'M12 3c3 5 6 8.5 6 12a6 6 0 1 1-12 0c0-3.5 3-7 6-12z',
  wave: 'M2 9c3-3 6-3 9 0s6 3 9 0M2 15c3-3 6-3 9 0s6 3 9 0',
  quill: 'M20 4c-7 0-14 5-15 14l-1 2 2-1C15 18 20 11 20 4zM5 19C8 13 12 9 17 6',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z',
  seal: 'M12 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 15l-2 7 5-3 5 3-2-7',
  storm: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 11 4 4 0 0 1 18 18zM12 15l-2 4h4l-2 4',
  return: 'M9 6L4 11l5 5M4 11h10a6 6 0 0 1 0 12h-3',
  heart: 'M12 20S4 15 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z',
  fan: 'M12 21L5 8a9 9 0 0 1 14 0zM12 21L8 7M12 21V5M12 21l4-14',
  coat: 'M9 4L4 7l2 5 2-1v9h8v-9l2 1 2-5-5-3a3 3 0 0 1-6 0z',
  lantern: 'M9 3h6M10 3v3h4V3M8 6h8l1 12H7zM12 9c1.5 2-1.5 3 0 5 1.5-2-1.5-3 0-5zM8 21h8',
  book: 'M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2zM4 18a2 2 0 0 1 2-2h13',
  phoenix: 'M12 21c-5-3-8-7-8-12 3 1 5 3 6 5-1-4 0-8 4-11 0 4 1 6 3 8 1-2 2-3 4-4 0 7-4 12-9 14z',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9l-2 6-4-2 2-4z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  amulet: 'M7 3l5 7 5-7M12 10l4 5-4 6-4-6z',
  bag: 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2',
  charm: 'M12 3l2.5 5.5L20 10l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-1.5z',
  boot: 'M7 3v10l-3 4v4h13v-4H11V3z',
  sword: 'M5 19L17 7M14 4l6 6-4 1-3-3zM4 15l5 5M3 21l2-2',
  up: 'M12 20V6M6 11l6-6 6 6',
  hex: 'M12 3l8 5v8l-8 5-8-5V8zM12 9v5M12 17.5v.5',
  coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M9.5 9.5c.8-.8 4.2-.8 5 .5M9.5 14.5c.8.8 4.2.8 5-.5',
  moon: 'M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z',
  shop: 'M4 10l1-5h14l1 5a3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-7 0 3.5 3.5 0 0 1-2-1zM5 13v8h14v-8M9 21v-5h6v5',
  question: 'M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.9.3-.9 1.2-.9 2.2M12 17.5v.5M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  skull: 'M12 3a8 8 0 0 1 8 8c0 3-2 4.5-3 6v3H7v-3C6 15.5 4 14 4 11a8 8 0 0 1 8-8zM9 12h.5M14.5 12h.5M10 20v-3M14 20v-3',
  key: 'M14 10a5 5 0 1 0-4.9 6L4 21v-4h4v-4h4l1-1.5A5 5 0 0 0 14 10z',
  deck: 'M7 3h12v16H7zM4 6v15h12',
  check: 'M4 12.5l5 5L20 6.5',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v3',
};
export function icon(name, size = 22, cls = '') {
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name] || PATHS.flame}"/></svg>`;
}
export function courierSvg() {
  return `<svg viewBox="0 0 220 260" class="figure" aria-label="The courier, carrying a living ember in a lantern">
    <ellipse cx="110" cy="246" rx="66" ry="10" fill="#04141c" opacity=".55"/>
    <path d="M62 238 L78 128 Q80 96 110 92 Q140 96 142 128 L158 238 Q110 250 62 238Z" fill="#173f4d"/>
    <path d="M78 128 Q110 142 142 128 L150 238 Q110 248 70 238Z" fill="#1d5064"/>
    <path d="M84 150 L136 150 L142 196 L78 196Z" fill="#7a4a26"/>
    <path d="M84 150 L136 150 L138 168 L82 168Z" fill="#96602f"/>
    <rect x="102" y="158" width="16" height="14" rx="3" fill="#e8b34b"/>
    <circle cx="110" cy="70" r="34" fill="#0f2c38"/>
    <path d="M76 72 Q78 34 110 32 Q142 34 144 72 Q128 52 110 52 Q92 52 76 72Z" fill="#c8552e"/>
    <circle cx="110" cy="74" r="22" fill="#f0c39a"/>
    <circle cx="102" cy="72" r="3" fill="#22303a"/><circle cx="118" cy="72" r="3" fill="#22303a"/>
    <path d="M102 84 Q110 89 118 84" stroke="#9c5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M78 116 Q52 138 50 168" stroke="#173f4d" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M142 116 Q168 132 172 154" stroke="#173f4d" stroke-width="17" fill="none" stroke-linecap="round"/>
    <g class="lantern-glow"><circle cx="174" cy="182" r="34" fill="#ffb347" opacity=".28"/><circle cx="174" cy="182" r="20" fill="#ffcf7a" opacity=".35"/></g>
    <path d="M160 158h28M164 158l-3 44h26l-3-44" stroke="#2b2b33" stroke-width="5" fill="rgba(255,190,90,.18)"/>
    <path d="M174 168c4 7-6 9-3 16a7 7 0 0 0 13-3c1-6-5-8-6-13-1 3-3 4-4 0z" fill="#ff8a3d"/>
    <circle cx="175" cy="188" r="4" fill="#ffe6a8"/>
    <path d="M88 104 Q110 116 132 104 L136 124 Q110 134 84 124Z" fill="#e8b34b"/>
  </svg>`;
}
const CREATURES = {
  mite: `<path d="M40 160 Q30 84 100 66 Q170 84 160 160 Q100 182 40 160Z" fill="#232946"/><path d="M52 158 q-8 26 -20 30 M82 168 q-2 24 -12 32 M122 168 q4 24 14 30 M150 156 q10 24 22 28" stroke="#232946" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="78" cy="112" r="11" fill="#f4ead2"/><circle cx="122" cy="112" r="11" fill="#f4ead2"/><circle cx="78" cy="114" r="5" fill="#14182e"/><circle cx="122" cy="114" r="5" fill="#14182e"/><path d="M84 142 q16 10 32 0" stroke="#8ea2ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 66 q-4-26 14-38 M100 66 q-18-18-34-16" stroke="#232946" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="118" cy="26" r="8" fill="#5f74e8"/><circle cx="62" cy="48" r="6" fill="#5f74e8"/>`,
  crane: `<path d="M100 40 L168 118 L104 104 L58 158 L66 102 L24 84 L78 78Z" fill="#e9e2cf"/><path d="M100 40 L104 104 L66 102 L78 78Z" fill="#cfc3a5"/><path d="M104 104 L168 118 L118 138 L96 176 L86 124Z" fill="#ded2b4"/><circle cx="96" cy="66" r="5" fill="#33302a"/><path d="M100 40 l22-18-6 26" fill="#c8552e"/>`,
  wraith: `<path d="M52 190 L60 88 Q64 40 100 38 Q136 40 140 88 L148 190 L128 172 L112 190 L96 172 L78 190 L64 174Z" fill="#33415e"/><path d="M72 92 Q76 56 100 54 Q124 56 128 92 Q114 76 100 76 Q86 76 72 92Z" fill="#1d2740"/><circle cx="88" cy="96" r="6" fill="#9fd8e8"/><circle cx="112" cy="96" r="6" fill="#9fd8e8"/><path d="M88 122 q12-8 24 0" stroke="#9fd8e8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M58 128 q-26 6-34 26 M142 128 q26 6 34 26" stroke="#33415e" stroke-width="14" fill="none" stroke-linecap="round"/>`,
  clerk: `<rect x="66" y="18" width="68" height="16" rx="4" fill="#101c26"/><rect x="80" y="0" width="40" height="24" fill="#16262f"/><circle cx="100" cy="58" r="26" fill="#b9c9c2"/><circle cx="90" cy="56" r="4" fill="#16262f"/><circle cx="110" cy="56" r="4" fill="#16262f"/><path d="M90 72 q10 6 20 0" stroke="#5d7268" stroke-width="4" fill="none"/><path d="M62 196 L72 92 Q100 80 128 92 L138 196Z" fill="#24404a"/><path d="M92 88 h16 l-8 44z" fill="#e9e2cf"/><rect x="118" y="116" width="52" height="64" rx="5" transform="rotate(8 144 148)" fill="#7a4a26"/><rect x="126" y="124" width="36" height="48" transform="rotate(8 144 148)" fill="#e9e2cf"/><path d="M132 136h26M132 148h26M132 160h18" stroke="#8a7a55" stroke-width="4"/>`,
  hound: `<path d="M34 138 Q30 92 78 82 L128 78 Q168 82 170 116 L166 150 Q100 166 40 154Z" fill="#2e5a63"/><circle cx="158" cy="92" r="30" fill="#35707c"/><path d="M138 70 L126 38 L154 56 M168 66 L176 34 L186 64" fill="#2e5a63"/><circle cx="166" cy="88" r="5" fill="#ffe6a8"/><path d="M178 104 q14 4 12 14 q-12 6-24 0" fill="#24474f"/><path d="M182 112 l-4 10 M192 112 l-3 9" stroke="#f4ead2" stroke-width="4"/><path d="M56 152 v34 M140 152 v34" stroke="#2e5a63" stroke-width="15" stroke-linecap="round"/><path d="M38 104 q-26-14-24-42" stroke="#35707c" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M70 96 q30-10 58 0" stroke="#9fd8e8" stroke-width="5" fill="none" opacity=".7"/>`,
  golem: `<rect x="48" y="128" width="104" height="58" rx="6" fill="#6d3b2a"/><rect x="56" y="86" width="88" height="46" rx="6" fill="#27536b"/><rect x="66" y="46" width="68" height="44" rx="6" fill="#7a5a26"/><path d="M60 146h80M68 104h64M78 64h44" stroke="#e9e2cf" stroke-width="6" opacity=".75"/><circle cx="88" cy="66" r="5" fill="#ffe6a8"/><circle cx="112" cy="66" r="5" fill="#ffe6a8"/><rect x="24" y="92" width="26" height="72" rx="8" fill="#54301f"/><rect x="150" y="92" width="26" height="72" rx="8" fill="#54301f"/><rect x="62" y="184" width="30" height="18" fill="#3a3f4a"/><rect x="108" y="184" width="30" height="18" fill="#3a3f4a"/>`,
  librarian: `<path d="M58 198 L68 96 Q100 82 132 96 L142 198Z" fill="#4a2c50"/><circle cx="100" cy="62" r="27" fill="#d8c2b2"/><path d="M72 58 Q76 28 100 28 Q124 28 128 58 Q112 44 100 44 Q88 44 72 58Z" fill="#2c1e33"/><circle cx="100" cy="30" r="12" fill="#2c1e33"/><circle cx="89" cy="62" r="9" fill="none" stroke="#e8b34b" stroke-width="3"/><circle cx="111" cy="62" r="9" fill="none" stroke="#e8b34b" stroke-width="3"/><circle cx="89" cy="62" r="3" fill="#2c1e33"/><circle cx="111" cy="62" r="3" fill="#2c1e33"/><path d="M92 80 q8-5 16 0" stroke="#8a5a6a" stroke-width="4" fill="none"/><path d="M100 92 l-14 34 h28z" fill="#e9e2cf"/><path d="M66 120 q-30 10-36 36 M134 120 q30 10 36 36" stroke="#4a2c50" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="28" cy="162" r="9" fill="#9fd8e8" opacity=".85"/><circle cx="172" cy="162" r="9" fill="#9fd8e8" opacity=".85"/>`,
  archivist: `<g opacity=".9"><rect x="14" y="52" width="40" height="56" rx="4" transform="rotate(-18 34 80)" fill="#e9e2cf"/><rect x="146" y="52" width="40" height="56" rx="4" transform="rotate(18 166 80)" fill="#e9e2cf"/><rect x="30" y="8" width="36" height="50" rx="4" transform="rotate(-8 48 33)" fill="#d8cdb0"/><rect x="134" y="8" width="36" height="50" rx="4" transform="rotate(8 152 33)" fill="#d8cdb0"/></g><path d="M48 202 L62 104 Q66 58 100 56 Q134 58 138 104 L152 202 L128 186 L112 202 L96 186 L76 202 L62 188Z" fill="#173a4d"/><path d="M70 100 Q74 62 100 60 Q126 62 130 100 Q114 82 100 82 Q86 82 70 100Z" fill="#0c2432"/><circle cx="88" cy="102" r="6" fill="#ffb347"/><circle cx="112" cy="102" r="6" fill="#ffb347"/><path d="M86 130 q14 10 28 0" stroke="#ffb347" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M100 140 l-16 40 h32z" fill="#e8b34b" opacity=".9"/><path d="M60 128 q-34 8-44 40 M140 128 q34 8 44 40" stroke="#173a4d" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="100" cy="34" r="13" fill="none" stroke="#e8b34b" stroke-width="5"/><path d="M100 21 v-9 M92 26 l-7-7 M108 26 l7-7" stroke="#e8b34b" stroke-width="5" stroke-linecap="round"/>`,
};
export function creatureSvg(art, name) {
  return `<svg viewBox="0 0 200 210" class="figure" role="img" aria-label="${name}"><ellipse cx="100" cy="200" rx="62" ry="9" fill="#04141c" opacity=".5"/>${CREATURES[art] || CREATURES.mite}</svg>`;
}
export function cardArt(def) {
  // A small drawn scene per card: layered shapes in the card's hue family.
  const h = def.hue;
  return `<svg viewBox="0 0 160 96" class="card-art" aria-hidden="true">
    <rect width="160" height="96" fill="hsl(${h} 45% 22%)"/>
    <circle cx="126" cy="20" r="26" fill="hsl(${h} 70% 38%)" opacity=".65"/>
    <path d="M0 78 Q40 58 80 74 T160 70 V96 H0Z" fill="hsl(${h} 55% 15%)"/>
    <path d="M0 86 Q40 70 80 82 T160 80" stroke="hsl(${h} 80% 62%)" stroke-width="3" fill="none" opacity=".8"/>
    <g transform="translate(56 16) scale(2)" fill="none" stroke="hsl(${h} 90% 82%)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${PATHS[def.icon] || PATHS.flame}"/></g>
  </svg>`;
}
