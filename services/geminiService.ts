import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResponse, Scenario } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    scenario: {
      type: Type.STRING,
      enum: ["CONTENT_REVIEW", "PRESENTATION", "SLIDE_REVIEW"],
      description: "The scenario being analyzed.",
    },
    mood: {
      type: Type.STRING,
      description: "A short, vivid description of the vibe (e.g., 'Rối rắm', 'Tinh tế', 'Chói chang').",
    },
    analysis: {
      type: Type.STRING,
      description: "Detailed analysis. Must be constructive, vivid, and slightly humorous where appropriate.",
    },
    actionCode: {
      type: Type.STRING,
      enum: [
        "TAKE_A_BREAK",
        "KEEP_GOING",
        "IMPROVE_CONFIDENCE",
        "GREAT_JOB",
        "REVIEW_CONTENT",
        "IMPROVE_DESIGN",
        "SIMPLIFY_LAYOUT",
        "FIX_COLORS",
        "UNKNOWN"
      ],
      description: "A specific action code.",
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of specific suggestions. For PRESENTATION, include specific phrases to say (prefix with 🗣️) and gestures to use (prefix with 👋).",
    },
  },
  required: ["scenario", "mood", "analysis", "actionCode", "suggestions"],
};

// Function for Image/Video Analysis
export const analyzeMedia = async (
  base64Data: string,
  mimeType: string,
  scenario: Scenario
): Promise<AnalysisResponse> => {
  if (!apiKey) throw new Error("API Key is missing.");

  const cleanBase64 = base64Data.split(',')[1] || base64Data;
  const isVideo = mimeType.startsWith('video/');

  try {
    let prompt = `[${scenario}] `;
    
    if (scenario === Scenario.SLIDE_REVIEW) {
      prompt += "Đây là một slide/hình ảnh thuyết trình. Hãy nhận xét về thẩm mỹ, bố cục, màu sắc. Chỉ ra điểm làm cho nó bị cứng nhắc hoặc rối mắt và gợi ý cách làm nó 'nghệ' hơn.";
    } else if (isVideo && scenario === Scenario.PRESENTATION) {
      prompt += "Đây là video luyện tập thuyết trình. Hãy đóng vai Huấn luyện viên, chỉ ra lỗi sai về cử chỉ, ánh mắt. QUAN TRỌNG: Hãy gợi ý cụ thể câu từ nên nói (lời thoại) và cử chỉ tay chân cụ thể để bài nói thuyết phục hơn.";
    } else {
      prompt += "Hãy phân tích dữ liệu hình ảnh/video này theo phong cách tính cách đã được cài đặt.";
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: cleanBase64 } },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.9, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response received from AI.");
    return JSON.parse(text) as AnalysisResponse;
  } catch (error) {
    console.error("Gemini Media Analysis Error:", error);
    throw error;
  }
};

// Function for Text Content Review & Generation
export const analyzeTextContent = async (
  inputText: string,
  isGenerationRequest: boolean
): Promise<AnalysisResponse> => {
  if (!apiKey) throw new Error("API Key is missing.");

  try {
    let prompt = `[CONTENT_REVIEW] `;
    if (isGenerationRequest) {
      prompt += `Người dùng yêu cầu tạo nội dung: "${inputText}". Hãy viết một nội dung thuyết trình ấn tượng và trả về dưới dạng JSON (đặt nội dung vào phần 'analysis' và các mẹo vào 'suggestions').`;
    } else {
      prompt += `Người dùng nhờ đánh giá nội dung sau: "${inputText}". Hãy đóng vai giám khảo, nhận xét, chỉ ra điểm yếu/mạnh và gợi ý sửa đổi.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [{ text: prompt }] },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response received from AI.");
    return JSON.parse(text) as AnalysisResponse;
  } catch (error) {
    console.error("Gemini Text Analysis Error:", error);
    throw error;
  }
};

// Function to generate Video using Veo
export const generatePresentationVideo = async (promptText: string): Promise<string> => {
  if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
     // Key is handled
  } else if (window.aistudio) {
      throw new Error("Vui lòng chọn API Key trả phí (Google Cloud) để sử dụng tính năng tạo video.");
  }

  const videoAi = new GoogleGenAI({ apiKey: process.env.API_KEY }); 

  try {
    let operation = await videoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `A professional presenter giving a presentation about: ${promptText}. High quality, realistic lighting, 4k.`,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await videoAi.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed.");
    
    return `${videoUri}&key=${process.env.API_KEY}`;
  } catch (error) {
    console.error("Veo Video Generation Error:", error);
    throw error;
  }
};

// Function to generate Avatar Image
export const generateAvatarImage = async (userPrompt: string): Promise<string> => {
    if (!apiKey) throw new Error("API Key is missing.");

    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `A hilarious, funny, caricature style avatar of: ${userPrompt}. Vibrant colors, cartoon style, expressive face, plain background, high quality.`,
            config: {
                numberOfImages: 1,
                aspectRatio: '1:1',
                outputMimeType: 'image/jpeg',
            },
        });

        const base64Data = response.generatedImages?.[0]?.image?.imageBytes;
        if (!base64Data) throw new Error("Could not generate image.");
        
        return `data:image/jpeg;base64,${base64Data}`;
    } catch (error) {
        console.error("Avatar Generation Error:", error);
        throw error;
    }
};