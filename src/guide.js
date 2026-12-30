// Local retrieval over English example questions. No network or ledger access.
const topics = [
  [
    /pending|final|statement|bonus/i,
    "Which amount?",
    null,
    "Use the final bonus line for this offer only. A pending or missing line is different from ₹0.",
    null,
  ],
  [
    /heat|orange|red\b|warning|break/i,
    "Heat exception",
    null,
    "Read the offer first. The supported waiver removes only the online minutes test. It requires a qualifying heatwave warning at slot start. A daily colour alone is inconclusive.",
    null,
  ],
  [
    /privacy|private|share|data/i,
    "Privacy",
    null,
    "Your entries stay on this page. A saved private case contains the full records. To ask someone, edit and download just the question. Do not paste private data into AI chat.",
    null,
  ],
  [
    /evidence|version|record|missing/i,
    "Missing evidence",
    null,
    "Ask for the accepted offer version and exact slot. If the waiver could change the amount, request a dated bulletin naming the hazard, district, severity and validity.",
    null,
  ],
  [
    /review|reply|dispute|question/i,
    "Review a result",
    null,
    "Save your private copy first. Share the separate question file. A reviewer opens it in My shift and saves a reply. Reopen the private copy to load that reply.",
    null,
  ],
];
// Nearest-neighbour intent model over character n-grams, tolerant of inflection and typos.
const examples = [
  ["which amount","no bonus posted","bonus missing","final statement","pending"],
  ["heat break","time waiver","orange warning","heatwave","heat exception"],
  ["what gets shared","keep data private","privacy","who can see my data"],
  ["missing evidence","old offer","offer version","which documents"],
  ["contact support","review my shift","reply","dispute the result"],
];
function features(s) {
  const tokens=new Set();
  for(const word of s.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]){
    const padded=" "+word+" ";
    for(let k=0;k+3<=padded.length;k++) tokens.add(padded.slice(k,k+3));
  }
  return tokens;
}
const samples=examples.flatMap((group,i)=>group.map(q=>[features(q),i]));
export function classify(s){
  const input=features(s);
  let score=0.25, best=-1;
  for(const [set,i] of samples){
    let overlap=0;
    for(const x of set) if(input.has(x)) overlap++;
    const similarity=overlap/Math.sqrt(input.size*set.size);
    if(similarity>score){best=i;score=similarity;}
  }
  return best>=0?best:topics.findIndex(([pattern])=>pattern.test(s));
}

let localWorker;
function addWriter(el,tr,input){
  if(location.protocol==="file:" || typeof Worker==="undefined")return;
  const writer=document.createElement("details");
  writer.className="writer";
  writer.innerHTML="<summary>"+"Draft a support question with on-device AI"+"</summary><p>"+
    "SmolLM2 runs here without a key. First use downloads the model and runtime from Hugging Face and jsDelivr. Use Wi-Fi. Only a topic goes to the model. Your shift and typed text stay out of the prompt. Check the English draft before sharing."+
    '</p><button type="button" id="writeLocal">'+"Generate question"+'</button> <button class="sub" type="button" hidden id="cancelLocal">'+"Stop"+'</button><p aria-live="polite"></p><textarea aria-label="AI draft" hidden rows="3"></textarea>';
  el.append(writer);
  const [start,cancel]=writer.querySelectorAll("button"), status=writer.querySelector("[aria-live]"),draft=writer.querySelector("textarea");
  let timeout;
  function finish(message,abort=false){
    clearTimeout(timeout);
    if(abort){localWorker?.terminate();localWorker=null;}
    start.disabled=false;cancel.hidden=true;status.textContent=message;
  }
  cancel.onclick=()=>finish("Stopped.",true);
  start.onclick=()=>{
    const i=topics.findIndex(t=>t.includes(input.value));
    const intent=i>=0?i:classify(input.value);
    const prompt=[
      "Confirm the bonus recorded on my final statement.",
      "Check whether the heatwave waiver applied to my online time.",
      "Explain what information is needed for a review.",
      "Send the version of the offer I accepted.",
      "Review the bonus calculation for my shift."
    ][intent]||"Check whether the heatwave waiver applied to my online time.";
    draft.hidden=true;start.disabled=true;cancel.hidden=false;
    status.textContent="Preparing the local model…";
    const fallback=()=>{
      finish("Model unavailable or draft unsuitable. Here is an editable template.",true);
      draft.value="Could you please "+prompt[0].toLowerCase()+prompt.slice(1,-1)+"?";draft.hidden=false;
    };
    timeout=setTimeout(fallback,180000);
    try{
      localWorker??=new Worker("./draft-worker.js",{type:"module"});
      localWorker.onerror=fallback;
      localWorker.onmessage=({data})=>{
        if(data.progress!==undefined){status.textContent="Model download · "+data.progress+"%";return;}
        let answer=data.answer?.replace(/^["']|["']$/g,"");
        if(answer && /^The [^.!?]+[.]$/i.test(answer))
          answer="Could you confirm whether "+answer[0].toLowerCase()+answer.slice(1,-1)+"?";
        if(!answer || !/^[^.!?]+[?]$/.test(answer)||answer.length>230 || !/bonus|statement|offer|time|support|review|information|heatwave/i.test(answer)||/[₹$0-9]|guarantee|entitled|refund|https?:/i.test(answer))return fallback();
        finish("AI draft · Edit before sharing");
        draft.value=answer;draft.hidden=false;
      };
      localWorker.postMessage(prompt);
    }catch{fallback();}
  };
}
export function mountGuide(tr) {
  document.querySelector("#cancelLocal:not([hidden])")?.click();
  const el = document.querySelector("#quick");
  el.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = "Ask RestClause";
  const text = document.createElement("p");
  text.textContent = tr(
    "No key needed. Ask about a shift, try RC01, RC02, RC04 or RC07, or draft a question using on-device AI.",
    null,
  );
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = tr(
    "What if my statement is pending?",
    null,
  );
  input.setAttribute("aria-label", "Search help");
  input.autocomplete = "off";
  const buttons = document.createElement("div");
  buttons.className = "actions";
  const reply = document.createElement("p");
  reply.setAttribute("role", "status");
  function display(match) {
    reply.textContent = match
      ? tr(match[3], match[4])
      : input.value
        ? "Select the closest topic above."
        : "";
    reply.hidden = !reply.textContent;
  }
  for (const item of topics) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sub";
    button.textContent = tr(item[1], item[2]);
    button.onclick = () => {
      input.value = tr(item[1],item[2]);
      display(item);
    };
    buttons.append(button);
  }
  const cases = {
    RC01: ["Six deliveries met the order target. The fictional heatwave waiver covers the missing 15 minutes. Compare the offer and warning in the demo before requesting review.", null],
    RC02: ["Only five deliveries qualify. The waiver cannot change the six-order requirement. No weather lookup is needed.", null],
    RC07: ["The colour covers several hazards. Ask for a heatwave-specific bulletin valid at noon. The amount stays unknown.", null],
    RC04: ["A separate revised sample statement matches the calculation. A review receipt alone cannot prove a correction.", null]
  };
  input.oninput = () => {
    const code=input.value.toUpperCase().match(/\bRC0[1247]\b/)?.[0];
    if(!code)return display(topics[classify(input.value)]);
    reply.hidden=false;
    reply.textContent="Fictional example · "+code+" — "+tr(...cases[code]);
  };
  display();
  input.maxLength=300;
  el.append(heading, text, input, buttons, reply);
  addWriter(el,tr,input);
}

