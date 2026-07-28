import React, { useState } from "react";
import { Play, Sparkles, MapPin, Heart, MessageSquare, Flame, Award, Users, ArrowRight, Star } from "lucide-react";
import { sampleVlogs, sampleDestinations, sampleReviews } from "../data";
import { Vlog, Destination } from "../types";

interface HomeFeedProps {
  onNavigate: (tab: string) => void;
  onSelectDestination?: (destId: string) => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
  onOpenVlogPlayer: (vlog: Vlog) => void;
}

export default function HomeFeed({
  onNavigate,
  onSelectDestination,
  onOpenAuth,
  isLoggedIn,
  onOpenVlogPlayer,
}: HomeFeedProps) {
  const [activeTab, setActiveTab] = useState<"hotel" | "restaurant" | "attraction">("restaurant");
  const [likedVlogs, setLikedVlogs] = useState<string[]>([]);

  const handleLike = (vlogId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      onOpenAuth();
      return;
    }
    if (likedVlogs.includes(vlogId)) {
      setLikedVlogs(likedVlogs.filter((id) => id !== vlogId));
    } else {
      setLikedVlogs([...likedVlogs, vlogId]);
    }
  };

  const filteredReviews = sampleReviews.filter((item) => item.category === activeTab);

  return (
    <div id="home-feed-container" className="space-y-16 pb-24">
      {/* 1. Immersive Hero Section */}
      <section id="hero-section" className="relative h-[80vh] w-full flex items-center justify-center overflow-hidden rounded-[32px] border border-white/10">
        {/* Cinematic Backdrop with dark tint overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1920&q=80"
            alt="Hero background"
            className="w-full h-full object-cover scale-105 animate-pulse"
            style={{ animationDuration: "12s" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-[#1A1A2E]/60 to-[#1A1A2E]/20"></div>
        </div>

        {/* Content Overlaid */}
        <div className="relative z-10 text-center px-6 max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 animate-bounce">
            <Sparkles className="w-4 h-4 text-[#FFE66D]" />
            <span className="text-white text-xs font-semibold tracking-wider">AI 智能视频一键生成</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-none font-editorial-serif">
            你的生活，<span className="text-editorial-gradient">值得被记录</span>
          </h1>
          <p className="text-base md:text-lg text-gray-300 font-medium max-w-xl mx-auto leading-relaxed">
            上传照片，AI自动生成电影感Vlog。分享真实生活痕迹，体验别样人生。
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate("generator")}
              className="px-8 py-4 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-95 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all text-xs uppercase tracking-widest w-full sm:w-auto"
            >
              开始创作 →
            </button>
            <button
              onClick={() => onNavigate("explore")}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold rounded-full backdrop-blur-sm transition-all hover:scale-105 text-xs uppercase tracking-widest w-full sm:w-auto"
            >
              探索世界
            </button>
          </div>

          {/* Statistics Box */}
          <div className="grid grid-cols-3 gap-6 pt-10 max-w-lg mx-auto border-t border-white/10 mt-10 text-white">
            <div>
              <span className="block text-xl md:text-2xl font-extrabold text-[#FFE66D] font-editorial-serif">5M+</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">活跃旅行者</span>
            </div>
            <div>
              <span className="block text-xl md:text-2xl font-extrabold text-[#4ECDC4] font-editorial-serif">20M+</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">生成的 Vlog</span>
            </div>
            <div>
              <span className="block text-xl md:text-2xl font-extrabold text-[#FF6B6B] font-editorial-serif">180+</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">国家及地区</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trending Vlogs Feed */}
      <section id="trending-vlogs" className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-5 h-5 text-[#FF6B6B]" />
              <span className="text-[#FF6B6B] text-[10px] font-black uppercase tracking-widest">Trending Vlogs</span>
            </div>
            <h2 className="text-3xl font-bold text-white font-editorial-serif">🔥 热门生活痕迹</h2>
            <p className="text-gray-400 text-xs mt-1">来自真实旅行者生成的电影感足迹</p>
          </div>
          <button
            onClick={() => onNavigate("explore")}
            className="group flex items-center gap-1.5 text-xs text-[#4ECDC4] font-bold hover:underline transition-all"
          >
            全部视频 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Masonry Grid of Vlogs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {sampleVlogs.slice(0, 4).map((vlog) => {
            const isLiked = likedVlogs.includes(vlog.id);
            return (
              <div
                key={vlog.id}
                onClick={() => onOpenVlogPlayer(vlog)}
                className="group relative bg-white/5 border border-white/10 hover:border-[#4ECDC4] rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:-translate-y-1.5 transition-all duration-300"
              >
                {/* Image & Duration Overlay */}
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={vlog.thumbnail}
                    alt={vlog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-all flex items-center justify-center">
                    <div className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 scale-90 group-hover:scale-110 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <Play className="w-5 h-5 fill-current" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 bg-black/60 px-2 py-0.5 rounded text-[10px] font-bold text-white font-mono">
                    {vlog.duration}
                  </span>
                </div>

                {/* Info Area */}
                <div className="p-5 space-y-3">
                  <h3 className="font-bold text-sm text-white line-clamp-2 leading-snug group-hover:text-[#4ECDC4] transition-colors font-editorial-serif">
                    {vlog.title}
                  </h3>

                  <div className="flex items-center justify-between text-[11px] text-gray-400">
                    <span className="font-semibold text-gray-300">📍 {vlog.location}</span>
                    <span>{vlog.views} 次播放</span>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={vlog.creator.avatar}
                        alt={vlog.creator.username}
                        className="w-5 h-5 rounded-full object-cover border border-[#4ECDC4]/30"
                      />
                      <span className="text-[10px] font-semibold text-gray-400">@{vlog.creator.username}</span>
                    </div>

                    <button
                      onClick={(e) => handleLike(vlog.id, e)}
                      className="flex items-center gap-1 hover:text-[#FF6B6B] text-gray-500 transition-colors"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#FF6B6B] text-[#FF6B6B]' : ''}`} />
                      <span className="text-[10px] font-bold">{vlog.likes + (isLiked ? 1 : 0)}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Destinations */}
      <section id="featured-destinations" className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-5 h-5 text-[#4ECDC4]" />
              <span className="text-[#4ECDC4] text-[10px] font-black uppercase tracking-widest">Top Destinations</span>
            </div>
            <h2 className="text-3xl font-bold text-white font-editorial-serif">🌍 热门目的地</h2>
            <p className="text-gray-400 text-xs mt-1">跟着足迹去探险，一键复制高品质行程</p>
          </div>
          <button
            onClick={() => onNavigate("explore")}
            className="group flex items-center gap-1.5 text-xs text-[#4ECDC4] font-bold hover:underline transition-all"
          >
            全部城市 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Destinations Carousel Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {sampleDestinations.slice(0, 3).map((dest) => (
            <div
              key={dest.id}
              onClick={() => onNavigate("explore")}
              className="group relative rounded-3xl overflow-hidden aspect-[4/3] cursor-pointer shadow-xl border border-white/10"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-500"
              />
              {/* Bottom gradient shadow */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"></div>

              {/* Badges / Rating */}
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1 text-[#FFE66D] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{dest.rating}</span>
              </div>

              {/* Info Content */}
              <div className="absolute bottom-4 left-4 right-4 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight font-editorial-serif">{dest.name}</h3>
                    <p className="text-[11px] text-gray-300 font-medium">{dest.country} • {dest.visitors} 去过</p>
                  </div>
                  <span className="bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md hover:scale-105 transition-transform">
                    复制行程
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 border-t border-white/5 pt-2 line-clamp-1 italic">
                  💡 {dest.itinerarySummary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Top Rated (New Dianping Preview) */}
      <section id="reviews-preview" className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Award className="w-5 h-5 text-[#FFE66D]" />
              <span className="text-[#FFE66D] text-[10px] font-black uppercase tracking-widest">Authentic Rankings</span>
            </div>
            <h2 className="text-3xl font-bold text-white font-editorial-serif">⭐ 真实口碑榜</h2>
            <p className="text-gray-400 text-xs mt-1">基于AI照片地理位置（EXIF）和Vlog交叉验证，杜绝虚假注水</p>
          </div>
          <button
            onClick={() => onNavigate("rankings")}
            className="group flex items-center gap-1.5 text-xs text-[#4ECDC4] font-bold hover:underline transition-all"
          >
            完整榜单 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mb-6 bg-white/5 border border-white/10 p-1 rounded-xl w-max">
          <button
            onClick={() => setActiveTab("restaurant")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === "restaurant" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🍜 热门餐厅
          </button>
          <button
            onClick={() => setActiveTab("hotel")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === "hotel" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🏨 奢美酒店
          </button>
          <button
            onClick={() => setActiveTab("attraction")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === "attraction" ? "bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-white" : "text-gray-400 hover:text-white"}`}
          >
            🏛️ 经典景点
          </button>
        </div>

        {/* Ranking List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredReviews.slice(0, 3).map((item, index) => (
            <div
              key={item.id}
              onClick={() => onNavigate("rankings")}
              className="bg-white/5 border border-white/10 hover:border-[#FFE66D]/30 p-5 rounded-3xl flex flex-col justify-between cursor-pointer group shadow-lg transition-all"
            >
              <div>
                {/* Header info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 flex items-center justify-center rounded-lg font-bold text-xs ${
                      index === 0 ? "bg-[#FFE66D]/20 text-[#FFE66D]" :
                      index === 1 ? "bg-gray-300/20 text-gray-300" :
                      "bg-[#FF6B6B]/20 text-[#FF6B6B]"
                    }`}>
                      0{item.rank}
                    </div>
                    <span className="text-[10px] bg-[#4ECDC4]/10 text-[#4ECDC4] border border-[#4ECDC4]/20 px-2 py-0.5 rounded-full font-bold">
                      ✅ {item.authenticityScore}% 真实
                    </span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono font-bold">{item.priceLevel}</span>
                </div>

                {/* Thumbnail & Title */}
                <div className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-white/5 shrink-0"
                  />
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-white group-hover:text-[#FFE66D] transition-colors leading-snug font-editorial-serif">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-semibold">
                      <div className="flex items-center gap-0.5 text-[#FFE66D]">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{item.rating}</span>
                      </div>
                      <span>•</span>
                      <span>{item.reviewCount}人真实验证</span>
                    </div>
                  </div>
                </div>

                {/* Top Review Clip */}
                <div className="mt-4 bg-black/25 p-3 rounded-2xl border border-white/5 text-[11px] text-gray-300 italic line-clamp-3 leading-relaxed">
                  "{item.topReviewSnippet}"
                </div>
              </div>

              {/* Reviewer signature */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4">
                <div className="flex items-center gap-2">
                  <img
                    src={item.topReviewUser.avatar}
                    alt={item.topReviewUser.username}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="text-[10px] text-gray-400">@<span className="font-semibold text-gray-300">{item.topReviewUser.username}</span></span>
                </div>
                <span className="text-[10px] text-[#4ECDC4] font-bold">查看评测视频 →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Travel DNA & Buddy Finder Banner CTA */}
      <section id="dna-buddy-banner" className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-white/5 to-transparent border border-white/10 rounded-[32px] p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Animated DNA lines mock in bg */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path d="M 0,50 Q 250,150 500,50 T 1000,50" fill="none" stroke="#FF6B6B" strokeWidth="2" />
              <path d="M 0,100 Q 250,0 500,100 T 1000,100" fill="none" stroke="#4ECDC4" strokeWidth="2" />
            </svg>
          </div>

          <div className="relative z-10 max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 bg-[#FF6B6B]/15 border border-[#FF6B6B]/30 px-3 py-1 rounded-full text-[10px] font-bold text-[#FF6B6B]">
              <Users className="w-3.5 h-3.5" />
              <span>旅行搭子匹配系统</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold text-white leading-tight font-editorial-serif">
              🧬 寻找同频旅友，开启契合探险
            </h2>
            <p className="text-gray-300 text-xs leading-relaxed">
              基于前沿的「旅行DNA」算法，快速匹配志趣相投的伙伴（搭子）。再也不用担心节奏不合、饮食冲突，和最懂你的人快乐出发！
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-lg text-[10px] text-gray-300 font-semibold">📍 100% 节奏契合</span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-lg text-[10px] text-gray-300 font-semibold">🍜 美食倾向完美同频</span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-lg text-[10px] text-gray-300 font-semibold">📸 拍照美学相辅相成</span>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                if (!isLoggedIn) onOpenAuth();
                else onNavigate("explore");
              }}
              className="px-6 py-4 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-95 text-white font-bold rounded-full shadow-lg transition-all text-xs uppercase tracking-widest text-center"
            >
              立即测试并匹配伙伴
            </button>
            <button
              onClick={() => onNavigate("explore")}
              className="px-6 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold rounded-full text-xs uppercase tracking-widest text-center"
            >
              直接浏览旅行搭子墙
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
