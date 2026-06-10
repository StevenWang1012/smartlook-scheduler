import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartAgenda = async (
  title: string,
  participants: string[],
  durationMinutes: number
): Promise<string> => {
  try {
    const prompt = `
      Create a professional, concise meeting agenda for a meeting titled "${title}".
      The meeting has ${participants.length} participants: ${participants.join(', ')}.
      The duration is ${durationMinutes} minutes.
      
      Output the agenda as a clean Markdown list with time allocations for each item.
      Keep it practical and business-oriented.
      Do not include preamble or postscript.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Fast response needed
      }
    });

    return response.text || "Could not generate agenda.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating agenda. Please ensure API key is valid.";
  }
};

export const findOptimalTime = async (
  availabilityData: string
): Promise<string> => {
    // Placeholder for a more complex RAG feature
    return "2:00 PM"; 
}
