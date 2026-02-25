import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PromptParams {
  style: string;
  artStyle: string;
  shape: string;
  lighting?: string;
  mood?: string;
}

export async function generateImagePrompt(narration: string, params: PromptParams) {
  if (!narration.trim()) return "";
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a professional AI image prompt engineer. 
      Transform the following narrative into a highly detailed, effective image generation prompt.
      
      Narrative: "${narration}"
      
      Requirements:
      - Style: ${params.style}
      - Art Style: ${params.artStyle}
      - Aspect Ratio/Shape: ${params.shape}
      - Lighting: ${params.lighting || "Natural"}
      - Mood: ${params.mood || "Balanced"}
      
      The output should be a single, cohesive prompt optimized for models like Midjourney, DALL-E 3, or Stable Diffusion. 
      Do not include any preamble, just the prompt text.`,
    });
    return response.text?.trim() || "Failed to generate prompt.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating prompt.";
  }
}
