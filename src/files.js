import { parseCase, makeCase, note, revised, requireThat } from "./records.js";
const by = (id) => document.getElementById(id);
function save(name, data) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "RestClause-" + name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function read(id, onSuccess, onError) {
  const input = by(id);
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const token = Symbol();
    input.token = token;
    try {
      requireThat(file.size <= 131072);
      const data = JSON.parse(await file.text());
      if (input.isConnected && input.token === token) onSuccess(data);
    } catch {
      if (input.isConnected && input.token === token) onError();
    } finally {
      if (input.token === token) input.value = "";
    }
  };
}
export function mountFiles(tr, html, load) {
  const area = by("files");
  const txt = tr(
    "Open a case or review a question",
    "രേഖ തുറക്കുക അല്ലെങ്കിൽ മറുപടി നൽകുക",
  );
  area.innerHTML =
    "<details><summary>" +
    txt +
    "</summary><p>" +
    tr(
      "RestClause files only, up to 128 KB. Opening a case replaces this form. Only import records from people you trust.",
      "128 KB വരെയുള്ള RestClause ഫയലുകൾ മാത്രം. കേസ് തുറന്നാൽ ഫോം മാറും. വിശ്വസിക്കുന്ന രേഖകൾ മാത്രം ഉപയോഗിക്കുക.",
    ) +
    "</p><label>" +
    tr("Open private case", "സ്വകാര്യ രേഖ") +
    '<input type="file" accept=".json" id="caseInput"></label><a download href="example.case.json">' +
    tr("Get fictional file example", "സാങ്കൽപ്പിക രേഖ ഡൗൺലോഡ് ചെയ്യുക") +
    "</a><hr><label>" +
    tr("Reviewer · Open a question", "പരിശോധകൻ · ചോദ്യം തുറക്കുക") +
    '<input type="file" accept=".json" id="questionInput"></label><div id="reviewer"></div><p id="loadError" role="alert"></p></details>';
  const fail = () => {
    by("reviewer").replaceChildren();
    by("loadError").textContent = tr(
      "Could not open this file. Check the file type, size, references and field values.",
      "രേഖയുടെ തരവും വിവരങ്ങളും പരിശോധിക്കുക.",
    );
  };
  read("caseInput", (data) => load(parseCase(data)), fail);
  read(
    "questionInput",
    (data) => {
      const q = note(data, "question");
      by("loadError").textContent = "";
      const box = by("reviewer");
      box.innerHTML =
        '<div class="tip">' +
        (q.sample
          ? tr("Fictional sample", "സാങ്കൽപ്പികം")
          : tr("Unverified question", "സ്ഥിരീകരിക്കാത്ത ചോദ്യം")) +
        " · " +
        html(q.id) +
        "</div><pre>" +
        html(q.message) +
        "</pre><label>" +
        tr("Your reply", "മറുപടി") +
        '<textarea id="answer" maxlength="2000" rows="5"></textarea></label><button type="button" id="saveReply">' +
        tr("Save reply file", "മറുപടി സേവ് ചെയ്യുക") +
        "</button>";
      by("saveReply").onclick = () => {
        const message = by("answer").value.trim();
        if (!message) return by("answer").focus();
        save("reply", {
          format: "restclause.reply/1",
          message,
          id: q.id,
          sample: q.sample,
        });
      };
    },
    fail,
  );
}
export function handoff(result, tr, html, money) {
  const area = by("handoff");
  const sample = !!result.packet?.sample;
  result.id ??= crypto.randomUUID();
  const question = () => document.querySelector("#result textarea").value;
  const fail = () => {
    by("fileStatus").textContent = tr(
      "Check the file, case ID and shift details. No new result was accepted.",
      "രേഖയും ഐഡിയും ഷിഫ്റ്റും പരിശോധിക്കുക.",
    );
  };
  area.innerHTML =
    "<details><summary>" +
    tr("Save & follow up", "സേവ് ചെയ്യുക · തുടർനടപടി") +
    "</summary><p>" +
    tr(
      "Private copy includes the records and your draft. Keep it on your device. Files are unencrypted.",
      "സ്വകാര്യ ഫയലിൽ രേഖകളും ചോദ്യവും ഉണ്ടാകും. എൻക്രിപ്ഷൻ ഇല്ല. സുരക്ഷിതമായി സൂക്ഷിക്കുക.",
    ) +
    '</p><button type="button" class="sub" id="backup">' +
    tr("Save private case", "സ്വകാര്യ പകർപ്പ്") +
    "</button><p>" +
    tr(
      "Share only the question file with a reviewer. It contains the text above, a case ID and sample flag. Remove sensitive details first. Nothing is sent automatically.",
      "ചോദ്യത്തിന്റെ ഫയൽ മാത്രം പങ്കിടുക. സ്വകാര്യ വിവരം നീക്കം ചെയ്യുക. സ്വയം അയയ്ക്കില്ല.",
    ) +
    '</p><button id="sendFile" type="button">' +
    tr("Download question", "ചോദ്യം ഡൗൺലോഡ് ചെയ്യുക") +
    '</button><p class="token">' +
    html(result.id) +
    "</p><label>" +
    tr("Load reply for this case", "മറുപടി തുറക്കുക") +
    '<input type="file" accept=".json" id="replyInput"></label><div id="replyText"></div><label>' +
    tr("Compare a revised shift file", "പുതുക്കിയ ഷിഫ്റ്റ് ഫയൽ") +
    '<input type="file" accept=".json" id="updatedInput"></label><p id="recalculated"></p><p role="status" id="fileStatus"></p></details>';
  if (result.s.statement === "final") {
    const entry = document.createElement("div");
    entry.innerHTML =
      "<label>" +
      tr(
        "Or enter the new bonus for this same shift (₹)",
        "അതേ ഷിഫ്റ്റിലെ പുതിയ ബോണസ് (₹)",
      ) +
      '<input type="number" min="0" step=".01" id="newBonus"></label><button id="compare" class="sub" type="button">' +
      tr("Compare", "താരതമ്യം ചെയ്യുക") +
      "</button>";
    by("recalculated").before(entry);
    by("newBonus").oninput = () => {
      by("recalculated").textContent = "";
      by("fileStatus").textContent = "";
    };
    by("compare").onclick = () => {
      const v = by("newBonus").value;
      try {
        requireThat(/^\d+(\.\d{1,2})?$/.test(v));
        const r = revised(result, {
          ...result.s,
          posted: Math.round(Number(v) * 100),
        });
        by("recalculated").textContent =
          tr("New difference · ", "പുതിയ വ്യത്യാസം · ") +
          (r.delta === undefined
            ? tr("More evidence needed", "തെളിവ് വേണം")
            : money(r.delta));
        by("fileStatus").textContent = "";
      } catch {
        by("recalculated").textContent = "";
        by("fileStatus").textContent = tr(
          "Enter a non-negative amount with up to two decimals.",
          "ശരിയായ തുക നൽകുക.",
        );
      }
    };
  }
  by("backup").onclick = () => {
    try {
      save("private", makeCase({ ...result, draft: question() }));
      by("fileStatus").textContent = tr(
        "Private file prepared. Keep it separate from the question.",
        "സ്വകാര്യ പകർപ്പ് തയ്യാറാക്കി.",
      );
    } catch {
      fail();
    }
  };
  by("sendFile").onclick = () => {
    try {
      save(
        "question",
        note(
          {
            id: result.id,
            format: "restclause.question/1",
            message: question(),
            sample,
          },
          "question",
        ),
      );
      by("fileStatus").textContent = tr(
        "Keep a private copy too, to open the reply later.",
        "മറുപടി തുറക്കാൻ സ്വകാര്യ പകർപ്പ് സൂക്ഷിക്കുക.",
      );
    } catch {
      fail();
    }
  };
  read(
    "replyInput",
    (data) => {
      const reply = note(data, "reply", result.id);
      requireThat(reply.sample === sample);
      by("fileStatus").textContent = "";
      by("replyText").textContent =
        tr("Unverified reply · ", "സ്ഥിരീകരിക്കാത്ത മറുപടി · ") + reply.message;
    },
    () => {
      by("replyText").textContent = "";
      fail();
    },
  );
  read(
    "updatedInput",
    (data) => {
      if (by("newBonus")) by("newBonus").value = "";
      const r = revised(result, data);
      by("fileStatus").textContent = "";
      by("recalculated").textContent =
        tr("New difference · ", "പുതിയ വ്യത്യാസം · ") +
        (r.delta === undefined
          ? tr("More evidence needed", "തെളിവ് വേണം")
          : money(r.delta));
    },
    () => {
      by("recalculated").textContent = "";
      fail();
    },
  );
}
