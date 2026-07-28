import React, { useState } from "react";
import { Award, Star, Compass, CheckCircle2, ChevronRight, X, ShieldCheck, MapPin, Calendar, Heart, MessageSquare } from "lucide-react";
import { sampleReviews } from "../data";
import { ReviewItem } from "../types";

interface RankingsDianpingProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
}

const cities = ["京都", "东京", "伦敦", "巴厘岛", "雷克雅未克", "巴黎"];

export default function RankingsDianping({ onNavigate, onOpenAuth, isLoggedIn }: RankingsDianpingProps) {
  const [selectedCity, setSelectedCity] = useState("京都");
  const [activeTab, setActiveTab] = useState<"hotel" | "restaurant" | "attraction">("restaurant");
  const [selectedPlace, setSelectedPlace] = useState<ReviewItem | null>(null);

  // Filter reviews
  const filteredRankings = sampleReviews.filter(
    (item) => item.category === activeTab && (selectedCity === "all" || item.city === selectedCity)
  ).sort((a, b) => a.rank - b.rank);

  const handleBookingRedirect = () => {
    onNavigate("planner");
    setSelectedPlace(null);
  };

  return (
    <div id="rankings-dianping-page" className="space-y-8 pb-20">
      
      {/* Page Header */}
      <div className="text-center space-y-3 pt-4">
        <div className="inline-flex items-center gap-2 bg-[#FFE66D]/10 border border-[#FFE66D]/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-[#FFE66D]">
          <Award className="w-3.5 h-3.5" />
          <span>Authentic DNA Rankings</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight font-editorial-serif">
          足迹口碑榜
        </h1>
        <p className="text-gray-400 text-xs max-w-xl mx-auto leading-relaxed">
          拒绝一切虚假注水！平台基于旅行者实拍照片 GPS 元数据 (EXIF) 校验与 Vlog 现场分析，生成 100% 真实出行的权威评测。
        </p>
      </div>

      {/* Selectors Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/5 border border-white/10 p-4 rounded-3xl shadow-lg">
        
        {/* City Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                selectedCity === city ? "bg-white/10 border border-[#4ECDC4] text-[#4ECDC4]" : "text-gray-400 hover:text-white"
              }`}
            >
              📍 {city}
            </button>
          ))}
        </div>

        {/* Category switcher */}
        <div className="flex items-center gap-1 bg-black/25 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("restaurant")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "restaurant" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🍜 地方美食
          </button>
          <button
            onClick={() => setActiveTab("hotel")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "hotel" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🏨 精奢设计宿
          </button>
          <button
            onClick={() => setActiveTab("attraction")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "attraction" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🏛️ 经典必去点
          </button>
        </div>

      </div>

      {/* Top 3 Visual Medal Cards */}
      {filteredRankings.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {filteredRankings.slice(0, 3).map((item, idx) => {
            const isGold = idx === 0;
            const isSilver = idx === 1;
            const isBronze = idx === 2;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedPlace(item)}
                className={`relative rounded-[32px] p-6 overflow-hidden flex flex-col justify-between cursor-pointer border hover:-translate-y-1.5 transition-all shadow-xl ${
                  isGold ? "bg-gradient-to-br from-white/10 via-[#2A2234]/30 to-transparent border-[#FFE66D]/30" :
                  isSilver ? "bg-white/5 border-white/10" :
                  "bg-white/5 border-white/10"
                }`}
              >
                {/* Large Medal Watermark */}
                <div className="absolute right-6 top-6 text-7xl opacity-10 select-none font-bold italic font-editorial-serif">
                  {idx + 1}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      isGold ? "bg-[#FFE66D]/20 text-[#FFE66D]" :
                      isSilver ? "bg-gray-300/20 text-gray-300" :
                      "bg-[#FF6B6B]/20 text-[#FF6B6B]"
                    }`}>
                      {isGold ? "🏆 GOLD MEDAL" : isSilver ? "🥈 SILVER RANK" : "🥉 BRONZE RANK"}
                    </span>
                    <span className="text-xs text-gray-400 font-bold">{item.priceLevel}</span>
                  </div>

                  <div className="space-y-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-36 rounded-2xl object-cover border border-white/5"
                    />
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-white leading-snug line-clamp-1 font-editorial-serif">{item.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <div className="flex items-center text-[#FFE66D]">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="font-bold ml-1">{item.rating}</span>
                        </div>
                        <span>•</span>
                        <span>{item.reviewCount}人真实验证</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Authenticity verification banner */}
                <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-[#4ECDC4] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    真实度: {item.authenticityScore}%
                  </span>
                  <span className="text-gray-400 hover:text-white transition-colors flex items-center">
                    查看报告 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Complete Rankings list (4-10) */}
      <div className="bg-white/5 border border-white/10 rounded-[32px] overflow-hidden shadow-xl">
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
          <span className="text-xs font-black text-gray-400 uppercase tracking-widest">全部真实口碑排名</span>
          <span className="text-xs text-gray-500">更新时间：今天 04:00 AM</span>
        </div>

        <div className="divide-y divide-white/10">
          {filteredRankings.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedPlace(item)}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                {/* Ranking index */}
                <span className="text-base font-bold text-gray-500 w-6 text-center font-mono group-hover:text-[#FFE66D] font-editorial-serif">
                  {item.rank}
                </span>

                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-white/5"
                />

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-[#FFE66D] transition-colors leading-snug font-editorial-serif">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 font-semibold">
                    <span className="text-[#FFE66D] flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-current" /> {item.rating}
                    </span>
                    <span>•</span>
                    <span className="text-[#4ECDC4]">AI验证度: {item.authenticityScore}%</span>
                    <span>•</span>
                    <span>{item.priceLevel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-end">
                <div className="text-right hidden md:block">
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider">真实评分人数</span>
                  <span className="text-xs font-bold text-white block">{item.reviewCount} 条 Vlogs</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PLACE DETAIL POPUP MODAL */}
      {selectedPlace && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-[#1A1A2E] border border-white/10 rounded-[32px] shadow-2xl overflow-hidden flex flex-col h-[80vh]">
            
            {/* Header backdrop Image overlay */}
            <div className="relative h-48 sm:h-64 shrink-0 overflow-hidden">
              <img
                src={selectedPlace.image}
                alt={selectedPlace.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-black/35 to-transparent"></div>
              
              <button
                onClick={() => setSelectedPlace(null)}
                className="absolute top-4 right-4 p-2 bg-black/55 hover:bg-black/75 rounded-full text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white space-y-1.5">
                <span className="bg-[#4ECDC4] text-black text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full uppercase">
                  VERIFIED VISIT
                </span>
                <h3 className="text-lg sm:text-2xl font-bold leading-tight tracking-tight font-editorial-serif">{selectedPlace.name}</h3>
                <p className="text-xs text-gray-200 font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {selectedPlace.city} • 价格: {selectedPlace.priceLevel}
                </p>
              </div>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#121224]">
              
              {/* Star breakdown and Authenticity Score */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">平台真实得分</span>
                    <span className="text-xl font-bold text-white block mt-1 font-editorial-serif">{selectedPlace.rating} ★</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-gray-500 font-semibold block">来自真实达人</span>
                    <span className="text-xs font-extrabold text-[#FFE66D] block mt-0.5">{selectedPlace.reviewCount}人评测</span>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-[#4ECDC4] font-bold uppercase tracking-wider block">AI 痕迹验证率</span>
                    <span className="text-xl font-bold text-[#4ECDC4] block mt-1 font-editorial-serif">{selectedPlace.authenticityScore}%</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-gray-500 font-semibold block">真实出访率</span>
                    <span className="text-xs font-extrabold text-white block mt-0.5">100% EXIF元数据</span>
                  </div>
                </div>
              </div>

              {/* Tag badges */}
              <div className="flex items-center gap-2 flex-wrap">
                {selectedPlace.tags.map((t, idx) => (
                  <span key={idx} className="bg-white/5 border border-white/10 text-gray-300 text-xs px-3 py-1 rounded-xl font-bold">
                    #{t}
                  </span>
                ))}
              </div>

              {/* AI review summary */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">🤖 AI 综合达人评测摘要</span>
                <div className="bg-black/20 border border-white/10 p-4 rounded-2xl text-xs text-gray-200 leading-relaxed shadow-inner">
                  "结合多位探店达人的评测分析，该地方在 <strong>服务细致度</strong> 和 <strong>氛围美学</strong> 上极具优势。
                  其食材的新鲜度和传统匠人手作得到一致赞誉，无任何注水注分现象，强烈推荐打卡！"
                </div>
              </div>

              {/* Top reviewer Quote list */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">🌟 真实达人精选 Vlog</span>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <img
                        src={selectedPlace.topReviewUser.avatar}
                        alt={selectedPlace.topReviewUser.username}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-bold text-white">@{selectedPlace.topReviewUser.username}</span>
                    </div>
                    <span className="text-[10px] text-gray-400">✅ 已验证现场拍摄</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed italic">
                    "{selectedPlace.topReviewSnippet}"
                  </p>
                </div>
              </div>

            </div>

            {/* Footer with Book/Plan CTA */}
            <div className="bg-[#1A1A2E] border-t border-white/10 p-5 flex items-center justify-between">
              <span className="text-xs text-gray-400">平均消费: <strong className="text-white font-mono font-bold">{selectedPlace.priceLevel}</strong></span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                >
                  关闭
                </button>
                <button
                  onClick={handleBookingRedirect}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-full hover:opacity-95 shadow transition-all flex items-center gap-1.5"
                >
                  <Calendar className="w-4 h-4" /> AI 帮我规划和预订
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
