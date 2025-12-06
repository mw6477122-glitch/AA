import { GoogleGenAI, Type } from "@google/genai";
import { HandGesture, TreeState } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeGesture = async (base64Image: string): Promise<HandGesture> => {
  try {
    // Remove header if present
    const data = base64Image.replace(/^data:image\/(png|jpg|jpeg);base64,/, "");

    const model = "gemini-2.5-flash";
    
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: data
            }
          },
          {
            text: `Analyze this image for a hand gesture. 
            If the hand is open (fingers spread), return state: "CHAOS".
            If the hand is closed (fist) or no hand is clearly visible, return state: "FORMED".
            Also estimate the hand's center position relative to the image frame, where x and y are between -1.0 (left/bottom) and 1.0 (right/top). Center is 0,0.
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            state: { type: Type.STRING, enum: ["CHAOS", "FORMED"] },
            x: { type: Type.NUMBER },
            y: { type: Type.NUMBER }
          },
          required: ["state", "x", "y"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const result = JSON.parse(text);

    return {
      state: result.state === 'CHAOS' ? TreeState.CHAOS : TreeState.FORMED,
      handPosition: {
        x: result.x || 0,
        y: result.y || 0
      }
    };

  } catch (error) {
    console.error("Gemini Vision Error:", error);
    // Return default fallback on error to keep app running
    return {
      state: TreeState.FORMED,
      handPosition: { x: 0, y: 0 }
    };
  }
};
