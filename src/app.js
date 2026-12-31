import {policyMarkup,displayPolicy,checkPolicy} from "./policy.js";
import { mountGuide } from "./guide.js";
import { mountFiles, handoff } from "./files.js";
import cfg from "./config.js";
import { evaluate, demos, normalize, publicRecord } from "./rule.js";
const $ = (s) => document.querySelector(s),
  root = $("#workspace"),
  dialog = $("dialog");
let 
  demo = false,
  values = {},
  result,
  seq = 0,
  controller;
const tr = (english) => english;
const html = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) =>
  (n < 0 ? "−" : "") +
  "₹" +
  (Math.abs(n) / 100).toLocaleString("en-IN", {
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
const minutes = (s) =>
  s ? Number(s.split(":")[0]) * 60 + Number(s.split(":")[1]) : NaN;
const paise = (s) =>
  /^\d+(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : NaN;
const row = (label, value) =>
  '<div class="row"><span>' +
  label +
  "</span><strong>" +
  html(value) +
  "</strong></div>";
const field = (n, a, b, type = "number", attrs = "") =>
  "<label>" +
  tr(a, b) +
  '<input name="' +
  n +
  '" type="' +
  type +
  '" ' +
  (type === "number" ? 'min="0" ' : "") +
  attrs +
  "></label>";
const pick = (n, a, b, list) =>
  "<label>" +
  tr(a, b) +
  '<select name="' +
  n +
  '">' +
  list
    .map(([k, x, y]) => '<option value="' + k + '">' + tr(x, y) + "</option>")
    .join("") +
  "</select></label>";
function stop() {
  seq++;
  controller?.abort();
  if (dialog.open) dialog.close();
  result = null;
  window.onbeforeprint = null;
}
function clear(to = false) {
  prior=null;
  stop();
  values = {};
  demo = to;
  render();
}
const reasons = {
  unconfirmed:["Get your accepted offer before comparing amounts. General platform descriptions cannot establish your shift terms.",null],
  complex:["This offer needs manual review. The calculator cannot apply surge rates, guarantees, tiered pay, rejection limits or other extra conditions.",null],
  pending: ["Wait for the final statement.", null],
  input: [
    "Check all shift fields, including the final bonus and minutes within the slot.",
    null,
  ],
  terms: [
    "Get the exact offer version with its thresholds, amount and exception wording.",
    null,
  ],
  orders: [
    "The order target was missed. A heat waiver only changes the time test.",
    null,
  ],
  normal: [
    "Both ordinary targets were met. No warning was needed.",
    null,
  ],
  none: [
    "The time target was missed and this offer has no exception.",
    null,
  ],
  bulletin: [
    "Get a heatwave-specific warning showing the district, issue time and severity valid at slot opening. A daily colour is insufficient.",
    null,
  ],
  below: [
    "The supplied record does not trigger the waiver.",
    null,
  ],
  heat: [
    "Orange or red heatwave at slot opening waives the minutes requirement. The order target still applies.",
    null,
  ],
};
const states = {
  pending: ["Statement pending", null],
  unknown: ["More evidence needed", null],
  review: ["Ask for a review", null],
  match: ["Amounts match", null],
};
function render() {
  mountGuide(tr, cfg.i);
  $("#ask").textContent = "Help & AI";
  if ($("#advanced")) $("#advanced").textContent="Advanced chat · Optional";
  $("#notice").textContent = tr(
    "Only this optional chat needs a model provider. It receives your messages and may charge for usage. Use sample cases only. The guide and bonus check are free.",
    null,
  );
  const glyph = (path) => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const icons = [
    "M5 4h14v17l-4-2-3 2-3-2-4 2z M9 9h6M9 13h4",
    "M3 4h9l9 9-8 8-10-10z M8 8h.01",
    "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    "M4 4h16v13H9l-5 4zM8 9h8m-8 4h5"
  ];
  $("#ask").insertAdjacentHTML("afterbegin",glyph(icons[3]));
  $("#top").innerHTML = `
    <div><small>Delivery incentives &nbsp; / &nbsp; Kerala, India</small>
    <h1>Where did my<br><em>bonus go?</em></h1>
    <p>Compare one shift with the offer you accepted. Find out whether a heat warning could change your bonus.</p>
    <section class="heroActions"><button type="button" id="example">Explore a sample shift &nbsp; ↗</button><a href="#workspace" id="start">Check my shift ↓</a></section></div>`;
  if (cfg.i){$("#navcheck").textContent="Browse records";publisher();return;}
  $("#start").onclick = (ev) => {
    if(demo){$("#private").click();if(demo)ev.preventDefault()}
  };
  $("#example").onclick = () => {
    if (!demo && (result || Object.values(values).some(Boolean))) {
      if (!confirm("Clear this shift and open the fictional sample?")) return;
    }
    clear(true);
    $("#shift select").focus({preventScroll:true});
    root.scrollIntoView();
  };
  const steps = [
    [
      "Your shift",
      null,
      "Enter one completed shift and its bonus line.",
      null,
    ],
    [
      "Offer conditions",
      null,
      "Compare deliveries and online minutes.",
      null,
    ],
    [
      "Heat exception",
      null,
      "Check the warning only if it changes the result.",
      null,
    ],
    [
      "Review question",
      null,
      "Edit a question you can take to support.",
      null,
    ],
  ];
  root.innerHTML =
    '<div class="grid"><div class="card"><div class="tabs"><button id="private" aria-pressed="' +
    !demo +
    '" class="' +
    (!demo ? "active" : "") +
    '">' +
    glyph(icons[0])+"My shift" +
    '</button><button id="demo" aria-pressed="' +
    demo +
    '" class="' +
    (demo ? "active" : "") +
    '">' +
    glyph("M6 4v16l14-8z")+"Try a demo" +
    '</button></div><form autocomplete="off" id="shift">' +
    (demo ? demoForm() : privateForm()) +
    '<div class="actions"><button id="run">' +
    "Check bonus →" +
    '</button><button class="sub" type="button" id="clear">' +
    "Clear" +
    '</button></div></form></div><div><div id="result" aria-live="polite"></div><aside class="card"><small>' +
    "How it works" +
    "</small><h2>" +
    "One shift, four steps" +
    "</h2>" +
    steps
      .map(
        ([a, b, c, d], j) =>
          '<div class="step"><b>' +
          glyph(icons[j]) +
          "</b><div><strong>" +
          tr(a, b) +
          "</strong><p>" +
          tr(c, d) +
          "</p></div></div>",
      )
      .join("") +
    "</aside></div></div>";
  const form = $("#shift");
  if(location.protocol!=="file:"){
    const weatherBox=document.createElement("div");
    weatherBox.className="context";
    form.after(weatherBox);
    import("./weather.js").then(m=>m.weather(weatherBox));
    if(demo){
      $("#run").insertAdjacentHTML("afterend",'<button class="sub" id="delegate" type="submit">Ask agents</button>');
      form.insertAdjacentHTML("beforeend",'<p>Ask agents uses live read actions on the partner sites. Each receives a public record selector after you approve. No API key required.</p>');
    }
  }
  if (!demo) {
    const files = document.createElement("div");
    files.id = "files";
    form.after(files);
    form.insertAdjacentHTML("afterbegin",`<div class="paste"><button type="button" class="sub" id="paste">Paste shift details</button>
      <div hidden><p>Paste two spreadsheet rows with these column names. Tab or comma separated. Use YYYY-MM-DD and 24-hour times. Replace the example with your own values. The optional platform column accepts swiggy or zomato.</p>
      <textarea aria-label="Shift rows" rows="5" maxlength="2500" placeholder="offer,version,zone,day,start,end,orders,minutes,statement,posted,min,threshold,amount,source,exception&#10;RC6,3,Palakkad,2026-05-15,12:00,16:00,6,195,final,0,6,210,120,RC6-v3,heat"></textarea>
      <p>Use pending or final for statement. Use heat only for a confirmed time waiver, none for no waiver. Omit unknown columns. Review all values before checking.</p>
      <button type="button" class="sub" id="populate">Fill listed fields</button><p role="status"></p></div></div>`);
    const area=$(".paste textarea"), info=$(".paste [role=status]");
    $("#paste").onclick=()=>{area.parentElement.hidden=!area.parentElement.hidden};
    $("#populate").onclick=()=>{
      const lines=area.value.trim().split(/\r?\n/);
      const sep=lines[0].includes("\t")?"\t":",";
      const keys=lines[0].split(sep).map(k=>k.trim()), vals=lines[1]?.split(sep).map(v=>v.trim());
      const allowed=[...area.placeholder.split("\n")[0].split(","),"platform"];
      if(lines.length!==2||keys.length!==vals?.length||new Set(keys).size!==keys.length||keys.some((k,i)=>{
        if(!allowed.includes(k))return true;
        const field=form.elements.namedItem(k).cloneNode(true);
        field.value=vals[i];
        return field.value!==vals[i]||!field.checkValidity()||vals[i].length>80;
      })){info.textContent="Check the column names, values and number of rows. No fields changed.";return}
      if(Object.values(values).some(Boolean)&&!confirm("Replace this shift? Omitted fields will be cleared."))return;
      const previousPlatform=values.platform;
      stop();values=Object.fromEntries(keys.map((k,i)=>[k,vals[i]]));
      if(!values.platform)values.platform=previousPlatform;
      render();
      $("#shift h2").insertAdjacentHTML("afterend","<p>Imported locally. Check the values against your records.</p>");
    };
    mountFiles(tr, html, (incoming) => {
      stop();
      values = {};
      result = incoming;
      render();
      $("#result").scrollIntoView({ block: "start" });
    });
    if (result?.packet) {
      form.hidden = true;
      const summary = document.createElement("div");
      summary.className = "evidence";
      const { s, packet } = result;
      summary.innerHTML =
        "<small>" +
        "Imported · unverified" +
        "</small><h2>" +
        html(s.offer) +
        " · v" +
        s.version +
        "</h2>" +
        row("Day", s.day) +
        row("District", s.zone) +
        row("Deliveries", s.orders) +
        row("Online minutes", s.minutes) +
        "<h3>" +
        "Source history" +
        "</h3>";
      for (const [label, records] of [
        ["Offers", packet.offers],
        ["Bulletins", packet.bulletins],
      ]) {
        const n = records.filter((x) => x.current).length;
        summary.innerHTML += row(
          label,
          n > 1
            ? "Conflict"
            : n
              ? "One current record"
              : "No current record",
        );
        for (const rec of records)
          summary.innerHTML +=
            "<details><summary>" +
            html(rec.source) +
            " · " +
            (rec.current ? "Current" : "Superseded") +
            "</summary>" + recordView(rec) + "</details>";
      }
      summary.innerHTML +=
        '<button type="button" class="sub" id="closeCase">' +
        "Close case" +
        "</button>";
      form.before(summary);
      $("#closeCase").onclick = () => clear();
    }
  }
  for (const [k, v] of Object.entries(values))
    if (form.elements.namedItem(k)) form.elements.namedItem(k).value = v;
  const read = () => Object.fromEntries(new FormData(form));
  values = read();
  $("#private").onclick = () => {
    if (demo) clear(false);
  };
  $("#demo").onclick = () => {
    if (!demo) $("#example").click();
  };
  $("#clear").onclick = () => clear();
  const updateEvidence = () => {
    if (demo || form.hidden) return;
    displayPolicy(form);
    const [terms, weather] = form.querySelectorAll("details");
    const pending = values.statement === "pending";
    terms.hidden = pending || !!checkPolicy(values);
    form.elements.posted.closest("label").hidden = pending;
    const reason = local().r.reason;
    const required = !pending && values.exception === "heat" && reason === "bulletin";
    if (required && weather.hidden) weather.open = true;
    weather.hidden = terms.hidden || values.exception !== "heat" ||
      ["orders","normal"].includes(reason);
  };
  updateEvidence();
  form.oninput = (event) => {
    if (!demo && event.target.name==="platform") {
      form.elements.scope.value="";
      form.elements.exception.value="";
    } else if (!demo && values.platform && ["offer","version","day","zone"].includes(event.target.name)) {
      form.elements.scope.value="";
      form.elements.exception.value="";
    }
    stop();
    values = read();
    updateEvidence();
    if($("#delegate")) $("#delegate").disabled=false;
    $("#run").disabled = false;
    show();
    if (demo) preview();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    stop();
    show();
    values = read();
    const token = seq;
    controller = new AbortController();
    $("#run").disabled = true;
    try {
      let next;
      if(demo && e.submitter?.id==="delegate"){
        $("#delegate").disabled=true;
        const {collaborate}=await import("./agents.js");
        if(seq!==token)return;
        next=await collaborate(values.caseId,values.archive==="3",controller.signal,consent,
          line=>{if(seq===token)$("#result").textContent=line});
      }else next=demo?await runDemo():local();
      if (seq === token) {
        result = next;
        show();
        $("#result").scrollIntoView({ block: "start" });
      }
    } catch (err) {
      if (seq === token) {
        $("#result").innerHTML =
          '<p class="tip">' +html(err.message)+' · '+tr(
            "Source unavailable or changed. Check the publisher and retry.",
            null,
          ) +
          "</p>";
      }
    } finally {
      if(seq===token && $("#delegate"))$("#delegate").disabled=false;
      if (seq === token) $("#run").disabled = false;
    }
  };
  if (demo) preview();
  show();
}
function demoForm() {
  return (
    "<h2>" +
    "Sample shifts" +
    '</h2><div class="tip">' +
    tr(
      "Fictional offer and alerts · Palakkad, 15 May 2026 · noon to 4 pm IST. No actual payment.",
      null,
    ) +
    "</div>" +
    pick("caseId", "Scenario", null, [
      ["RC01", "RC01 · Heat break", null],
      ["RC02", "RC02 · Five orders", null],
      ["RC07", "RC07 · Mixed warning", null],
      ["RC04", "RC04 · Revised statement", null],
    ]) +
    '<div id="preview"></div><br>' +
    pick("archive", "Warning source", null, [
      ["2", "Heat archive", null],
      ["3", "Alternative archive", null],
    ])
  );
}
function preview() {
  const s = demos[values.caseId];
  $("#preview").innerHTML =
    row("Offer", "RC6 · v3") +
    row("Deliveries", s.orders) +
    row("Online minutes", s.minutes) +
    row("Statement bonus", money(s.posted));
}
function privateForm() {
  const time = (k, a, b) => field(k, a, b, "time");
  return (
    "<h2>" +
    "Shift details" +
    "</h2><p>" +
    tr(
      "Private on this device · One day in IST. Leave unknowns blank.",
      null,
    ) +
    '</p>' + policyMarkup() + '<div class="fields">' +
    field("offer", "Offer reference", null, "text", 'maxlength="80" placeholder="RC6"') +
    field("version", "Version number", null) +
    field("zone", "District", null, "text", 'maxlength="80" placeholder="Palakkad"') +
    field("day", "Shift date", null, "date") +
    time("start", "Start", null) +
    time("end", "End", null) +
    field("orders", "Eligible deliveries", null) +
    field("minutes", "Online minutes", null) +
    pick("statement", "Statement", null, [
      ["", "Select status", null],
      ["pending", "Pending", null],
      ["final", "Final", null],
    ]) +
    field("posted", "Recorded bonus (₹)", null, "number", 'step=".01"') +
    "</div><details open><summary>" +
    "Accepted offer" +
    "</summary><p>" +
    tr(
      "Use only if this exact offer has one fixed bonus and no other restrictions. Figures are self-reported estimates.",
      null,
    ) +
    '</p><div class="fields">' +
    field("min", "Minimum deliveries", null) +
    field("threshold", "Minimum minutes", null) +
    field(
      "amount",
      "Bonus offered (₹)",
      null,
      "number",
      'step=".01"',
    ) +
    field(
      "source",
      "Offer record reference",
      null,
      "text",
      'maxlength="80"',
    ) +
    "</div>" +
    pick(
      "exception",
      "Confirmed rule for this exact version and shift",
      null,
      [
        ["", "Unknown / other conditions", null],
        ["none", "No waiver", null],
        [
          "heat",
          "Orange/red heatwave at start waives minutes only",
          null,
        ],
      ],
    ) +
    "</details><details><summary>" +
    "Heatwave bulletin, if applicable" +
    "</summary><p>" +
    tr(
      "Use an event-specific, unreplaced record issued that day. All times in IST.",
      null,
    ) +
    '</p><div class="fields">' +
    field("bid", "Bulletin reference", null, "text", 'maxlength="80"') +
    field("district", "Bulletin district", null, "text") +
    field("date", "Bulletin date", null, "date") +
    time("issued", "Issued", null) +
    time("from", "Valid from", null) +
    time("until", "Valid until", null) +
    "</div>" +
    pick("level", "Heatwave level", null, [
      ["", "Unknown / mixed / superseded", null],
      ["yellow", "Yellow", null],
      ["orange", "Orange", null],
      ["red", "Red", null],
      ["explicit-negative", "Explicitly no heatwave", null],
    ]) +
    "</details>"
  );
}
function local() {
  const v = values,
    n = (k) => (v[k] ? Number(v[k]) : NaN);
  const key = {
    offer: v.offer.trim(),
    version: n("version"),
    zone: v.zone.trim(),
    day: v.day,
    start: minutes(v.start),
    end: minutes(v.end),
  };
  const s = {
    ...key,
    statement: v.statement,
    minutes: n("minutes"),
    orders: n("orders"),
    posted: paise(v.posted),
  };
  const t = {
    ...key,
    current: true,
    min: n("min"),
    threshold: n("threshold"),
    amount: paise(v.amount),
    exception: v.exception,
    source: v.source,
    text: v.exception,
  };
  const b = {
    current: true,
    source: v.bid,
    zone: v.district.trim(),
    day: v.date,
    issued: minutes(v.issued),
    from: minutes(v.from),
    until: minutes(v.until),
    level: v.level,
    hazard: "heatwave",
  };
  const policy=checkPolicy(v);
  if(policy)return {s,r:{state:"unknown",reason:policy.reason},links:[],draft:policy.question,policy};
  return { s, t, b, r: evaluate(s, t, b), links: [] };
}
function consent(url, title, bridge=false) {
  const target=new URL(url);
  const names={offer:["Offer",null], version:["Version",null],zone:["District",null],day:["Date",null],start:["Start",null],end:["End",null],at:["Time",null],hazard:["Warning",null]};
  const fields=Array.from(target.searchParams,([key,val])=>{
    const value=["start","end","at"].includes(key) ? String(Math.floor(+val/60)).padStart(2,"0")+":"+String(+val%60).padStart(2,"0")+" IST" :
      val==="heatwave" ? "Heatwave" : val;
    return '<div><dt>'+html(names[key]?tr(...names[key]):key)+'</dt><dd>'+html(value)+'</dd></div>';
  }).join("");
  $("#consent").innerHTML =
    "<h2>" +
    title +
    "</h2><p>" +
    tr(
      "Only the sample lookup fields below will be sent. Your order count and pay stay here. The publisher can see your IP address.",
      null,
    ) +
    '</p><strong>'+html(target.host)+'</strong><dl class="sharing">'+fields+'</dl><details><summary>'+"Technical details"+"</summary><pre>GET " +
    (bridge ? "Agent manifest and read action · "+html(target.origin)+" · public selector "+html(target.searchParams.get("id")) : html(url)) +
    '</pre></details><div class="actions"><button value="yes">' +
    "Allow once" +
    '</button><button class="sub" value="no" autofocus>' +
    "Decline" +
    "</button></div>";
  return new Promise((resolve) => {
    dialog.returnValue = "";
    dialog.onclose = () => resolve(dialog.returnValue === "yes");
    dialog.showModal();
  });
}
let prior = null;
async function runDemo() {
  const id = values.caseId,
    s = demos[id],
    links = [],
    signal = controller.signal,
    alt = values.archive === "3";
  async function read(i, file, source, title) {
    const query=i===1?{offer:s.offer,version:s.version,day:s.day,zone:s.zone,start:s.start,end:s.end}:{zone:s.zone,day:s.day,at:s.start,hazard:"heatwave"}
    const url=cfg.origins[i]+"/"+file+".json?"+new URLSearchParams(query)
    for(let attempt=0;attempt<2;attempt++){
      if(signal.aborted)return
      const prompt=attempt?"Read failed · Retry "+source:title
      if(!await consent(url,prompt))return
      signal.throwIfAborted()
      $("#result").textContent="Reading "+source
      try{
       const res=await fetch(url,{credentials:"omit",redirect:"error",cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(7000)])})
       if(!res.ok||!res.headers.get("content-type")?.includes("application/json"))throw Error()
       const raw=await res.text()
       if(raw.length>4096)throw Error()
       const data=JSON.parse(raw)
       publicRecord(data,file)
       links.push({url,source})
       return data
      }catch{
       signal.throwIfAborted()
       if(attempt)throw Error(source)
      }
    }
  }
  const t = await read(
    1,
    "offer",
    "RC6-v3",
    "Read the accepted offer",
  );
  let b;
  if (evaluate(s, t).reason === "bulletin") {
    const code = id === "RC07" ? "B18" : "B17";
    const raw = await read(
      alt ? 3 : 2,
      (alt ? "alt" : "") + code,
      code,
      "Check the heat exception",
    );
    if (raw) b = normalize(raw, alt);
  }
  const now={id,at:new Date().toLocaleString(),origins:links.map(l=>l.url),offer:t,bulletin:b}
  const previous=prior?.id===id&&JSON.stringify([prior.offer,prior.bulletin,prior.origins])!==JSON.stringify([t,b,now.origins])?prior:null
  if(!signal.aborted)prior=now
  return { s, t, b, links, r: evaluate(s, t, b),previous,now };
}
function recordView(r) {
  const at = value => Number.isInteger(value) ? String(Math.floor(value/60)).padStart(2,"0")+":"+String(value%60).padStart(2,"0") : "—";
  return '<article class="source-card"><small>'+html(r.source)+'</small><h3>'+html(r.zone)+' · '+html(r.day)+'</h3>'+
    (r.offer ? row("Offer",r.offer+" · v"+r.version)+
      row("Shift (IST)",at(r.start)+" – "+at(r.end))+
      row("Delivery target",r.min)+row("Minutes online",r.threshold)+
      row("Bonus",money(r.amount))+
      "<p>"+(r.exception==="heat"?"An orange or red heatwave warning at shift start waives the time requirement only.":"No time waiver.")+"</p>"
    : row("Hazard",r.hazard==="heatwave"?"Heatwave":"Mixed hazards")+
      row("Severity",r.hazard==="heatwave"?r.level:"Heat level unknown")+
      row("Issued (IST)",at(r.issued))+row("Validity (IST)",at(r.from)+" – "+at(r.until)))+
    '<p>'+ (r.current?"Current record":"Superseded")+'</p></article>';
}

function show() {
  const out = $("#result");
  window.onbeforeprint = null;
  out.innerHTML = "";
  out.className = result ? "card" : "";
  $("aside").hidden = !!result;
  const layers=document.querySelectorAll(".rail span");
  const labels=result ? [
    result.t?.min!=null && Number.isFinite(result.t.min)?result.t.min+" orders required":"Offer unverified",
    result.r.reason==="heat"?"Time waived":result.r.reason==="bulletin"?"Warning needed":result.r.reason==="orders"?"Weather skipped":"Heat warning",
    result.r.delta===undefined?"Check evidence":result.r.delta===0?"Amounts match":money(result.r.delta)+" difference"
  ]:["Offer terms","Heat warning","Bonus statement"];
  layers.forEach((el,i)=>el.textContent="0"+(i+1)+"  "+labels[i]);
  if (!result) return;
  const { s, t, b, links, r } = result;
  const known = r.delta !== undefined;
  const ref = [s.offer, s.version ? "v" + s.version : "", s.day]
    .filter(Boolean)
    .join(" · ");
  const message =
    tr(
      "Please confirm the applicable bonus terms and calculation for ",
      null,
    ) +
    ref +
    ". " +
    (known
      ? tr(
          "I completed " +
            s.orders +
            " deliveries in " +
            s.minutes +
            " online minutes. My statement shows " +
            money(s.posted) +
            ". ",
          null +
            s.minutes +
            null +
            s.orders +
            null +
            money(s.posted) +
            null,
        )
      : "") +
    (r.reason === "heat"
      ? tr(
          "Did the recorded heat exception apply to the login requirement?",
          null,
        )
      : r.reason === "terms"
        ? "Could you share the accepted version, delivery target, minimum online time and any heat exception?"
        : r.reason === "bulletin"
          ? "Which heatwave bulletin and severity did you use for this district at shift start?"
          : tr(...reasons[r.reason]));
  out.innerHTML =
    "<small>" +
    tr(
      demo || result.packet?.sample ? "Fictional demo" : "Private estimate",
      demo || result.packet?.sample ? null : null,
    ) +
    "</small><h2>" +
    tr(...states[r.state]) +
    "</h2><p>" +
    tr(...reasons[r.reason]) +
    "</p>" +
    (known
      ? row("Ordinary rule", money(r.normal)) +
        row("With applicable terms", money(r.expected)) +
        row("Posted", money(s.posted)) +
        "<p>" +
        "Difference" +
        '</p><div class="amount">' +
        (r.delta > 0 ? "+" : "") +
        money(r.delta) +
        "</div>"
      : "") +
    "<p>" +
    tr(
      "For review only. No entitlement or payment is confirmed.",
      null,
    ) +
    "</p>" +
    links
      .map(
        (l) =>
          '<a target="_blank" rel="noreferrer" href="' +
          html(new URL(l.url).origin + "/#" + l.source) +
          '">' +
          l.source +
          " →</a>",
      )
      .join("") +
    (demo && t
      ? "<details><summary>" +
        "Source details" +
        "</summary>" + recordView(t) + (b ? recordView(b) : "") + "</details>"
      : "") +
    (known && t
      ? "<p>" +
        html(t.source) +
        " · " +
        t.min +
        " deliveries" +
        " / " +
        t.threshold +
        " min" +
        (r.reason === "heat" || r.reason === "below"
          ? " · " + html(b.source) + " / " + b.level
          : "") +
        "</p>"
      : "") +
    "<label>" +
    "Editable question" +
    '<textarea rows="6">' +
    html(result.draft ?? message) +
    '</textarea></label><div class="actions"><button id="print">' +
    "Print" +
    '</button><button class="sub" id="back">' +
    (result.packet ? "Close" : "Edit") +
    "</button></div>" +
    (demo && values.caseId === "RC01" && r.state === "review"
      ? '<a target="_blank" rel="noreferrer" href="' +
        cfg.origins[1] +
        '/#review">' +
        "Open sample review →" +
        "</a>"
      : "");
  if (!demo && !result.policy && r.reason !== "input" && r.state !== "pending") {
    const section = document.createElement("div");
    section.id = "handoff";
    out.append(section);
    handoff(result, tr, html, money);
  }
  if(demo&&result.now){
   const audit=document.createElement("details")
   const history = entry => "<p>"+html(entry.at)+"</p>"+entry.origins.map(u=>"<p>"+html(new URL(u).hostname)+"</p>").join("")
      + (entry.offer ? recordView(entry.offer) : "") + (entry.bulletin ? recordView(entry.bulletin) : "");
   audit.innerHTML="<summary>"+"Evidence log"+" · "+links.length+"</summary>"+history(result.now)+(result.previous?"<h3>"+"Previous records · history only"+"</h3>"+history(result.previous):"")
   out.append(audit)
  }
  if(result.trace){
    const journal=document.createElement("section");
    journal.className="journal";
    journal.innerHTML="<small>Agent activity · public examples</small><ol>"+result.trace.map(line=>"<li>"+html(line)+"</li>").join("")+"</ol>";
    out.querySelector("label").before(journal);
    const write=document.createElement("button");
    write.textContent="Draft with on-device AI";
    write.className="sub";
    write.onclick=()=>{
      const topic=$("#quick input");
      topic.value=r.reason==="bulletin"?"missing evidence":r.reason==="heat"?"heat break":"review my shift";
      topic.dispatchEvent(new Event("input"));
      $(".writer").open=true;
      $(".writer").scrollIntoView({block:"center"});
      $("#writeLocal").focus({preventScroll:true});
    };
    journal.append(write);
  }
  const ta = $("#result textarea");
  if (r.state === "pending" || r.reason === "input") {
    ta.closest("label").hidden = true;
    $("#print").hidden = true;
  }
  ta.maxLength = 2000;
  if (!$("#print").hidden) {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "Copy question";
    copy.className = "sub";
    const feedback = document.createElement("p");
    feedback.setAttribute("role","status");
    $("#print").after(copy);
    $("#print").parentElement.after(feedback);
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(ta.value);
        feedback.textContent = "Question copied.";
      } catch {
        ta.focus();
        ta.select();
        feedback.textContent = "Copy the selected question from your device menu.";
      }
    };
  }
  const printText = document.createElement("div");
  printText.className = "print-only";
  out.append(printText);
  window.onbeforeprint = () => {
    printText.textContent = ta.value;
  };
  $("#result textarea").oninput = (e) => (result.draft = e.target.value);
  if (known && r.delta < 0) {
    const info = document.createElement("p");
    info.className = "tip";
    info.textContent = tr(
      "The statement shows an extra credit. Ask for an explanation before taking any action.",
      null,
    );
    out.querySelector(".amount").after(info);
  }
  $("#print").onclick = () => window.print();
  $("#back").onclick = () => {
    if (result.packet) return clear();
    stop();
    show();
    $("#shift").scrollIntoView();
  };
}
if (location.hash === "#RC04") {
  demo = true;
  values.caseId = "RC04";
}
render();
const launcher = $("#advanced"), panel = $("#connected");
launcher.onclick = () => {
  panel.hidden = !panel.hidden;
  launcher.setAttribute("aria-expanded", String(!panel.hidden));
  try { sessionStorage.setItem("restclause.chatOpen", String(!panel.hidden)); } catch {}
  if(!panel.hidden) launcher.scrollIntoView({block:"start"});
};
try {
  if(performance.getEntriesByType("navigation")[0]?.type === "reload" &&
     sessionStorage.getItem("restclause.chatOpen")==="true") launcher.click();
} catch {}
try {
  const { boot } = await import("./runtime/index.js");
  await boot("#agent-app", {
    originUrl: new URL("./", import.meta.url).href,
    sandboxWorkerUrl: new URL("./runtime/sandbox-worker.js", import.meta.url)
      .href,
  });
  for (const id of ["input", "send", "key"])
    document.getElementById("ns-" + id)?.setAttribute("data-agent-check", id);
} catch (err) {
  console.error(err);
  $("#agent-app").textContent =
    "Guide unavailable. The shift checker works independently.";
}

function publisher() {
  const offers = cfg.i === 1,
    prefix = cfg.i === 3 ? "alt" : "";
  $("#top div").innerHTML =
    "<small>RestClause · " + "Sample records" + "</small><h1>" +
    tr(
      offers ? "Offer book" : prefix ? "Second archive" : "Heat archive",
      offers ? null : prefix ? null : null,
    ) +
    "</h1><p>" +
    tr(
      "Fictional records for the Palakkad example. Compare the evidence with the terms of the shift.",
      null,
    ) +
    "</p>";
  root.innerHTML =
    '<div class="card"><a href="' +
    cfg.origins[0] +
    '">← Rider desk</a><div id="records"></div><div id="review"></div></div>';
  for (const file of offers ? ["offer"] : [prefix + "B17", prefix + "B18"]) {
    const block = document.createElement("div");
    $("#records").append(block);
    block.textContent = "Loading record…";
    fetch(file + ".json", {cache:"no-store",credentials:"omit",redirect:"error"})
      .then(response=>{if(!response.ok)throw Error();return response.json()})
      .then(raw=>{
        const record=publicRecord(raw,file);
        block.id=record.source;
        block.innerHTML=recordView(record);
        if(location.hash==="#"+block.id) block.scrollIntoView();
      }).catch(()=>{block.textContent="Record unavailable or invalid."});
  }
  if (!offers) return;
  const local=location.origin==="http://127.0.0.1:8701";
  const box = $("#review");
  const refresh = () => {
    const ticket = JSON.parse(sessionStorage.getItem("review") || "null");
    box.innerHTML =
      "<h2>" +
      "Sample review" +
      "</h2><p>" +
      (local ? tr(
        "Fictional RC01 only. The local server receives a random request ID and the sample code. No payment or external filing.",
        null,
      ) :
      "This fictional review stays in this tab. No request will be filed.") +
      '</p><p class="tip">RC01 · RC6 v3 · 6 '+"orders"+' · 195 '+"min"+' · ₹0 · B17</p>';
    if (!ticket) {
      box.innerHTML +=
        '<button id="file">' +
        "Confirm test request" +
        "</button>";

      const pending=sessionStorage.getItem("pendingReview")
      const button=$("#file")
      if(pending)button.textContent='Outcome unknown · Check receipt'
      if(!local)button.textContent='Simulate in this tab only'
      button.onclick=async()=>{
        button.disabled=true
        const request=pending||crypto.randomUUID()
        try{
          let data={id:request}
          if(local){
            sessionStorage.setItem('pendingReview',request)
            const res=await fetch('/demo-receipts/'+request,{method:pending?'GET':'PUT',credentials:'omit',redirect:'error',headers:{'X-RestClause':'RC01'},signal:AbortSignal.timeout(7000)})
            if(pending&&res.status===404){
              sessionStorage.removeItem("pendingReview");refresh()
              box.insertAdjacentHTML("afterbegin","<p>"+"No receipt found. Confirm again only if needed."+"</p>");return
            }
            if(!res.ok)throw Error()
            data=await res.json()
            if(data.request!==request||data.sample!=='RC01'||typeof data.id!=='string')throw Error()
          }
          sessionStorage.setItem("review",JSON.stringify(data))
          sessionStorage.removeItem("pendingReview")
        }catch{ /* Preserve the pending ID. The next action is a read. */ }
        refresh()
      }
    } else {
      box.innerHTML +=
        "<p>Test ID · " +
        html(ticket.id) +
        "</p>" +
        (ticket.reply
          ? "<p>" +
            html(ticket.reply) +
            '</p><a href="' +
            cfg.origins[0] +
            '/#RC04">Compare revised sample RC04 →</a>'
          : '<details><summary>Reviewer · Demo</summary><form><label>Test reply<textarea required maxlength="300">Please compare the separate RC04 sample statement.</textarea></label><button>Record reply</button></form></details>') +
        '<div class="actions"><button class="sub" id="reset">Reset demo</button></div>';
      if (!ticket.reply)
        box.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          ticket.reply = box.querySelector("textarea").value;
          sessionStorage.setItem("review", JSON.stringify(ticket));
          refresh();
        };
      $("#reset").onclick = () => {
        sessionStorage.removeItem("review");
        refresh();
      };
    }
  };
  refresh();
  if (location.hash === "#review") box.scrollIntoView();
}
