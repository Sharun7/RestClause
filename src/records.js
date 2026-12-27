import { evaluate } from "./rule.js";
export function requireThat(ok) {
  if (!ok) throw Error("Invalid record");
}
const fields = (record, names) =>
  requireThat(
    record &&
      typeof record === "object" &&
      !Array.isArray(record) &&
      Object.keys(record).every((k) => names.includes(k)),
  );
const short = (s) =>
  typeof s === "string" &&
  s.trim().length > 0 &&
  s.length <= 80 &&
  !/[\u0000-\u001f]/.test(s);
const key = ["offer", "version", "zone", "day", "start", "end"];
const same = (a, b, keys) => keys.every((k) => a[k] === b[k]);
export function shift(s) {
  fields(s, [...key, "minutes", "orders", "posted", "statement"]);
  requireThat(
    short(s.offer) &&
      short(s.zone) &&
      ["pending", "final"].includes(s.statement),
  );
  requireThat(
    evaluate({
      ...s,
      statement: "final",
      posted: s.statement === "pending" ? 0 : s.posted,
    }).reason === "terms",
  );
  if (s.statement === "pending") requireThat(s.posted == null);
  return s;
}
function revisions(rows, kind, s) {
  requireThat(Array.isArray(rows) && rows.length <= 50);
  const ids = new Set();
  for (const entry of rows) {
    const offer = kind === "offer";
    fields(
      entry,
      offer
        ? [
            ...key,
            "exception",
            "min",
            "amount",
            "threshold",
            "text",
            "source",
            "current",
          ]
        : [
            "zone",
            "day",
            "issued",
            "from",
            "until",
            "hazard",
            "level",
            "source",
            "current",
          ],
    );
    requireThat(
      typeof entry.current === "boolean" &&
        short(entry.source) &&
        !ids.has(entry.source),
    );
    ids.add(entry.source);
    if (offer) {
      requireThat(same(s, entry, key) && short(entry.text));
      requireThat(
        evaluate(
          { ...s, statement: "final", posted: 0 },
          { ...entry, current: true },
        ).reason !== "terms",
      );
    } else {
      requireThat(
        same(s, entry, ["zone", "day"]) &&
          ["heatwave", "mixed"].includes(entry.hazard) &&
          ["yellow", "orange", "red", "explicit-negative"].includes(
            entry.level,
          ),
      );
      requireThat(
        [entry.issued, entry.from, entry.until].every(
          (x) => Number.isInteger(x) && x >= 0 && x <= 1440,
        ) && entry.from < entry.until,
      );
    }
  }
  const active = rows.filter((x) => x.current);
  return active.length === 1 ? active[0] : null;
}
export function parseCase(data) {
  fields(data, [
    "format",
    "shift",
    "offers",
    "bulletins",
    "id",
    "draft",
    "sample",
  ]);
  requireThat(
    data.format === "restclause.case/1" && typeof data.sample === "boolean",
  );
  const s = shift(data.shift);
  const t = revisions(data.offers, "offer", s);
  const b = revisions(data.bulletins, "bulletin", s);
  if (data.id != null) requireThat(validId(data.id));
  if (data.draft != null)
    requireThat(typeof data.draft === "string" && data.draft.length <= 2000);
  return {
    s,
    t,
    b,
    r: evaluate(s, t, b),
    links: [],
    packet: data,
    draft: data.draft,
    id: data.id,
  };
}
export function revised(previous, next) {
  shift(next);
  requireThat(
    next.statement === "final" &&
      same(previous.s, next, [...key, "minutes", "orders"]),
  );
  return evaluate(next, previous.t, previous.b);
}
const validId = (x) =>
  typeof x === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
    x,
  );
export function note(data, type, id) {
  fields(data, ["format", "id", "message", "sample"]);
  requireThat(
    data.format === "restclause." + type + "/1" &&
      validId(data.id) &&
      (!id || data.id === id) &&
      typeof data.sample === "boolean" &&
      typeof data.message === "string" &&
      data.message.trim().length > 0 &&
      data.message.length <= 2000,
  );
  return data;
}
export function makeCase(result) {
  const { s, t, b, id, draft } = result;
  const packet = result.packet ?? {
    format: "restclause.case/1",
    sample: false,
    shift: s,
    offers: [],
    bulletins: [],
  };
  if (!result.packet) {
    if (s.statement === "pending") packet.shift = { ...s, posted: null };
    if (result.r.state !== "pending" && result.r.reason !== "terms") {
      packet.offers = [t];
      if (["heat", "below"].includes(result.r.reason)) packet.bulletins = [b];
    }
  }
  const saved = { ...packet, id, draft };
  parseCase(saved);
  return saved;
}
