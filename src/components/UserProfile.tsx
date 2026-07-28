import React, { useState } from "react";
import { User, Vlog } from "../types";
import { Sparkles, MapPin, Grid, Compass, Heart, Tag, Star, Award, Calendar, ExternalLink } from "lucide-react";
import { sampleItineraries } from "../data";

interface UserProfileProps {
  user: User;
  userVlogs: Vlog[];
  onOpenVlogPlayer: (vlog: Vlog) => void;
  onNavigate: (tab: string) => void;
  isLoggedIn: boolean;
  onLogout: () => void;
}

export default function UserProfile({ user, userVlogs, onOpenVlogPlayer, onNavigate, isLoggedIn, onLogout }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState<"traces" | "map" | "saved" | "dna">("traces");

  // Custom SVG Radar Chart math
  const center = 100;
  const maxRadius = 70;
  const dimensions = [
    { key: "food", label: "🍜 美食探寻", angle: 0 },
    { key: "culture", label: "🏮 人文历史", angle: 60 },
    { key: "adventure", label: "🧗 极限越野", angle: 120 },
    { key: "relaxation", label: "🌅 疗愈度假", angle: 180 },
    { key: "luxury", label: "🏨 奢美生活", angle: 240 },
    { key: "social", label: "👥 结伴社交", angle: 300 }
  ];

  const getCoordinates = (valuePercent: number, angleDegrees: number) => {
    const angleRadians = (angleDegrees - 90) * (Math.PI / 180);
    const radius = (valuePercent / 100) * maxRadius;
    const x = center + radius * Math.cos(angleRadians);
    const y = center + radius * Math.sin(angleRadians);
    return { x, y };
  };

  // Build radar background rings
  const ringSteps = [25, 50, 75, 100];
  const pointsString = dimensions.map(d => {
    const score = user.dnaScores[d.key as keyof typeof user.dnaScores] || 50;
    const coords = getCoordinates(score, d.angle);
    return `${coords.x},${coords.y}`;
  }).join(" ");

  return (
    <div id="user-profile-page" className="space-y-8 pb-20">
      
      {/* 1. Header Profile Banner Area */}
      <div className="relative rounded-[32px] overflow-hidden bg-white/5 border border-white/10 shadow-xl">
        {/* Cover banner photo */}
        <div className="h-44 sm:h-60 relative">
          <img
            src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80"
            alt="User cover background"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-black/20 to-transparent"></div>
        </div>

        {/* Profile details block */}
        <div className="px-6 pb-6 relative -mt-10 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6 z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
            <img
              src={user.avatar}
              alt={user.username}
              className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border-4 border-[#1A1A2E] object-cover shadow-lg shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-white font-editorial-serif">{user.username}</h2>
                <span className="bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-[10px] font-black text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                  <Sparkles className="w-3 h-3 fill-current" />
                  {user.dnaBadge}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-semibold flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="w-3.5 h-3.5" /> 现居：{user.location}
              </p>
              <p className="text-xs text-gray-300 leading-relaxed max-w-md">
                "{user.bio}"
              </p>
            </div>
          </div>

          {/* Followers stats list */}
          <div className="flex flex-col sm:items-end gap-3 shrink-0 w-full sm:w-auto">
            <div className="flex justify-center gap-6 text-center border-t border-white/5 pt-4 sm:pt-0 sm:border-0 w-full sm:w-auto">
              <div>
                <span className="block text-lg font-bold text-white font-editorial-serif">{userVlogs.length}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">我的足迹</span>
              </div>
              <div className="w-px bg-white/10 h-8"></div>
              <div>
                <span className="block text-lg font-bold text-white font-editorial-serif">{user.stats.followers}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">粉丝</span>
              </div>
              <div className="w-px bg-white/10 h-8"></div>
              <div>
                <span className="block text-lg font-bold text-white font-editorial-serif">{user.stats.following}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">关注</span>
              </div>
            </div>
            {isLoggedIn && (
              <button
                onClick={onLogout}
                className="w-full sm:w-auto px-5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 rounded-full text-xs font-bold transition-all cursor-pointer text-center"
              >
                退出登录
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-1.5 rounded-full w-max text-xs">
        <button
          onClick={() => setActiveTab("traces")}
          className={`px-5 py-2 rounded-full font-bold transition-all ${activeTab === "traces" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white shadow" : "text-gray-400 hover:text-white"}`}
        >
          🎬 我的生活痕迹 ({userVlogs.length})
        </button>
        <button
          onClick={() => setActiveTab("dna")}
          className={`px-5 py-2 rounded-full font-bold transition-all ${activeTab === "dna" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white shadow" : "text-gray-400 hover:text-white"}`}
        >
          🧬 DNA 风格画像
        </button>
        <button
          onClick={() => setActiveTab("map")}
          className={`px-5 py-2 rounded-full font-bold transition-all ${activeTab === "map" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white shadow" : "text-gray-400 hover:text-white"}`}
        >
          🗺️ 足迹城市 ({user.stats.cities})
        </button>
      </div>

      {/* 3. Tab Contents */}

      {/* TAB 1: User vlogs wall */}
      {activeTab === "traces" && (
        <div className="space-y-6">
          {userVlogs.length === 0 ? (
            <div className="bg-white/5 border border-white/10 p-12 rounded-[32px] text-center space-y-4 shadow">
              <Compass className="w-8 h-8 text-gray-500 mx-auto" />
              <div>
                <p className="text-sm font-bold text-white">暂未发布任何视频痕迹</p>
                <p className="text-xs text-gray-400 mt-1 font-semibold">去生成你的第一个旅行大作吧！</p>
              </div>
              <button
                onClick={() => onNavigate("generator")}
                className="px-5 py-2.5 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-full hover:scale-105 transition-all"
              >
                + 一键生成Vlog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {userVlogs.map((vlog) => (
                <div
                  key={vlog.id}
                  onClick={() => onOpenVlogPlayer(vlog)}
                  className="bg-white/5 border border-white/10 hover:border-white/25 rounded-[24px] overflow-hidden cursor-pointer shadow-lg group transition-all"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    <img src={vlog.thumbnail} alt={vlog.title} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute bottom-2.5 right-2.5 bg-black/70 px-2 py-0.5 rounded text-[10px] text-white font-mono font-bold">
                      {vlog.duration}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h4 className="font-bold text-xs sm:text-sm text-white line-clamp-2 leading-snug group-hover:text-[#4ECDC4] transition-colors font-editorial-serif">
                      {vlog.title}
                    </h4>
                    <div className="flex items-center justify-between text-[11px] text-gray-400 font-semibold">
                      <span>{vlog.location}</span>
                      <span>{vlog.views} 次查看</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DNA Radar & detailed stats */}
      {activeTab === "dna" && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          
          {/* Left Radar visualization */}
          <div className="md:col-span-2 bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-lg flex flex-col items-center justify-center space-y-4">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
              🧬 极高契合多维雷达
            </h4>

            {/* Radar chart */}
            <div className="relative w-52 h-52">
              <svg className="w-full h-full" viewBox="0 0 200 200">
                {/* Background Ring grid lines */}
                {ringSteps.map((step) => (
                  <polygon
                    key={step}
                    points={dimensions.map(d => {
                      const coords = getCoordinates(step, d.angle);
                      return `${coords.x},${coords.y}`;
                    }).join(" ")}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                  />
                ))}

                {/* Straight lines from center to outer vertices */}
                {dimensions.map((d, idx) => {
                  const coords = getCoordinates(100, d.angle);
                  return (
                    <line
                      key={idx}
                      x1={center}
                      y1={center}
                      x2={coords.x}
                      y2={coords.y}
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="0.7"
                    />
                  );
                })}

                {/* Score Polygon layer */}
                <polygon
                  points={pointsString}
                  fill="rgba(78, 205, 196, 0.2)"
                  stroke="#4ECDC4"
                  strokeWidth="1.5"
                />

                {/* Score point bullets */}
                {dimensions.map((d, idx) => {
                  const score = user.dnaScores[d.key as keyof typeof user.dnaScores] || 50;
                  const coords = getCoordinates(score, d.angle);
                  return (
                    <circle
                      key={idx}
                      cx={coords.x}
                      cy={coords.y}
                      r="3"
                      fill="#FF6B6B"
                      stroke="white"
                      strokeWidth="0.5"
                    />
                  );
                })}
              </svg>
            </div>

            {/* Radar Legend Labels */}
            <div className="grid grid-cols-2 gap-2.5 text-center w-full">
              {dimensions.map((d) => (
                <div key={d.key} className="bg-white/5 px-2 py-1.5 rounded-xl border border-white/10">
                  <span className="text-[10px] text-gray-500 font-bold block leading-none">{d.label}</span>
                  <span className="text-xs font-bold text-[#4ECDC4] mt-1.5 block font-editorial-serif">
                    {user.dnaScores[d.key as keyof typeof user.dnaScores]}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right analytics explanations */}
          <div className="md:col-span-3 bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-lg space-y-6">
            <div className="space-y-1.5">
              <span className="text-[#FFE66D] text-[10px] font-black uppercase tracking-widest block">
                🧬 DNA 专属解读报告：
              </span>
              <h3 className="text-lg font-bold text-white font-editorial-serif">你是一位极致的【美食探险家】与【人文探索派】</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                数据分析显示，相比于漫无目的地在海滩躺平，你对 <strong>古韵人文遗迹</strong> 和 <strong>地道街巷餐饮</strong> 抱有最高的热情。
                你偏向于在中低强度的旅行节奏中深度感知历史脉搏，并乐意为此寻找脾气契合的伙伴。
              </p>
            </div>

            {/* DNA recommendation cards */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">🗺️ 极高契合度目的地推荐：</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-1">
                  <span className="font-bold text-white block font-editorial-serif">🇯🇵 日本 • 京都 (Kyoto)</span>
                  <span className="text-gray-400 block text-[11px] font-semibold">契合度 96% • 古刹、抹茶与榻榻米旅馆的慢旅巡礼</span>
                  <button onClick={() => onNavigate("explore")} className="text-[#4ECDC4] hover:underline font-bold text-[10px] flex items-center mt-1.5">查看详细路线 <ExternalLink className="w-3 h-3 ml-1" /></button>
                </div>
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-1">
                  <span className="font-bold text-white block font-editorial-serif">🇲🇦 摩洛哥 • 马拉喀什 (Marrakech)</span>
                  <span className="text-gray-400 block text-[11px] font-semibold">契合度 88% • 彩色迷宫市集、香料与红城神学院</span>
                  <button onClick={() => onNavigate("explore")} className="text-[#4ECDC4] hover:underline font-bold text-[10px] flex items-center mt-1.5">查看详细路线 <ExternalLink className="w-3 h-3 ml-1" /></button>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: Footprints list */}
      {activeTab === "map" && (
        <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">我的足迹印记墙</span>
            <span className="text-xs text-[#4ECDC4] font-bold font-editorial-serif">已打卡城市 {user.visitedCities.map ? user.visitedCities.length : user.stats.cities} 个</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {user.visitedCities.map((city, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 text-[#4ECDC4] flex items-center justify-center font-bold text-xs shrink-0">
                  印
                </div>
                <div>
                  <span className="text-xs font-bold text-white block font-editorial-serif">{city}</span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block mt-0.5">Verified Visit</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
