import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client server-side
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing in environment variables.");
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Endpoint: Solve Algebraic Equation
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
          systemInstruction:
            "You are an expert mathematics AI solver. Parse and solve the given algebraic equation accurately. Return concise, clear step-by-step resolution steps and the final answer string in JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              equation: {
                type: Type.STRING,
                description: "Cleaned or formatted original equation.",
              },
              solution: {
                type: Type.STRING,
                description: "Final solution string, e.g., 'x = 5' or 'x = 3, y = 2'.",
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of step-by-step solution steps.",
              },
              explanation: {
                type: Type.STRING,
                description: "Brief summary or key takeaways.",
              },
            },
            required: ["equation", "solution", "steps"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response generated from Gemini API.");
      }

      const parsedData = JSON.parse(responseText);
      return res.json(parsedData);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to solve equation.";
      console.error("Error solving equation with Gemini API:", err);
      return res.status(500).json({
        error: errorMessage,
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
