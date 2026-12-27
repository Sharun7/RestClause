# Public verification • 27 December 2026

All four HTTPS origins served their manifests anonymously with HTTP 200 and wildcard CORS. Separate deployments use the same operator. All examples are fictional.

| Public site | Stage 1 output | Real model action | Observed answer |
| --- | --- | --- | --- |
| [Rider Desk](https://restclause.aglowcoconut10.chatgpt.site/) | [PASS](rider_desk.txt) | `website_read_demo_case` | RC02 had five deliveries. No warning was needed. |
| [Offer Book](https://restclause-offer.aglowcoconut10.chatgpt.site/) | [PASS](offer_book.txt) | `website_read_offer` | RC6 requires six orders and 210 minutes. |
| [Heat Archive](https://restclause-heat.aglowcoconut10.chatgpt.site/) | [PASS](heat_archive.txt) | `website_read_bulletin` | B17 was an orange heatwave warning. |
| [Second Archive](https://restclause-alternate.aglowcoconut10.chatgpt.site/) | [PASS](second_archive.txt) | `website_read_alternate` | B17 was an orange heatwave warning. |

## Scope of the checks

The [Cognizant checker](https://github.com/cognizant-ai-labs/agentic-web/tree/a5efcf59148eebb7f37a97874532f9f6d03637df/conformance) ran with Chrome against each public root URL. The developer run used the default file and page tests. The only local checker change was disabling its screenshot routine. No scoring conditions were changed. The optional OpenRouter request was skipped because no provider key was set. P2 is informational. These are developer results, not a judging decision.

In separate Chrome sessions, the deployed agents used a real [Qwen3 1.7B Q8 model](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF) through llama.cpp on the tester’s loopback interface. The chat settings selected Qwen3 at http://127.0.0.1:8855/v1. Each prompt explicitly requested the action above. The model issued a tool call, received the result and answered. The local provider had no agent manifest and returned 404 for that optional discovery probe. Its model and chat endpoints returned 200. A closing think tag was visible before the answers with this local model configuration. The hosted sites do not provide a shared inference server. Visitors can configure their own provider. The default OpenRouter model was not tested.

A separate public browser run checked consent denial, the five-order shortcut, both archive choices, mixed hazards, the revised statement, the three action bridges, Malayalam, file exchange and the simulated review. Public reviews stay in the browser. The four model tests do not establish autonomous delegation across publishers.
