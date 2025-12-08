import { GoogleGenAI, Type, Schema, Chat } from "@google/genai";
import { SpeciesInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const speciesSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    commonName: { type: Type.STRING, description: "Nom comú en Català." },
    scientificName: { type: Type.STRING, description: "Nom científic binomial." },
    kingdom: { type: Type.STRING, enum: ["Plantae", "Fungi", "Unknown"], description: "Regne de l'espècie." },
    description: { type: Type.STRING, description: "Una descripció breu i atractiva en Català." },
    care: {
      type: Type.OBJECT,
      properties: {
        light: { type: Type.STRING, description: "Requisits de llum." },
        water: { type: Type.STRING, description: "Necessitats de reg." },
        soil: { type: Type.STRING, description: "Tipus de sòl preferit i pH." },
        pests: { type: Type.STRING, description: "Ples i malalties comunes." },
      },
      required: ["light", "water", "soil", "pests"],
    },
    regenerativeTips: { 
      type: Type.STRING, 
      description: "Consells específics sobre permacultura, agricultura regenerativa o disseny sintròpic (ex: plantes companyes, funció en l'ecosistema, millora del sòl, compostatge)." 
    }
  },
  required: ["commonName", "scientificName", "kingdom", "description", "care", "regenerativeTips"],
};

export const identifySpecies = async (base64Image: string): Promise<SpeciesInfo> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: `Identifica aquesta planta o fong. Proporciona informació detallada en Català.
            
            Si és un fong, centra't en el seu substrat, condicions d'humitat i rol ecològic.
            Inclou consells de Permacultura, Agricultura Regenerativa i Disseny Sintròpic al camp 'regenerativeTips'.
            
            Si la imatge no és clara o no és un ésser viu rellevant, retorna commonName 'Desconegut' i una explicació educada.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: speciesSchema,
        thinkingConfig: { thinkingBudget: 2048 },
      },
    });

    if (!response.text) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(response.text) as SpeciesInfo;
    return data;
  } catch (error) {
    console.error("Error identifying species:", error);
    throw error;
  }
};

let chatSession: Chat | null = null;

export const initializeChat = (context?: SpeciesInfo) => {
  let systemInstruction = "Ets Botanica, un assistent expert en jardineria, micologia, permacultura i agricultura regenerativa. Parles sempre en Català.";
  
  if (context) {
    systemInstruction += ` L'usuari està mirant: "${context.commonName}" (${context.scientificName}). 
    Regne: ${context.kingdom}.
    Aquí tens la informació que ja has donat: ${JSON.stringify(context.care)} i consells regeneratius: ${context.regenerativeTips}.
    Respon preguntes sobre aquesta espècie o sobre permacultura en general. Sigues pràctic, encoratjador i utilitza Markdown.`;
  } else {
    systemInstruction += " Respon preguntes generals sobre jardineria, bolets i permacultura. Utilitza Markdown.";
  }

  chatSession = ai.chats.create({
    model: "gemini-3-pro-preview",
    config: {
      systemInstruction,
    },
  });
};

export const sendMessage = async (message: string): Promise<AsyncGenerator<string, void, unknown>> => {
  if (!chatSession) {
    initializeChat();
  }
  
  if (!chatSession) throw new Error("Chat session not initialized");

  const result = await chatSession.sendMessageStream({ message });
  
  async function* streamGenerator() {
    for await (const chunk of result) {
        if (chunk.text) {
            yield chunk.text;
        }
    }
  }

  return streamGenerator();
};