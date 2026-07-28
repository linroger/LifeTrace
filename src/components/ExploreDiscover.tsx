import React, { useState, useEffect } from "react";
import { Search, MapPin, Heart, X, MessageSquare, Compass, Copy, ArrowRight, UserPlus, Check, Star, RefreshCw, Sparkles, Send } from "lucide-react";
import { sampleVlogs, sampleDestinations, sampleBuddies, sampleItineraries } from "../data";
import { Vlog, Destination, Buddy, CompleteItinerary, ChatMessage } from "../types";

interface ExploreDiscoverProps {
  onNavigate: (tab: string) => void;
  onCopyItinerary: (itinerary: CompleteItinerary) => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
  onOpenVlogPlayer: (vlog: Vlog) => void;
}

export default function ExploreDiscover({
  onNavigate,
  onCopyItinerary,
  onOpenAuth,
  isLoggedIn,
  onOpenVlogPlayer,
}: ExploreDiscoverProps) {
  const [viewMode, setViewMode] = useState<"grid" | "map" | "buddies">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContinent, setSelectedContinent] = useState("all");
  const [selectedStyle, setSelectedStyle] = useState("all");

  // Buddy deck states
  const [buddyIndex, setBuddyIndex] = useState(0);
  const [buddyList, setBuddyList] = useState<Buddy[]>(sampleBuddies);
  const [matchedBuddy, setMatchedBuddy] = useState<Buddy | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Itinerary detail modal state
  const [selectedItinerary, setSelectedItinerary] = useState<CompleteItinerary | null>(null);

  // Google Maps States
  const [selectedMapQuery, setSelectedMapQuery] = useState("Kyoto, Japan");
  const [mapSearchInput, setMapSearchInput] = useState("");

  // Filter items
  const filteredDestinations = sampleDestinations.filter((dest) => {
    const matchesSearch = dest.name.toLowerCase().includes(searchQuery.toLowerCase()) || dest.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesContinent = selectedContinent === "all" ||
      (selectedContinent === "asia" && (dest.country === "日本" || dest.country === "印度尼西亚")) ||
      (selectedContinent === "europe" && dest.country === "法国" || dest.country === "冰岛") ||
      (selectedContinent === "oceania" && dest.country === "新西兰") ||
      (selectedContinent === "africa" && dest.country === "摩洛哥");
    return matchesSearch && matchesContinent;
  });

  const handleBuddyAction = (interested: boolean) => {
    if (!isLoggedIn) {
      onOpenAuth();
      return;
    }

    if (interested) {
      // 90% chance to simulate a Match celebration
      const currentBuddy = buddyList[buddyIndex];
      setMatchedBuddy(currentBuddy);
      
      // Initialize messages
      setChatMessages([
        {
          id: "m-init-1",
          sender: "ai",
          text: `🎉 系统提示：你和 ${currentBuddy.name} 互相关注了！基于 🧬 旅行DNA 匹配度高达 ${currentBuddy.dnaMatchPercentage}%。你们都计划近期出发前往：${currentBuddy.upcomingTrip}。`,
          timestamp: "刚刚"
        },
        {
          id: "m-init-2",
          sender: "buddy",
          text: `哈罗！看到你也是【美食探险家】！我想去京都打卡那几家排队鰻鱼饭，你打算什么时候去呀？`,
          timestamp: "刚刚"
        }
      ]);
    } else {
      goToNextBuddy();
    }
  };

  const goToNextBuddy = () => {
    setMatchedBuddy(null);
    if (buddyIndex < buddyList.length - 1) {
      setBuddyIndex(buddyIndex + 1);
    } else {
      // Loop or reset
      setBuddyIndex(0);
    }
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !matchedBuddy) return;

    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: "user",
      text: chatInput,
      timestamp: "刚刚"
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);

    // Simulate buddy response
    setTimeout(() => {
      setIsTyping(false);
      const responses = [
        "太赞了！我也正有此意。我们可以拼房拼餐，大和寿司我还可以陪你清晨排队！",
        "听起来行程完全可以无缝重合，你要不要把你的行程用【AI Trip Planner】复制一份发我瞅瞅？",
        "哇！这个地方我也想去。那我们约个时间微信聊聊细节？",
        "好啊好啊，我刚好10号到京都，到时候见！"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setChatMessages((prev) => [
        ...prev,
        {
          id: `chat-reply-${Date.now()}`,
          sender: "buddy",
          text: randomResponse,
          timestamp: "刚刚"
        }
      ]);
    }, 1500);
  };

  const handleCopy = (itinerary: CompleteItinerary) => {
    onCopyItinerary(itinerary);
    onNavigate("planner");
    setSelectedItinerary(null);
  };

  return (
    <div id="explore-discover-page" className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      
      {/* 1. Left Filters Sidebar */}
      <aside className="lg:col-span-1 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-5 space-y-6 shadow-lg">
          
          {/* Search bar */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">快速搜索</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="搜索城市、国家、旅行偏好..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-white text-xs focus:outline-none focus:border-[#4ECDC4] transition-colors"
              />
            </div>
          </div>

          {/* Continents list */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">地区筛选</label>
            <div className="flex flex-col gap-1.5">
              {[
                { id: "all", label: "🗺️ 全球范围" },
                { id: "asia", label: "🏮 亚洲" },
                { id: "europe", label: "🏰 欧洲" },
                { id: "africa", label: "🐫 非洲" },
                { id: "oceania", label: "🐨 大洋洲" }
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedContinent(c.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    selectedContinent === c.id ? "bg-white/10 border-l-2 border-[#4ECDC4] text-[#4ECDC4]" : "text-gray-400 hover:bg-white/[0.02]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* DNA Match Sidebar quickcard */}
          <div className="bg-gradient-to-br from-[#FF6B6B]/15 via-[#4ECDC4]/5 to-transparent border border-white/10 rounded-3xl p-5 space-y-3">
            <span className="flex items-center gap-1.5 text-xs text-[#FF6B6B] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> 旅行 DNA 契合
            </span>
            <p className="text-[11px] text-gray-300 leading-relaxed font-medium">
              使用您的 <strong>美食探险家 86%</strong> DNA，平台已自动为您推荐最匹配的景点、行程与伙伴。
            </p>
            <button
              onClick={() => setViewMode("buddies")}
              className="w-full py-2 bg-[#FF6B6B]/10 hover:bg-[#FF6B6B]/20 border border-[#FF6B6B]/30 rounded-full text-[10px] font-bold text-[#FF6B6B] transition-colors"
            >
              一键查看同频搭子 →
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main content block */}
      <main className="lg:col-span-3 space-y-6">
        
        {/* Navigation / View switcher tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-full w-max text-xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-5 py-2 rounded-full font-bold transition-all text-xs ${viewMode === "grid" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
            >
              ▦ 网格灵感
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`px-5 py-2 rounded-full font-bold transition-all text-xs ${viewMode === "map" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
            >
              🗺️ 足迹沙盘
            </button>
            <button
              onClick={() => setViewMode("buddies")}
              className={`px-5 py-2 rounded-full font-bold transition-all text-xs ${viewMode === "buddies" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
            >
              👥 找旅行搭子
            </button>
          </div>
          
          <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
            {viewMode === "grid" ? `共发现 ${filteredDestinations.length} 个推荐目的地` : viewMode === "map" ? "全球足迹沙盘" : "配对旅行伙伴"}
          </span>
        </div>

        {/* VIEW 1: Grid灵感 (Destinations + Itinerary Copy) */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-white/5 border border-white/10 rounded-[32px] overflow-hidden group shadow-lg flex flex-col justify-between"
              >
                <div>
                  {/* Photo area */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <span className="absolute bottom-3 left-3 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-[11px] text-white font-bold">
                      📍 {dest.name}
                    </span>
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1 text-[#FFE66D] text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{dest.rating}</span>
                    </div>
                  </div>

                  {/* Info area */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {dest.tags.map((tag, idx) => (
                        <span key={idx} className="bg-white/5 px-2.5 py-0.5 rounded-full text-[10px] text-gray-400 font-semibold border border-white/5">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p className="text-sm text-gray-200 font-bold leading-snug font-editorial-serif">
                      {dest.itinerarySummary}
                    </p>

                    {/* Quick highlight block */}
                    <div className="bg-white/[0.02] border border-white/5 p-3 rounded-2xl text-[11px] text-gray-400 leading-normal font-medium">
                      👥 <strong>12个同等DNA伙伴</strong> 在此，近期有 <strong>3 组</strong> 正在召集拼房搭子！
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-5 pt-0 flex gap-2">
                  <button
                    onClick={() => {
                      const relatedItinerary = sampleItineraries.find(it => it.destination.includes(dest.name.split(" ")[0]));
                      if (relatedItinerary) {
                        setSelectedItinerary(relatedItinerary);
                      } else {
                        setSelectedItinerary(sampleItineraries[0]);
                      }
                    }}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white rounded-full flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Compass className="w-4 h-4 text-[#4ECDC4]" /> 详细日程
                  </button>
                  <button
                    onClick={() => {
                      const relatedItinerary = sampleItineraries.find(it => it.destination.includes(dest.name.split(" ")[0])) || sampleItineraries[0];
                      handleCopy(relatedItinerary);
                    }}
                    className="flex-1 py-2.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-full flex items-center justify-center gap-1.5 hover:opacity-95 transition-all shadow"
                  >
                    <Copy className="w-3.5 h-3.5" /> 一键复制行程
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 2: Real Google Maps Sandbox */}
        {viewMode === "map" && (
          <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-lg space-y-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-editorial-serif">
                  <Compass className="w-5 h-5 text-[#4ECDC4]" />
                  <span>足迹 Google Maps 互动沙盘</span>
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">融合谷歌地图：支持点击下方地标一键转场，或搜索全球任意足迹目的地</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B6B] animate-ping"></span>
                <span className="text-gray-400 font-bold uppercase text-[10px] tracking-wider">4个核心地标深度互联</span>
              </div>
            </div>

            {/* Google Maps Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mapSearchInput.trim()) {
                  setSelectedMapQuery(mapSearchInput.trim());
                }
              }}
              className="flex gap-2 bg-black/20 p-1 rounded-full border border-white/10"
            >
              <input
                type="text"
                placeholder="🔍 搜索全球任意地点、著名景点、米其林餐厅或古刹..."
                value={mapSearchInput}
                onChange={(e) => setMapSearchInput(e.target.value)}
                className="flex-1 bg-transparent px-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white rounded-full text-xs font-bold transition-all hover:opacity-90"
              >
                探索此地
              </button>
            </form>

            {/* Grid Layout: Left sidebar presets, Right full Google Maps iframe */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Presets Sidebar list */}
              <div className="lg:col-span-1 flex flex-col gap-2.5">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">推荐足迹城市</span>
                {[
                  { name: "日本京都 (Kyoto)", query: "Kyoto, Japan", color: "#FF6B6B", match: "98%", desc: "千本鸟居、清水寺传统慢旅" },
                  { name: "印尼巴厘岛 (Bali)", query: "Canggu Beach, Bali, Indonesia", color: "#4ECDC4", match: "94%", desc: "海边冲浪、丛林无边越野" },
                  { name: "法国巴黎 (Paris)", query: "Eiffel Tower, Paris, France", color: "#FFE66D", match: "91%", desc: "艺术漫游、法餐甜点寻味" },
                  { name: "冰岛北极圈 (Iceland)", query: "Reykjavik, Iceland", color: "#4ECDC4", match: "89%", desc: "追寻极光、火山温泉荒野" },
                  { name: "摩洛哥马拉喀什", query: "Marrakech, Morocco", color: "#FFE66D", match: "86%", desc: "古老黏土红墙与彩色集市" },
                  { name: "新西兰皇后镇", query: "Queenstown, New Zealand", color: "#FF6B6B", match: "92%", desc: "1.5万英尺高空极限跳伞" }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedMapQuery(preset.query);
                      setMapSearchInput(preset.query);
                    }}
                    className={`text-left p-3 rounded-2xl border text-xs transition-all ${
                      selectedMapQuery === preset.query
                        ? "bg-[#4ECDC4]/10 border-[#4ECDC4] text-white"
                        : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5 font-editorial-serif text-white">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: preset.color }}></span>
                        {preset.name.split(" ")[0]}
                      </span>
                      <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded-full text-[#4ECDC4]">🧬 {preset.match}</span>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 line-clamp-1">{preset.desc}</p>
                  </button>
                ))}
              </div>

              {/* Google Maps Container */}
              <div className="lg:col-span-3 aspect-[16/10] w-full bg-black/20 border border-white/10 rounded-2xl overflow-hidden relative shadow-inner">
                <iframe
                  title="LifeTrace Google Maps"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedMapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-none opacity-90 hover:opacity-100 transition-opacity"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer"
                ></iframe>

                {/* Live map card badge */}
                <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur border border-white/10 p-3.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xl">
                  <div className="text-left">
                    <span className="text-[9px] text-[#4ECDC4] font-black uppercase tracking-wider block">CURRENT ADVENTURE</span>
                    <span className="text-xs font-bold text-white mt-0.5 block font-editorial-serif">
                      🗺️ 正在沙盘查看: <strong className="text-[#FFE66D]">{selectedMapQuery}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      // Attempt to open related itinerary or fallback
                      const related = sampleItineraries.find((it) =>
                        it.destination.toLowerCase().includes(selectedMapQuery.split(",")[0].trim().toLowerCase())
                      ) || sampleItineraries[0];
                      setSelectedItinerary(related);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white font-bold text-[10px] rounded-full hover:scale-105 transition-transform uppercase tracking-wider"
                  >
                    🔍 查阅此地达人日记
                  </button>
                </div>
              </div>
            </div>

            {/* Travel stats footer */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/5">
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">当前探索雷达</span>
                <span className="block text-xs font-bold text-white mt-1">{selectedMapQuery.split(",")[0]}</span>
              </div>
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">实时足迹博主</span>
                <span className="block text-xs font-bold text-white mt-1">2,480 人在线</span>
              </div>
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">正在生成的Vlog</span>
                <span className="block text-xs font-bold text-white mt-1">45个/分钟</span>
              </div>
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">已验证真实打卡率</span>
                <span className="block text-xs font-bold text-[#4ECDC4] mt-1">98.4% 真实</span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: Buddies Tinder Deck */}
        {viewMode === "buddies" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#FF6B6B]/10 to-[#4ECDC4]/5 border border-white/10 p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-white flex items-center gap-1.5 text-sm sm:text-base font-editorial-serif">
                  <Sparkles className="w-4 h-4 text-[#FFE66D]" />
                  <span>与你 DNA 完美契合的旅行搭子</span>
                </h4>
                <p className="text-xs text-gray-400">系统已根据您的 [美食指数92%], [文化偏好80%] 进行精确测算筛选。</p>
              </div>
              <button
                onClick={() => {
                  setBuddyIndex(0);
                }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-xs font-bold text-gray-300 flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 换一批
              </button>
            </div>

            {/* Tinder style Card Container */}
            <div className="max-w-md mx-auto relative h-[450px]">
              {buddyList.slice(buddyIndex, buddyIndex + 1).map((buddy) => (
                <div
                  key={buddy.id}
                  className="absolute inset-0 bg-white/5 border border-white/10 rounded-[32px] overflow-hidden flex flex-col justify-between shadow-2xl animate-fade-in"
                >
                  {/* Photo area with DNA badge overlay */}
                  <div className="relative flex-1">
                    <img
                      src={buddy.avatar}
                      alt={buddy.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-black/35 to-transparent"></div>

                    {/* DNA Helix Match circle */}
                    <div className="absolute top-4 right-4 bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] p-0.5 rounded-full shadow-lg">
                      <div className="bg-[#1A1A2E] w-14 h-14 rounded-full flex flex-col items-center justify-center text-white">
                        <span className="text-xs font-black leading-none">{buddy.dnaMatchPercentage}%</span>
                        <span className="text-[8px] font-semibold text-gray-400 mt-0.5">DNA契合</span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="absolute bottom-4 left-4 right-4 text-white space-y-2">
                      <div className="flex items-end gap-2">
                        <h3 className="text-xl font-bold font-editorial-serif">{buddy.name}</h3>
                        <span className="text-xs text-gray-300 font-bold">{buddy.age}岁 • {buddy.location}</span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {buddy.styleTags.map((t, idx) => (
                          <span key={idx} className="bg-white/10 backdrop-blur px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                            {t}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-gray-300 leading-relaxed italic border-t border-white/5 pt-2 line-clamp-2">
                        "{buddy.bio}"
                      </p>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="bg-black/20 p-5 flex items-center justify-around border-t border-white/10">
                    <button
                      onClick={() => handleBuddyAction(false)}
                      className="p-4 bg-white/5 hover:bg-[#FF6B6B]/15 border border-white/10 hover:border-[#FF6B6B]/35 rounded-full text-gray-400 hover:text-[#FF6B6B] transition-all hover:scale-110 shadow"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider bg-white/5 px-4 py-1.5 rounded-full border border-white/10">
                      📅 目标：{buddy.upcomingTrip}
                    </span>

                    <button
                      onClick={() => handleBuddyAction(true)}
                      className="p-4 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] rounded-full text-white hover:opacity-95 transition-all hover:scale-110 shadow-lg"
                    >
                      <Heart className="w-5 h-5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* 3. MUTUAL MATCH CONGRATULATION OVERLAY */}
      {matchedBuddy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-[#1A1A2E] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col h-[550px]">
            
            {/* Celebration header */}
            <div className="bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] p-5 text-center text-white relative">
              <button
                onClick={goToNextBuddy}
                className="absolute top-4 right-4 p-1.5 bg-black/35 hover:bg-black/50 rounded-full text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-1.5 mb-1.5 text-[#FFE66D]">
                <Sparkles className="w-5 h-5 fill-current animate-spin" style={{ animationDuration: '4s' }} />
                <span className="text-xs font-black uppercase tracking-widest">IT'S A MATCH!</span>
              </div>
              <h3 className="text-lg font-bold font-editorial-serif">你和 {matchedBuddy.name} 互为搭子啦！</h3>
              <p className="text-[11px] text-white/80 mt-0.5">契合度高达 {matchedBuddy.dnaMatchPercentage}% ，一起开启美食古韵慢行</p>
            </div>

            {/* Interactive Chat Pane */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#121224]">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : msg.sender === "ai" ? "justify-center" : "justify-start"}`}
                >
                  {msg.sender === "ai" ? (
                    <div className="max-w-[85%] bg-white/5 border border-white/10 text-[10px] text-gray-400 p-3 rounded-2xl text-center leading-relaxed italic">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 max-w-[75%]">
                      {msg.sender !== "user" && (
                        <img
                          src={matchedBuddy.avatar}
                          alt={matchedBuddy.name}
                          className="w-8 h-8 rounded-full object-cover border border-[#4ECDC4]/40"
                        />
                      )}
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === "user" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white rounded-tr-none" : "bg-white/5 text-gray-200 border border-white/10 rounded-tl-none"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start items-center gap-2">
                  <img
                    src={matchedBuddy.avatar}
                    alt={matchedBuddy.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="bg-white/5 px-3.5 py-2.5 rounded-2xl border border-white/10 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input panel */}
            <form onSubmit={handleSendChatMessage} className="bg-black/20 border-t border-white/10 p-4 flex gap-2">
              <input
                type="text"
                placeholder="发送一条热情的问候吧..."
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
      )}

      {/* 4. ITINERARY DETAIL POPUP OVERLAY */}
      {selectedItinerary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-3xl bg-[#1A1A2E] border border-white/10 rounded-[32px] shadow-2xl flex flex-col h-[85vh] overflow-hidden">
            
            {/* Header info */}
            <div className="bg-white/5 p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2 font-editorial-serif">
                  <Compass className="w-5.5 h-5.5 text-[#4ECDC4]" />
                  <span>{selectedItinerary.title}</span>
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">创建达人: @{selectedItinerary.creator.username} • {selectedItinerary.destination}</p>
              </div>
              <button
                onClick={() => setSelectedItinerary(null)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Day timelines */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#121224]">
              {selectedItinerary.days.map((day) => (
                <div key={day.dayNum} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-[10px] font-black text-white px-3 py-1 rounded-full shadow-md uppercase tracking-widest">
                      DAY 0{day.dayNum}
                    </span>
                    <h4 className="font-bold text-sm sm:text-base text-white font-editorial-serif">{day.theme}</h4>
                  </div>

                  {/* Vert timeline track */}
                  <div className="border-l border-white/10 ml-4 pl-6 space-y-6">
                    {day.items.map((item, idx) => (
                      <div key={idx} className="relative space-y-1.5">
                        {/* Bullet */}
                        <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-[#121224] border-2 border-[#4ECDC4]"></div>
                        
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#FFE66D] font-mono">{item.time}</span>
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/10">
                            {item.type === "sight" ? "🏛️ 景点" : item.type === "food" ? "🍜 美食" : item.type === "hotel" ? "🏨 酒店" : "🚗 交通"}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono">耗时 {item.duration}</span>
                          {item.cost > 0 && <span className="text-[10px] text-[#FF6B6B] font-bold">费用 ¥{item.cost}</span>}
                        </div>

                        <h5 className="text-sm font-bold text-white">{item.activity}</h5>
                        <p className="text-xs text-gray-400 leading-relaxed">{item.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer triggers planner */}
            <div className="bg-[#1A1A2E] border-t border-white/10 p-5 flex items-center justify-between">
              <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                💰 预估总花费约 <strong className="text-[#FF6B6B] text-base font-editorial-serif">¥{(Object.values(selectedItinerary.budgetBreakdown) as number[]).reduce((a, b) => a + b, 0)}</strong>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedItinerary(null)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                >
                  暂不复制
                </button>
                <button
                  onClick={() => handleCopy(selectedItinerary)}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-full hover:opacity-95 shadow transition-all"
                >
                  一键复制到我的 AI 规划行程
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
