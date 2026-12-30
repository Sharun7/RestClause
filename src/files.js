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
    null,
  );
  area.innerHTML =
    "<details><summary>" +
    txt +
    "</summary><p>" +
    tr(
      "RestClause files only, up to 128 KB. Opening a case replaces this form. Only import records from people you trust.",
      null,
    ) +
    "</p><label>" +
    "Open private case" +
    '<input type="file" accept=".json" id="caseInput"></label><a download href="example.case.json">' +
    "Get fictional file example" +
    "</a><hr><label>" +
    "Reviewer · Open a question" +
    '<input type="file" accept=".json" id="questionInput"></label><div id="reviewer"></div><p id="loadError" role="alert"></p></details>';
  const fail = () => {
    by("reviewer").replaceChildren();
    by("loadError").textContent = tr(
      "Could not open this file. Check the file type, size, references and field values.",
      null,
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
          ? "Fictional sample"
          : "Unverified question") +
        " · " +
        html(q.id) +
        "</div><pre>" +
        html(q.message) +
        "</pre><label>" +
        "Your reply" +
        '<textarea id="answer" maxlength="2000" rows="5"></textarea></label><button type="button" id="saveReply">' +
        "Save reply file" +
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
      null,
    );
  };
  area.innerHTML =
    "<details><summary>" +
    "Save & follow up" +
    "</summary><p>" +
    tr(
      "Private copy includes the records and your draft. Keep it on your device. Files are unencrypted.",
      null,
    ) +
    '</p><button type="button" class="sub" id="backup">' +
    "Save private case" +
    "</button><p>" +
    tr(
      "Share only the question file with a reviewer. It contains the text above, a case ID and sample flag. Remove sensitive details first. Nothing is sent automatically.",
      null,
    ) +
    '</p><button id="sendFile" type="button">' +
    "Download question" +
    '</button><p class="token">' +
    html(result.id) +
    "</p><label>" +
    "Load reply for this case" +
    '<input type="file" accept=".json" id="replyInput"></label><div id="replyText"></div><label>' +
    "Compare a revised shift file" +
    '<input type="file" accept=".json" id="updatedInput"></label><p id="recalculated"></p><p role="status" id="fileStatus"></p></details>';
  if (result.s.statement === "final") {
    const entry = document.createElement("div");
    entry.innerHTML =
      "<label>" +
      tr(
        "Or enter the new bonus for this same shift (₹)",
        null,
      ) +
      '<input type="number" min="0" step=".01" id="newBonus"></label><button id="compare" class="sub" type="button">' +
      "Compare" +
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
          "New difference · " +
          (r.delta === undefined
            ? "More evidence needed"
            : money(r.delta));
        by("fileStatus").textContent = "";
      } catch {
        by("recalculated").textContent = "";
        by("fileStatus").textContent = tr(
          "Enter a non-negative amount with up to two decimals.",
          null,
        );
      }
    };
  }
  by("backup").onclick = () => {
    try {
      save("private", makeCase({ ...result, draft: question() }));
      by("fileStatus").textContent = tr(
        "Private file prepared. Keep it separate from the question.",
        null,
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
        null,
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
        "Unverified reply · " + reply.message;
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
        "New difference · " +
        (r.delta === undefined
          ? "More evidence needed"
          : money(r.delta));
    },
    () => {
      by("recalculated").textContent = "";
      fail();
    },
  );
}
