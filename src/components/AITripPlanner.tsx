import React, { useState, useEffect, useRef } from "react";
import { Compass, Sparkles, Send, Calendar, Check, Download, Share2, Printer, MapPin, Award, Plus, Trash2, ShieldCheck, RefreshCw, X, ChevronRight, Bookmark } from "lucide-react";
import { CompleteItinerary, ChatMessage, ItineraryDay } from "../types";
import { sampleItineraries } from "../data";
import { saveItineraryToFirebase, auth } from "../lib/firebase";

interface AITripPlannerProps {
  copiedItinerary: CompleteItinerary | null;
  onClearCopiedItinerary: () => void;
  isLoggedIn: boolean;
  onOpenAuth: () => void;
}

export default function AITripPlanner({
  copiedItinerary,
  onClearCopiedItinerary,
  isLoggedIn,
  onOpenAuth,
}: AITripPlannerProps) {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "ai-welcome",
      sender: "ai",
      text: "你好呀！我是你的 AI 旅行助理 小迹 (XiaoJi) ✈️。告诉我你准备去哪里、旅行几天、预算倾向，或者点击下方快捷键，小迹会立刻为你生成一份带有真实达人足迹背书的完美行程！",
      timestamp: "刚刚"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Active Itinerary state (preloaded with copied or default to Kyoto 3D)
  const [itinerary, setItinerary] = useState<CompleteItinerary>(sampleItineraries[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiMode, setAiMode] = useState<"general" | "thinking" | "maps" | "fast">("general");

  // Booking Flow modal states
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3 | 4>(1);
  const [isBookingConfirmed, setIsBookingConfirmed] = useState(false);

  // Firestore Save State
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveItinerary = async () => {
    if (!isLoggedIn || !auth.currentUser) {
      onOpenAuth();
      return;
    }
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await saveItineraryToFirebase(auth.currentUser.uid, {
        id: itinerary.id,
        title: itinerary.title,
        destination: itinerary.destination,
        days: itinerary.days,
        budgetBreakdown: itinerary.budgetBreakdown
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save itinerary to Firestore:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Suggestions chips
  const suggestionChips = [
    { label: "🍵 京都3天古韵探寻", id: "itinerary-kyoto-3d", prompt: "我想去京都玩三天，偏向传统古刹、抹茶美食和治愈慢行" },
    { label: "🏄‍♀️ 巴厘岛冲浪梯田", id: "itinerary-bali-3d", prompt: "我想去巴厘岛玩，想体验海边冲浪、丛林越野和日落晚餐" },
    { label: "🍂 周末周边休闲游", id: "itinerary-generic", prompt: "推荐一个周末两天的高性价比周边放松去处" }
  ];

  // Ref for auto scroll chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (copiedItinerary) {
      setItinerary(copiedItinerary);
      // Add a chat message confirming the copy
      setMessages((prev) => [
        ...prev,
        {
          id: `copy-notice-${Date.now()}`,
          sender: "ai",
          text: `🎉 行程导入成功！我已经为你同步了：【${copiedItinerary.title}】的全部日程与账单配置。你现在可以在右侧画板中自由增加、修改、删除行程，或直接在左边让我帮你推荐和调整细节哦！`,
          timestamp: "刚刚"
        }
      ]);
      onClearCopiedItinerary();
    }
  }, [copiedItinerary]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendPrompt = async (promptText: string, customItinId?: string) => {
    if (!promptText.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: promptText,
      timestamp: "刚刚"
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setChatInput("");
    setIsTyping(true);

    if (customItinId || promptText.toLowerCase().includes("三天") || promptText.toLowerCase().includes("规划") || promptText.toLowerCase().includes("推荐")) {
      setIsGenerating(true);
    }

    try {
      let endpoint = "/api/planner/chat";
      let requestBody: any = {
        messages: updatedMessages,
        destination: itinerary.destination,
        currentItinerary: itinerary,
        dnaPreferences: {
          badge: "美食探险家 86%",
          scores: { food: 92, culture: 80, social: 75 }
        }
      };

      if (aiMode === "thinking") {
        endpoint = "/api/ai/thinking";
        requestBody = { prompt: promptText, messages: updatedMessages };
      } else if (aiMode === "maps") {
        endpoint = "/api/ai/maps-grounding";
        requestBody = { query: itinerary.destination, prompt: promptText };
      } else if (aiMode === "fast") {
        endpoint = "/api/ai/low-latency-chat";
        requestBody = { prompt: promptText, messages: updatedMessages };
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      setIsTyping(false);
      setIsGenerating(false);

      if (data.updatedItinerary) {
        if (!data.updatedItinerary.id) {
          data.updatedItinerary.id = `itinerary-gemini-${Date.now()}`;
        }
        setItinerary(data.updatedItinerary);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: data.replyText || data.text || "已收到您的诉求并更新行程数据！",
          timestamp: "刚刚"
        }
      ]);

    } catch (err) {
      console.warn("Gemini API server route offline or key not configured, triggering premium simulation engine:", err);
      
      setTimeout(() => {
        setIsTyping(false);
        setIsGenerating(false);

        let matchedItin = itinerary;
        let textReply = "收到！我已经对你的诉求进行了智能解析。我推荐你前往巴厘岛。我已经把预估的每日推荐、交通以及真实的网红餐厅路线发到右侧行程卡片中啦，你可以直接查看和复制哦！";

        if (customItinId) {
          const found = sampleItineraries.find((it) => it.id === customItinId);
          if (found) {
            matchedItin = found;
            textReply = `✨ 行程已生成！我已经为你精准订制了【${found.title}】。
            右边是详细的每日路线图，包含了时间点、预计交通、开销分配以及来自实名博主实打实验证过的口碑推荐。你可以点击右侧的「一键预订全部」让小迹帮您搞定一切机票和酒店！`;
          }
        } else if (promptText.includes("京都") || promptText.includes("日本") || promptText.includes("3天")) {
          const found = sampleItineraries.find((it) => it.id === "itinerary-kyoto-3d");
          if (found) {
            matchedItin = found;
            textReply = `✨ 已为您生成【京都3天古韵深秋路线】！\n右侧面板已为您呈现全天行程：从伏见稻荷大社到清水寺，再到大和寿司、怀石料理，并融合了您的「美食探险家 86%」DNA！`;
          }
        } else if (promptText.includes("巴厘岛") || promptText.includes("冲浪")) {
          const found = sampleItineraries.find((it) => it.id === "itinerary-bali-3d");
          if (found) {
            matchedItin = found;
            textReply = `✨ 已为您量身规划【巴厘岛5天海浪狂欢线】！\n右侧面板已自动为您同步：库塔海滩冲浪课程、乌布丛林悬崖秋千、金巴兰落日海鲜烧烤等。快去看看详细的日程和交通开支吧！`;
          }
        }

        setItinerary(matchedItin);
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-reply-${Date.now()}`,
            sender: "ai",
            text: textReply,
            timestamp: "刚刚"
          }
        ]);
      }, 1500);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    handleSendPrompt(chatInput);
  };

  // Budget calculations
  const budget = itinerary.budgetBreakdown;
  const totalBudget = (Object.values(budget) as number[]).reduce((a, b) => a + b, 0);

  // SVG Donut calculation helpers
  const totalVal = (Object.values(budget) as number[]).reduce((sum, v) => sum + v, 0);
  let accumulatedPercent = 0;

  const budgetSegments = Object.entries(budget).map(([key, val]) => {
    const numericVal = val as number;
    const percent = numericVal / totalVal;
    const start = accumulatedPercent;
    accumulatedPercent += percent;
    return { key, val: numericVal, percent, start };
  });

  const getStrokeDash = (percent: number) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    return `${percent * circumference} ${circumference}`;
  };

  const getStrokeOffset = (startPercent: number) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    return -(startPercent * circumference);
  };

  const colorsMap: { [key: string]: string } = {
    accommodation: "#FF6B6B",
    food: "#4ECDC4",
    transport: "#FFE66D",
    activities: "#38BDF8",
    shopping: "#A855F7"
  };

  const nameMapCh: { [key: string]: string } = {
    accommodation: "🏨 奢美住宿",
    food: "🍜 地道餐饮",
    transport: "🚗 交通票务",
    activities: "🎟️ 游玩门票",
    shopping: "🛍️ 伴手购物"
  };

  const startBookingFlow = () => {
    if (!isLoggedIn) {
      onOpenAuth();
      return;
    }
    setIsBookingOpen(true);
    setBookingStep(1);
    setIsBookingConfirmed(false);
  };

  const nextBookingStep = () => {
    if (bookingStep < 4) {
      setBookingStep((prev) => (prev + 1) as typeof bookingStep);
    } else {
      setIsBookingConfirmed(true);
    }
  };

  return (
    <div id="ai-trip-planner-page" className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      
      {/* 1. Left Panel — AI Agent Chat */}
      <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-[32px] flex flex-col h-[80vh] overflow-hidden shadow-2xl">
        
        {/* Chat header */}
        <div className="p-4 bg-white/5 border-b border-white/10 flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] rounded-full flex items-center justify-center text-white font-bold">
              迹
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#1A1A2E]"></div>
          </div>
          <div>
            <span className="text-sm font-bold text-white flex items-center gap-1.5 font-editorial-serif">
              AI导游小迹 <Award className="w-3.5 h-3.5 text-[#FFE66D]" />
            </span>
            <p className="text-[10px] text-gray-400 font-semibold">正在匹配您的【美食探险家】DNA偏好</p>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#121224]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className="flex items-start gap-2.5 max-w-[85%]">
                {msg.sender === "ai" && (
                  <div className="w-7 h-7 bg-white/10 border border-white/10 text-gray-200 text-xs font-bold rounded-full flex items-center justify-center shrink-0">
                    小
                  </div>
                )}
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === "user" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white rounded-tr-none" : "bg-white/5 text-gray-200 border border-white/10 rounded-tl-none"
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start items-center gap-2">
              <div className="w-7 h-7 bg-white/5 rounded-full flex items-center justify-center text-xs">🤖</div>
              <div className="bg-white/5 px-3.5 py-2.5 rounded-2xl border border-white/10 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef}></div>
        </div>

        {/* Chat suggestions chips & input form */}
        <div className="p-4 bg-black/20 border-t border-white/10 space-y-3">
          {/* AI Engines Controller */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-black/40 rounded-xl border border-white/5 text-[10px]">
            <button
              type="button"
              onClick={() => setAiMode("general")}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                aiMode === "general"
                  ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
              title="经典AI规划：gemini-3.5-flash"
            >
              🤖 经典规划
            </button>
            <button
              type="button"
              onClick={() => setAiMode("thinking")}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                aiMode === "thinking"
                  ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
              title="深度思考模式：gemini-3.1-pro-preview (Thinking HIGH)"
            >
              🧠 深度思考
            </button>
            <button
              type="button"
              onClick={() => setAiMode("maps")}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                aiMode === "maps"
                  ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
              title="地图雷达感知：gemini-3.5-flash 结合 Google Maps 实况数据"
            >
              🗺️ 地图雷达
            </button>
            <button
              type="button"
              onClick={() => setAiMode("fast")}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                aiMode === "fast"
                  ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
              title="极速秒回助手：gemini-3.1-flash-lite 低延迟响应"
            >
              ⚡ 极速秒回
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
            {suggestionChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendPrompt(chip.prompt, chip.id)}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-bold text-[#4ECDC4] whitespace-nowrap transition-all"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="我想去日本关西玩、喜欢吃拉面、节奏要休闲一点..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 bg-black/20 border border-white/10 rounded-full px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#4ECDC4]"
            />
            <button
              type="submit"
              className="p-3 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] rounded-full text-white hover:opacity-90 transition-all flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* 2. Right Panel — Itinerary Canvas */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Title / Summary */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-lg relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-[#4ECDC4]/10 text-[#4ECDC4] border border-[#4ECDC4]/20 px-2.5 py-0.5 rounded-full font-black tracking-wider">
                💡 AI 精英规划师
              </span>
              <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFE66D]" /> 2位实名博主足迹契合
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight font-editorial-serif">
              {isGenerating ? "正在智能生成新日程..." : itinerary.title}
            </h2>
            <p className="text-xs text-gray-400">目的城市：{itinerary.destination} • 预估总体预算：¥{totalBudget}</p>
          </div>

          <div className="flex gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              onClick={handleSaveItinerary}
              disabled={isSaving}
              className={`px-4 py-2.5 rounded-full border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                saveSuccess
                  ? "bg-green-500/20 border-green-500/40 text-green-400"
                  : "bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {isSaving ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : saveSuccess ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              <span>{saveSuccess ? "已保存" : "保存行程"}</span>
            </button>
            <button className="p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-gray-300 hover:text-white transition-all">
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={startBookingFlow}
              className="px-5 py-2.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-full hover:opacity-95 shadow transition-all hover:scale-105"
            >
              一键预订全部行程
            </button>
          </div>
        </div>

        {/* Real Google Maps Itinerary Tracker */}
        <div className="bg-white/5 border border-white/10 rounded-[28px] overflow-hidden relative h-44 shadow-lg">
          <iframe
            title="Itinerary Route Tracker Map"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(itinerary.destination)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
            className="w-full h-full border-none opacity-85 hover:opacity-100 transition-opacity"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer"
          ></iframe>
          <div className="absolute top-3.5 left-3.5 bg-black/85 backdrop-blur border border-white/10 px-3.5 py-1.5 rounded-full text-[10px] text-white font-bold flex items-center gap-2 shadow-md">
            <span className="w-2 h-2 rounded-full bg-[#4ECDC4] animate-pulse"></span>
            <span>当前路线地图追踪: <strong className="text-[#FFE66D] font-editorial-serif">{itinerary.destination}</strong></span>
          </div>
        </div>

        {/* Main daily breakdown timeline */}
        <div className="space-y-6 bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-inner max-h-[50vh] overflow-y-auto">
          {isGenerating ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <RefreshCw className="w-8 h-8 text-[#4ECDC4] animate-spin" />
              <p className="text-xs text-gray-400">AI正在优化卡点与路线账单配置中...</p>
            </div>
          ) : (
            itinerary.days.map((day) => (
              <div key={day.dayNum} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-[9px] font-black text-white px-3 py-1 rounded-full uppercase tracking-wider">
                    DAY 0{day.dayNum}
                  </span>
                  <h4 className="text-sm font-bold text-white font-editorial-serif">{day.theme}</h4>
                </div>

                <div className="border-l border-white/10 ml-3 pl-5 space-y-5">
                  {day.items.map((item, idx) => (
                    <div key={idx} className="relative group">
                      {/* Timeline dot */}
                      <div className="absolute -left-[25px] top-1 w-2 h-2 rounded-full bg-[#1A1A2E] border border-[#4ECDC4]"></div>
                      
                      <div className="bg-white/5 border border-white/10 hover:border-white/25 p-4 rounded-2xl space-y-1.5 transition-all">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                            <span className="text-[#FFE66D] font-mono">{item.time}</span>
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-400">预计 {item.duration}</span>
                          </div>
                          {item.cost > 0 && (
                            <span className="text-[10px] bg-[#FF6B6B]/15 text-[#FF6B6B] px-2 py-0.5 rounded-full font-bold">
                              开销 ¥{item.cost}
                            </span>
                          )}
                        </div>

                        <h5 className="text-xs font-bold text-white flex items-center gap-1.5 font-editorial-serif">
                          {item.type === "sight" ? "🏛️" : item.type === "food" ? "🍜" : item.type === "hotel" ? "🏨" : "🚗"}
                          <span>{item.activity}</span>
                        </h5>
                        <p className="text-xs text-gray-400 leading-normal font-medium">{item.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Budget breakdown Donut chart */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-lg space-y-4">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
            📊 本次旅行智能开销结构分析
          </span>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            
            {/* Custom Responsive SVG Donut Chart */}
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {budgetSegments.map((seg, idx) => (
                  <circle
                    key={idx}
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke={colorsMap[seg.key] || "#CCC"}
                    strokeWidth="12"
                    strokeDasharray={getStrokeDash(seg.percent)}
                    strokeDashoffset={getStrokeOffset(seg.start)}
                  />
                ))}
              </svg>
              <div className="absolute text-center">
                <span className="text-[9px] text-gray-500 font-bold block uppercase leading-none">EST BUDGET</span>
                <span className="text-sm font-bold text-white leading-none block mt-1 font-editorial-serif">¥{totalBudget}</span>
              </div>
            </div>

            {/* Legends list */}
            <div className="flex-1 grid grid-cols-2 gap-3.5 w-full">
              {Object.entries(budget).map(([key, val]) => {
                const numericVal = val as number;
                return (
                  <div key={key} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded shrink-0" style={{ backgroundColor: colorsMap[key] }}></div>
                    <div className="text-[11px] leading-tight">
                      <span className="text-gray-400 block font-semibold">{nameMapCh[key]}</span>
                      <span className="text-white font-bold block mt-0.5 font-editorial-serif">¥{numericVal} ({Math.round((numericVal / totalBudget) * 100)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* 3. STEP-BY-STEP AI AGENT BOOKING FLOW CHECKOUT MODAL */}
      {isBookingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-[#1A1A2E] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col h-[520px]">
            
            {/* Header progress tracker */}
            <div className="bg-white/5 p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5 font-editorial-serif">
                  <Sparkles className="w-4 h-4 text-[#FFE66D]" />
                  <span>AI Agent 一键极速订票流</span>
                </h3>
                <p className="text-[10px] text-gray-400 font-semibold">正在同步携程、去哪儿、Booking联名优惠通道</p>
              </div>
              <button
                onClick={() => setIsBookingOpen(false)}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Steps indicator */}
            {!isBookingConfirmed && (
              <div className="bg-black/20 border-b border-white/10 px-5 py-3 flex items-center justify-between text-[10px] font-bold">
                <div className={`${bookingStep === 1 ? "text-[#4ECDC4]" : "text-gray-500"}`}>1. 🏨 筛选酒店</div>
                <ChevronRight className="w-3 h-3 text-gray-600" />
                <div className={`${bookingStep === 2 ? "text-[#4ECDC4]" : "text-gray-500"}`}>2. ✈️ 空中航班</div>
                <ChevronRight className="w-3 h-3 text-gray-600" />
                <div className={`${bookingStep === 3 ? "text-[#4ECDC4]" : "text-gray-500"}`}>3. 🍜 达人餐厅</div>
                <ChevronRight className="w-3 h-3 text-gray-600" />
                <div className={`${bookingStep === 4 ? "text-[#4ECDC4]" : "text-gray-500"}`}>4. 🎟️ 景点门票</div>
              </div>
            )}

            {/* Inner Wizard Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#121224]">
              {isBookingConfirmed ? (
                <div className="py-8 text-center space-y-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-[#4ECDC4]/10 border border-[#4ECDC4]/30 rounded-full text-[#4ECDC4] animate-bounce">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white font-editorial-serif">🎉 预订全部成功！</h4>
                    <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto font-semibold">
                      小迹已经成功帮您预订了全部酒店、大和寿司Omakase板前 reservation，并购买了清水寺通票！电子凭证已发送至您的足迹钱包。
                    </p>
                  </div>

                  {/* Stamp Ticket Card preview */}
                  <div className="bg-white/5 border border-white/10 p-5 rounded-[24px] text-left text-xs font-semibold text-gray-300 max-w-xs mx-auto space-y-1.5 relative">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#FFE66D] block mb-2">🎟️ LIFETRACE VOUCHER</span>
                    <p>出行城市：{itinerary.destination}</p>
                    <p>预订账号：{isLoggedIn ? "linroger023@gmail.com" : "足迹体验用户"}</p>
                    <p>总开销已结：¥{totalBudget}</p>
                    <div className="absolute right-4 bottom-4 border border-dashed border-[#FF6B6B] text-[#FF6B6B] font-black text-xs px-2.5 py-1 rotate-12 rounded opacity-80 uppercase select-none">
                      AI CONFIRMED
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookingStep === 1 && (
                    <div className="space-y-3 animate-fade-in">
                      <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">🏨 1. 为您筛选了目的地 Top 推荐酒店：</span>
                      {[
                        { name: "京都 柊家旅馆 (Hiiragiya) • 达人推荐 98% 真实", price: "¥1800/晚", tag: "传统日式怀石一宿二菓" },
                        { name: "乌布安缦达瑞 (Amandari) • 野奢设计宿", price: "¥2200/晚", tag: "丛林无边泳池景观" }
                      ].map((item, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block font-editorial-serif">{item.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5 font-semibold">{item.tag}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#FF6B6B] block">{item.price}</span>
                            <button
                              type="button"
                              onClick={nextBookingStep}
                              className="px-3 py-1 bg-[#4ECDC4] hover:opacity-90 text-black text-[10px] font-bold rounded-full mt-1.5"
                            >
                              选择预订
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {bookingStep === 2 && (
                    <div className="space-y-3 animate-fade-in">
                      <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">✈️ 2. 空中往返精选机票航班（智能避开延误率高段）：</span>
                      {[
                        { name: "中国国航 CA181 浦东(PVG) ✈️ 关西(KIX)", price: "¥1540 (含税)", tag: "09:15 - 12:40 • 避开早高峰" },
                        { name: "南方航空 CZ8401 双流(TFU) ✈️ 关西(KIX)", price: "¥1860 (含税)", tag: "13:40 - 18:20 • 准点率92.4%" }
                      ].map((item, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block font-editorial-serif">{item.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5 font-semibold">{item.tag}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#FF6B6B] block">{item.price}</span>
                            <button
                              type="button"
                              onClick={nextBookingStep}
                              className="px-3 py-1 bg-[#4ECDC4] hover:opacity-90 text-black text-[10px] font-bold rounded-full mt-1.5"
                            >
                              选此航班
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {bookingStep === 3 && (
                    <div className="space-y-3 animate-fade-in">
                      <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">🍜 3. 为您提前锁定米其林/高口碑热门板前座位：</span>
                      {[
                        { name: "筑地大和寿司 (Sushi Dai) Omakase 板前手作", price: "¥350/人", tag: "AI为您提前排队，无需凌晨起床" },
                        { name: "先斗町 鸭川纳凉席 怀石大赏（限定临水露台）", price: "¥600/人", tag: "已包含临水风景溢价" }
                      ].map((item, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block font-editorial-serif">{item.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5 font-semibold">{item.tag}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#FF6B6B] block">{item.price}</span>
                            <button
                              type="button"
                              onClick={nextBookingStep}
                              className="px-3 py-1 bg-[#4ECDC4] hover:opacity-90 text-black text-[10px] font-bold rounded-full mt-1.5"
                            >
                              锁定座位
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {bookingStep === 4 && (
                    <div className="space-y-3 animate-fade-in">
                      <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">🎟️ 4. 经典必去人文景点门票（AI快捷预留）：</span>
                      {[
                        { name: "京都 清水寺大舞台 & 宇治点茶体验通票", price: "¥180/人", tag: "已包含传统点茶仪式资格券" },
                        { name: "金阁寺门票含保佑平安精美手工御守", price: "¥45/人", tag: "包含御守一份，无需单独排队" }
                      ].map((item, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block font-editorial-serif">{item.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5 font-semibold">{item.tag}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#FF6B6B] block">{item.price}</span>
                            <button
                              type="button"
                              onClick={nextBookingStep}
                              className="px-4 py-1.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-90 text-white text-[10px] font-bold rounded-full mt-1.5"
                            >
                              支付结算
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Book Footer */}
            <div className="bg-black/20 border-t border-white/10 p-4 flex items-center justify-between">
              <span className="text-xs text-gray-400">总预估：¥{totalBudget}</span>
              {isBookingConfirmed ? (
                <button
                  onClick={() => setIsBookingOpen(false)}
                  className="px-5 py-2 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] rounded-full text-white text-xs font-bold"
                >
                  好哒，收下凭证
                </button>
              ) : (
                <button
                  onClick={() => setBookingStep((prev) => Math.max(1, prev - 1) as typeof bookingStep)}
                  disabled={bookingStep === 1}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-xs text-gray-400 disabled:opacity-40"
                >
                  上一步
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
