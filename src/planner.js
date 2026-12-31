// The planner owns the decision about which record to request. It never sees a private shift.
import { demos, evaluate, publicRecord } from "./rule.js";
let shift, terms, stage = "start", alternate, mixed;
self.onmessage = ({data}) => {
  try {
    if (stage === "start" && Object.hasOwn(demos, data.id)) {
      shift = demos[data.id];
      alternate = data.alternate;
      mixed = data.id === "RC07";
      stage = "offer";
      postMessage({ask:1, file:"offer", id:"RC01"});
    } else if (stage === "offer") {
      terms = data.record && publicRecord(data.record, "offer");
      if (evaluate(shift,terms).reason === "bulletin") {
        stage = "weather";
        postMessage({ask:alternate ? 3 : 2, file:(alternate?"alt":"")+(mixed?"B18":"B17"), id:mixed?"RC07":"RC01"});
      } else finish();
    } else if (stage === "weather") {
      finish(data.record && publicRecord(data.record,(mixed?"B18":"B17")));
    } else throw Error();
  } catch { postMessage({failed:true}); }
};
function finish(b) {
  stage = "done";
  postMessage({t:terms,b,r:evaluate(shift,terms,b)});
}

