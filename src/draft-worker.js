// Runs separately from the ledger, with only the visitor's public example question.
let generator;
self.onmessage = async ({ data }) => {
  try {
    if (!generator) {
      const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js");
      env.allowLocalModels = false;
      env.backends.onnx.wasm.numThreads = 1;
      generator = await pipeline("text-generation", "onnx-community/SmolLM2-135M-Instruct-ONNX", {
        revision: "b8a5c0f183b78c55955a5364f610c36668b5e681",
        dtype: "q4", device:"wasm",
        progress_callback: p => {
          if (p.status === "progress" && p.file.endsWith(".onnx"))
            postMessage({progress:Math.round(p.progress)});
        }
      });
    }
    const prompt = "Rewrite each request as a polite question to delivery support.\n"+
      "Request: Show me the shift details.\nQuestion: Could you please show me the shift details?\n"+
      "Request: Check the hours on my statement.\nQuestion: Could you please check the hours on my statement?\n"+
      "Request: "+data+"\nQuestion: Could you please";
    const [output] = await generator(prompt,{max_new_tokens:32,do_sample:false,return_full_text:false});
    postMessage({answer:"Could you please "+output.generated_text.trim().split("\n")[0]});
  } catch (error) {
    postMessage({error:String(error.message).slice(0,180)});
  }
};
