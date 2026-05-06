import { getLlama, LlamaChatSession } from "node-llama-cpp";
import { join } from "path";

// 1. Separate Model Loading Logic
const modelPath = join(import.meta.dir, "Llama-3.2-1B-Instruct-Q4_K_M.gguf");

console.log("📂 Loading model into memory...");

let model, context, session;

try {
  const llama = await getLlama();
  model = await llama.loadModel({ 
    modelPath,
    // Disable GPU offloading to stay in system RAM
    gpuLayers: 0 
 });
  context = await model.createContext({
    contextSize: 2048,
  });
  session = new LlamaChatSession({
    contextSequence: context.getSequence()
  });
  console.log("✅ Model ready!");
} catch (error) {
  console.error("❌ Failed to load model:", error);
  process.exit(1);
}

// 2. Bun Server
Bun.serve({
  port: 3333,
  async fetch(req) {
    const url = new URL(req.url);

    // Serve the UI
    if (url.pathname === "/" || url.pathname === "/index.html") {
      try {
        return new Response(Bun.file("index.html"), {
          headers: { "Content-Type": "text/html" },
        });
      } catch (error) {
        console.error("Failed to serve index.html:", error);
        return new Response("Index HTML not found", { status: 500 });
      }
    }

    // Chat API Endpoint
    if (url.pathname === "/api/chat" && req.method === "POST") {
      try {
        let body: unknown;
        try {
          body = await req.json();
        } catch (parseError) {
          return new Response(
            JSON.stringify({ error: "Invalid JSON", details: String(parseError) }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        if (!body || typeof body !== "object") {
          return new Response(
            JSON.stringify({ error: "Invalid request body" }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        const message = (body as Record<string, unknown>)["message"];
        
        if (!message || typeof message !== "string") {
          return new Response(
            JSON.stringify({ error: "Missing 'message' field" }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        console.log(`User: ${message}`);
        const response = await session.prompt(message);
        console.log(`AI: ${response}`);

        return new Response(JSON.stringify({ response }), {
          headers: { "Content-Type": "application/json" },
        });
      } catch (error) {
        console.error("Error processing chat request:", error);
        return new Response(
          JSON.stringify({ error: "Failed to process message", details: String(error) }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log("🚀 Server running at http://localhost:3333");
