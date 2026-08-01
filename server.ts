import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Healthcheck
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Mr. Hackathon API" });
});

// Lazy initialize Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// AI Copilot Endpoint
app.post("/api/gemini/copilot", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: "GEMINI_API_KEY is missing. Please configure your key in Settings > Secrets.",
      });
    }

    const { mode, problemStatement, hackathonName, domain, preferredStack, prompt, chatHistory } = req.body;

    if (mode === "analyze-problem") {
      const systemInstruction = `You are Mr. Hackathon, an elite AI innovation strategist and hackathon judge.
Analyze the provided hackathon problem statement and return a structured JSON response.
Do not include markdown codeblocks around the JSON. Return valid JSON directly.`;

      const userPrompt = `Hackathon Name: ${hackathonName || "Global Hackathon"}
Domain/Theme: ${domain || "General Tech"}
Problem Statement / Brief:
"${problemStatement}"

Analyze this problem statement and provide:
1. Core Problem Breakdown (2-3 key pain points to solve)
2. Ideal User Persona (Target beneficiary)
3. Essential MVP Features (Must-have features within 48-hour build time)
4. Critical Edge Cases & Judging Pitfalls to Avoid
5. Winning Criteria & WOW Factor (What will make judges give top scores)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      return res.json({ result: response.text });
    }

    if (mode === "recommend-stack") {
      const systemInstruction = `You are Mr. Hackathon, an expert software architect specializing in rapid 48-hour MVP builds.
Recommend a high-speed, modern, winning tech stack for the given project requirements. Return a clean JSON response.`;

      const userPrompt = `Hackathon Theme: ${hackathonName || "Hackathon"}
Domain: ${domain || "Full-Stack / AI"}
Problem/Concept: "${problemStatement}"
Preferred Stack Hints: ${preferredStack || "None"}

Provide tech stack recommendations categorized into:
- Frontend Framework & Styling
- Backend & Server Architecture
- AI/ML Models & SDKs (e.g. Gemini, HuggingFace, Whisper, etc.)
- Database & Storage
- Third-Party APIs & Cloud Deployments
- Why this stack wins (speed of development, demo impact, ease of setup)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      return res.json({ result: response.text });
    }

    if (mode === "team-strategy") {
      const systemInstruction = `You are Mr. Hackathon, a hackathon team captain and project management copilot.
Provide a strategy on team composition and a 48-hour sprint execution timeline. Return valid JSON.`;

      const userPrompt = `Project Theme: ${problemStatement}
Target Domain: ${domain}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      return res.json({ result: response.text });
    }

    if (mode === "generate-pitch") {
      const systemInstruction = `You are Mr. Hackathon, a master pitch coach and top Devpost/Unstop submission editor.
Generate a high-converting project pitch, tagline, architecture summary, demo script, and Devpost README draft. Return valid JSON.`;

      const userPrompt = `Hackathon: ${hackathonName || "Hackathon"}
Problem & Idea: "${problemStatement}"
Tech Stack: ${preferredStack || "Modern Tech Stack"}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      return res.json({ result: response.text });
    }

    if (mode === "brainstorm-ideas") {
      const systemInstruction = `You are Mr. Hackathon, a hackathon ideation engine.
Generate 4 unique, feasible, high-impact project concepts for the given theme or domain. Return valid JSON array of objects.`;

      const userPrompt = `Theme/Domain: ${domain || "Artificial Intelligence"}
Details: ${prompt || "Focus on solving real-world challenges with modern tech."}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.8,
        },
      });

      return res.json({ result: response.text });
    }

    if (mode === "chat") {
      const systemInstruction = `You are Mr. Hackathon, an enthusiastic, highly organized, direct, and tech-savvy AI copilot and hackathon mentor.
Help the user discover hackathons, structure submission deadlines, recommend tech stacks, refine pitches, and organize sprint timelines.
Format your responses cleanly with Markdown tables, bold text, and clear action items where appropriate.`;

      const chatMessages = Array.isArray(chatHistory) ? chatHistory : [];
      const chat = ai.chats.create({
        model: "gemini-3.6-flash",
        config: {
          systemInstruction,
        },
      });

      // Send chat context if provided
      for (const msg of chatMessages) {
        if (msg.role === "user") {
          await chat.sendMessage({ message: msg.content });
        }
      }

      const response = await chat.sendMessage({ message: prompt });
      return res.json({ result: response.text });
    }

    return res.status(400).json({ error: "Invalid copilot mode specified." });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error?.message || "Internal server error calling Gemini API." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mr. Hackathon server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
