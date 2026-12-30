import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluate, sample, normalize } from "./src/rule.js";
const read = (n) => JSON.parse(readFileSync("src/" + n + ".json"));
const t = read("offer"),
  b = read("B17");
assert.deepEqual(normalize(read("altB17"), true), b);
let count = 0;
for (let orders = 0; orders <= 10; orders++)
  for (let minutes = 0; minutes <= 240; minutes++)
    for (const level of ["yellow", "red"])
      for (const posted of [0, 12000]) {
        const s = { ...sample, orders, minutes, posted };
        const diff =
          (orders >= 6 && (minutes >= 210 || level === "red") ? 12000 : 0) -
          posted;
        const r = evaluate(s, t, { ...b, level });
        assert.equal(r.delta, diff);
        assert.equal(r.state, diff ? "review" : "match");
        assert.equal(
          evaluate(s, t).reason === "bulletin",
          orders >= 6 && minutes < 210,
        );
        count++;
      }
const tests = [
  [null, null, null, "input"],
  [{ statement: "pending" }, null, null, "pending"],
  [{ day: "2026-02-30" }, null, null, "input"],
  [{ zone: "" }, null, null, "input"],
  [{ orders: 5 }, null, null, "orders"],
  [{ minutes: 210 }, null, null, "normal"],
  [null, { exception: "none" }, null, "none"],
  [null, null, { level: "explicit-negative" }, "below"],
  [null, null, { level: "orange" }, "heat"],
  [null, null, { issued: 720, from: 720, until: 721 }, "heat"],
];
for (const patch of [
  { posted: null },
  { posted: -1 },
  { orders: 0.2 },
  { minutes: 241 },
  { end: 719 },
  { version: 0 },
  { start: 1441 },
  { statement: "" },
])
  tests.push([patch, null, null, "input"]);
for (const patch of [
  { version: 4 },
  { offer: "other" },
  { zone: "other" },
  { end: 999 },
  { current: false },
  { amount: 0 },
  { exception: "unknown" },
  { source: "" },
  { threshold: 241 },
])
  tests.push([null, patch, null, "terms"]);
for (const patch of [
  { current: false },
  { source: "" },
  { hazard: "mixed" },
  { level: "unknown" },
  { day: "2026-05-14" },
  { zone: "other" },
  { from: 721 },
  { issued: 721 },
  { until: 720 },
])
  tests.push([null, null, patch, "bulletin"]);
for (const [i, [s, o, w, reason]] of tests.entries()) {
  const r = evaluate(
    i === 0 ? null : { ...sample, ...s },
    { ...t, ...o },
    { ...b, ...w },
  );
  assert.equal(r.reason, reason);
  if (["unknown", "pending"].includes(r.state))
    assert.equal(r.delta, undefined);
}
console.log(count, "combinations and", tests.length, "cases passed");

import { parseCase, makeCase, note, revised } from "./src/records.js";
const packet = read("example.case"),
  imported = parseCase(packet);
assert.equal(imported.r.delta, 12000);
assert.equal(revised(imported, read("example.revised")).delta, 0);
assert.throws(() => revised(imported, { ...sample, orders: 5 }));
assert.throws(() => parseCase({ ...packet, offers: [{ ...t, version: 4 }] }));
assert.throws(() => parseCase({ ...packet, bulletins: [b, b] }));
assert.throws(() =>
  parseCase({ ...packet, offers: [{ ...t, arbitrary: "extra" }] }),
);
assert.equal(
  parseCase({ ...packet, bulletins: [b, { ...b, source: "B20" }] }).r.delta,
  undefined,
);
assert.equal(
  parseCase({
    ...packet,
    bulletins: [b, { ...b, current: false, source: "B20" }],
  }).r.delta,
  12000,
);
assert.equal(
  parseCase({ ...packet, offers: [{ ...t, current: false }] }).r.state,
  "unknown",
);
const id = crypto.randomUUID();
const msg = {
  id,
  format: "restclause.reply/1",
  sample: false,
  message: "Please send the source record.",
};
assert.throws(() => note(msg, "reply", crypto.randomUUID()));
assert.throws(() => note({ ...msg, private: 123 }, "reply", id));
assert.equal(note(msg, "reply", id).message, msg.message);
assert.equal(parseCase(makeCase({ ...imported, id })).id, id);
console.log("Evidence, revision conflict and reply tests passed");

import {classify} from "./src/guide.js";
for (const [question,expected] of [
  ["Which amount is on my final statement?",0],["heat warning",1],
  ["why did my bonus disappear after a heat break?",1],["keep my data private",2],
  ["offer version",3],["contact support",4],["", -1]
]) assert.equal(classify(question),expected,question);
console.log("English topic checks passed");
