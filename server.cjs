var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing in environment variables.");
    }
    return new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  };
  app.post("/api/solve-equation", async (req, res) => {
    try {
      const { equation } = req.body;
      if (!equation || typeof equation !== "string" || !equation.trim()) {
        return res.status(400).json({ error: "Equation is required." });
      }
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Solve this algebraic equation or expression step by step: "${equation.trim()}"`,
        config: {
          systemInstruction: "You are an expert mathematics AI solver. Parse and solve the given algebraic equation accurately. Return concise, clear step-by-step resolution steps and the final answer string in JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              equation: {
                type: import_genai.Type.STRING,
                description: "Cleaned or formatted original equation."
              },
              solution: {
                type: import_genai.Type.STRING,
                description: "Final solution string, e.g., 'x = 5' or 'x = 3, y = 2'."
              },
              steps: {
                type: import_genai.Type.ARRAY,
                items: { type: import_genai.Type.STRING },
                description: "List of step-by-step solution steps."
              },
              explanation: {
                type: import_genai.Type.STRING,
                description: "Brief summary or key takeaways."
              }
            },
            required: ["equation", "solution", "steps"]
          }
        }
      });
      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response generated from Gemini API.");
      }
      const parsedData = JSON.parse(responseText);
      return res.json(parsedData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to solve equation.";
      console.error("Error solving equation with Gemini API:", err);
      return res.status(500).json({
        error: errorMessage
      });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
