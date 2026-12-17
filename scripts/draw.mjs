// Draws the profile artwork: the hero (name and progress dial), the project
// panels, the notes and the link labels. Each comes in a dark and a light
// version with no background.

import { mkdirSync, writeFileSync } from "node:fs";

const THEMES = {
  dark: { ink: "#e6edf3", soft: "#9198a1", dim: "#3d444d", accent: "#ff6a2b" },
  light: { ink: "#1f2328", soft: "#59636e", dim: "#c4cad1", accent: "#d9480f" },
};

const FONT = `font-family="-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"`;

// Each glyph is a single line on a grid 72 units tall: [width, path]. Upright
// and diagonal ends run past the grid on purpose: setWord trims them level with
// the outer edge of the curves, so every letter looks equally tall.
const GLYPHS = {
  S: [54, "M54 0H18A18 18 0 0 0 18 36H36A18 18 0 0 1 36 72H0"],
  A: [56, "M-5 88L21 8Q28 -8 35 8L61 88"],
  C: [52, "M52 0H26A26 26 0 0 0 0 26V46A26 26 0 0 0 26 72H52"],
  H: [52, "M0 -14V86M52 -14V86M0 36H52"],
  I: [0, "M0 -14V86"],
  N: [56, "M0 86V13C0 -3 13 -4 18 8L38 64C43 76 56 75 56 59V-14"],
  K: [52, "M0 -14V86M56 -14L14 36L56 86M0 36H14"],
  U: [52, "M0 -14V46A26 26 0 0 0 52 46V-14"],
  M: [68, "M0 86V13C0 -3 13 -4 18 9L34 54L50 9C55 -4 68 -3 68 13V86"],
  R: [52, "M0 86V0H34A18 18 0 0 1 34 36H0M28 36L54 88"],
  G: [54, "M54 0H26A26 26 0 0 0 0 26V46A26 26 0 0 0 26 72H54V38H32"],
  P: [52, "M0 86V0H34A19 19 0 0 1 34 38H0"],
  O: [54, "M27 0A27 27 0 0 0 0 27V45A27 27 0 0 0 54 45V27A27 27 0 0 0 27 0Z"],
  T: [52, "M0 0H52M26 0V86"],
  F: [46, "M46 0H0V86M0 36H40"],
  L: [44, "M0 -14V72H44"],
  E: [46, "M46 0H0V72H46M0 36H40"],
  D: [54, "M0 0H26A28 28 0 0 1 54 28V44A28 28 0 0 1 26 72H0Z"],
  X: [52, "M-5 -14L57 86M57 -14L-5 86"],
  0: [48, "M24 0A24 24 0 0 0 0 24V48A24 24 0 0 0 48 48V24A24 24 0 0 0 24 0Z"],
  1: [26, "M6 0H26V86"],
  2: [48, "M0 0H30A18 18 0 0 1 30 36H18A18 18 0 0 0 0 54V72H48"],
  3: [48, "M0 0H30A18 18 0 0 1 30 36H10M30 36A18 18 0 0 1 30 72H0"],
  4: [50, "M36 86V0L0 48H50"],
  5: [48, "M48 0H0V32H28A20 20 0 0 1 28 72H0"],
  6: [48, "M44 0H24A24 24 0 0 0 0 24V52A20 20 0 0 0 20 72H28A20 20 0 0 0 28 32H0"],
  7: [48, "M0 0H48L10 86"],
  8: [48, "M18 36A18 18 0 0 1 18 0H30A18 18 0 0 1 30 36H18A18 18 0 0 0 18 72H30A18 18 0 0 0 30 36"],
  9: [48, "M4 72H24A24 24 0 0 0 48 48V20A20 20 0 0 0 28 0H20A20 20 0 0 0 20 40H48"],
};

/** Sets a word in the line alphabet, trimmed to one height for a line this thick. */
export function setWord(word, weight, gap = 28) {
  let x = 0;
  const paths = [];

  for (const letter of word) {
    const [width, path] = GLYPHS[letter];
    paths.push(`<path pathLength="1" transform="translate(${x} 0)" d="${path}"/>`);
    x += width + gap;
  }

  const width = x - gap;
  const clip = `clip-${word}`;
  const shape = `<clipPath id="${clip}"><rect x="-20" y="${-weight / 2}" width="${width + 40}" height="${72 + weight}"/></clipPath><g clip-path="url(#${clip})" fill="none" stroke-width="${weight}" stroke-linejoin="round">${paths.join("")}</g>`;

  return { width, shape };
}

const twoDigits = (day) => String(day).padStart(2, "0");

export function drawHero({ day, total }, theme) {
  const { ink, soft, dim, accent } = THEMES[theme];
  const marks = Math.max(total, day);

  const rows = ["SACHIN", "KUMAR", "SINGH"]
    .map((word, row) => `<g transform="translate(8 ${36 + row * 108})">${setWord(word, 14).shape}</g>`)
    .join("\n    ");

  const ticks = Array.from({ length: marks }, (_, index) => {
    const angle = ((index * 360) / marks).toFixed(2);
    const done = index < day;
    const line = done
      ? `<path d="M0 -170V-128" stroke="${accent}" stroke-width="7"/>`
      : `<path d="M0 -170V-150" stroke="${dim}" stroke-width="3"/>`;

    return `<g transform="rotate(${angle})">${line}</g>`;
  }).join("");

  const number = setWord(twoDigits(day), 11, 24);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 360" width="1000" height="360" role="img">
  <title>Sachin Kumar Singh. Learning backend, day ${day}${total ? ` of ${total}` : ""}.</title>
  <style>
    .name path { stroke-dasharray: 1; animation: draw 1.4s cubic-bezier(.6,0,.2,1) both; }
    .orbit { animation: turn 24s linear infinite; }
    @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes turn { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .name path, .orbit { animation: none; } }
  </style>
  <g class="name" stroke="${ink}">
    ${rows}
  </g>
  <g transform="translate(815 180)">
    ${ticks}
    <g class="orbit"><circle cy="-108" r="4" fill="${accent}"/></g>
    <g transform="translate(${-number.width / 2} -52)" stroke="${ink}">${number.shape}</g>
    ${total ? `<text y="66" text-anchor="middle" font-size="30" fill="${soft}" ${FONT}>of ${total} days</text>` : ""}
  </g>
</svg>
`;
}

function panel(theme, name, about, style, art) {
  const { ink, soft } = THEMES[theme];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230" width="360" height="230" role="img">
  <title>${name}. ${about}.</title>
  <style>
    ${style}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  ${art}
  <text x="0" y="192" font-size="25" font-weight="600" fill="${ink}" ${FONT}>${name}</text>
  <text x="0" y="218" font-size="18" fill="${soft}" ${FONT}>${about}</text>
</svg>
`;
}

/** One source on the left becomes a row of pages on the right. */
function drawRustfolio(theme) {
  const { ink, dim, accent } = THEMES[theme];
  const targets = [22, 52, 82, 112, 142];

  const wires = targets.map((y) => `<path d="M28 82C120 82 130 ${y} 220 ${y}" stroke="${dim}" stroke-width="2"/>`).join("");
  const pulses = targets
    .map((y, i) => `<path class="pulse" style="animation-delay:${i * 0.5}s" pathLength="1" d="M28 82C120 82 130 ${y} 220 ${y}" stroke="${accent}" stroke-width="3"/>`)
    .join("");
  const pages = targets.map((y) => `<path d="M228 ${y}H344" stroke="${ink}" stroke-width="9"/>`).join("");

  return panel(
    theme,
    "Rustfolio",
    "Builds my portfolio from GitHub",
    `.pulse { stroke-dasharray: .18 1; stroke-dashoffset: .18; animation: run 2.5s linear infinite; }
    @keyframes run { 0% { stroke-dashoffset: .18; } 60%, 100% { stroke-dashoffset: -1; } }`,
    `<g fill="none">${wires}${pulses}${pages}</g><circle cx="15" cy="82" r="14" fill="${accent}"/>`,
  );
}

/** A selector steps down a list and settles on the match. */
function drawQuickLaunch(theme) {
  const { ink, dim, accent } = THEMES[theme];
  const rows = [
    [56, 190],
    [84, 270],
    [112, 150],
    [140, 226],
  ];

  const list = rows.map(([y, width]) => `<path d="M28 ${y}h${width}" stroke="${dim}" stroke-width="9"/>`).join("");

  return panel(
    theme,
    "Quick Launch",
    "Opens projects from the keyboard",
    `.pick { transform: translateY(56px); animation: pick 5s steps(1) infinite; }
    .caret { animation: blink 1s steps(1) infinite; }
    @keyframes pick { 0% { transform: translateY(0); } 12% { transform: translateY(28px); } 24%, 100% { transform: translateY(56px); } }
    @keyframes blink { 50% { opacity: 0; } }`,
    `<g fill="none"><path d="M1 24H88" stroke="${ink}" stroke-width="9"/><path class="caret" d="M100 10V38" stroke="${accent}" stroke-width="5"/>${list}
  <g class="pick"><path d="M3 48L12 56L3 64" stroke="${accent}" stroke-width="5"/><path d="M28 56H344" stroke="${accent}" stroke-width="3" stroke-dasharray="3 7" transform="translate(0 12)"/></g></g>`,
  );
}

/** A rally in which each crossing is quicker than the one before. */
function drawPong(theme) {
  const { ink, dim, accent } = THEMES[theme];
  // Percent of the loop, and where the ball is then.
  const hits = [
    [0, 14, 60],
    [36, 334, 118],
    [63, 14, 34],
    [84, 334, 96],
    [100, 14, 60],
  ];

  const ball = hits
    .map(([at, x, y]) => `${at}% { transform: translate(${x}px, ${y}px); }`)
    .join(" ");
  const paddle = (side) =>
    hits
      .filter(([, x]) => x === side)
      .map(([at, , y]) => `${at}% { transform: translateY(${y}px); }`)
      .join(" ");
  const trail = hits.map(([, x, y]) => `${x} ${y}`).join("L");

  return panel(
    theme,
    "Pong",
    "Speeds up every rally",
    `.ball { transform: translate(180px, 89px); animation: ball 6s linear infinite; }
    .left { transform: translateY(60px); animation: left 6s ease-in-out infinite; }
    .right { transform: translateY(118px); animation: right 6s ease-in-out infinite; }
    @keyframes ball { ${ball} }
    @keyframes left { ${paddle(14)} }
    @keyframes right { 0%, 100% { transform: translateY(107px); } ${paddle(334)} }`,
    `<path d="M${trail}" fill="none" stroke="${dim}" stroke-width="2" stroke-dasharray="2 8"/>
  <path class="left" d="M5 -22V22" stroke="${ink}" stroke-width="9"/><path class="right" d="M346 -22V22" stroke="${ink}" stroke-width="9"/>
  <circle class="ball" r="7" fill="${accent}"/>`,
  );
}

export function escapeXml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Breaks text into lines of at most `limit` characters, ending in … when cut. */
export function wrap(text, limit, most) {
  const lines = [];

  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);

    if (last !== undefined && last.length + word.length < limit) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }

  if (lines.length > most) {
    lines.length = most;
    lines[most - 1] = `${lines[most - 1].replace(/[,:;.]$/, "")}…`;
  }

  return lines;
}

const NOTE_LIMIT = 33;
const NOTE_LINES = 3;

const arrow = (x, y, color) =>
  `<path d="M${x} ${y}l9 -9M${x + 1} ${y - 9}h8v8" fill="none" stroke="${color}" stroke-width="2"/>`;

/** The name of the track the dial follows. */
export function drawTrack({ title, total }, theme) {
  const { ink, soft, accent } = THEMES[theme];
  const [name] = wrap(title, 44, 1);
  const about = total ? `The ${total}-day track on the dial` : "The track on the dial";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 326 48" width="326" height="48" role="img">
  <title>${escapeXml(title)}. ${about}.</title>
  <text x="0" y="17" font-size="16.5" font-weight="600" fill="${ink}" ${FONT}>${escapeXml(name)}</text>
  <text x="0" y="40" font-size="13.5" fill="${soft}" ${FONT}>${about}</text>
  ${arrow(314, 16, accent)}
</svg>
`;
}

/** One day's notes: its number under a rule, then the topic. The newest is lit. */
export function drawNote({ day, topic }, isLatest, lineCount, theme) {
  const { ink, soft, dim, accent } = THEMES[theme];
  const color = isLatest ? accent : soft;
  const height = 66 + lineCount * 21;
  const lines = wrap(topic, NOTE_LIMIT, NOTE_LINES)
    .map((line, index) => `<text x="0" y="${72 + index * 21}" font-size="14.5" fill="${ink}" ${FONT}>${escapeXml(line)}</text>`)
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 ${height}" width="270" height="${height}" role="img">
  <title>Day ${day}. ${escapeXml(topic)}</title>
  <path d="M0 4H254" stroke="${isLatest ? accent : dim}" stroke-width="2"/>
  <g transform="translate(2 22) scale(.34)" stroke="${color}">${setWord(twoDigits(day), 13, 28).shape}</g>
  ${arrow(244, 31, color)}
  ${lines}
</svg>
`;
}

/** A link label under a rule, with a light that travels along it. */
export function drawLink(word, index, theme) {
  const { ink, dim, accent } = THEMES[theme];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 46" width="128" height="46" role="img">
  <title>${word}</title>
  <style>
    .light { animation: slide 9s cubic-bezier(.6,0,.2,1) ${(index * 0.35).toFixed(2)}s infinite; }
    @keyframes slide { 0%, 70%, 100% { transform: translateX(0); } 82%, 88% { transform: translateX(102px); } }
    @media (prefers-reduced-motion: reduce) { .light { animation: none; } }
  </style>
  <path d="M0 4H118" stroke="${dim}" stroke-width="2"/>
  <path class="light" d="M0 4H16" stroke="${accent}" stroke-width="4"/>
  <g transform="translate(1.5 21) scale(.165)" stroke="${ink}">${setWord(word, 13).shape}</g>
</svg>
`;
}

export const LINKS = ["PORTFOLIO", "RESUME", "X", "LINKEDIN", "LEETCODE", "EMAIL"];

export function drawAll(progress, folder = "assets") {
  mkdirSync(folder, { recursive: true });

  // Every note card is as tall as the longest one, so the row lines up.
  const lineCount = Math.max(...progress.notes.map(({ topic }) => wrap(topic, NOTE_LIMIT, NOTE_LINES).length));

  for (const theme of Object.keys(THEMES)) {
    writeFileSync(`${folder}/hero-${theme}.svg`, drawHero(progress, theme));
    writeFileSync(`${folder}/rustfolio-${theme}.svg`, drawRustfolio(theme));
    writeFileSync(`${folder}/quick-launch-${theme}.svg`, drawQuickLaunch(theme));
    writeFileSync(`${folder}/pong-${theme}.svg`, drawPong(theme));

    writeFileSync(`${folder}/track-${theme}.svg`, drawTrack(progress, theme));

    progress.notes.forEach((note, index) => {
      writeFileSync(`${folder}/note-${index + 1}-${theme}.svg`, drawNote(note, index === 0, lineCount, theme));
    });

    LINKS.forEach((word, index) => {
      writeFileSync(`${folder}/link-${word.toLowerCase()}-${theme}.svg`, drawLink(word, index, theme));
    });
  }
}
