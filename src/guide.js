// Local retrieval over bilingual example questions. No network or ledger access.
const topics = [
  [
    /pending|final|statement|bonus|ബോണസ്|സ്റ്റേറ്റ്മെന്റ്|ലഭിച്ചില്ല/i,
    "Which amount?",
    "ഏത് തുക?",
    "Use the final bonus line for this offer only. A pending or missing line is different from ₹0.",
    "ഈ ഓഫറിന്റെ അന്തിമ ബോണസ് മാത്രം നൽകുക. തുക അറിയില്ലെങ്കിൽ പൂജ്യം നൽകരുത്.",
  ],
  [
    /heat|orange|red\b|warning|break|ചൂട്|ഉഷ്ണ|ഇളവ്/i,
    "Heat exception",
    "ചൂടിലെ ഇളവ്",
    "Read the offer first. The supported waiver removes only the online minutes test. It requires a qualifying heatwave warning at slot start. A daily colour alone is inconclusive.",
    "ആദ്യം ഓഫർ പരിശോധിക്കുക. ഷിഫ്റ്റ് തുടക്കത്തിലെ ഉഷ്ണതരംഗ മുന്നറിയിപ്പ് അടിസ്ഥാനമാക്കി സമയം മാത്രം ഒഴിവാക്കുന്ന നിബന്ധനയാണ് പിന്തുണയ്ക്കുന്നത്. നിറം മാത്രം പോരാ.",
  ],
  [
    /privacy|private|share|data|സ്വകാര്യ|വിവര/i,
    "Privacy",
    "സ്വകാര്യത",
    "Your entries stay on this page. A saved private case contains the full records. To ask someone, edit and download just the question. Do not paste private data into AI chat.",
    "വിവരങ്ങൾ ഈ പേജിൽ തുടരും. സ്വകാര്യ ഫയലിൽ മുഴുവൻ രേഖകളും ഉണ്ടാകും. ചോദ്യം മാത്രം തിരുത്തി പങ്കിടുക. സ്വകാര്യ വിവരങ്ങൾ AI ചാറ്റിൽ നൽകരുത്.",
  ],
  [
    /evidence|version|record|missing|തെളിവ്|രേഖ/i,
    "Missing evidence",
    "തെളിവുകൾ",
    "Ask for the accepted offer version and exact slot. If the waiver could change the amount, request a dated bulletin naming the hazard, district, severity and validity.",
    "സ്വീകരിച്ച ഓഫർ പതിപ്പും സമയവും ചോദിക്കുക. ഇളവ് ബാധകമാകാൻ സാധ്യതയുണ്ടെങ്കിൽ തീയതി, ജില്ല, തീവ്രത, കാലാവധി ഉൾപ്പെടുന്ന മുന്നറിയിപ്പ് ചോദിക്കുക.",
  ],
  [
    /review|reply|dispute|question|പരിശോധന|മറുപടി/i,
    "Review a result",
    "മറുപടി നേടുക",
    "Save your private copy first. Share the separate question file. A reviewer opens it in My shift and saves a reply. Reopen the private copy to load that reply.",
    "സ്വകാര്യ പകർപ്പ് സൂക്ഷിച്ച് ചോദ്യത്തിന്റെ ഫയൽ മാത്രം നൽകുക. പരിശോധിക്കുന്നയാൾ എന്റെ ഷിഫ്റ്റിൽ അത് തുറന്ന് മറുപടി സേവ് ചെയ്യണം. സ്വകാര്യ പകർപ്പ് തുറന്ന് മറുപടി വായിക്കാം.",
  ],
];
// Nearest-neighbour intent model over character n-grams, tolerant of inflection and typos.
const examples = [
  ["which amount","no bonus posted","bonus missing","final statement","pending","സ്റ്റേറ്റ്മെന്റ്","ബോണസ് ലഭിച്ചില്ല","ബോണസ് കിട്ടിയില്ല"],
  ["heat break","time waiver","orange warning","heatwave","heat exception","ചൂട്","ഉഷ്ണതരംഗം","സമയ ഇളവ്","ഇടവേള"],
  ["what gets shared","keep data private","privacy","who can see my data","സ്വകാര്യത","എന്റെ വിവരങ്ങൾ"],
  ["missing evidence","old offer","offer version","which documents","തെളിവ്","രേഖകൾ","ഓഫർ പതിപ്പ്"],
  ["contact support","review my shift","reply","dispute the result","സപ്പോർട്ട്","പരിശോധന","മറുപടി"],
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
  writer.innerHTML="<summary>"+tr("Draft a support question with on-device AI","AI ഉപയോഗിച്ച് ചോദ്യം തയ്യാറാക്കുക")+"</summary><p>"+
    tr("SmolLM2 runs here without a key. First use downloads the model and runtime from Hugging Face and jsDelivr. Use Wi-Fi. Only a topic goes to the model. Your shift and typed text stay out of the prompt. Check the English draft before sharing.",
       "കീ വേണ്ട. ആദ്യം Hugging Face, jsDelivr എന്നിവയിൽ നിന്ന് മോഡലും സോഫ്റ്റ്‌വെയറും ഡൗൺലോഡ് ചെയ്യും. വൈഫൈ ഉപയോഗിക്കുക. വിഷയം മാത്രം മോഡലിന് നൽകും. ഇംഗ്ലീഷ് ചോദ്യം വായിച്ച് തിരുത്തുക.")+
    '</p><button type="button" id="writeLocal">'+tr("Generate question","ചോദ്യം തയ്യാറാക്കുക")+'</button> <button class="sub" type="button" hidden id="cancelLocal">'+tr("Stop","നിർത്തുക")+'</button><p aria-live="polite"></p><textarea aria-label="AI draft" hidden rows="3"></textarea>';
  el.append(writer);
  const [start,cancel]=writer.querySelectorAll("button"), status=writer.querySelector("[aria-live]"),draft=writer.querySelector("textarea");
  let timeout;
  function finish(message,abort=false){
    clearTimeout(timeout);
    if(abort){localWorker?.terminate();localWorker=null;}
    start.disabled=false;cancel.hidden=true;status.textContent=message;
  }
  cancel.onclick=()=>finish(tr("Stopped.","നിർത്തി."),true);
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
    status.textContent=tr("Preparing the local model…","മോഡൽ തയ്യാറാക്കുന്നു…");
    const fallback=()=>{
      finish(tr("Model unavailable or draft unsuitable. Here is an editable template.","മോഡൽ ഉപയോഗിക്കാനായില്ല. തിരുത്താവുന്ന മാതൃക താഴെ."),true);
      draft.value="Could you please "+prompt[0].toLowerCase()+prompt.slice(1,-1)+"?";draft.hidden=false;
    };
    timeout=setTimeout(fallback,180000);
    try{
      localWorker??=new Worker("./draft-worker.js",{type:"module"});
      localWorker.onerror=fallback;
      localWorker.onmessage=({data})=>{
        if(data.progress!==undefined){status.textContent=tr("Model download · ","ഡൗൺലോഡ് · ")+data.progress+"%";return;}
        let answer=data.answer?.replace(/^["']|["']$/g,"");
        if(answer && /^The [^.!?]+[.]$/i.test(answer))
          answer="Could you confirm whether "+answer[0].toLowerCase()+answer.slice(1,-1)+"?";
        if(!answer || !/^[^.!?]+[?]$/.test(answer)||answer.length>230 || !/bonus|statement|offer|time|support|review|information|heatwave/i.test(answer)||/[₹$0-9]|guarantee|entitled|refund|https?:/i.test(answer))return fallback();
        finish(tr("AI draft · Edit before sharing","AI മാതൃക · പങ്കിടുന്നതിന് മുമ്പ് തിരുത്തുക"));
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
  heading.textContent = tr("Ask BonusLens", "ബോണസ്‌ലെൻസിനോട് ചോദിക്കാം");
  const text = document.createElement("p");
  text.textContent = tr(
    "No key needed. Ask about a shift, try RC01, RC02, RC04 or RC07, or draft a question using on-device AI.",
    "കീ വേണ്ട. ഒരു വിഷയം തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ RC01, RC02, RC04, RC07 എന്നിവയിൽ ഒന്ന് എഴുതുക.",
  );
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = tr(
    "What if my statement is pending?",
    "സ്റ്റേറ്റ്മെന്റ് ലഭിച്ചില്ലെങ്കിൽ?",
  );
  input.setAttribute("aria-label", tr("Search help", "സഹായം തേടുക"));
  input.autocomplete = "off";
  const buttons = document.createElement("div");
  buttons.className = "actions";
  const reply = document.createElement("p");
  reply.setAttribute("role", "status");
  function display(match) {
    reply.textContent = match
      ? tr(match[3], match[4])
      : input.value
        ? tr("Select the closest topic above.", "അടുത്തുള്ള വിഷയം തിരഞ്ഞെടുക്കുക.")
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
    RC01: ["Six deliveries met the order target. The fictional heatwave waiver covers the missing 15 minutes. Compare the offer and warning in the demo before requesting review.", "ആറ് ഡെലിവറി പൂർത്തിയായി. 15 മിനിറ്റ് കുറവുണ്ട്. മാതൃകയിലെ ഇളവ് സമയത്തിന് ബാധകമാണ്. പരിശോധനയ്ക്ക് മുമ്പ് രേഖകൾ ഒത്തുനോക്കുക."],
    RC02: ["Only five deliveries qualify. The waiver cannot change the six-order requirement. No weather lookup is needed.", "അഞ്ച് ഡെലിവറി മാത്രം. ആറെന്ന നിബന്ധന തുടരും. മുന്നറിയിപ്പ് ആവശ്യമില്ല."],
    RC07: ["The colour covers several hazards. Ask for a heatwave-specific bulletin valid at noon. The amount stays unknown.", "ഒരേ നിറം പല അപകടങ്ങൾക്കും ബാധകമാണ്. ഉച്ചയ്ക്ക് ബാധകമായ ഉഷ്ണതരംഗ രേഖ വേണം. തുക വ്യക്തമല്ല."],
    RC04: ["A separate revised sample statement matches the calculation. A review receipt alone cannot prove a correction.", "പുതുക്കിയ മാതൃകയിൽ തുകകൾ തുല്യമാണ്. രസീത് മാത്രം തിരുത്തലിന്റെ തെളിവല്ല."]
  };
  input.oninput = () => {
    const code=input.value.toUpperCase().match(/\bRC0[1247]\b/)?.[0];
    if(!code)return display(topics[classify(input.value)]);
    reply.hidden=false;
    reply.textContent=tr("Fictional example · ","സാങ്കൽപ്പിക മാതൃക · ")+code+" — "+tr(...cases[code]);
  };
  display();
  input.maxLength=300;
  el.append(heading, text, input, buttons, reply);
  addWriter(el,tr,input);
}
