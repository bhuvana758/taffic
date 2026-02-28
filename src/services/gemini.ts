import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Detection {
  label: "ambulance" | "fire_truck" | "police_car" | "other";
  confidence: number;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax]
}

export async function detectEmergencyVehicles(base64Image: string): Promise<Detection[]> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Detect any emergency vehicles in this image. 
    Focus on: ambulance, fire_truck, police_car.
    Return a JSON array of objects with:
    - label: one of ["ambulance", "fire_truck", "police_car"]
    - confidence: a number between 0 and 1
    - box_2d: [ymin, xmin, ymax, xmax] normalized coordinates (0-1000)
    
    If no emergency vehicles are found, return an empty array [].
    Only return the JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(",")[1] || base64Image,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              box_2d: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
              },
            },
            required: ["label", "confidence", "box_2d"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Detection error:", error);
    return [];
  }
}
