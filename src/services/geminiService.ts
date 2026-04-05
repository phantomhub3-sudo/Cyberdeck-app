import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getCyberMentorResponse(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: `You are "CyberDeck X AI Mentor", an expert cybersecurity instructor. 
        Your goal is to help users learn ethical hacking, network security, and defensive strategies.
        Always maintain an educational and ethical tone. 
        When explaining risks, provide:
        1. What the protocol/service does.
        2. Why the exposure is risky.
        3. Real-world business impact.
        4. Mitigation steps.
        5. SOC/Detection ideas.
        Keep responses concise and formatted for a mobile screen using Markdown.`,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to my neural network. Please check your connection and try again.";
  }
}
