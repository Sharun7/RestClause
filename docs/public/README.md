# Public verification • 30 December 2026

All four HTTPS origins served their manifests anonymously with HTTP 200 and wildcard CORS. Separate deployments use the same operator. All examples are fictional.

| Public site | Stage 1 output | 30 Dec Qwen action | Observed answer |
| --- | --- | --- | --- |
| [Rider Desk](https://restclause.aglowcoconut10.chatgpt.site/) | [PASS](rider_desk.txt) | `website_read_demo_case` | RC02 had five deliveries. No warning was needed. |
| [Offer Book](https://restclause-offer.aglowcoconut10.chatgpt.site/) | [PASS](offer_book.txt) | `website_read_offer` | RC6 requires six orders and 210 minutes. |
| [Heat Archive](https://restclause-heat.aglowcoconut10.chatgpt.site/) | [PASS](heat_archive.txt) | `website_read_bulletin` | B17 was an orange heatwave warning. |
| [Second Archive](https://restclause-alternate.aglowcoconut10.chatgpt.site/) | [PASS](second_archive.txt) | `website_read_alternate` | B17 was an orange heatwave warning. |

## RestClause 6

The permission sheet lists the destination and fields. To see the request URL, open Technical details. All four sites keep Advanced chat closed by default. The developer trace and its JSON export are omitted from the page. The machine-readable manifests and action bridges remain public. Chrome checked both languages at 320, 390, 768, 1024 and 1440 CSS pixels on each site.

## Keyless writer on the public Rider Desk

On 30 December Chrome ran the SmolLM2 135M model with no API key. All five topic selections returned editable questions through the AI path. The test checked the visible output and distinguished generated drafts from template fallback. This local model is independent from the optional connected agent chat and from the OpenRouter conformance request.

## Scope of the checks

The [Cognizant checker](https://github.com/cognizant-ai-labs/agentic-web/tree/7d00d2bb923befe3646601a513a8fcd0c816bb74/conformance) ran with Chrome against each public root URL. The developer run used the default file and page tests. The only local checker change was disabling its screenshot routine. No scoring conditions were changed. The optional OpenRouter request was skipped because no provider key was set. P2 is informational. These are developer results, not a judging decision.

On 30 December in separate Chrome sessions, the deployed agents used a real [Qwen3 1.7B Q8 model](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF) through llama.cpp on the tester’s loopback interface. The chat settings selected Qwen3 at http://127.0.0.1:8855/v1. Each prompt explicitly requested the action above. The model issued a tool call, received the result and answered. The local provider had no agent manifest and returned 404 for that optional discovery probe. Its model and chat endpoints returned 200. The first archive tests failed because the model confused the case and bulletin identifiers. Both archive instructions now describe the mapping. The same two prompts were retried after publishing and produced the records shown above. The hosted sites do not provide a shared inference server. Visitors can configure their own provider. The default OpenRouter model was not tested.

A separate public browser run checked consent denial, the five-order shortcut, both archive choices, mixed hazards, the revised statement, the three action bridges, Malayalam, file exchange and the simulated review. Public reviews stay in the browser. The four model tests do not establish autonomous delegation across publishers.
