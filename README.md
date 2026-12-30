# BonusLens

**[Try the live app](https://restclause.aglowcoconut10.chatgpt.site/) · [Project report and interview guide (PDF)](docs/BonusLens.pdf)**

The former name RestClause remains in stable deployment URLs, Android identifiers, interchange formats and compatible file paths.

Check a single delivery bonus after a heat break. A rider enters their own records or explores a clearly marked synthetic sample. The calculator works without an AI provider. A local AI writer can draft a support question without an API key. Optional advanced chat can consult separate agent networks in the browser.

![Illustration of the Western Ghats in Kerala](src/kerala.jpg)

[Android test APK](release/RestClause.apk) · [Design brief](docs/RestClause.pdf) · [Verification and limitations](docs/Implementation-audit.md) · [Pilot plan](docs/pilot.md)

## Public HTTPS sites

[Rider Desk](https://restclause.aglowcoconut10.chatgpt.site/) · [Offer Book](https://restclause-offer.aglowcoconut10.chatgpt.site/) · [Heat Archive](https://restclause-heat.aglowcoconut10.chatgpt.site/) · [Second Archive](https://restclause-alternate.aglowcoconut10.chatgpt.site/)

[Stage 1 and model verification](docs/public/README.md)

## Quick start

Run `npm start` with Node.js 22 or newer, then visit [the rider desk](http://127.0.0.1:8700/). Choose **Explore a sample shift** and **Check bonus**. Each public lookup needs separate consent. Switch to Malayalam using the language control. To work without any servers, download and open `RestClause-Offline.html`. That edition uses bundled records only.

## Run on Windows

From a checkout or extracted GitHub archive, double-click Start-RestClause.cmd. Keep the console open. Stop it with Ctrl+C. No npm install is needed. Run `npm test` for the local rules. To verify a packaged copy before installing it, use `node install.mjs --test ../RestClause-check` in a fresh staging directory. The installer checks the hashes in inventory.json, backs up changed files and tests the copied project. Regenerate inventory.json with `node inventory.mjs` after staging intentional source changes.

The vendor folder contains the runtime and build inputs from agentic-web commit 3655714f0182f834c561b78ba012a9c604b569c1. Set AGENTIC_WEB to an existing official checkout to override it. Run `npm run build` after editing src.

## Personal review without a platform account

1. Enter the exact accepted terms and final bonus under **My shift**. The calculator uses a single local day and a single offer. If you lack evidence, leave it unknown. Confirm the wording before using either supported rule.
2. Review the result. Choose **Save & follow up**. Download a private copy before leaving the page. It is plain JSON and may contain sensitive information. Protect or delete the downloaded copy separately. Clear only erases the current on-screen case.
3. Edit the question first. The default text can include shift details and earnings. Remove any detail you do not want to disclose. Download the question file and share only that file with a reviewer through your own chosen channel. It contains the displayed text, random case ID, sample flag and format version.
4. The reviewer opens **My shift → Open a case or review a question → Reviewer**, loads that file and saves a reply. To receive the reply, reopen your private file using **Open private case**, then load the reply under **Save & follow up**. A matching ID correlates the files. It cannot authenticate the sender.
5. If you receive an updated statement, enter the revised bonus or load a normalized shift JSON. The original result remains visible for comparison. Only the bonus line may change. Check a different shift separately.

For file-based testing use src/example.case.json, then src/example.revised.json. Both are fictional. The records file accepts up to 50 offers and 50 bulletins, all explicitly marked current or superseded. A numeric result requires one current version of each necessary record. A file cannot exceed 128 KiB. Check the shapes in src/*.schema.json and the example. A new private copy includes the normalized facts used in the decision and the question. Replies and comparisons stay separate.

## Try it

1. **My shift** starts blank. Use one local IST day, one accepted revision and the final bonus line for that offer. Manual results are conditional estimates. Use only a fixed amount with a delivery minimum, online time threshold and either no waiver or the specified heatwave exception. For other clauses leave the rule unknown. Do not treat a general warning as evidence of heat. Do not use this to decide whether to take a break.
2. **Try a demo** has public test data only. RC01 shows a +₹120 review difference. RC02 skips the archive. RC07 withholds the amount. RC04 shows a match. You can decline either read and choose a second archive. The exact URL is visible before dispatch. The user can inspect and edit a review question before printing it.
3. In RC01 open **Sample review**. Confirm the fixed public example on the offer site. A test ID stays in this tab's sessionStorage. Switch to reviewer, save a simulated reply and open RC04 for a separate calculation. Reset clears the test ticket. A reply cannot change a real statement.
4. **Help & AI** matches English and Malayalam questions to example topics using character n-grams. Type a sample ID or choose a topic. Open **Draft a support question with on-device AI** and choose **Generate question**. [SmolLM2](https://huggingface.co/onnx-community/SmolLM2-135M-Instruct-ONNX) runs in a browser worker using Transformers.js. The first download from Hugging Face and jsDelivr needs network access and device memory. Those hosts receive network metadata. Only a fixed topic prompt is used. Inspect the English draft before using it. Unsupported devices, download problems and unsuitable generated text produce a labelled editable template. The standalone HTML has the topic guide only.
5. **Connected agents** is optional. The separate AI panel uses the official agent UI. Open the model settings and connect a supported provider using your own account. The default router is OpenRouter with openai/gpt-4o-mini. Model access and charges depend on your provider. Ask “Check demo RC01 and ask both publishers for the source records.” Inspect each partner request before approving. Never enter a private statement, name, account or other sensitive information in chat. Only use the separate private form for private data. The runtime has its own chat history and connection settings. Clear on the form resets the shift only.

## Data boundaries

No verified platform feed or historical employer waiver is bundled. The example uses an invented clause and warning. The public data files must never contain personal records. Real issuer integration would require a dated source, rider acceptance evidence, supersession checks and independent verification. The current public records have a revision and current flag. The code checks these at read time, without signature verification or automatic updates. The private case importer also displays supplied revision histories and detects multiple current versions. Re-run after any change. The private calculator trusts what the user transcribes. It does not contact a platform, file a dispute, transfer money, or establish legal rights.

The main calculation follows src/rule.js, using integer paise, inclusive start and exclusive end. A negative difference describes an extra credit. Unknown evidence has no numeric result. The private form makes no requests for entered values. The sample form uses direct scoped JSON reads after permission. The chat uses a separate agent path with read-only website tools, an evidence planner and the official action bridge. No chat action is able to read the private form. The local demo action uses the included fixture snapshot. Authoritative sample comparisons use the form's fresh publisher reads.

## Developer guide

| Output | Local port | Deployment variable | Role |
| --- | --- | --- | --- |
| rider_desk | 8700 | RIDER_DESK | rider_guide, evidence_planner and read_demo_case |
| offer_book | 8701 | OFFER_BOOK | fixed offer and local test review |
| heat_archive | 8702 | HEAT_ARCHIVE | event records B17 and B18 |
| second_archive | 8703 | SECOND_ARCHIVE | alternate period format |

Each output contains its own runtime, public manifest, network JSON, bridge and action adapters. Open any port directly to inspect the site. The three JSON schemas under src describe normalized records. Times are minutes from midnight. normalize() maps the alternate archive's period pair. To test a revision edit dist/heat_archive/B17.json locally, set current to false, rerun RC01, then compare the other archive. Rebuild to restore the files. Site actions take only public case IDs.

Run `node test.mjs` for 36 regression cases and 10,604 combinations. For browser regression tests use Python 3 with Playwright and Chromium installed, start the four sites, then run `python browser_test.py`. CHROME optionally selects a browser executable. Tests include both denials, unknown evidence, edited values, Malayalam at 390px, review, archive replacement and reads through the real action bridge. The tests also check the review file round trip and revised shift arithmetic. They do not use a live LLM.

## Public release checklist

- Configure all four deployment variables with distinct HTTPS origins at the domain root before building. Publish each corresponding dist directory on its own origin, retaining .well-known, bridge, runtime and all generated files. Do not deploy the localhost bundle unchanged. Allow public GET with CORS * and no credentials. The included _headers is for hosts supporting that convention. Do not block the bridge frames. Keep any future private endpoints separate.
- Use the current official checkout and Chrome to run `node conformance/check_site.mjs https://YOUR-HOST/` for each site. Confirm a complete pass and verify actual model access with a limited credential. Run at least one real conversation and reject a partner call. Local scripted validation is only a development check.
- Before public claims, confirm historical terms with a consenting worker organisation. Measure unsupported amounts, unnecessary disclosures, comprehension and time to a correct draft against manual review. No field or employer validation has occurred.

## Credits

BonusLens source is provided under Apache-2.0. The Kerala landscape was generated with OpenAI for this project. The generated local release includes Cognizant's agentic-web tooling output and its copy of the nsdeploy browser runtime. See LICENSE and each runtime's README.md and LICENSE.txt. The Open Agentic Web Challenge, its organisers and delivery platforms have not endorsed this project.
