import { mountGuide } from "./guide.js";
import { mountFiles, handoff } from "./files.js";
import cfg from "./config.js";
import { evaluate, demos, normalize, publicRecord } from "./rule.js";
const $ = (s) => document.querySelector(s),
  root = $("#workspace"),
  dialog = $("dialog");
let ml = false,
  demo = false,
  values = {},
  result,
  seq = 0,
  controller;
const tr = (a, b) => (ml ? b : a);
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
  pending: ["Wait for the final statement.", "അന്തിമ സ്റ്റേറ്റ്മെന്റ് കാത്തിരിക്കുക."],
  input: [
    "Check all shift fields, including the final bonus and minutes within the slot.",
    "ഷിഫ്റ്റ് സമയം, ബോണസ് ഉൾപ്പെടെ എല്ലാ വിവരങ്ങളും പരിശോധിക്കുക.",
  ],
  terms: [
    "Get the exact offer version with its thresholds, amount and exception wording.",
    "കൃത്യമായ ഓഫർ പതിപ്പും തുകയും ഇളവിന്റെ വ്യവസ്ഥകളും ആവശ്യപ്പെടുക.",
  ],
  orders: [
    "The order target was missed. A heat waiver only changes the time test.",
    "ഓർഡർ എണ്ണം തികഞ്ഞില്ല. ഇളവ് സമയത്തിന് മാത്രം.",
  ],
  normal: [
    "Both ordinary targets were met. No warning was needed.",
    "രണ്ട് നിബന്ധനകളും പാലിച്ചു. മുന്നറിയിപ്പ് ആവശ്യമില്ല.",
  ],
  none: [
    "The time target was missed and this offer has no exception.",
    "സമയം തികഞ്ഞില്ല. ഇളവില്ല.",
  ],
  bulletin: [
    "Get a heatwave-specific warning showing the district, issue time and severity valid at slot opening. A daily colour is insufficient.",
    "ഷിഫ്റ്റ് തുടങ്ങിയപ്പോൾ ബാധകമായ ഉഷ്ണതരംഗ മുന്നറിയിപ്പിന്റെ ജില്ലയും സമയവും തീവ്രതയും വേണം. നിറം മാത്രം പോരാ.",
  ],
  below: [
    "The supplied record does not trigger the waiver.",
    "രേഖ പ്രകാരം ഇളവ് ബാധകമല്ല.",
  ],
  heat: [
    "Orange or red heatwave at slot opening waives the minutes requirement. The order target still applies.",
    "ഷിഫ്റ്റ് തുടങ്ങിയപ്പോൾ ഉഷ്ണതരംഗ മുന്നറിയിപ്പ് ഉള്ളതിനാൽ സമയ നിബന്ധന ഒഴിവായി. ഓർഡർ എണ്ണം ബാധകമാണ്.",
  ],
};
const states = {
  pending: ["Statement pending", "സ്റ്റേറ്റ്മെന്റ് വന്നിട്ടില്ല"],
  unknown: ["More evidence needed", "കൂടുതൽ തെളിവ് വേണം"],
  review: ["Ask for a review", "വീണ്ടും പരിശോധിക്കണം"],
  match: ["Amounts match", "തുകകൾ തുല്യമാണ്"],
};
function render() {
  mountGuide(tr, cfg.i);
  document.documentElement.lang = ml ? "ml" : "en";
  $("#lang").textContent = ml ? "English" : "മലയാളം";
  $("#ask").textContent = tr("Help & AI", "സഹായം");
  if ($("#advanced")) $("#advanced").textContent=tr("Advanced chat · Optional","കൂടുതൽ ചാറ്റ് സൗകര്യങ്ങൾ");
  $("#notice").textContent = tr(
    "Only this optional chat needs a model provider. It receives your messages and may charge for usage. Use sample cases only. The guide and bonus check are free.",
    "സാമ്പിളുകൾക്കുള്ള AI ചാറ്റ്. സെറ്റിങ്ങിൽ മോഡൽ ബന്ധിപ്പിക്കുക. ചാറ്റ് സേവനദാതാവിന് പോകും. സ്വകാര്യ വിവരങ്ങൾ ഫോമിൽ മാത്രം നൽകുക.",
  );
  const glyph = (path) => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const icons = [
    "M5 4h14v17l-4-2-3 2-3-2-4 2z M9 9h6M9 13h4",
    "M3 4h9l9 9-8 8-10-10z M8 8h.01",
    "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    "M4 4h16v13H9l-5 4zM8 9h8m-8 4h5"
  ];
  $("#ask").insertAdjacentHTML("afterbegin",glyph(icons[3]));
  $("#lang").insertAdjacentHTML("afterbegin",glyph("M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2"));
  $("#top").innerHTML = `
    <img fetchpriority="high" src="kerala.jpg" alt="">
    <div><small>${glyph(icons[2])} ${tr("Rider desk · Kerala", "റൈഡർ ഡെസ്ക് · കേരളം")}</small>
    <h1>${tr("Check your <em>shift bonus.</em>", "ഷിഫ്റ്റ് ബോണസ് പരിശോധിക്കാം.")}</h1>
    <p>${tr("Took a break in the heat? See if your offer’s time exception could change your delivery bonus.", "ചൂടിൽ വിശ്രമമെടുത്തോ? ഓഫറിലെ സമയ ഇളവ് ബോണസിനെ എങ്ങനെ ബാധിക്കുമെന്ന് നോക്കാം.")}</p>
    <section class="heroActions"><a href="#workspace" id="start">${tr("Check my shift","ഷിഫ്റ്റ് പരിശോധിക്കാം")} ↘</a><button type="button" id="example">${tr("Explore a sample shift","മാതൃക നോക്കാം")} &nbsp; →</button></section></div>`;
  if (cfg.i) {

    publisher();
  }
  drawDial();
  if(cfg.i)return;
  $("#start").onclick = (ev) => {
    if(demo){$("#private").click();if(demo)ev.preventDefault()}
  };
  $("#example").onclick = () => {
    if (!demo && (result || Object.values(values).some(Boolean))) {
      if (!confirm(tr("Clear this shift and open the fictional sample?", "ഈ ഷിഫ്റ്റ് മായ്ച്ച് മാതൃക തുറക്കണോ?"))) return;
    }
    clear(true);
    $("#shift select").focus({preventScroll:true});
    root.scrollIntoView();
  };
  const steps = [
    [
      "Your shift",
      "ഷിഫ്റ്റ്",
      "Enter one completed shift and its bonus line.",
      "ഒരു ഷിഫ്റ്റിന്റെ രേഖകൾ നൽകുക.",
    ],
    [
      "Offer conditions",
      "ഓഫർ വ്യവസ്ഥകൾ",
      "Compare deliveries and online minutes.",
      "ഡെലിവറിയും സമയവും താരതമ്യം ചെയ്യുക.",
    ],
    [
      "Heat exception",
      "ഉഷ്ണതരംഗ ഇളവ്",
      "Check the warning only if it changes the result.",
      "ആവശ്യമെങ്കിൽ മാത്രം മുന്നറിയിപ്പ് പരിശോധിക്കുക.",
    ],
    [
      "Review question",
      "പരിശോധന",
      "Edit a question you can take to support.",
      "സപ്പോർട്ടിനുള്ള ചോദ്യം തയ്യാറാക്കുക.",
    ],
  ];
  root.innerHTML =
    '<div class="grid"><div class="card"><div class="tabs"><button id="private" aria-pressed="' +
    !demo +
    '" class="' +
    (!demo ? "active" : "") +
    '">' +
    glyph(icons[0])+tr("My shift", "എന്റെ ഷിഫ്റ്റ്") +
    '</button><button id="demo" aria-pressed="' +
    demo +
    '" class="' +
    (demo ? "active" : "") +
    '">' +
    glyph("M6 4v16l14-8z")+tr("Try a demo", "ഡെമോ കാണുക") +
    '</button></div><form autocomplete="off" id="shift">' +
    (demo ? demoForm() : privateForm()) +
    '<div class="actions"><button id="run">' +
    tr("Check bonus →", "പരിശോധിക്കുക →") +
    '</button><button class="sub" type="button" id="clear">' +
    tr("Clear", "മായ്ക്കുക") +
    '</button></div></form></div><div><div id="result" aria-live="polite"></div><aside class="card"><small>' +
    tr("How it works", "പ്രവർത്തനം") +
    "</small><h2>" +
    tr("One shift, four steps", "ഒരു ഷിഫ്റ്റ്, നാല് ഘട്ടങ്ങൾ") +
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
  if (!demo) {
    const files = document.createElement("div");
    files.id = "files";
    form.after(files);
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
        tr("Imported · unverified", "ഇറക്കുമതി · സ്ഥിരീകരിച്ചിട്ടില്ല") +
        "</small><h2>" +
        html(s.offer) +
        " · v" +
        s.version +
        "</h2>" +
        row(tr("Day", "തീയതി"), s.day) +
        row(tr("District", "ജില്ല"), s.zone) +
        row(tr("Deliveries", "ഡെലിവറി"), s.orders) +
        row(tr("Online minutes", "മിനിറ്റ്"), s.minutes) +
        "<h3>" +
        tr("Source history", "രേഖകളുടെ ചരിത്രം") +
        "</h3>";
      for (const [label, records] of [
        [tr("Offers", "ഓഫറുകൾ"), packet.offers],
        [tr("Bulletins", "മുന്നറിയിപ്പുകൾ"), packet.bulletins],
      ]) {
        const n = records.filter((x) => x.current).length;
        summary.innerHTML += row(
          label,
          n > 1
            ? tr("Conflict", "പൊരുത്തക്കേട്")
            : n
              ? tr("One current record", "ഒരു രേഖ")
              : tr("No current record", "രേഖയില്ല"),
        );
        for (const rec of records)
          summary.innerHTML +=
            "<details><summary>" +
            html(rec.source) +
            " · " +
            (rec.current ? tr("Current", "നിലവിൽ") : tr("Superseded", "പഴയത്")) +
            "</summary>" + recordView(rec) + "</details>";
      }
      summary.innerHTML +=
        '<button type="button" class="sub" id="closeCase">' +
        tr("Close case", "അടയ്ക്കുക") +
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
    const [terms, weather] = form.querySelectorAll("details");
    const pending = values.statement === "pending";
    terms.hidden = pending;
    form.elements.posted.closest("label").hidden = pending;
    const reason = local().r.reason;
    const required = !pending && values.exception === "heat" && reason === "bulletin";
    if (required && weather.hidden) weather.open = true;
    weather.hidden = pending || values.exception !== "heat" ||
      ["orders","normal"].includes(reason);
  };
  updateEvidence();
  form.oninput = () => {
    stop();
    values = read();
    updateEvidence();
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
      const next = demo ? await runDemo() : local();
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
            "രേഖ ലഭ്യമല്ല. വീണ്ടും ശ്രമിക്കുക.",
          ) +
          "</p>";
      }
    } finally {
      if (seq === token) $("#run").disabled = false;
    }
  };
  if (demo) preview();
  show();
}
function demoForm() {
  return (
    "<h2>" +
    tr("Sample shifts", "സാമ്പിൾ ഷിഫ്റ്റുകൾ") +
    '</h2><div class="tip">' +
    tr(
      "Fictional offer and alerts · Palakkad, 15 May 2026 · noon to 4 pm IST. No actual payment.",
      "സാങ്കൽപ്പിക ഓഫറും മുന്നറിയിപ്പും · പാലക്കാട്, 15 മേയ് 2026 · 12–4. പണമിടപാടില്ല.",
    ) +
    "</div>" +
    pick("caseId", "Scenario", "ഉദാഹരണം", [
      ["RC01", "RC01 · Heat break", "RC01 · ഇടവേള"],
      ["RC02", "RC02 · Five orders", "RC02 · അഞ്ച് ഓർഡർ"],
      ["RC07", "RC07 · Mixed warning", "RC07 · അവ്യക്തമായ മുന്നറിയിപ്പ്"],
      ["RC04", "RC04 · Revised statement", "RC04 · പുതുക്കിയ തുക"],
    ]) +
    '<div id="preview"></div><br>' +
    pick("archive", "Warning source", "മുന്നറിയിപ്പ് ഉറവിടം", [
      ["2", "Heat archive", "ആർക്കൈവ്"],
      ["3", "Alternative archive", "മറ്റൊരു ആർക്കൈവ്"],
    ])
  );
}
function preview() {
  const s = demos[values.caseId];
  $("#preview").innerHTML =
    row(tr("Offer", "ഓഫർ"), "RC6 · v3") +
    row(tr("Deliveries", "ഡെലിവറി"), s.orders) +
    row(tr("Online minutes", "മിനിറ്റ്"), s.minutes) +
    row(tr("Statement bonus", "ബോണസ്"), money(s.posted));
}
function privateForm() {
  const time = (k, a, b) => field(k, a, b, "time");
  return (
    "<h2>" +
    tr("Shift details", "ഷിഫ്റ്റ് വിവരങ്ങൾ") +
    "</h2><p>" +
    tr(
      "Private on this device · One day in IST. Leave unknowns blank.",
      "വിവരങ്ങൾ ഇവിടെ മാത്രം. ഒരു ദിവസത്തെ ഇന്ത്യൻ സമയം. അറിയാത്തത് ഒഴിച്ചിടുക.",
    ) +
    '</p><div class="fields">' +
    field("offer", "Offer reference", "ഓഫർ നമ്പർ", "text", 'maxlength="80" placeholder="RC6"') +
    field("version", "Version number", "പതിപ്പ്") +
    field("zone", "District", "ജില്ല", "text", 'maxlength="80" placeholder="Palakkad"') +
    field("day", "Shift date", "തീയതി", "date") +
    time("start", "Start", "തുടക്കം") +
    time("end", "End", "അവസാനം") +
    field("orders", "Eligible deliveries", "യോഗ്യമായ ഡെലിവറി") +
    field("minutes", "Online minutes", "ഓൺലൈൻ മിനിറ്റ്") +
    pick("statement", "Statement", "സ്റ്റേറ്റ്മെന്റ്", [
      ["", "Select status", "തിരഞ്ഞെടുക്കുക"],
      ["pending", "Pending", "കാത്തിരിക്കുന്നു"],
      ["final", "Final", "അന്തിമം"],
    ]) +
    field("posted", "Recorded bonus (₹)", "ബോണസ് (₹)", "number", 'step=".01"') +
    "</div><details open><summary>" +
    tr("Accepted offer", "സ്വീകരിച്ച ഓഫർ") +
    "</summary><p>" +
    tr(
      "Use only if this exact offer has one fixed bonus and no other restrictions. Figures are self-reported estimates.",
      "മറ്റു വ്യവസ്ഥകളില്ലാത്ത സ്ഥിര ബോണസിന് മാത്രം. നൽകിയ വിവരങ്ങൾ അനുസരിച്ചുള്ള ഏകദേശ കണക്ക്.",
    ) +
    '</p><div class="fields">' +
    field("min", "Minimum deliveries", "കുറഞ്ഞ ഡെലിവറി") +
    field("threshold", "Minimum minutes", "കുറഞ്ഞ മിനിറ്റ്") +
    field(
      "amount",
      "Bonus offered (₹)",
      "വാഗ്ദാനം ചെയ്ത തുക (₹)",
      "number",
      'step=".01"',
    ) +
    field(
      "source",
      "Offer record reference",
      "രേഖയുടെ ഐഡി",
      "text",
      'maxlength="80"',
    ) +
    "</div>" +
    pick(
      "exception",
      "Confirmed rule for this exact version and shift",
      "ഇതേ പതിപ്പിനും ഷിഫ്റ്റിനും ബാധകമായ നിയമം",
      [
        ["", "Unknown / other conditions", "അറിയില്ല / മറ്റ് നിബന്ധനകൾ"],
        ["none", "No waiver", "ഇളവില്ല"],
        [
          "heat",
          "Orange/red heatwave at start waives minutes only",
          "തുടക്കത്തിൽ ഓറഞ്ച്/റെഡ് ഉഷ്ണതരംഗം വന്നാൽ സമയ ഇളവ് മാത്രം",
        ],
      ],
    ) +
    "</details><details><summary>" +
    tr("Heatwave bulletin, if applicable", "ബാധകമായ ഉഷ്ണതരംഗ രേഖ") +
    "</summary><p>" +
    tr(
      "Use an event-specific, unreplaced record issued that day. All times in IST.",
      "അന്നത്തെ ഏറ്റവും പ്രസക്തമായ, മാറ്റിയിട്ടില്ലാത്ത ഉഷ്ണതരംഗ രേഖ മാത്രം.",
    ) +
    '</p><div class="fields">' +
    field("bid", "Bulletin reference", "രേഖ നമ്പർ", "text", 'maxlength="80"') +
    field("district", "Bulletin district", "ജില്ല", "text") +
    field("date", "Bulletin date", "തീയതി", "date") +
    time("issued", "Issued", "പ്രസിദ്ധീകരിച്ചത്") +
    time("from", "Valid from", "തുടക്കം") +
    time("until", "Valid until", "അവസാനം") +
    "</div>" +
    pick("level", "Heatwave level", "ഉഷ്ണതരംഗ നില", [
      ["", "Unknown / mixed / superseded", "അവ്യക്തം / മാറ്റിയ രേഖ"],
      ["yellow", "Yellow", "മഞ്ഞ"],
      ["orange", "Orange", "ഓറഞ്ച്"],
      ["red", "Red", "ചുവപ്പ്"],
      ["explicit-negative", "Explicitly no heatwave", "ഉഷ്ണതരംഗമില്ലെന്ന് രേഖയുണ്ട്"],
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
  return { s, t, b, r: evaluate(s, t, b), links: [] };
}
function consent(url, title) {
  const target=new URL(url);
  const names={offer:["Offer","ഓഫർ"], version:["Version","പതിപ്പ്"],zone:["District","ജില്ല"],day:["Date","തീയതി"],start:["Start","തുടക്കം"],end:["End","അവസാനം"],at:["Time","സമയം"],hazard:["Warning","മുന്നറിയിപ്പ്"]};
  const fields=Array.from(target.searchParams,([key,val])=>{
    const value=["start","end","at"].includes(key) ? String(Math.floor(+val/60)).padStart(2,"0")+":"+String(+val%60).padStart(2,"0")+" IST" :
      val==="heatwave" ? tr("Heatwave","ഉഷ്ണതരംഗം") : val;
    return '<div><dt>'+html(names[key]?tr(...names[key]):key)+'</dt><dd>'+html(value)+'</dd></div>';
  }).join("");
  $("#consent").innerHTML =
    "<h2>" +
    title +
    "</h2><p>" +
    tr(
      "Only the sample lookup fields below will be sent. Your order count and pay stay here. The publisher can see your IP address.",
      "താഴെയുള്ള മാതൃകാ വിവരങ്ങൾ മാത്രം അയയ്ക്കും. ഓർഡർ എണ്ണവും വേതനവും ഇവിടെ തുടരും. സൈറ്റിന് IP കാണാം.",
    ) +
    '</p><strong>'+html(target.host)+'</strong><dl class="sharing">'+fields+'</dl><details><summary>'+tr("Technical details","സാങ്കേതിക വിവരങ്ങൾ")+"</summary><pre>GET " +
    html(url) +
    '</pre></details><div class="actions"><button value="yes">' +
    tr("Allow once", "അനുവദിക്കുക") +
    '</button><button class="sub" value="no" autofocus>' +
    tr("Decline", "വേണ്ട") +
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
      const prompt=attempt?tr("Read failed · Retry ","വീണ്ടും ശ്രമിക്കുക · ")+source:title
      if(!await consent(url,prompt))return
      signal.throwIfAborted()
      $("#result").textContent=tr("Reading ","പരിശോധിക്കുന്നു ")+source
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
    tr("Read the accepted offer", "ഓഫർ പരിശോധിക്കുക"),
  );
  let b;
  if (evaluate(s, t).reason === "bulletin") {
    const code = id === "RC07" ? "B18" : "B17";
    const raw = await read(
      alt ? 3 : 2,
      (alt ? "alt" : "") + code,
      code,
      tr("Check the heat exception", "മുന്നറിയിപ്പ് പരിശോധിക്കുക"),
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
    (r.offer ? row(tr("Offer","ഓഫർ"),r.offer+" · v"+r.version)+
      row(tr("Shift (IST)","ഷിഫ്റ്റ്"),at(r.start)+" – "+at(r.end))+
      row(tr("Delivery target","ഡെലിവറി ലക്ഷ്യം"),r.min)+row(tr("Minutes online","ഓൺലൈൻ മിനിറ്റ്"),r.threshold)+
      row(tr("Bonus","ബോണസ്"),money(r.amount))+
      "<p>"+(r.exception==="heat"?tr("An orange or red heatwave warning at shift start waives the time requirement only.","ഷിഫ്റ്റ് തുടങ്ങുമ്പോൾ ഓറഞ്ച് അല്ലെങ്കിൽ ചുവപ്പ് ഉഷ്ണതരംഗ മുന്നറിയിപ്പുണ്ടെങ്കിൽ സമയത്തിൽ മാത്രം ഇളവ്."):tr("No time waiver.","സമയ ഇളവില്ല."))+"</p>"
    : row(tr("Hazard","അപകടം"),r.hazard==="heatwave"?tr("Heatwave","ഉഷ്ണതരംഗം"):tr("Mixed hazards","ഒന്നിലധികം അപകടങ്ങൾ"))+
      row(tr("Severity","തീവ്രത"),r.hazard==="heatwave"?r.level:tr("Heat level unknown","തീവ്രത വ്യക്തമല്ല"))+
      row(tr("Issued (IST)","പ്രസിദ്ധീകരിച്ചത്"),at(r.issued))+row(tr("Validity (IST)","കാലാവധി"),at(r.from)+" – "+at(r.until)))+
    '<p>'+ (r.current?tr("Current record","നിലവിലെ രേഖ"):tr("Superseded","പഴയ രേഖ"))+'</p></article>';
}

function show() {
  const out = $("#result");
  window.onbeforeprint = null;
  out.innerHTML = "";
  out.className = result ? "card" : "";
  $("aside").hidden = !!result;
  if (!result) return;
  const { s, t, b, links, r } = result;
  const known = r.delta !== undefined;
  const ref = [s.offer, s.version ? "v" + s.version : "", s.day]
    .filter(Boolean)
    .join(" · ");
  const message =
    tr(
      "Please confirm the applicable bonus terms and calculation for ",
      "ഈ ഷിഫ്റ്റിന് ബാധകമായ ബോണസ് നിയമവും കണക്കും വ്യക്തമാക്കാമോ? ",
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
          "ഞാൻ " +
            s.minutes +
            " മിനിറ്റിൽ " +
            s.orders +
            " ഡെലിവറി പൂർത്തിയാക്കി. സ്റ്റേറ്റ്മെന്റിൽ " +
            money(s.posted) +
            " ആണ്. ",
        )
      : "") +
    (r.reason === "heat"
      ? tr(
          "Did the recorded heat exception apply to the login requirement?",
          "സമയ നിബന്ധനയ്ക്ക് ഉഷ്ണതരംഗ ഇളവ് ബാധകമായിരുന്നോ?",
        )
      : r.reason === "terms"
        ? tr("Could you share the accepted version, delivery target, minimum online time and any heat exception?", "സ്വീകരിച്ച ഓഫറിന്റെ പതിപ്പ്, ആവശ്യമായ ഡെലിവറി എണ്ണം, കുറഞ്ഞ സമയം, ചൂടിനുള്ള ഇളവ് എന്നിവ അറിയിക്കാമോ?")
        : r.reason === "bulletin"
          ? tr("Which heatwave bulletin and severity did you use for this district at shift start?", "ഷിഫ്റ്റ് തുടങ്ങിയപ്പോൾ ഈ ജില്ലയിൽ ഏത് ഉഷ്ണതരംഗ മുന്നറിയിപ്പും തീവ്രതയുമാണ് പരിഗണിച്ചത്?")
          : tr(...reasons[r.reason]));
  out.innerHTML =
    "<small>" +
    tr(
      demo || result.packet?.sample ? "Fictional demo" : "Private estimate",
      demo || result.packet?.sample ? "ഡെമോ" : "ഏകദേശ കണക്ക്",
    ) +
    "</small><h2>" +
    tr(...states[r.state]) +
    "</h2><p>" +
    tr(...reasons[r.reason]) +
    "</p>" +
    (known
      ? row(tr("Ordinary rule", "സാധാരണ തുക"), money(r.normal)) +
        row(tr("With applicable terms", "വ്യവസ്ഥ പ്രകാരം"), money(r.expected)) +
        row(tr("Posted", "രേഖയിൽ"), money(s.posted)) +
        "<p>" +
        tr("Difference", "വ്യത്യാസം") +
        '</p><div class="amount">' +
        (r.delta > 0 ? "+" : "") +
        money(r.delta) +
        "</div>"
      : "") +
    "<p>" +
    tr(
      "For review only. No entitlement or payment is confirmed.",
      "പരിശോധനയ്ക്ക് മാത്രം. പണം ഉറപ്പാക്കുന്നില്ല.",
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
        tr("Source details", "രേഖകൾ") +
        "</summary>" + recordView(t) + (b ? recordView(b) : "") + "</details>"
      : "") +
    (known && t
      ? "<p>" +
        html(t.source) +
        " · " +
        t.min +
        tr(" deliveries", " ഡെലിവറി") +
        " / " +
        t.threshold +
        " min" +
        (r.reason === "heat" || r.reason === "below"
          ? " · " + html(b.source) + " / " + b.level
          : "") +
        "</p>"
      : "") +
    "<label>" +
    tr("Editable question", "ചോദ്യം തിരുത്താം") +
    '<textarea rows="6">' +
    html(result.draft ?? message) +
    '</textarea></label><div class="actions"><button id="print">' +
    tr("Print", "പ്രിന്റ്") +
    '</button><button class="sub" id="back">' +
    (result.packet ? tr("Close", "അടയ്ക്കുക") : tr("Edit", "തിരുത്തുക")) +
    "</button></div>" +
    (demo && values.caseId === "RC01" && r.state === "review"
      ? '<a target="_blank" rel="noreferrer" href="' +
        cfg.origins[1] +
        '/#review">' +
        tr("Open sample review →", "ഡെമോ റിവ്യൂ →") +
        "</a>"
      : "");
  if (!demo && r.reason !== "input" && r.state !== "pending") {
    const section = document.createElement("div");
    section.id = "handoff";
    out.append(section);
    handoff(result, tr, html, money);
  }
  if(demo&&result.now){
   const audit=document.createElement("details")
   const history = entry => "<p>"+html(entry.at)+"</p>"+entry.origins.map(u=>"<p>"+html(new URL(u).hostname)+"</p>").join("")
      + (entry.offer ? recordView(entry.offer) : "") + (entry.bulletin ? recordView(entry.bulletin) : "");
   audit.innerHTML="<summary>"+tr("Evidence log","രേഖകൾ")+" · "+links.length+"</summary>"+history(result.now)+(result.previous?"<h3>"+tr("Previous records · history only","മുമ്പത്തെ രേഖകൾ")+"</h3>"+history(result.previous):"")
   out.append(audit)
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
    copy.textContent = tr("Copy question", "ചോദ്യം പകർത്തുക");
    copy.className = "sub";
    const feedback = document.createElement("p");
    feedback.setAttribute("role","status");
    $("#print").after(copy);
    $("#print").parentElement.after(feedback);
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(ta.value);
        feedback.textContent = tr("Question copied.", "ചോദ്യം പകർത്തി.");
      } catch {
        ta.focus();
        ta.select();
        feedback.textContent = tr("Copy the selected question from your device menu.", "തിരഞ്ഞെടുത്ത ചോദ്യം മെനുവിൽ നിന്ന് പകർത്തുക.");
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
      "സ്റ്റേറ്റ്മെന്റിൽ അധിക തുക കാണുന്നു. ആദ്യം വിശദീകരണം തേടുക.",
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
$("#lang").onclick = () => {
  if (!result) stop();
  ml = !ml;
  render();
};
if (location.hash === "#RC04") {
  demo = true;
  values.caseId = "RC04";
}
// The dial shows wall time in Kerala. Calculations use only the shift records.
function drawDial() {
  const hero = $("#top");
  const dial = document.createElement("figure");
  dial.className = "dial";
  dial.setAttribute("aria-hidden", "true");
  const ticks = Array.from({length:60}, (_,i) =>
    '<path transform="rotate('+i*6+' 120 120)" d="M120 15v'+(i%5?5:12)+'" stroke-width="'+(i%5?1:3)+'" opacity="'+(i%5?.56:1)+'"/>'
  ).join("");
  dial.innerHTML = '<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-linecap="round">'+
    '<circle cx="120" cy="120" r="113" stroke-opacity=".52"/>'+ticks+
    '<g fill="currentColor" stroke="none" text-anchor="middle" font-size="11" letter-spacing="2"><text x="120" y="45">12</text><text x="199" y="124">3</text><text x="41" y="124">9</text></g>'+
    '<path class="hour" d="M120 120V74" stroke-width="8"/><path class="minute" d="M120 120V51" stroke-width="5"/>'+
    '<circle cx="120" cy="120" r="7" fill="#ffb564" stroke-width="2"/></svg>'+
    '<figcaption><time></time><span>KERALA · IST</span></figcaption>';
  // Separate planes for the case, frosted face, moving hand and crystal.
  const casework = document.createElement("span");
  casework.className = "bezel";
  for(let k=1;k<=16;k++){
    const rim=document.createElement("i");
    rim.style.transform="translateZ(-"+k+"px)";
    casework.append(rim);
  }
  const second=document.createElement("span");
  second.className="sweep";
  second.style.animationDelay=-(Date.now()%60000)/1000+"s";
  dial.prepend(casework);
  dial.append(second);
  const spin=document.createElement("button");
  spin.type="button";
  spin.className="spin";
  spin.textContent=tr("↻  Rotate 3D","↻  3D തിരിക്കുക");
  spin.onclick=()=>{
    const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
    if(reduced){dial.classList.toggle("angled");return;}
    dial.animate([
      {transform:getComputedStyle(dial).transform},
      {transform:"translateY(-50%) rotateX(18deg) rotateY(55deg)",offset:.35},
      {transform:"translateY(-50%) rotateX(-12deg) rotateY(-52deg)",offset:.72},
      {transform:getComputedStyle(dial).transform}
    ],{duration:1900,easing:"ease-in-out"});
  };
  hero.append(dial,spin);
  const clock = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  function update(){
    if (!dial.isConnected) return;
    const value=clock.format(new Date()), [h,m]=value.split(":").map(Number);
    dial.querySelector("time").textContent=value;
    dial.querySelector(".hour").style.transform="rotate("+(h*30+m/2)+"deg)";
    dial.querySelector(".minute").style.transform="rotate("+m*6+"deg)";
    setTimeout(update,60020-Date.now()%60000);
  }
  update();
  hero.onpointermove = e => {
    if(e.pointerType!=="mouse" || !matchMedia("(prefers-reduced-motion:no-preference)").matches)return;
    const r=hero.getBoundingClientRect();
    hero.style.setProperty("--tilt",((e.clientX-r.left)/r.width-.5)*54+"deg");
    hero.style.setProperty("--lift",(.5-(e.clientY-r.top)/r.height)*38+"deg");
  };
  hero.onpointerleave=()=>{hero.style.removeProperty("--tilt");hero.style.removeProperty("--lift")};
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
    "<small>RestClause · " + tr("Sample records","മാതൃകാ രേഖകൾ") + "</small><h1>" +
    tr(
      offers ? "Offer book" : prefix ? "Second archive" : "Heat archive",
      offers ? "ഓഫറുകൾ" : prefix ? "മറ്റൊരു ആർക്കൈവ്" : "മുന്നറിയിപ്പുകൾ",
    ) +
    "</h1><p>" +
    tr(
      "Fictional records for the sample shift in Palakkad. No account needed.",
      "പരീക്ഷണത്തിനുള്ള സാങ്കൽപ്പിക രേഖകൾ.",
    ) +
    "</p>";
  root.innerHTML =
    '<div class="card"><a href="' +
    cfg.origins[0] +
    '">← Rider desk</a><div id="records"></div><div id="review"></div></div>';
  for (const file of offers ? ["offer"] : [prefix + "B17", prefix + "B18"]) {
    const block = document.createElement("div");
    $("#records").append(block);
    block.textContent = tr("Loading record…","രേഖ തുറക്കുന്നു…");
    fetch(file + ".json", {cache:"no-store",credentials:"omit",redirect:"error"})
      .then(response=>{if(!response.ok)throw Error();return response.json()})
      .then(raw=>{
        const record=publicRecord(raw,file);
        block.id=record.source;
        block.innerHTML=recordView(record);
        if(location.hash==="#"+block.id) block.scrollIntoView();
      }).catch(()=>{block.textContent=tr("Record unavailable or invalid.","രേഖ ലഭ്യമല്ല.")});
  }
  if (!offers) return;
  const local=location.origin==="http://127.0.0.1:8701";
  const box = $("#review");
  const refresh = () => {
    const ticket = JSON.parse(sessionStorage.getItem("review") || "null");
    box.innerHTML =
      "<h2>" +
      tr("Sample review", "ഡെമോ റിവ്യൂ") +
      "</h2><p>" +
      (local ? tr(
        "Fictional RC01 only. The local server receives a random request ID and the sample code. No payment or external filing.",
        "RC01 ഉദാഹരണം മാത്രം. ഐഡിയും ഡെമോ കോഡും ലോക്കൽ സെർവറിൽ. പണമിടപാടില്ല.",
      ) :
      tr("This fictional review stays in this tab. No request will be filed.", "ഈ മാതൃക ഈ ടാബിൽ മാത്രം. അപേക്ഷ അയയ്ക്കില്ല.")) +
      '</p><p class="tip">RC01 · RC6 v3 · 6 '+tr("orders","ഓർഡർ")+' · 195 '+tr("min","മിനിറ്റ്")+' · ₹0 · B17</p>';
    if (!ticket) {
      box.innerHTML +=
        '<button id="file">' +
        tr("Confirm test request", "ഡെമോ അപേക്ഷ ഉറപ്പാക്കുക") +
        "</button>";

      const pending=sessionStorage.getItem("pendingReview")
      const button=$("#file")
      if(pending)button.textContent=tr('Outcome unknown · Check receipt','ഫലം അറിയില്ല · പരിശോധിക്കുക')
      if(!local)button.textContent=tr('Simulate in this tab only','ഈ ടാബിൽ മാത്രം പരീക്ഷിക്കുക')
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
              box.insertAdjacentHTML("afterbegin","<p>"+tr("No receipt found. Confirm again only if needed.","രസീത് കിട്ടിയില്ല. ആവശ്യമെങ്കിൽ വീണ്ടും ഉറപ്പിക്കുക.")+"</p>");return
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

