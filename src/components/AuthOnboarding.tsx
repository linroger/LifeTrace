import React, { useState } from "react";
import { Sparkles, ArrowRight, Check, X, Shield, RefreshCw } from "lucide-react";
import { User } from "../types";
import { signInWithGoogle, syncUserProfile, getUserProfile, auth } from "../lib/firebase";

interface AuthOnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteOnboarding: (dnaType: string, scores: User["dnaScores"]) => void;
}

const quizQuestions = [
  {
    id: 1,
    question: "你理想中的完美周末是怎样的？",
    options: [
      { text: "背上帐篷，去山野林间徒步野营", score: { adventure: 20, relaxation: 5 } },
      { text: "穿梭于老街窄巷，打卡本地老字号小吃", score: { food: 20, culture: 5 } },
      { text: "预订一家绝美设计酒店，享受香薰与Spa", score: { luxury: 20, relaxation: 10 } },
      { text: "去美术馆看展，晚上在小酒馆听黑胶聊天", score: { culture: 20, social: 10 } },
    ]
  },
  {
    id: 2,
    question: "关于旅行预算，你的消费观念更偏向于？",
    options: [
      { text: "物超所值！极力发掘高性价比的穷游路线", score: { adventure: 10, social: 10 } },
      { text: "舒适为主。好酒店和地道美食不可将就", score: { food: 15, luxury: 15 } },
      { text: "奢享人生。极致的环境与顶级定制服务", score: { luxury: 25, relaxation: 5 } },
      { text: "随遇而安。该省省该花花，看心情决定", score: { adventure: 10, food: 10 } },
    ]
  },
  {
    id: 3,
    question: "在旅行目的地中，什么元素最能吸引你？",
    options: [
      { text: "绝壁、深海、雪山等让人心跳加速的奇观", score: { adventure: 25 } },
      { text: "斑驳的古迹、千年的寺庙与厚重的历史", score: { culture: 25 } },
      { text: "隐藏在菜市场和街角里的地方特色美味", score: { food: 25 } },
      { text: "阳光沙滩，坐在椰子树下发呆吹风", score: { relaxation: 25 } },
    ]
  },
  {
    id: 4,
    question: "你的旅行节奏通常是？",
    options: [
      { text: "特种兵行军！从早到晚塞满打卡点", score: { adventure: 15, culture: 10 } },
      { text: "睡到自然醒，每天只安排一个核心行程", score: { relaxation: 20, luxury: 10 } },
      { text: "随心而动，走到哪算哪，随时停下发呆", score: { relaxation: 15, social: 10 } },
      { text: "跟着当地向导或别人的路线，不操心", score: { social: 15, culture: 10 } },
    ]
  },
  {
    id: 5,
    question: "出门在外，你更渴望和谁同行？",
    options: [
      { text: "独自一人，享受无拘无束的探索与自省", score: { adventure: 15, relaxation: 10 } },
      { text: "与三五知己或另一半，创造共同的甜蜜回忆", score: { social: 15, luxury: 10 } },
      { text: "积极结识旅途中的新朋友，找当地搭子", score: { social: 25 } },
      { text: "家庭出游，节奏平缓，大家都开开心心", score: { relaxation: 15, luxury: 5 } },
    ]
  }
];

export default function AuthOnboarding({ isOpen, onClose, onCompleteOnboarding }: AuthOnboardingProps) {
  const [mode, setMode] = useState<"auth" | "quiz" | "result">("auth");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [code, setCode] = useState("");
  const [agree, setAgree] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  // Quiz State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userScores, setUserScores] = useState({
    adventure: 50,
    culture: 50,
    food: 50,
    luxury: 50,
    social: 50,
    relaxation: 50,
  });

  // Result animation state
  const [isCalculating, setIsCalculating] = useState(false);
  const [resultDNA, setResultDNA] = useState("");
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsSigningInGoogle(true);
    setErrorMsg("");
    try {
      const fbUser = await signInWithGoogle();
      if (fbUser) {
        // Retrieve profile from Firestore
        const profile = await getUserProfile(fbUser.uid);
        if (profile && profile.dnaBadge && profile.dnaScores) {
          onCompleteOnboarding(profile.dnaBadge, profile.dnaScores);
          onClose();
        } else {
          // Trigger the quiz
          setMode("quiz");
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Google登录失败，请重试");
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleSendCode = () => {
    if (!phoneNumber) {
      setErrorMsg("请输入手机号");
      return;
    }
    setIsSendingCode(true);
    setTimeout(() => {
      setIsSendingCode(false);
      setCodeSent(true);
      setErrorMsg("");
    }, 1200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || !code) {
      setErrorMsg("请填写完整的手机号和验证码");
      return;
    }
    if (!agree) {
      setErrorMsg("请先勾选并同意服务条款和隐私政策");
      return;
    }
    setErrorMsg("");
    // Process login -> trigger onboarding style quiz
    setMode("quiz");
  };

  const handleOptionSelect = (scoreModifier: Partial<typeof userScores>) => {
    // Update scores
    const newScores = { ...userScores };
    Object.keys(scoreModifier).forEach((key) => {
      const k = key as keyof typeof userScores;
      newScores[k] = Math.min(100, newScores[k] + (scoreModifier[k] || 0));
    });
    setUserScores(newScores);

    // Navigate or complete
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Calculate final DNA Type
      setIsCalculating(true);
      setMode("result");
      setTimeout(() => {
        // Determine primary type
        const scoresArr = [
          { name: "极限探险家", val: newScores.adventure },
          { name: "文化探寻者", val: newScores.culture },
          { name: "美食探险家", val: newScores.food },
          { name: "奢享生活家", val: newScores.luxury },
          { name: "社交搭子狂热者", val: newScores.social },
          { name: "温和治愈慢行者", val: newScores.relaxation },
        ];
        scoresArr.sort((a, b) => b.val - a.val);
        const topDna = `${scoresArr[0].name} ${Math.round(scoresArr[0].val)}%`;
        setResultDNA(topDna);
        setIsCalculating(false);
      }, 2500);
    }
  };

  const handleComplete = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        await syncUserProfile(currentUser, {
          dnaBadge: resultDNA,
          dnaScores: userScores
        });
      } catch (err) {
        console.error("Failed to sync completed DNA to Firestore:", err);
      }
    }
    onCompleteOnboarding(resultDNA, userScores);
    onClose();
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div id="auth-modal-container" className="relative w-full max-w-lg bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-2xl overflow-hidden transition-all duration-300">
        
        {/* Close Button */}
        {mode !== "result" && (
          <button
            id="close-auth-modal"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* 1. Login / Sign Up Screen */}
        {mode === "auth" && (
          <div id="auth-view" className="p-8 sm:p-10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] rounded-full mb-4">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 font-editorial-serif">欢迎来到 LifeTrace (足迹)</h2>
              <p className="text-gray-400 text-sm font-semibold">在这里记录生活，追随他人的精彩印记</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">手机号码</label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    placeholder="请输入手机号"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="flex-1 bg-black/20 border border-white/10 rounded-full px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#4ECDC4] transition-colors font-medium text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={isSendingCode || !phoneNumber}
                    className="bg-white/10 hover:bg-white/20 text-[#4ECDC4] border border-white/10 px-5 rounded-full text-xs font-bold transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {isSendingCode ? "发送中..." : codeSent ? "重新获取" : "获取验证码"}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">验证码</label>
                <input
                  type="text"
                  placeholder="请输入 6 位验证码"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-full px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#4ECDC4] transition-colors font-medium text-sm text-center tracking-widest"
                />
              </div>

              {errorMsg && (
                <p className="text-[#FF6B6B] text-xs text-center font-bold bg-[#FF6B6B]/10 p-3 rounded-2xl border border-[#FF6B6B]/20">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-95 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all duration-200 text-sm"
              >
                手机验证登录 / 注册
              </button>
            </form>

            {/* Google Secure Sign-In Integration */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink mx-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">或</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSigningInGoogle}
              className="w-full py-3.5 bg-white text-black hover:bg-gray-100 font-bold rounded-full shadow-lg transition-all flex items-center justify-center gap-2 text-xs md:text-sm border border-gray-200 cursor-pointer"
            >
              {isSigningInGoogle ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-600" />
                  <span>正在连接安全登录服务...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-.1.97-1.15 2.16v2.54h2.5c4.76-4.38 7.5-10.84 7.5-16.53z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3a7.5 7.5 0 0 1-11.83-3.97H1.61v3.1A12 12 0 0 0 12 24z"/>
                    <path fill="#FBBC05" d="M4.24 14.12a7.5 7.5 0 0 1 0-4.24V6.78H1.61a12 12 0 0 0 0 10.44l2.63-3.1z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A12 12 0 0 0 1.61 6.78l2.63 3.1a7.5 7.5 0 0 1 7.76-5.13z"/>
                  </svg>
                  <span>使用 Google 账号安全登录</span>
                </>
              )}
            </button>

            <div className="mt-6 flex items-start gap-2.5 font-semibold">
              <input
                type="checkbox"
                id="agree-checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-gray-300 text-[#4ECDC4] focus:ring-[#4ECDC4] bg-transparent"
              />
              <label htmlFor="agree-checkbox" className="text-[11px] text-gray-400 leading-normal">
                我已阅读并同意 <span className="text-[#4ECDC4] hover:underline cursor-pointer font-bold">《用户服务协议》</span>、<span className="text-[#4ECDC4] hover:underline cursor-pointer font-bold">《隐私政策》</span>，同意平台提取我的地理位置、照片 EXIF 等信息。
              </label>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-xs text-gray-500 mb-3 font-semibold">使用社交账号直接登录</p>
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => { setPhoneNumber("13988889999"); setCode("123456"); setAgree(true); }}
                  className="px-5 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-full text-xs font-bold text-gray-300 transition-colors"
                >
                  抖音登录
                </button>
                <button
                  type="button"
                  onClick={() => { setPhoneNumber("13566667777"); setCode("654321"); setAgree(true); }}
                  className="px-5 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-full text-xs font-bold text-gray-300 transition-colors"
                >
                  微信登录
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Onboarding Quiz Screen */}
        {mode === "quiz" && (
          <div id="quiz-view" className="p-8 sm:p-10">
            <div className="flex items-center justify-between mb-6">
              <span className="text-[10px] font-black text-[#4ECDC4] uppercase tracking-wider bg-[#4ECDC4]/10 px-3 py-1 rounded-full border border-[#4ECDC4]/20">
                旅行性格测试
              </span>
              <span className="text-xs text-gray-400 font-mono font-bold">
                {currentQuestionIndex + 1} / {quizQuestions.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-8">
              <div
                className="h-full bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
              ></div>
            </div>

            <div className="min-h-[220px]">
              <h3 className="text-lg sm:text-xl font-bold text-white mb-6 leading-relaxed font-editorial-serif">
                {quizQuestions[currentQuestionIndex].question}
              </h3>

              <div className="space-y-3">
                {quizQuestions[currentQuestionIndex].options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(opt.score)}
                    className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#4ECDC4]/50 rounded-2xl p-4 text-gray-300 hover:text-white transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-semibold">{opt.text}</span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 text-[#4ECDC4] transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. Result / Travel DNA Generated Screen */}
        {mode === "result" && (
          <div id="result-view" className="p-8 sm:p-10 text-center">
            {isCalculating ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-6">
                <div className="relative w-20 h-20">
                  {/* DNA spinning animation simulated */}
                  <div className="absolute inset-0 border-4 border-t-[#FF6B6B] border-r-transparent border-b-[#4ECDC4] border-l-transparent rounded-full animate-spin"></div>
                  <div className="absolute inset-2 border-4 border-t-transparent border-r-[#FFE66D] border-b-transparent border-l-[#4ECDC4] rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
                  <RefreshCw className="w-6 h-6 text-white absolute inset-0 m-auto animate-pulse" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white mb-2 animate-pulse font-editorial-serif">正在生成你的「旅行 DNA」档案...</h4>
                  <p className="text-xs text-gray-400 font-semibold">智能分析选项关联、匹配偏好维度中</p>
                </div>
              </div>
            ) : (
              <div className="py-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#4ECDC4]/10 border border-[#4ECDC4]/30 rounded-full mb-6">
                  <Check className="w-8 h-8 text-[#4ECDC4]" />
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 font-editorial-serif">测试完成！你的旅行 DNA 是</h3>
                
                {/* Mega Gradient Badge */}
                <div className="my-6 inline-block bg-gradient-to-r from-[#FF6B6B] via-[#FFE66D] to-[#4ECDC4] p-0.5 rounded-3xl shadow-xl">
                  <div className="bg-[#111224] px-6 py-4 rounded-3xl">
                    <span className="text-xl sm:text-2xl font-black text-white tracking-wide block font-editorial-serif">
                      {resultDNA}
                    </span>
                    <span className="text-xs text-gray-400 mt-1 block font-semibold">
                      高契合目的地推荐：京都、冰岛、巴厘岛
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-300 max-w-sm mx-auto mb-8 leading-relaxed font-semibold">
                  你对旅行体验有着敏锐的触觉，非常热衷于探索地道美食和古韵建筑，是一个绝佳的体验派旅行家！
                </p>

                {/* Micro Radar Preview simulated */}
                <div className="bg-white/5 border border-white/10 rounded-[24px] p-4 mb-8 text-left">
                  <span className="text-xs text-gray-400 font-bold block mb-3 uppercase tracking-wider">多维度指数分析：</span>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="bg-white/5 border border-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-gray-500 block font-bold">美食指数</span>
                      <span className="text-sm font-extrabold text-[#FF6B6B]">{userScores.food}%</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-gray-500 block font-bold">人文古迹</span>
                      <span className="text-sm font-extrabold text-[#4ECDC4]">{userScores.culture}%</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-2 rounded-xl">
                      <span className="text-[10px] text-gray-500 block font-bold">社交搭子</span>
                      <span className="text-sm font-extrabold text-[#FFE66D]">{userScores.social}%</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleComplete}
                  className="w-full py-4 bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4] hover:opacity-95 text-white font-bold rounded-full shadow-lg hover:scale-[1.01] transition-all text-sm"
                >
                  开启 LifeTrace 旅行足迹
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

