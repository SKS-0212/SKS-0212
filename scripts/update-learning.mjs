// Updates the learning notes in README.md and redraws the artwork, both from the
// progress table in the learning repository's README.
//
//   node scripts/update-learning.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { drawAll, escapeXml } from "./draw.mjs";

const REPO = "SKS-0212/backend-first-principles-rust";
const NOTES_SHOWN = 3;
const START = "<!-- learning:start -->";
const END = "<!-- learning:end -->";

/** Reads the title, the total and the newest days from a learning README. */
export function parseLearning(text) {
  const title = text.match(/^# (.+)$/m)?.[1].replace(/[^\x20-\x7E]+\s*$/, "").trim();
  const frontMatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const total = Number(frontMatter.match(/^total:\s*(\d+)/m)?.[1] ?? 0);

  const days = [...text.matchAll(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|(.*)$/gm)].map((row) => ({
    day: Number(row[1]),
    topic: row[2].replace(/`/g, ""),
    notes: row[3].match(/\]\(([^)]+)\)/)?.[1],
  }));

  if (!title || days.length === 0) {
    throw new Error("The learning README has no title or no Day rows.");
  }

  days.sort((a, b) => b.day - a.day);

  return { title, total, day: days[0].day, notes: days.slice(0, NOTES_SHOWN) };
}

function image(file, alt, width) {
  return (
    `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${file}-dark.svg">` +
    `<img alt="${escapeXml(alt)}" src="assets/${file}-light.svg" width="${width}"></picture>`
  );
}

/** The track, then a card for each of the newest days. */
export function renderNotes({ title, notes }, repo = REPO) {
  const url = `https://github.com/${repo}`;

  const cards = notes.map(({ day, topic, notes: link }, index) => {
    const card = image(`note-${index + 1}`, `Day ${day}: ${topic}`, 270);

    if (!link) {
      return card;
    }

    const address = /^https?:/.test(link) ? link : `${url}/blob/HEAD/${link}`;
    return `<a href="${escapeXml(address)}">${card}</a>`;
  });

  return `<a href="${url}">${image("track", title, 326)}</a>\n\n${cards.join("\n")}`;
}

export function replaceNotes(readme, notes) {
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);

  if (start === -1 || end < start) {
    throw new Error("README.md is missing the learning markers.");
  }

  return `${readme.slice(0, start + START.length)}\n${notes}\n${readme.slice(end)}`;
}

async function main() {
  const response = await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/README.md`);

  if (!response.ok) {
    throw new Error(`Could not download the learning README: ${response.status}`);
  }

  const learning = parseLearning(await response.text());
  const notes = renderNotes(learning);

  drawAll(learning);
  writeFileSync("README.md", replaceNotes(readFileSync("README.md", "utf8"), notes));
  console.log(notes);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
