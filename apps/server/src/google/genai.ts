import { GoogleGenAI } from "@google/genai";
import { config } from "../util/env";

export const ai = new GoogleGenAI({
  apiKey: config.geminiApiKey
});
export const GEMINI_MODEL = "gemini-2.5-flash";