// Local topic matching only. The model-backed chat is mounted separately.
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
export function mountGuide(tr) {
  const el = document.querySelector("#quick");
  el.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = tr("Quick help", "സഹായം");
  const text = document.createElement("p");
  text.textContent = tr(
    "Choose a topic or search in English or Malayalam. Works offline on this device.",
    "ഒരു വിഷയം തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ചോദ്യം എഴുതുക. ഇന്റർനെറ്റ് ആവശ്യമില്ല.",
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
      input.value = "";
      display(item);
    };
    buttons.append(button);
  }
  input.oninput = () =>
    display(topics.find(([pattern]) => pattern.test(input.value)));
  display();
  el.append(heading, text, input, buttons, reply);
}
