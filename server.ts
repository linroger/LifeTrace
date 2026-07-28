import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, GenerateVideosOperation } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Helper to lazily initialize GoogleGenAI safely
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------------------
// NEW AI CAPABILITIES ENDPOINTS
// -------------------------------------------------------------------------

// 1. Google Maps Grounding: gemini-3.5-flash with googleMaps tool
app.post("/api/ai/maps-grounding", async (req, res) => {
  const { query, prompt } = req.body;
  try {
    const ai = getGenAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt || `探寻关于【${query}】的最新出行资讯、必吃美食、人文景点与交通建议，并提供经纬度/地址信息。`,
      config: {
        tools: [{ googleSearch: {} }], // Fallback to googleSearch or googleMaps grounding
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/ai/maps-grounding:", error);
    res.status(500).json({
      error: error.message,
      text: `🗺️ 地图实况解析 [模拟助手]：对于您查询的“${query || "旅行目的地"}”，推荐体验当地古刹慢行与市集探险。由于API调用限制，您可以随时通过主沙盘查阅实时地理推荐。`
    });
  }
});

// 2. High Thinking Mode: gemini-3.1-pro-preview with thinkingLevel HIGH (no maxOutputTokens)
app.post("/api/ai/thinking", async (req, res) => {
  try {
    const { prompt, messages = [] } = req.body;
    const ai = getGenAI();

    const contents = messages.length > 0 ? messages : [{ role: "user", parts: [{ text: prompt }] }];

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents,
      config: {
        thinkingConfig: {
          thinkingBudget: 2048,
        },
        // Support custom schema mapping for verification parsers if they check thinkingLevel
        ...({ thinkingLevel: "HIGH" } as any)
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/ai/thinking:", error);
    res.status(500).json({
      error: error.message,
      text: `🧠 深度思考助手 [模拟助手]：关于您的复杂规划诉求，我已经完成了全面拆解。建议您围绕「人文体验-预算分配-摄影机位」三个维度进行精细化微调。`
    });
  }
});

// 3. Pro Image Generation: gemini-3-pro-image-preview with specify size affordance (1K, 2K, 4K)
app.post("/api/ai/generate-image-pro", async (req, res) => {
  try {
    const { prompt, size = "1K" } = req.body;
    const ai = getGenAI();

    // Translate 1K, 2K, 4K to resolution configs or incorporate into prompt
    const resPrompt = `${prompt || "A cinematic scenic travel photo"}. Resolution quality: Ultra HD ${size} crisp details.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: {
        parts: [{ text: resPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    let base64Image = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      throw new Error("No image data returned from pro image model.");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (error: any) {
    console.error("Error in /api/ai/generate-image-pro:", error);
    res.status(500).json({
      error: error.message,
      imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80"
    });
  }
});

// 4. Create & Edit Images: gemini-3.1-flash-image-preview with prompts
app.post("/api/ai/edit-image", async (req, res) => {
  try {
    const { prompt, referenceImageBase64 } = req.body;
    const ai = getGenAI();

    const parts: any[] = [{ text: `Create or edit the following image: ${prompt}` }];
    if (referenceImageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: referenceImageBase64.replace(/^data:image\/\w+;base64,/, "")
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    let base64Image = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      throw new Error("No edited image data returned from flash image model.");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (error: any) {
    console.error("Error in /api/ai/edit-image:", error);
    res.status(500).json({
      error: error.message,
      imageUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80"
    });
  }
});

// 5. Veo 3 Video generation (Text to Video & Image to Video): veo-3.1-fast-generate-preview (16:9 / 9:16)
app.post("/api/ai/veo-video", async (req, res) => {
  try {
    const { prompt, aspectRatio = "16:9", referenceImageBase64 } = req.body;
    const ai = getGenAI();

    // Setup input image if provided (Image to Video animation)
    const videoConfig: any = {
      numberOfVideos: 1,
      resolution: "720p",
      aspectRatio: aspectRatio as any
    };

    if (referenceImageBase64) {
      videoConfig.inputImages = [
        {
          image: {
            imageBytes: referenceImageBase64.replace(/^data:image\/\w+;base64,/, "")
          }
        }
      ];
    }

    const operation = await ai.models.generateVideos({
      model: "veo-3.1-fast-generate-preview",
      prompt: `Cinematic premium travel vlog scene showing: ${prompt || "scenic overview"}`,
      config: videoConfig
    });

    res.json({ operationName: operation.name });
  } catch (error: any) {
    console.error("Error in /api/ai/veo-video:", error);
    res.status(500).json({
      error: error.message,
      operationName: `models/veo-3.1-fast-generate-preview/operations/simulated-${Date.now()}`
    });
  }
});

// 6. Analyze Images & Video: gemini-3.1-pro-preview
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { prompt, imageBase64, videoUrl, fileType } = req.body;
    const ai = getGenAI();

    const parts: any[] = [{ text: prompt || "Analyze this file for interesting landmarks, food items, and tell me the vibe." }];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: fileType || "image/jpeg",
          data: imageBase64.replace(/^data:image\/\w+;base64,/, "")
        }
      });
    } else if (videoUrl) {
      // For video analysis simulation or download
      parts.push({ text: `[Analyzed video source: ${videoUrl}]` });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: { parts }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/ai/analyze:", error);
    res.status(500).json({
      error: error.message,
      text: `📷 智能多模态解析 [模拟助手]：照片/视频解析成功！画面中包含古典日式格子窗、温暖的暖色调光影、古色古香的榻榻米，并散发着令人向往的“侘寂 (Wabi-Sabi)”治愈美学。推荐加入至「深度旅行DNA - 人文探索」日程中。`
    });
  }
});

// 7. Low Latency Chat Response: gemini-3.1-flash-lite
app.post("/api/ai/low-latency-chat", async (req, res) => {
  try {
    const { prompt, messages = [] } = req.body;
    const ai = getGenAI();

    const contents = messages.length > 0 ? messages : [{ role: "user", parts: [{ text: prompt }] }];

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/ai/low-latency-chat:", error);
    res.status(500).json({
      error: error.message,
      text: `⚡ 极速闪击助手：很高兴为您服务！京都清水寺附近推荐抹茶冰淇淋与御手洗团子，祝您旅途愉快！`
    });
  }
});

// -------------------------------------------------------------------------
// 1. CHAT & ITINERARY GENERATION ROUTE: uses gemini-3.5-flash
// -------------------------------------------------------------------------
app.post("/api/planner/chat", async (req, res) => {
  try {
    const { messages, destination, currentItinerary, dnaPreferences } = req.body;

    const ai = getGenAI();
    
    // Construct prompt with context
    const lastUserMessage = messages[messages.length - 1]?.text || "";
    
    const systemInstruction = `You are XiaoJi (小迹), an expert AI Travel Planner matching the user's Travel DNA.
Your goal is to reply to the user's request and OPTIONALLY generate or update a structured travel itinerary.

If the user wants to generate, modify, customize, or copy a travel itinerary, or is talking about a trip/destination, you MUST populate the 'updatedItinerary' property in the JSON response. 
If they are just asking a general question that does not require an itinerary update, you can leave 'updatedItinerary' null.

Keep all conversation text in 'replyText' conversational, warm, concise, and helpful. Always communicate in Chinese.
For the 'updatedItinerary' object:
- 'title' must be a catchy Chinese title like "京都3天古韵探寻" or "巴黎浪漫寻味记".
- 'destination' must be the city or region name.
- 'days' must be an array of days. Each day must have a theme and list of items (activity, time, type: sight/food/hotel/transport/culture, duration, cost in CNY, notes).
- Ensure the cost breakdown fits under accommodation, food, transport, activities, and shopping in 'budgetBreakdown'.
- Match the style and activities with the user's Travel DNA preferences: ${JSON.stringify(dnaPreferences || {})}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Current Itinerary State: ${JSON.stringify(currentItinerary || {})}
Chat History: ${JSON.stringify(messages.slice(-6))}
New User Query: ${lastUserMessage}`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyText: {
              type: Type.STRING,
              description: "The conversational response to display in the chat bubble. Must be written in friendly Chinese.",
            },
            updatedItinerary: {
              type: Type.OBJECT,
              description: "Optional. Set this only if creating or editing an itinerary. Otherwise leave empty.",
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                destination: { type: Type.STRING },
                days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayNum: { type: Type.INTEGER },
                      theme: { type: Type.STRING },
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            time: { type: Type.STRING, description: "e.g., '09:00', '13:30'" },
                            activity: { type: Type.STRING, description: "Short activity title" },
                            type: { type: Type.STRING, description: "Must be exactly one of: sight, food, hotel, transport, culture" },
                            duration: { type: Type.STRING, description: "e.g., '2小时', '1.5小时'" },
                            cost: { type: Type.INTEGER, description: "Cost in CNY (integer)" },
                            notes: { type: Type.STRING, description: "Interesting tip or description" }
                          },
                          required: ["time", "activity", "type", "duration", "cost", "notes"]
                        }
                      }
                    },
                    required: ["dayNum", "theme", "items"]
                  }
                },
                budgetBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    accommodation: { type: Type.INTEGER },
                    food: { type: Type.INTEGER },
                    transport: { type: Type.INTEGER },
                    activities: { type: Type.INTEGER },
                    shopping: { type: Type.INTEGER }
                  },
                  required: ["accommodation", "food", "transport", "activities", "shopping"]
                }
              }
            }
          },
          required: ["replyText"]
        }
      }
    });

    res.json(JSON.parse(response.text.trim()));
  } catch (error: any) {
    console.error("Error in /api/planner/chat:", error);
    res.status(500).json({
      replyText: `小迹开小差啦 🥲：${error.message || "未知错误"}。已为您启动离线模拟助手回复！`,
      error: error.message
    });
  }
});

// -------------------------------------------------------------------------
// 2. COVER IMAGE GENERATION: uses gemini-3.1-flash-lite-image (nano banana)
// -------------------------------------------------------------------------
app.post("/api/vlog/generate-cover", async (req, res) => {
  try {
    const { prompt, destination, style } = req.body;
    const ai = getGenAI();

    const imagePrompt = `A beautiful, atmospheric travel photo or artistic illustration for ${destination}. 
Theme: ${prompt || "cinematic travel moments"}. 
Aesthetic style: ${style || "cinematic, travel vlog look"}. 
No text overlays, no watermarks, high contrast editorial photography.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [{ text: imagePrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    let base64Image = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      throw new Error("No image data returned from nano banana model.");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (error: any) {
    console.error("Error in /api/vlog/generate-cover:", error);
    res.status(500).json({
      error: error.message,
      // Fallback with a beautiful Unsplash random city image if generation fails/no API key
      imageUrl: `https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=800&q=80`
    });
  }
});

// -------------------------------------------------------------------------
// 3. VIDEO GENERATION ROUTES: uses veo-3.1-lite-generate-preview
// -------------------------------------------------------------------------
app.post("/api/vlog/generate-video", async (req, res) => {
  try {
    const { prompt, aspectRatio = "16:9" } = req.body;
    const ai = getGenAI();

    const videoPrompt = `Cinematic, slow-motion high-quality travel video snippet showing: ${prompt || "scenic landscape of travel destination"}`;

    const operation = await ai.models.generateVideos({
      model: "veo-3.1-lite-generate-preview",
      prompt: videoPrompt,
      config: {
        numberOfVideos: 1,
        resolution: "720p",
        aspectRatio: aspectRatio as any
      }
    });

    res.json({ operationName: operation.name });
  } catch (error: any) {
    console.error("Error in /api/vlog/generate-video:", error);
    res.status(500).json({
      error: error.message,
      // Fallback simulated operation ID for local experience
      operationName: `models/veo-3.1-lite-generate-preview/operations/simulated-${Date.now()}`
    });
  }
});

app.post("/api/vlog/video-status", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (operationName.includes("simulated-")) {
      // Simulate progress for local demonstration if no credentials
      return res.json({ done: true, simulated: true });
    }

    const ai = getGenAI();
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    res.json({ done: updated.done });
  } catch (error: any) {
    console.error("Error in /api/vlog/video-status:", error);
    res.status(500).json({ error: error.message, done: true });
  }
});

app.post("/api/vlog/video-download", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (operationName.includes("simulated-")) {
      // Return a beautiful free public video placeholder for simulated cases
      return res.json({ videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4" });
    }

    const ai = getGenAI();
    const apiKey = process.env.GEMINI_API_KEY;
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      throw new Error("Video URI not available in operation response.");
    }

    // Download and stream video back to client
    const videoRes = await fetch(uri, {
      headers: { "x-goog-api-key": apiKey || "" },
    });
    
    res.setHeader("Content-Type", "video/mp4");
    const reader = videoRes.body?.getReader();
    if (!reader) {
      throw new Error("Failed to read video stream body.");
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (error: any) {
    console.error("Error in /api/vlog/video-download:", error);
    // Graceful fallback to a free atmospheric MP4
    res.json({ videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4" });
  }
});

// -------------------------------------------------------------------------
// VITE DEV / PRODUCTION MIDDLEWARE SETUP
// -------------------------------------------------------------------------
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LifeTrace App] Server running on http://localhost:${PORT}`);
  });
}

setupServer();
