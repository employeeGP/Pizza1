import { GoogleGenAI } from "@google/genai";

const getGeminiClient = () => {
    // In a real app, this should be a backend proxy or secure env.
    // For this demo, we assume the key is present in process.env or injected.
    const apiKey = process.env.API_KEY || ''; 
    if (!apiKey) {
      console.warn("API_KEY not found in environment variables.");
    }
    return new GoogleGenAI({ apiKey });
};

export const analyzeImage = async (base64Image: string, prompt: string, responseMimeType: string = 'text/plain') => {
  try {
    const ai = getGeminiClient();
    
    // Clean base64 string if it contains metadata
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg/png for simplicity
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: responseMimeType
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};