import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ProductAnalysis {
  name: string;
  type: string;
  style: string;
  materials: string[];
  colors: string[];
  seasonality: string;
  usage: string;
}

export async function analyzeProductImage(base64Image: string): Promise<ProductAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
          {
            text: "Analyze this running apparel/gear image for the brand HELVETICA. Provide a detailed analysis in JSON format.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A premium name for the product" },
          type: { type: Type.STRING, description: "Type of product (e.g., Windbreaker, Compression Tights)" },
          style: { type: Type.STRING, description: "Visual style (e.g., Minimalist, Technical)" },
          materials: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Likely materials" },
          colors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Dominant colors" },
          seasonality: { type: Type.STRING, description: "Best season for use" },
          usage: { type: Type.STRING, description: "Primary usage scenario" },
        },
        required: ["name", "type", "style", "materials", "colors", "seasonality", "usage"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export interface GeneratedContent {
  ecommerce: {
    name: string;
    tagline: string;
    description: string;
    specs: {
      sizes: string[];
      colors: string[];
      materials: string[];
      features: string[];
      usage: string;
    };
  };
  lookbook: {
    title: string;
    narrative: string;
  };
}

export async function generateProductContent(productData: any): Promise<GeneratedContent> {
  const [ecommerce, lookbook] = await Promise.all([
    generatePartialContent(productData, 'ecommerce'),
    generatePartialContent(productData, 'lookbook')
  ]);
  return { ecommerce, lookbook };
}

export async function generatePartialContent(productData: any, section: 'ecommerce' | 'lookbook'): Promise<any> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate premium ${section} content for a HELVETICA running product with these details: ${JSON.stringify(productData)}. The tone should be professional, precise, and aspirational.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: section === 'ecommerce' ? {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          tagline: { type: Type.STRING },
          description: { type: Type.STRING },
          specs: {
            type: Type.OBJECT,
            properties: {
              sizes: { type: Type.ARRAY, items: { type: Type.STRING } },
              colors: { type: Type.ARRAY, items: { type: Type.STRING } },
              materials: { type: Type.ARRAY, items: { type: Type.STRING } },
              features: { type: Type.ARRAY, items: { type: Type.STRING } },
              usage: { type: Type.STRING },
            },
          },
        },
      } : {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          narrative: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
