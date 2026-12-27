// One district and one service day, all timestamps in IST. Amounts are integer paise.
export const sample = {
  offer: "RC6",
  version: 3,
  zone: "Palakkad",
  day: "2026-05-15",
  start: 720,
  end: 960,
  orders: 6,
  minutes: 195,
  posted: 0,
  statement: "final",
};
export const demos = {
  RC01: sample,
  RC02: { ...sample, orders: 5 },
  RC07: sample,
  RC04: { ...sample, posted: 12000 },
};
const num = (n, max = 1e9) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const date = (d) =>
  typeof d === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(d) &&
  isFinite(Date.parse(d)) &&
  new Date(d).toISOString().startsWith(d);
const id = (s) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= 80;
const fields = ["offer", "version", "day", "zone", "start", "end"];
export function evaluate(s, t, b) {
  const need = (reason) => ({ state: "unknown", reason });
  if (s?.statement === "pending")
    return { state: "pending", reason: "pending" };
  if (
    !s ||
    s.statement !== "final" ||
    !id(s.offer) ||
    !id(s.zone) ||
    !date(s.day) ||
    !num(s.version) ||
    !s.version ||
    !num(s.start, 1439) ||
    !num(s.end, 1440) ||
    s.start >= s.end ||
    !num(s.orders, 10000) ||
    !num(s.minutes, s.end - s.start) ||
    !num(s.posted)
  )
    return need("input");
  if (
    !t ||
    !fields.every((k) => s[k] === t[k]) ||
    !id(t.source) ||
    !id(t.text) ||
    t.current !== true ||
    !num(t.min, 10000) ||
    !num(t.threshold, s.end - s.start) ||
    !num(t.amount) ||
    !t.amount ||
    !["none", "heat"].includes(t.exception)
  )
    return need("terms");
  const normal = s.orders >= t.min && s.minutes >= t.threshold ? t.amount : 0;
  function result(reason, expected) {
    const delta = expected - s.posted;
    return {
      state: delta ? "review" : "match",
      reason,
      normal,
      expected,
      delta,
    };
  }
  if (s.orders < t.min) return result("orders", 0);
  if (normal) return result("normal", normal);
  if (t.exception === "none") return result("none", 0);
  if (
    !b ||
    !id(b.source) ||
    b.current !== true ||
    b.day !== s.day ||
    b.zone !== s.zone ||
    !num(b.issued, s.start) ||
    !num(b.from, s.start) ||
    !num(b.until, 1440) ||
    b.until <= s.start ||
    b.hazard !== "heatwave" ||
    !["yellow", "orange", "red", "explicit-negative"].includes(b.level)
  )
    return need("bulletin");
  return b.level === "yellow" || b.level === "explicit-negative"
    ? result("below", 0)
    : result("heat", t.amount);
}
export function normalize(data, alternate) {
  if (!alternate) return data;
  const { period, ...rest } = data;
  return { ...rest, from: period?.[0], until: period?.[1] };
}

// Validate public records before they reach the page or a model tool.
export function publicRecord(data,file){
 const offer=file==='offer',alt=file.startsWith('alt')
 const expected=offer?'RC6-v3':file.replace(/^alt/,'')
 if(!data||typeof data!=='object'||data.source!==expected||typeof data.current!=='boolean')throw Error('Invalid source')
 if(alt&&(!Array.isArray(data.period)||data.period.length!==2||'from' in data||'until' in data))throw Error('Invalid period')
 const row=normalize(data,alt)
 const keys=offer?['source','offer','version','zone','day','start','end','min','amount','threshold','exception','text','current']:['source','day','zone','issued','from','until','level','hazard','current']
 if(Object.keys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))throw Error('Unexpected fields')
 if(offer){
 if(evaluate(sample,{...row,current:true}).reason==='terms')throw Error('Offer mismatch')
 // This published demo has one fixed, canonical sentence per version.
 if(row.text!=='6 orders and 210 min. Orange/red heatwave at start waives minutes. INR 120.'||row.min!==6||row.threshold!==210||row.amount!==12000||row.exception!=='heat')throw Error('Inconsistent RC6 terms')
 }else if(!['mixed','heatwave'].includes(row.hazard)||!['yellow','orange','red','explicit-negative'].includes(row.level)||row.zone!==sample.zone||row.day!==sample.day||![row.from,row.until,row.issued].every(v=>num(v,1440))||row.from>=row.until)throw Error('Invalid warning')
 return row
}
