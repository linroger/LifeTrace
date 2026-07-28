/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sparkles, MapPin, Compass, Search, Upload, Bell, User as UserIcon, Heart, MessageSquare, Play, X, Eye, Bookmark, ExternalLink } from "lucide-react";
import { currentUser, sampleVlogs } from "./data";
import { User, Vlog, CompleteItinerary } from "./types";
import { onAuthStateChanged } from "firebase/auth";
import { auth, getUserProfile, logOut } from "./lib/firebase";

// Import modular subcomponents
import HomeFeed from "./components/HomeFeed";
import UploadVlog from "./components/UploadVlog";
import ExploreDiscover from "./components/ExploreDiscover";
import RankingsDianping from "./components/RankingsDianping";
import AITripPlanner from "./components/AITripPlanner";
import UserProfile from "./components/UserProfile";
import AuthOnboarding from "./components/AuthOnboarding";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "explore" | "rankings" | "planner" | "profile" | "generator">("home");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User>(currentUser);
  const [userVlogs, setUserVlogs] = useState<Vlog[]>(sampleVlogs.slice(0, 3));
  const [copiedItinerary, setCopiedItinerary] = useState<CompleteItinerary | null>(null);
  
  // Modal controls
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activePlayingVlog, setActivePlayingVlog] = useState<Vlog | null>(null);

  // Sync Auth State Change with Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setIsLoggedIn(true);
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            setUser({
              username: profile.displayName || firebaseUser.displayName || "旅行足迹探索者",
              avatar: profile.photoURL || firebaseUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
              bio: "寻找世界上最温柔的风和最地道的美食。下一站：京都 or 冰岛？",
              location: "中国",
              dnaBadge: profile.dnaBadge || "待测定旅行者 50%",
              dnaScores: profile.dnaScores || {
                adventure: 50,
                culture: 50,
                food: 50,
                luxury: 50,
                social: 50,
                relaxation: 50
              },
              stats: {
                vlogs: 14,
                followers: 1240,
                following: 480,
                countries: 4,
                cities: 18,
              },
              visitedCities: ["东京", "首尔", "上海", "曼谷", "清迈", "大阪", "京都"],
            });
          }
        } catch (err) {
          console.error("Error reading profile from Firestore on auth change:", err);
        }
      } else {
        setIsLoggedIn(false);
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await logOut();
      setActiveTab("home");
    } catch (err) {
      console.error("Signout error:", err);
    }
  };
  
  // Simulated Video Player Comment list
  const [videoComments, setVideoComments] = useState([
    { username: "SakuraWalker", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80", text: "这也太赞了叭！勾起了我去年去岚山赏红叶的回忆，绝美！", likes: 240 },
    { username: "BackpackerBen", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80", text: "跟着攻略清晨去伏见稻荷果然没错，拍片圣地，排雷成功！", likes: 112 },
    { username: "MountainZen", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80", text: "这个色调调得很有电影感，求调色教程参数！", likes: 89 }
  ]);
  const [newCommentInput, setNewCommentInput] = useState("");

  const handlePublishVlog = (newVlog: Vlog) => {
    setUserVlogs([newVlog, ...userVlogs]);
    // Increment vlog count in stats
    setUser({
      ...user,
      stats: {
        ...user.stats,
        vlogs: user.stats.vlogs + 1,
        cities: user.stats.cities + 1
      }
    });
  };

  const handleCompleteOnboarding = (dnaType: string, scores: User["dnaScores"]) => {
    setIsLoggedIn(true);
    setUser({
      ...user,
      dnaBadge: dnaType,
      dnaScores: scores
    });
  };

  const handleCopyItinerary = (itinerary: CompleteItinerary) => {
    setCopiedItinerary(itinerary);
    setActiveTab("planner");
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim()) return;
    const comment = {
      username: "小迹学长 (Me)",
      avatar: user.avatar,
      text: newCommentInput,
      likes: 0
    };
    setVideoComments([...videoComments, comment]);
    setNewCommentInput("");
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white selection:bg-[#4ECDC4] selection:text-black font-sans antialiased">
      
      {/* 1. Global Sticky Navigation Header with Glassmorphism */}
      <header className="sticky top-0 z-40 bg-white/5 backdrop-blur-md border-b border-white/10 px-8 py-4 flex items-center justify-between">
        
        {/* Left Brand Identity */}
        <div
          onClick={() => setActiveTab("home")}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center text-white font-black shadow-lg shadow-[#FF6B6B]/20 group-hover:scale-105 transition-transform">
            足
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight leading-none text-white font-editorial-serif">LifeTrace <span className="font-light text-white/50">足迹</span></h1>
            <span className="text-[9px] text-gray-400 font-semibold tracking-wider uppercase block mt-1">Your living travel journal</span>
          </div>
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {[
            { id: "home", label: "首页" },
            { id: "explore", label: "探索" },
            { id: "rankings", label: "排行榜" },
            { id: "planner", label: "AI规划" },
            { id: "profile", label: "我的" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-1 text-xs font-bold transition-all relative ${
                activeTab === tab.id 
                  ? "text-white after:absolute after:bottom-[-20px] after:left-0 after:right-0 after:h-[2px] after:bg-[#FF6B6B]" 
                  : "text-white/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Right Search, Upload and Auth controls */}
        <div className="flex items-center gap-4">
          
          {/* Quick upload trigger */}
          <button
            onClick={() => setActiveTab("generator")}
            className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-95 text-xs font-bold text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>开始创作</span>
          </button>

          {/* User profile / Login trigger */}
          {isLoggedIn ? (
            <div
              onClick={() => setActiveTab("profile")}
              className="flex items-center gap-2 cursor-pointer group hover:opacity-90"
            >
              <img
                src={user.avatar}
                alt={user.username}
                className="w-8 h-8 rounded-full object-cover border-2 border-[#4ECDC4]/50 group-hover:border-[#4ECDC4] transition-all"
              />
              <span className="text-xs font-semibold text-gray-300 hidden sm:block group-hover:text-white">{user.username}</span>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer"
            >
              登录 / 注册
            </button>
          )}

        </div>
      </header>

      {/* 2. Main Page Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 pb-16">
        {activeTab === "home" && (
          <HomeFeed
            onNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
            onOpenAuth={() => setIsAuthOpen(true)}
            isLoggedIn={isLoggedIn}
            onOpenVlogPlayer={(vlog) => setActivePlayingVlog(vlog)}
          />
        )}

        {activeTab === "generator" && (
          <UploadVlog
            onPublishVlog={handlePublishVlog}
            onNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
            onOpenAuth={() => setIsAuthOpen(true)}
            isLoggedIn={isLoggedIn}
          />
        )}

        {activeTab === "explore" && (
          <ExploreDiscover
            onNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
            onCopyItinerary={handleCopyItinerary}
            onOpenAuth={() => setIsAuthOpen(true)}
            isLoggedIn={isLoggedIn}
            onOpenVlogPlayer={(vlog) => setActivePlayingVlog(vlog)}
          />
        )}

        {activeTab === "rankings" && (
          <RankingsDianping
            onNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
            onOpenAuth={() => setIsAuthOpen(true)}
            isLoggedIn={isLoggedIn}
          />
        )}

        {activeTab === "planner" && (
          <AITripPlanner
            copiedItinerary={copiedItinerary}
            onClearCopiedItinerary={() => setCopiedItinerary(null)}
            isLoggedIn={isLoggedIn}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {activeTab === "profile" && (
          <UserProfile
            user={user}
            userVlogs={userVlogs}
            onOpenVlogPlayer={(vlog) => setActivePlayingVlog(vlog)}
            onNavigate={(tab) => setActiveTab(tab as typeof activeTab)}
            isLoggedIn={isLoggedIn}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* 3. FLOATING TIKTOK-STYLE CINEMATIC VIDEO PLAYER OVERLAY */}
      {activePlayingVlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
          <div className="relative w-full max-w-4xl bg-[#111224] border border-white/5 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-5 h-[80vh] max-h-[650px]">
            
            {/* Close Button */}
            <button
              onClick={() => setActivePlayingVlog(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-black/80 rounded-full text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Col: The Video Screen (3/5 width) */}
            <div className="md:col-span-3 bg-black relative flex items-center justify-center overflow-hidden">
              <img
                src={activePlayingVlog.thumbnail}
                alt="Playing vlog"
                className="w-full h-full object-cover opacity-90 scale-102"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-between p-6">
                
                {/* Style indicator */}
                <div className="bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 backdrop-blur-md px-3 py-1 rounded-lg text-xs text-[#4ECDC4] font-bold w-max">
                  🎬 {activePlayingVlog.style || "Cinematic"} 调色声轨已对齐
                </div>

                {/* Bottom Vlog information overlays */}
                <div className="space-y-2 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-red-500 text-white font-extrabold px-2 py-0.5 rounded font-mono uppercase tracking-wider animate-pulse">LIVE</span>
                    <span className="text-sm font-bold">{activePlayingVlog.location}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold leading-tight">{activePlayingVlog.title}</h3>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {activePlayingVlog.tags.map((tag, idx) => (
                      <span key={idx} className="bg-white/10 backdrop-blur px-2.5 py-0.5 rounded text-[10px] font-bold">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Big Loop Play Button Graphic */}
                <div className="absolute inset-0 m-auto w-16 h-16 bg-white/20 hover:bg-white/35 backdrop-blur border border-white/30 rounded-full flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform">
                  <Play className="w-6 h-6 fill-current ml-1 animate-pulse" />
                </div>
              </div>
            </div>

            {/* Right Col: Creators Profile, Comments list & interaction tools (2/5 width) */}
            <div className="md:col-span-2 bg-[#121326] border-l border-white/5 flex flex-col justify-between h-full">
              
              {/* Creator details card */}
              <div className="p-4.5 border-b border-white/5 flex items-center justify-between bg-[#191A32]/40">
                <div className="flex items-center gap-2.5">
                  <img
                    src={activePlayingVlog.creator.avatar}
                    alt={activePlayingVlog.creator.username}
                    className="w-9 h-9 rounded-full object-cover border border-[#4ECDC4]"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">@{activePlayingVlog.creator.username}</span>
                    <span className="text-[9px] text-[#4ECDC4] font-semibold mt-0.5 block">{activePlayingVlog.creator.dnaType}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActivePlayingVlog(null);
                    setActiveTab("profile");
                  }}
                  className="px-3 py-1.5 bg-[#21244C] hover:bg-[#2F336B] text-[10px] font-bold text-[#4ECDC4] rounded-lg transition-colors"
                >
                  查看全部
                </button>
              </div>

              {/* Comments Scroller */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">
                  💬 达人热评 ({videoComments.length})
                </span>

                <div className="space-y-3.5">
                  {videoComments.map((comment, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <img
                        src={comment.avatar}
                        alt={comment.username}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-white">@{comment.username}</span>
                          <span className="text-[9px] text-gray-500 font-mono flex items-center gap-0.5">
                            <Heart className="w-2.5 h-2.5" /> {comment.likes}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed font-medium bg-[#1A1C36] p-2 rounded-xl rounded-tl-none">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add comment Form box */}
              <form onSubmit={handleAddComment} className="p-4 bg-black/25 border-t border-white/5 flex gap-2">
                <input
                  type="text"
                  placeholder="写下你对这支Vlog的态度..."
                  value={newCommentInput}
                  onChange={(e) => setNewCommentInput(e.target.value)}
                  className="flex-1 bg-[#1A1C36] border border-[#2D3169] rounded-xl px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#4ECDC4]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] text-xs font-bold text-white rounded-xl hover:opacity-90 transition-all shrink-0"
                >
                  发送
                </button>
              </form>

            </div>

          </div>
        </div>
      )}

      {/* 4. Onboarding Quiz Modal (Triggers for anonymous or manually requested) */}
      <AuthOnboarding
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onCompleteOnboarding={handleCompleteOnboarding}
      />

    </div>
  );
}
