import cfg from "./config.js";
import { demos, evaluate, publicRecord } from "./rule.js";
export function register(actions, bridge = false) {
  const { i, action, description } = cfg;
  actions.register({
    name: action,
    description:
      description +
      " Sample IDs RC01, RC02, RC07, RC04 only. Defaults to RC01.",
    effect: "read",
    ...(bridge
      ? { availability: "bridge", callerOrigins: [cfg.origins[0], ...(cfg.origins[0].startsWith("https:") ? ["https://sharun7.github.io"] : [])] }
      : {}),
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          enum: Object.keys(demos),
          description: "Public demo case code",
        },
      },
      additionalProperties: false,
    },
    async execute({ id = "RC01" } = {}) {
      if (!Object.hasOwn(demos, id)) return { ok: false };
      const s = demos[id],
        file = (i === 3 ? "alt" : "") + (id === "RC07" ? "B18" : "B17");
      const read = async (f) => publicRecord(await (
          await fetch(new URL(f + ".json", import.meta.url), {
            cache: "no-store",
            credentials: "omit",
            redirect: "error", signal:AbortSignal.timeout(7000),
          })
        ).json(),f);
      if (i)
        return {
          fictional: true,
          record:
            i === 1
              ? await read("offer")
              : await read(file),
        };
      const t = await read("offer"),
        needsWarning = evaluate(s, t).reason === "bulletin";
      return {
        fictional: true,
        id,
        shift: s,
        needsWarning,
        localFixtureResult: evaluate(
          s,
          t,
          needsWarning ? await read(file) : null,
        ),
      };
    },
  });
}
export function registerActions(actions) {
  register(actions);
}
