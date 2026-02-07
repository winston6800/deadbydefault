
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getDisciplineCommentary(statsSummary: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a strict, minimalist discipline commander. Analyze this squad's performance: ${statsSummary}. 
      Give a short, punchy feedback (max 20 words). If someone missed, be brutal but professional. If everyone succeeded, be briefly approving. No emojis.`,
      config: {
        temperature: 0.9,
      },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini failed:", error);
    return "DISCIPLINE IS THE ONLY WAY.";
  }
}
