import { GoogleGenAI, Type } from "@google/genai";
import { Language } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ExtractedItemDraft {
  title: string;
  type: string;
  summary: string;
  tags: string[];
}

export const refineContent = async (text: string, projectId: string, lang: Language = 'en'): Promise<ExtractedItemDraft[]> => {
  try {
    const model = "gemini-2.5-flash";
    
    // Customize prompt based on language
    const langInstruction = lang === 'zh' 
      ? 'Ensure all output fields (title, type, summary, tags) are in Simplified Chinese.' 
      : 'Ensure all output fields are in English.';

    const response = await ai.models.generateContent({
      model: model,
      contents: `You are a Knowledge Engineer within the Arcwise system. 
      Your goal is to Extract atomic "Knowledge Items" from the provided unstructured text.
      
      Rules:
      1. Identify distinct concepts, decisions, problems, or solutions.
      2. Assign a specific type (e.g., Insight, Decision, Task, Risk, Concept).
      3. Create a concise summary.
      4. Suggest relevant tags.
      5. ${langInstruction}

      Input Text:
      ${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "A short, descriptive title for the knowledge item" },
              type: { type: Type.STRING, description: "The category of knowledge (e.g., Insight, Decision, Risk)" },
              summary: { type: Type.STRING, description: "A 1-2 sentence core definition of the item" },
              tags: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "3-5 relevant keywords" 
              }
            },
            required: ["title", "type", "summary", "tags"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data as ExtractedItemDraft[];
    }
    return [];

  } catch (error) {
    console.error("Gemini refinement failed:", error);
    throw error;
  }
};
