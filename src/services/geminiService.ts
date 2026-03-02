import { GoogleGenAI, Type } from '@google/genai';
import { GeneratedPackingList } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generatePackingList(
  destination: string,
  startDate: string,
  endDate: string,
  duration: number,
  activities: string[]
): Promise<GeneratedPackingList> {
  const prompt = `
    You are an expert travel planner. Generate a detailed, personalized packing list based on the following trip details:
    Destination: ${destination}
    Dates: ${startDate} to ${endDate}
    Duration: ${duration} days
    Activities: ${activities.join(', ')}

    Consider the typical weather for this destination during these dates. Use Google Search to find the current weather forecast or typical climate for these dates.
    Provide common items, clothing suitable for the weather, and specific items for the planned activities.
    Ensure the list is comprehensive but practical.
    Also provide 3-5 general packing or travel tips specific to this destination and the planned activities.
    Respond in Chinese.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          categories: {
            type: Type.ARRAY,
            description: 'Categories of items to pack (e.g., 衣物, 电子产品, 个人护理, 重要文件)',
            items: {
              type: Type.OBJECT,
              properties: {
                name: {
                  type: Type.STRING,
                  description: 'Name of the category',
                },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: {
                        type: Type.STRING,
                        description: 'Name of the item',
                      },
                      quantity: {
                        type: Type.NUMBER,
                        description: 'Recommended quantity',
                      },
                      reason: {
                        type: Type.STRING,
                        description: 'Brief reason why this item is recommended (especially for weather or activity specific items)',
                      },
                    },
                    required: ['name', 'quantity'],
                  },
                },
              },
              required: ['name', 'items'],
            },
          },
          weatherForecast: {
            type: Type.STRING,
            description: 'A brief description of the expected weather for the destination during the specified dates.',
          },
          packingTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-5 general packing or travel tips specific to this destination and activities.',
          }
        },
        required: ['categories', 'weatherForecast', 'packingTips'],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Failed to generate packing list.');
  }

  return JSON.parse(text) as GeneratedPackingList;
}
