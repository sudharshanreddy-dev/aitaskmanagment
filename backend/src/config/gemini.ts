import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./env";

export const geminiClient = new GoogleGenerativeAI(env.GEMINI_API_KEY);

export const geminiModel = geminiClient.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    temperature: 0.7,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 2048,
  },
});
