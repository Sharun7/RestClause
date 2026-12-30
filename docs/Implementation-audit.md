# RestClause v6 | Review against the 21-page brief

The web build runs on four public HTTPS origins and four local development ports. The Android build is a separate offline client. All public examples are synthetic. Personal inputs support conditional comparisons only. No employer has verified the terms and no payout is authorised.

## Page review

|Page|Application or remaining step|
|---|---|
|1|RestClause focuses on one shift, an accepted incentive and the effect of a break.|
|2|English and Malayalam entry, examples, result and editable question.|
|3|RC01 gives +₹120 for six orders, 195 minutes and ₹0 posted. RC02 with five orders skips the warning. RC07 asks for evidence.|
|4|Research motivates the question. Private entries and fictional records remain distinct. Local prevalence is unmeasured.|
|5|One post-shift comparison avoids continuous surveillance. Historical offer availability is an open pilot question.|
|6|The browser runtime, agent networks and action bridges are included. A real Qwen3 model called the sample action in Chrome.|
|7|The demonstration is organised around observable decisions. No individual judge preference is inferred.|
|8|Rider desk 8700, offer book 8701, heat archive 8702 and alternate archive 8703. The [public versions](public/README.md) use four origins managed by one operator.|
|9–10|See all twelve modules below.|
|11|RC6 version 3 arithmetic is in src/rule.js and Android Rule.java. Preserve the order requirement even when minutes are waived.|
|12|build.mjs generates the four sites using the bundled runtime. README.md covers replacing localhost origins for deployment.|
|13|Run node verify.mjs. Browser checks cover both consent denials, invalid records, archive changes and incomplete replies.|
|14|pilot.md and pilot.csv supply a study plan and empty recording sheet. No participants or outcomes are claimed.|
|15|The alternate archive demonstrates a format change. New jurisdictions and contracts require independent validation.|
|16|Use the timed walkthrough below. Recording and publication remain with the participant.|
|17|Show conditional disclosure, unsupported cases and the source change before claiming impact.|
|18|Public Stage 1 runs passed with the optional OpenRouter request skipped. Confirm registration, prepare approved media and submit separately.|
|19|Technical references preserved in RestClause.pdf. Verify the current official checker before release.|
|20|Background references are context only. They cannot establish a rider's contract.|
|21|Practice and warning references guide evidence requirements. B17 and B18 are fictional. No live weather feed is connected.|

## Module verification on the web

|ID|What to inspect|Files and limits|
|---|---|---|
|01|Rider assistant and one-shift form|src/guide.js and src/app.js provide bilingual retrieval and private inputs. src/draft-worker.js runs SmolLM2 for keyless English question drafts. Use public samples only in the optional model chat.|
|02|Evidence planner|build.mjs defines the agent network. Application logic asks for the offer before deciding on weather. Live model delegation still needs a provider.|
|03|Shift record|src/records.js, src/files.js and shift.schema.json. Test unknown versus explicit zero and clear. Downloaded files remain on disk.|
|04|Consent|src/app.js and src/site-actions.js limit destinations and public queries. Deny each lookup separately. A failed read can be retried after new consent.|
|05|Offer publisher|src/offer.json and serve.mjs scope RC6 v3 to the sample. Personal terms are user supplied.|
|06|Event archive|B17 supplies a specific event. B18 leaves the waiver unresolved.|
|07|Source checks|src/rule.js validates records. audit_test.py changes the response, checks history and rejects extra instructions.|
|08|Evaluator|src/rule.js applies order and time conditions. test.mjs covers thresholds and conflicting evidence.|
|09|Statement|Compare only the final bonus. A credit never triggers recovery. Load example.revised.json to compare a new record.|
|10|Explanation|src/app.js displays the reasons, evidence and draft. Review the text before printing or sharing.|
|11|Review|Confirm RC01 on the local offer page. sample-service.mjs uses a request ID and in-memory receipts. A lost response triggers a status read. Restarting the server clears receipts. A static deployment only simulates acknowledgement in the browser. A reply never changes the statement itself. Private review uses exchanged files.|
|12|Developer kit|src/rule.js, three schemas, examples, alternate format adapter, site-actions.js and verify.mjs. The public action is limited to demo IDs. Published in this repository.|

## 105-second rehearsal

- 0–15 seconds. Explain the fictional Palakkad shift and show the posted bonus.
- 15–45 seconds. Run RC01. Show each destination, approve the offer and the event lookup and explain the difference.
- 45–60 seconds. Run RC02. Show why five orders end the check early.
- 60–75 seconds. Run RC07 and explain why the warning is insufficient.
- 75–105 seconds. Preview RC01 review, confirm once, record a demo reply and separately compare RC04.

## Verification scope

The Windows build uses the bundled Cognizant runtime and four separately served origins. The audit covers synthetic data only. Recordings and screenshots are kept separate from the application. The original PDF is the project brief.

- Node.js 26 and Chrome. The evaluator passed 36 named cases and 10,604 combinations. Chrome exercised consent, direct reads and three real browser action bridges, changed sources, unavailable partners, untrusted fields, lost review receipt, a revised line, local file exchange and offline HTML. Layout checks cover horizontal overflow and loaded artwork at 320, 360, 390, 768, 1024 and 1440 CSS pixels in both languages.
- Cognizant checker revision a5efcf59148eebb7f37a97874532f9f6d03637df. Prior local scripted checks passed on 8700–8703. The latest hosted checks are documented separately. Screenshot capture was disabled in the temporary checker. HTTP on loopback produces the expected HTTPS warning. Scripted inference skips a real provider, and partner checks require separate integration testing.
- Android. Java rule tests passed 10,604 combinations and four additional edge tests. SDK 35 build and v2/v3 test signing verified. The APK runs offline. It has no network agent, live publisher integration or case-file exchange. No physical handset testing.
- All four public sites passed the developer Stage 1 checks. The optional OpenRouter check needs a key. See the [separate local-model test on the public URLs](public/README.md). An opt-in rider study is still needed.

## Design decisions

[Delivery app reviews](https://play.google.com/store/apps/details?id=in.swiggy.deliveryapp) include individual accounts of difficulties reaching support. The [ILO study](https://www.ilo.org/sites/default/files/2026-10/ILO_GH-LDRM-Report_WEB_2.pdf) gives wider context. These are motivations for a portable, editable question. Neither provides an estimate of missed waivers. Users can copy just their question, keep the private record locally and request missing terms without claiming a specific payout.

See the [event requirements](https://cognizant-agenticweb.devpost.com/), [rules](https://cognizant-agenticweb.devpost.com/rules), [resources](https://cognizant-agenticweb.devpost.com/resources) and [official tooling](https://github.com/cognizant-ai-labs/agentic-web). Optional Otari, NANDA and Neuro SAN services have no dependency in the calculator.
