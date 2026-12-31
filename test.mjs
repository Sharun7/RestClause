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

import {describe} from "./src/weather.js";
const day10="2024-04-29";
const wx={latitude:10.75,longitude:76.75,utc_offset_seconds:19800,hourly_units:{temperature_2m:"°C"},
  hourly:{temperature_2m:Array(24).fill(30),time:Array.from({length:24},(_,i)=>day10+"T"+String(i).padStart(2,"0")+":00")}};
assert.match(describe(wx,day10,12,10.77,76.65),/30.0 °C/);
for(const bad of [{...wx,longitude:72},{...wx,utc_offset_seconds:0},{...wx,hourly_units:{temperature_2m:"°F"}},{...wx,hourly:{...wx.hourly,temperature_2m:[null]}}])assert.throws(()=>describe(bad,day10,12,10.77,76.65));
assert.throws(()=>describe(wx,"2024-04-28",12,10.77,76.65));
console.log("Weather time, location, units and coverage checks passed");

import {nasaMaximum} from "./src/weather.js";
import {checkPolicy} from "./src/policy.js";
// Negative protocol tests only. Test input is never bundled as user evidence.
for(const platform of ["swiggy","zomato"]){
  assert.equal(checkPolicy({platform,scope:"fixed"}),null);
  assert.equal(checkPolicy({platform,scope:"other"}).reason,"complex");
  assert.equal(checkPolicy({platform,scope:""}).reason,"unconfirmed");
  assert.equal(checkPolicy({platform,statement:"pending"}),null);
}
const nasaDay="20240429";
const response11={geometry:{type:"Point",coordinates:[76.65,10.77]},header:{time_standard:"UTC",start:nasaDay,end:nasaDay,fill_value:-999},properties:{parameter:{T2M_MAX:{[nasaDay]:40.97}}},parameters:{T2M_MAX:{units:"C"}}};
const readMax=x=>nasaMaximum(x,nasaDay,10.77,76.65);
assert.match(readMax(response11),/40.97/);
for(const invalid of [{header:{}},{geometry:{type:"Point",coordinates:[0,0]}},{parameters:{T2M_MAX:{units:"F"}}},{properties:{parameter:{T2M_MAX:{[nasaDay]:-999}}}}]){
  assert.throws(()=>readMax({...response11,...invalid}));
}
console.log("Platform scope and NASA validation passed");
