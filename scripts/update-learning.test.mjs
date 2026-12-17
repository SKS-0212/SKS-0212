import assert from "node:assert/strict";
import { test } from "node:test";

import { LINKS, drawHero, drawLink, drawNote, setWord, wrap } from "./draw.mjs";
import { parseLearning, renderNotes, replaceNotes } from "./update-learning.mjs";

const README = `---
total: 74
---
# Backend, in Rust 🦀

| Day | Topic | Notes |
|---|---|---|
| 2 | Echo server | [day-02](notes/day-02.md) |
| 10 | Routing | [day-10](notes/day-10.md) |
| 9 | Parsing | |
`;

test("finds the title, the total and the newest day", () => {
  const { title, total, day, notes } = parseLearning(README);

  assert.equal(title, "Backend, in Rust");
  assert.equal(total, 74);
  assert.equal(day, 10);
  assert.deepEqual(
    notes.map((note) => note.day),
    [10, 9, 2],
  );
});

test("writes the track and one card per recent day, linked when it has notes", () => {
  const text = renderNotes(parseLearning(README), "me/backend");

  assert.ok(text.startsWith('<a href="https://github.com/me/backend"><picture>'));
  assert.ok(text.includes('<a href="https://github.com/me/backend/blob/HEAD/notes/day-10.md">'));
  assert.ok(text.includes('alt="Day 10: Routing"'));
  assert.match(text, /\n<picture>.*alt="Day 9: Parsing".*<\/picture>\n/);
});

test("topics are wrapped, cut when too long, and escaped", () => {
  assert.deepEqual(wrap("one two three", 8, 3), ["one two", "three"]);
  assert.deepEqual(wrap("one, two, three", 5, 2), ["one,", "two…"]);

  const card = drawNote({ day: 1, topic: 'Vec<u8> & "str"' }, true, 1, "dark");
  assert.ok(card.includes("Vec&lt;u8&gt; &amp; &quot;str&quot;"));
});

test("replaces only the text between the markers, and can run again", () => {
  const page = "a\n<!-- learning:start -->\nold\n<!-- learning:end -->\nb\n";
  const once = replaceNotes(page, "new");

  assert.equal(once, "a\n<!-- learning:start -->\nnew\n<!-- learning:end -->\nb\n");
  assert.equal(replaceNotes(once, "new"), once);
});

test("stops when the table or the markers are missing", () => {
  assert.throws(() => parseLearning("# T\n"));
  assert.throws(() => replaceNotes("no markers", "x"));
});

test("the dial has one mark per day and lights the finished ones", () => {
  const hero = drawHero({ day: 10, total: 74 }, "dark");

  assert.equal(hero.match(/V-128/g).length, 10);
  assert.equal(hero.match(/V-150/g).length, 64);
  assert.ok(hero.includes("of 74 days"));
});

test("the dial still draws without a total", () => {
  const hero = drawHero({ day: 3, total: 0 }, "light");

  assert.equal(hero.match(/V-128/g).length, 3);
  assert.ok(!hero.includes("V-150"));
});

test("every digit and link label can be drawn", () => {
  assert.equal(setWord("0123456789", 10).shape.match(/<path/g).length, 10);

  for (const word of LINKS) {
    assert.ok(!drawLink(word, 0, "dark").includes("undefined"));
  }
});
