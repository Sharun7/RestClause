# RestClause

**Why did six deliveries earn a zero bonus?**

[Open the app](https://sharun7.github.io/RestClause/) · [Challenge endpoint](https://restclause.aglowcoconut10.chatgpt.site/) · [Project report](docs/RestClause-Report.pdf) · [Android APK](release/RestClause.apk) · [Test runs](https://github.com/Sharun7/RestClause/actions)

![RestClause rider desk with the three layers of a shift decision](docs/rider-desk.png)

A delivery rider finishes six orders in Palakkad. The statement shows ₹0. The offer requires 210 minutes online, and the rider logged 195. The missing detail is whether a heat warning at the start of the shift waived those 15 minutes.

RestClause reconstructs one decision from the accepted offer, the warning and the statement. The rider can inspect each source, decline a lookup, edit the question and decide what to share. Nothing is submitted automatically.

## Try the agent path in a minute

1. Choose **Explore a sample shift** and leave RC01 selected.
2. Choose **Ask agents**. Approve the Offer Book request and then the separate Heat Archive request.
3. Inspect the difference and **Agent activity**. Open the source details to check the underlying times.
4. Repeat with RC02. Five deliveries miss the six-order target, so the planner skips the weather site entirely.
5. For the free neural writer, choose **Draft with on-device AI** and then **Generate question**. First use downloads model files. Review the wording before sharing.

| Sample | What changes | Expected decision |
| --- | --- | --- |
| RC01 | Six deliveries, 195 minutes and a qualifying heat warning | +₹120 for review |
| RC02 | Only five deliveries | ₹0 difference and no weather request |
| RC07 | Warning covers multiple hazards | More evidence needed, no invented amount |
| RC04 | Revised statement shows ₹120 | ₹0 difference |

![Comparison of recorded and calculated amounts](docs/comparison10.png)

| Partner activity | Historical weather |
| --- | --- |
| ![Activity after two consented partner reads](docs/agents.png) | ![Hourly estimate at Palakkad on the date of a reported warning](docs/weather.png) |

## Check your own platform offer

Choose **My shift → Delivery platform**. Swiggy and Zomato each have an evidence card with first-party links, a rider account and an editable question. Select a platform before entering the shift. Confirm the exact offer after entering its reference, version, date and district. The app resets confirmation when any of these change.

| Swiggy | Zomato |
| --- | --- |
| ![Swiggy incentive evidence and eligibility prompt](docs/swiggy.png) | ![Zomato incentive evidence and eligibility prompt](docs/zomato.png) |

| Evidence | Supported conclusion | Still needed for this rider |
| --- | --- | --- |
| [Swiggy partner listing](https://play.google.com/store/apps/details?gl=IN&hl=en_IN&id=in.swiggy.deliveryapp) and [sustainability report, page 21](https://www.swiggy.com/corporate/wp-content/uploads/2026/12/Swiggy_Sustainability_Report.pdf#page=21) | Daily incentives, peak and surge payments are distinct. Swiggy describes heat-related surge, hourly guarantees and paid rest measures. | Which measure applied in this location? How did the statement credit the break? |
| [Zomato partner listing](https://play.google.com/store/apps/details?hl=en-IN&id=com.zomato.delivery) and [Eternal’s 12 June 2025 announcement](https://www.prnewswire.com/in/news-releases/eternals-initiatives-to-support-delivery-partners-during-the-heatwave-302480238.html) | The app describes bonuses and peak payouts. The heat announcement encourages a voluntary ten-minute hourly break. | Did the app count the break as eligible time? Did rejections or cancellations affect this offer? |
| [Indian Express interviews with Pune and Mumbai riders](https://indianexpress.com/article/cities/mumbai/algorithms-cant-understand-our-pain-how-maharashtras-gig-workers-survive-the-heat-wave-10686477/lite/) | Riders described time thresholds and cancellation conditions. | These accounts cannot set another rider’s thresholds or establish RestClause’s effectiveness. |

**Decision boundary.** Unconfirmed terms or additional conditions produce a support question without a rupee estimate. The supported private calculation requires the rider to confirm a fixed bonus with order and online-minute conditions. Enter a heat exception only when the version you accepted explicitly states that rule. No company source reviewed establishes RC6 as a Swiggy or Zomato offer. There is no employer connection or automatic verification of private documents. Imported normalized case files and the standalone Android client retain their existing, generic review flow.

## What is real?

**Public weather history.** Open **Check real weather history** under the form. The default date is 29 April 2024, when [an orange heat alert was reported for Palakkad](https://www.onmanorama.com/news/kerala/2024/04/29/heatwave-in-kerala-orange-alert-in-palakkad.html). Choose a district, date and hour. An explicit permission button requests a day of ERA5 data from [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api). Data attribution is Copernicus ERA5 via Open-Meteo, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The daily high is computed from the returned hourly series. A district reference point is approximate. A temperature estimate cannot establish the exact warning level, time of issue or an employer's waiver.

**Independent cross-check.** A second permission button queries [NASA POWER](https://power.larc.nasa.gov/) directly for the daily maximum at the reference point. NASA uses a UTC day in this lookup. Open-Meteo uses a local IST day. On 29 April 2024 at the Palakkad reference point, the retrieved values were **40.97°C** for the [NASA UTC maximum](https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX&community=RE&longitude=76.65&latitude=10.77&start=20240429&end=20240429&format=JSON&time-standard=UTC) and **40.9°C** for the maximum of 24 hourly local estimates. The intervals and grids differ. Neither feed establishes a historical alert or an incentive condition. For current official warnings consult the [IMD district map](https://mausam.imd.gov.in/responsive/districtWiseWarning.php). The app does not ingest IMD warnings.

**Private records.** Under **My shift**, use manual entry, paste spreadsheet rows or load a case file. Use only the terms you actually accepted. The supported rule is a single fixed bonus with an order threshold and a time threshold. Other incentive structures need separate review. A prefilled amount is never sent to a partner.

**Controlled examples.** RC6, the shifts and the bulletin records are fictional. No delivery platform has verified the example waiver. All four partner sites are operated by this project. The difference shown is a question for support, never a guarantee of payment.

## How the agents communicate

```mermaid
sequenceDiagram
    participant R as Rider
    participant P as Browser planner
    participant O as Offer Book
    participant H as Heat Archive
    R->>P: Choose public example
    P->>R: Request permission for terms
    R->>P: Allow once
    P->>O: Read public offer via bridge
    O-->>P: Version and thresholds
    opt Warning could change the result
        P->>R: Request new permission
        R->>P: Allow once
        P->>H: Read public bulletin via bridge
        H-->>P: Hazard and validity interval
    end
    P-->>R: Checked difference or missing evidence
```

The [planner](src/planner.js) runs in a dedicated browser worker. The [coordinator](src/agents.js) discovers the remote action catalog, accepts only the named read operation and calls the owning site's Cognizant action bridge. Each response is validated before the worker decides whether to request more evidence. The browser rechecks the result using the [same deterministic rule](src/rule.js). Denial and missing records remain visible.

The coordinator uses rules for routing. The optional SmolLM2 writer runs locally in a separate worker and receives a topic only. It has no authority to change the calculation. Advanced chat is an independent option for testing model-driven delegation. The ordinary review and agent checks cost no API credits.

## How the four sites work together

| Public site | Responsibility |
| --- | --- |
| [Rider Desk](https://restclause.aglowcoconut10.chatgpt.site/) | Collect a shift, evaluate the rule in integer paise and prepare an editable question. |
| [Offer Book](https://restclause-offer.aglowcoconut10.chatgpt.site/) | Return the accepted offer version and its exception. |
| [Heat Archive](https://restclause-heat.aglowcoconut10.chatgpt.site/) | Check the district, time and hazard when the warning could affect the result. |
| [Second Archive](https://restclause-alternate.aglowcoconut10.chatgpt.site/) | Test another source and time format with a fresh permission request. |

**Privacy.** My shift keeps personal values in the browser. The sample comparison shows the receiving site and fields before each request. The optional connected chat uses a provider you choose. Use only fictional data there.

**AI.** The on-device writer can draft an English question without a key after a model download. The Cognizant runtime exposes read-only tools for connected agents. The calculator remains usable without either model.

**Accessibility.** Select **Separate layers** to explore the three pieces of the rupee model. A rendered still loads when WebGL is unavailable. The offline edition includes the still.

## Run locally

Use Node.js 22 or newer. No package installation is required.

```sh
git clone https://github.com/Sharun7/RestClause.git
cd RestClause
npm test
npm start
```

Open [localhost on port 8700](http://127.0.0.1:8700/). Keep the server running for all four sites. For a standalone copy, download [RestClause-Offline.html](RestClause-Offline.html) and open it locally. It uses bundled records.

[Automated checks](https://github.com/Sharun7/RestClause/actions/workflows/verify.yml) · [Original brief](docs/RestClause.pdf)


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

## Reference guide

1. **My shift** starts blank. Use one local IST day, one accepted revision and the final bonus line for that offer. Manual results are conditional estimates. Use only a fixed amount with a delivery minimum, online time threshold and either no waiver or the specified heatwave exception. For other clauses leave the rule unknown. Do not treat a general warning as evidence of heat. Do not use this to decide whether to take a break.
2. **Try a demo** has public test data only. RC01 shows a +₹120 review difference. RC02 skips the archive. RC07 withholds the amount. RC04 shows a match. You can decline either read and choose a second archive. The consent sheet shows the recipient and each field. Expand Technical details to see the exact request. The user can inspect and edit a review question before printing it.
3. In RC01 open **Sample review**. Confirm the fixed public example on the offer site. A test ID stays in this tab's sessionStorage. Switch to reviewer, save a simulated reply and open RC04 for a separate calculation. Reset clears the test ticket. A reply cannot change a real statement.
4. **Help & AI** matches English questions to example topics using character n-grams. Type a sample ID or choose a topic. Open **Draft a support question with on-device AI** and choose **Generate question**. [SmolLM2](https://huggingface.co/onnx-community/SmolLM2-135M-Instruct-ONNX) runs in a browser worker using Transformers.js. The first download from Hugging Face and jsDelivr needs network access and device memory. Those hosts receive network metadata. Only a fixed topic prompt is used. Inspect the English draft before using it. Unsupported devices, download problems and unsuitable generated text produce a labelled editable template. The standalone HTML has the topic guide only.
5. **Advanced chat** is optional. The separate AI panel uses the official agent UI. Open the model settings and connect a supported provider using your own account. The default router is OpenRouter with openai/gpt-4o-mini. Model access and charges depend on your provider. Ask “Check demo RC01 and ask both publishers for the source records.” Inspect each partner request before approving. Never enter a private statement, name, account or other sensitive information in chat. Only use the separate private form for private data. The runtime has its own chat history and connection settings. Clear on the form resets the shift only.

## Data boundaries

No verified platform feed or historical employer waiver is bundled. The example uses an invented clause and warning. The public data files must never contain personal records. Real issuer integration would require a dated source, rider acceptance evidence, supersession checks and independent verification. The current public records have a revision and current flag. The code checks these at read time, without signature verification or automatic updates. The private case importer also displays supplied revision histories and detects multiple current versions. Re-run after any change. The private calculator trusts what the user transcribes. It does not contact a platform, file a dispute, transfer money, or establish legal rights.

The main calculation follows src/rule.js, using integer paise, inclusive start and exclusive end. A negative difference describes an extra credit. Unknown evidence has no numeric result. The private form makes no requests for entered values. Check bonus uses scoped JSON reads after permission. Ask agents delegates the same case through the partner action bridges. The chat uses a separate agent path with read-only website tools, an evidence planner and the official action bridge. No chat action is able to read the private form. The local demo action uses the included fixture snapshot. Authoritative sample comparisons use the form's fresh publisher reads.

## Developer guide

| Output | Local port | Deployment variable | Role |
| --- | --- | --- | --- |
| rider_desk | 8700 | RIDER_DESK | rider_guide, evidence_planner and read_demo_case |
| offer_book | 8701 | OFFER_BOOK | fixed offer and local test review |
| heat_archive | 8702 | HEAT_ARCHIVE | event records B17 and B18 |
| second_archive | 8703 | SECOND_ARCHIVE | alternate period format |

Each output contains its own runtime, public manifest, network JSON, bridge and action adapters. Open any port directly to inspect the site. The three JSON schemas under src describe normalized records. Times are minutes from midnight. normalize() maps the alternate archive's period pair. To test a revision edit dist/heat_archive/B17.json locally, set current to false, rerun RC01, then compare the other archive. Rebuild to restore the files. Site actions take only public case IDs.

Run `node test.mjs` for 36 regression cases and 10,604 combinations. For browser regression tests use Python 3 with Playwright and Chromium installed, start the four sites, then run `python browser_test.py`. CHROME optionally selects a browser executable. Tests include both denials, unknown evidence, edited values, mobile layout at 390px, review, archive replacement and reads through the real action bridge. The tests also check the review file round trip and revised shift arithmetic. They do not use a live LLM.

## Public release checklist

- Configure all four deployment variables with distinct HTTPS origins at the domain root before building. Publish each corresponding dist directory on its own origin, retaining .well-known, bridge, runtime and all generated files. Do not deploy the localhost bundle unchanged. Allow public GET with CORS * and no credentials. The included _headers is for hosts supporting that convention. Do not block the bridge frames. Keep any future private endpoints separate.
- Use the current official checkout and Chrome to run `node conformance/check_site.mjs https://YOUR-HOST/` for each site. Confirm a complete pass and verify actual model access with a limited credential. Run at least one real conversation and reject a partner call. Local scripted validation is only a development check.
- Before public claims, confirm historical terms with a consenting worker organisation. Measure unsupported amounts, unnecessary disclosures, comprehension and time to a correct draft against manual review. No field or employer validation has occurred.

## Test evidence and reproducibility

Run `node verify.mjs` for the deterministic cases, exhaustive combinations, file revision checks and weather validation. For the browser tests, start the local servers and install Playwright for Python. Set `CHROME` to the installed Chrome executable.

```sh
python browser_test.py
python audit_test.py
python agent_test.py
python policy_test.py
```

The agent suite exercises both partner formats, refusal at either step, a mixed warning, a skipped request and a revised statement. Passing a public URL to the agent suite also exercises the historical weather service. Set `TEST_WRITER=1` to request the optional in-browser model download and verify a generated draft. Historical archive values can be revised by the provider.

[Public verification logs](docs/public/) · [Continuous integration](https://github.com/Sharun7/RestClause/actions/workflows/verify.yml) · [Pages deployment](https://github.com/Sharun7/RestClause/actions/workflows/pages.yml)

The developer conformance checks use the four root HTTPS sites. The optional live OpenRouter check was skipped without a key. GitHub Pages serves a second Rider Desk under a project path. For challenge discovery use the dedicated root URL. No credentials or private records are part of the Pages artifact.

## Android

The [test APK](release/RestClause.apk) is an offline Java client for Android 8 and later. Calculation and sharing work without a network account. Agent lookups, archive research and the local AI writer belong to the web app. Rebuild with JDK 17+, Android SDK 35 and build-tools 35.0.0 by setting ANDROID_HOME and running `python android/build.py`. A different signing key requires a fresh install.

## How to validate impact

[Open the rider pilot](https://sharun7.github.io/RestClause/study.html) in a separate tab. The facilitator can time two rounds, record decisions against independent review and export one anonymous CSV pair. No names, addresses, raw amounts or free text are collected. Unchecking consent discards in-memory observations. A file already saved on the device must be removed separately. The tool sends no observations to a server. Automated tests discard their temporary export.

**No rider study has been completed.** The next milestone is a consented comparison with real riders and support advisers. Obtain a dated, redacted offer, its actual exception text and an authoritative bulletin covering shift start. Have two independent reviewers mark the cases before testing. Alternate manual and assisted review. Track time to the first correct question, unsupported amounts, unnecessary disclosures and whether each participant can explain the result. The [pilot worksheet](docs/pilot.csv) is blank until a study is run.

## Credits

RestClause source is provided under Apache-2.0. The interactive model uses [Three.js](THREE-LICENSE.txt). Rebuild with Three.js 0.180.0 and esbuild 0.25.12 using `npx esbuild scene-source.js --bundle --minify --outfile=src/object.js`. The generated local release includes Cognizant's agentic-web tooling output and its copy of the nsdeploy browser runtime. See LICENSE and each runtime's README.md and LICENSE.txt. The Open Agentic Web Challenge, its organisers and delivery platforms have not endorsed this project.

