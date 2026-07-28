import { User, Vlog, Destination, ReviewItem, CompleteItinerary, Buddy } from "./types";

export const currentUser: User = {
  username: "小迹学长 (Me)",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
  bio: "寻找世界上最温柔的风和最地道的美食。下一站：京都 or 冰岛？",
  location: "北京, 中国",
  dnaBadge: "美食探险家 86%",
  dnaScores: {
    adventure: 65,
    culture: 80,
    food: 92,
    luxury: 50,
    social: 75,
    relaxation: 60,
  },
  stats: {
    vlogs: 14,
    followers: 1240,
    following: 480,
    countries: 4,
    cities: 18,
  },
  visitedCities: ["东京", "首尔", "上海", "曼谷", "清迈", "大阪", "京都"],
};

export const sampleCreators: { [key: string]: Partial<User> } = {
  SakuraWalker: {
    username: "SakuraWalker",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    bio: "东京美食博主，全网吃过100+家米其林，专注挖掘巷弄里的宝藏小酒馆。",
    dnaBadge: "美食探险家 94%",
    location: "东京, 日本",
  },
  MountainZen: {
    username: "MountainZen",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    bio: "自由风光摄影师。用镜头丈量雪山、冰川和极光。荒野才是我的家。",
    dnaBadge: "极限探险家 89%",
    location: "成都, 中国",
  },
  BackpackerBen: {
    username: "BackpackerBen",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    bio: "47国穷游中！每日更新高性价比神仙路线。跟我一起特种兵式环游世界！",
    dnaBadge: "背包流浪者 95%",
    location: "清迈, 泰国",
  },
  LuxuryLuna: {
    username: "LuxuryLuna",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    bio: "独立酒店体验师。带你探索全球最奢华野奢度假村、安奢美学。品质生活家。",
    dnaBadge: "奢享生活家 92%",
    location: "上海, 中国",
  },
};

export const sampleVlogs: Vlog[] = [
  {
    id: "vlog-1",
    title: "京都的三天：从伏见稻荷到岚山的竹林小径",
    thumbnail: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    duration: "2:34",
    creator: {
      username: "SakuraWalker",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      dnaType: "文化探索者 88%",
    },
    location: "📍 京都, 日本",
    views: "24.5万",
    likes: 18230,
    comments: 489,
    tags: ["京都", "古城", "红叶", "治愈系"],
    style: "Cinematic",
  },
  {
    id: "vlog-2",
    title: "巴厘岛冲浪日记：从零到站起来的一周",
    thumbnail: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    duration: "2:45",
    creator: {
      username: "BackpackerBen",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      dnaType: "运动健将 90%",
    },
    location: "📍 库塔海滩, 巴厘岛",
    views: "18.2万",
    likes: 12430,
    comments: 295,
    tags: ["巴厘岛", "冲浪", "海岛", "户外运动"],
    style: "Vlog style",
  },
  {
    id: "vlog-3",
    title: "冰岛追光：在北极圈下的7个夜晚",
    thumbnail: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?auto=format&fit=crop&w=800&q=80",
    duration: "4:12",
    creator: {
      username: "MountainZen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      dnaType: "硬核探险家 95%",
    },
    location: "📍 雷克雅未克, 冰岛",
    views: "43.1万",
    likes: 38900,
    comments: 1104,
    tags: ["冰岛", "极光", "火山", "纪录片"],
    style: "Documentary",
  },
  {
    id: "vlog-4",
    title: "巴黎24小时：可颂、博物馆和塞纳河午夜漫步",
    thumbnail: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    duration: "1:58",
    creator: {
      username: "LuxuryLuna",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      dnaType: "城市漫步者 91%",
    },
    location: "📍 巴黎, 法国",
    views: "11.6万",
    likes: 9820,
    comments: 154,
    tags: ["巴黎", "塞纳河", "艺术", "美食探店"],
    style: "Short Video",
  },
  {
    id: "vlog-5",
    title: "马拉喀什的彩色集市：迷失在萨阿迪王朝的红墙里",
    thumbnail: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80",
    duration: "3:10",
    creator: {
      username: "MountainZen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      dnaType: "人文记录者 85%",
    },
    location: "📍 马拉喀什, 摩洛哥",
    views: "9.4万",
    likes: 7200,
    comments: 112,
    tags: ["摩洛哥", "马拉喀什", "集市", "异域风情"],
    style: "Cinematic",
  },
  {
    id: "vlog-6",
    title: "皇后镇极限狂欢：15000英尺高空跳伞全记录",
    thumbnail: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=800&q=80",
    duration: "3:40",
    creator: {
      username: "BackpackerBen",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      dnaType: "极限探险家 92%",
    },
    location: "📍 皇后镇, 新西兰",
    views: "32.8万",
    likes: 29400,
    comments: 864,
    tags: ["新西兰", "跳伞", "极限运动", "高空刺激"],
    style: "Vlog style",
  }
];

export const sampleDestinations: Destination[] = [
  {
    id: "dest-kyoto",
    name: "京都 (Kyoto)",
    country: "日本",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    visitors: "120万+",
    rating: 4.9,
    tags: ["古刹", "艺伎", "和果子", "竹林"],
    itinerarySummary: "深度寺庙巡礼、传统怀石料理、慢节奏日式生活体验",
  },
  {
    id: "dest-bali",
    name: "巴厘岛 (Bali)",
    country: "印度尼西亚",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    visitors: "230万+",
    rating: 4.8,
    tags: ["沙滩", "冲浪", "丛林瑜伽", "落日"],
    itinerarySummary: "海岛冲浪、乌布丛林探险、悬崖酒吧追夕阳之旅",
  },
  {
    id: "dest-paris",
    name: "巴黎 (Paris)",
    country: "法国",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    visitors: "340万+",
    rating: 4.7,
    tags: ["埃菲尔铁塔", "罗浮宫", "街头咖啡", "法餐"],
    itinerarySummary: "美术馆浪漫打卡、塞纳河日落游船、法式烘焙甜点寻味",
  },
  {
    id: "dest-reykjavik",
    name: "雷克雅未克 (Reykjavik)",
    country: "冰岛",
    image: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?auto=format&fit=crop&w=800&q=80",
    visitors: "50万+",
    rating: 4.9,
    tags: ["极光", "蓝湖温泉", "黑沙滩", "瀑布"],
    itinerarySummary: "环岛自驾追光、万年冰川徒步、梦幻蓝湖温泉疗愈",
  },
  {
    id: "dest-marrakech",
    name: "马拉喀什 (Marrakech)",
    country: "摩洛哥",
    image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80",
    visitors: "80万+",
    rating: 4.6,
    tags: ["不眠广场", "神学院", "舍夫沙万", "沙漠"],
    itinerarySummary: "古城迷宫探秘、经典摩洛哥薄荷茶、撒哈拉星空野奢露营",
  },
  {
    id: "dest-queenstown",
    name: "皇后镇 (Queenstown)",
    country: "新西兰",
    image: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=800&q=80",
    visitors: "95万+",
    rating: 4.8,
    tags: ["蹦极", "峡湾", "魔戒取景地", "直升机"],
    itinerarySummary: "极限高空挑战、神奇峡湾巡游、瓦卡蒂普湖畔高山单车",
  }
];

export const sampleReviews: ReviewItem[] = [
  // Hotels
  {
    id: "hotel-1",
    rank: 1,
    name: "柊家旅馆 (Ryokan Hiiragiya) • 京都",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80",
    category: "hotel",
    city: "京都",
    rating: 4.9,
    authenticityScore: 98,
    reviewCount: 1203,
    priceLevel: "¥¥¥¥",
    tags: ["日式传统", "200年历史", "米其林推荐", "极致服务"],
    topReviewSnippet: "古朴纯粹的日式美学，房间里木质幽香沁人心脾。管家奶奶的服务非常细致，晚餐的怀石料理每一道菜都是艺术品。AI验证显示其无虚假评分！",
    topReviewUser: {
      username: "LuxuryLuna",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "hotel-2",
    rank: 2,
    name: "乌布安缦达瑞 (Amandari Ubud) • 巴厘岛",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=400&q=80",
    category: "hotel",
    city: "巴厘岛",
    rating: 4.8,
    authenticityScore: 97,
    reviewCount: 843,
    priceLevel: "¥¥¥¥",
    tags: ["丛林野奢", "无边泳池", "私人别墅", "宁静安详"],
    topReviewSnippet: "隐匿于阿勇河谷边缘，每天清晨在鸟鸣与薄雾中醒来。私人泳池面对着稻田，完全融入了大自然，是一次终极的身心净化之旅。",
    topReviewUser: {
      username: "LuxuryLuna",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "hotel-3",
    rank: 3,
    name: "雷克雅未克蓝湖硅质酒店 (Silica Hotel) • 冰岛",
    image: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?auto=format&fit=crop&w=400&q=80",
    category: "hotel",
    city: "雷克雅未克",
    rating: 4.7,
    authenticityScore: 95,
    reviewCount: 1540,
    priceLevel: "¥¥¥¥",
    tags: ["私人温泉", "熔岩地貌", "极简北欧", "极光露台"],
    topReviewSnippet: "酒店拥有自己专属的私人蓝湖温泉，避开了游客喧嚣。夜里躺在房间露台，甚至能看到极光舞动，北欧风情拉满。",
    topReviewUser: {
      username: "MountainZen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    }
  },

  // Restaurants
  {
    id: "rest-1",
    rank: 1,
    name: "筑地大和寿司 (Sushi Dai) • 东京",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80",
    category: "restaurant",
    city: "东京",
    rating: 4.9,
    authenticityScore: 96,
    reviewCount: 2847,
    priceLevel: "¥¥¥",
    tags: ["筑地市场", "极新鲜", "板前手作", "排队神店"],
    topReviewSnippet: "凌晨四点起来排队非常值得！Omakase的每一贯寿司都是绝杀，主厨风趣幽默，金枪鱼大脂入口即化，温热的醋饭和鲜甜的鱼肉配合完美！",
    topReviewUser: {
      username: "SakuraWalker",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "rest-2",
    rank: 2,
    name: "广川鳗鱼饭 (Hirokawa) • 京都",
    image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=400&q=80",
    category: "restaurant",
    city: "京都",
    rating: 4.8,
    authenticityScore: 94,
    reviewCount: 1980,
    priceLevel: "¥¥¥",
    tags: ["岚山排队", "米其林一星", "秘制酱汁", "外焦里嫩"],
    topReviewSnippet: "酱汁咸甜适中，炭烤的烟熏风味完美渗入丰腴的鳗鱼肉。鱼皮焦脆，鱼肉绵密软糯，无刺，盖在饱满的米饭上太治愈了！",
    topReviewUser: {
      username: "SakuraWalker",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "rest-3",
    rank: 3,
    name: "Locanda Locatelli • 伦敦",
    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=400&q=80",
    category: "restaurant",
    city: "伦敦",
    rating: 4.7,
    authenticityScore: 91,
    reviewCount: 3421,
    priceLevel: "¥¥¥¥",
    tags: ["米其林一星", "顶级意餐", "松露松茸", "雅致摩登"],
    topReviewSnippet: "手工做的意面筋道弹牙，松露汁浓郁诱人。甜点提拉米苏堪称完美，甜而不腻，带着一点醇厚的朗姆酒香，服务堪称优雅标杆。",
    topReviewUser: {
      username: "LuxuryLuna",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    }
  },

  // Attractions
  {
    id: "sight-1",
    rank: 1,
    name: "伏见稻荷大社 (Fushimi Inari) • 京都",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80",
    category: "attraction",
    city: "京都",
    rating: 4.9,
    authenticityScore: 99,
    reviewCount: 4210,
    priceLevel: "免费",
    tags: ["千本鸟居", "朱红长廊", "拍照圣地", "狐狸御守"],
    topReviewSnippet: "穿行在密集的朱红色鸟居走廊，斑驳的阳光洒下来，真有一种踏入神明之境的感觉。建议清晨6点半到达，能避开99%的游客拍出大片！",
    topReviewUser: {
      username: "BackpackerBen",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "sight-2",
    rank: 2,
    name: "罗浮宫 (Louvre Museum) • 巴黎",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80",
    category: "attraction",
    city: "巴黎",
    rating: 4.8,
    authenticityScore: 98,
    reviewCount: 5120,
    priceLevel: "¥180",
    tags: ["艺术殿堂", "蒙娜丽莎", "玻璃金字塔", "旷世巨作"],
    topReviewSnippet: "即使排队两小时，进去看到断臂维纳斯和蒙娜丽莎那一刻也是震撼心灵的。强烈推荐租用AI语音导览，在画廊里呆一整天都嫌不够！",
    topReviewUser: {
      username: "LuxuryLuna",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    }
  },
  {
    id: "sight-3",
    rank: 3,
    name: "黄金圈与间歇泉 (Golden Circle) • 冰岛",
    image: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?auto=format&fit=crop&w=400&q=80",
    category: "attraction",
    city: "雷克雅未克",
    rating: 4.8,
    authenticityScore: 97,
    reviewCount: 2901,
    priceLevel: "免费",
    tags: ["喷涌间歇泉", "大陆板块裂缝", "黄金瀑布", "自驾极力推荐"],
    topReviewSnippet: "史托克间歇泉每隔5-8分钟就冲天喷射一次！站在旁边能感受到大地的颤动和滚烫的雾气。黄金瀑布的双层水流奔腾倾泻，气势极其壮观！",
    topReviewUser: {
      username: "MountainZen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    }
  }
];

export const sampleItineraries: CompleteItinerary[] = [
  {
    id: "itinerary-kyoto-3d",
    title: "京都三天古韵探寻与治愈慢旅",
    destination: "京都, 日本",
    creator: {
      username: "SakuraWalker",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      dnaType: "文化探索者",
    },
    days: [
      {
        dayNum: 1,
        theme: "朱红稻荷神境与祇园古街漫步",
        items: [
          {
            time: "07:00",
            activity: "早起前往 伏见稻荷大社 避开人流",
            type: "sight",
            duration: "3小时",
            cost: 0,
            notes: "清晨的千本鸟居非常幽静，可以一直往上爬到四辻路，远眺京都市景。"
          },
          {
            time: "11:30",
            activity: "午餐：祢ざめ家 (Nezameya) 吃百年蒲烧鳗鱼",
            type: "food",
            duration: "1.5小时",
            cost: 150,
            notes: "大社外面的老字号，鳗鱼烤得微焦，酱汁非常入味，还有好吃的稻荷寿司！"
          },
          {
            time: "14:00",
            activity: "前往 祇园・花见小路 寻找艺伎足迹",
            type: "culture",
            duration: "2.5小时",
            cost: 0,
            notes: "保留了大量江户时代的木质町屋，下午茶推荐去『键善良房』吃冰镇黑糖葛切。"
          },
          {
            time: "18:00",
            activity: "晚餐：先斗町 鸭川旁享用 传统怀石料理",
            type: "food",
            duration: "2小时",
            cost: 600,
            notes: "先斗町是一条窄窄的胡同，两边挂满灯笼。夏天可以坐靠鸭川的‘纳凉床’席地而坐。"
          },
          {
            time: "20:30",
            activity: "入住：京都 柊家旅馆 (Hiiragiya Ryokan)",
            type: "hotel",
            duration: "12小时",
            cost: 1800,
            notes: "体验极致的日式服务，在榻榻米房间泡木桶热水澡，全身心放松。"
          }
        ]
      },
      {
        dayNum: 2,
        theme: "金阁辉煌倒影与岚山翠绿竹海",
        items: [
          {
            time: "09:00",
            activity: "参观 金阁寺 (鹿苑寺)",
            type: "sight",
            duration: "1.5小时",
            cost: 30,
            notes: "阳光洒在舍利殿的金箔上极其耀眼，镜湖池的倒影美得不真实。"
          },
          {
            time: "11:00",
            activity: "乘坐岚电 (京福电铁) 前往 岚山",
            type: "transport",
            duration: "40分钟",
            cost: 15,
            notes: "经典的紫色单节小火车，穿行在民宅之间，体验感十足。"
          },
          {
            time: "12:00",
            activity: "午餐：广川鳗鱼饭 享用米其林一星鳗鱼",
            type: "food",
            duration: "1.5小时",
            cost: 350,
            notes: "名不虚传，炭火烤的细腻感绝佳。需要提前通过AI预订，或者11点到现场排队。"
          },
          {
            time: "14:00",
            activity: "漫步 岚山竹林小径 与 渡月桥",
            type: "sight",
            duration: "3小时",
            cost: 0,
            notes: "穿行在参天竹林里，风吹过竹叶沙沙作响，极其治愈。还可以租一辆单车骑行。"
          },
          {
            time: "18:00",
            activity: "晚餐：奥丹清水 豆腐料理",
            type: "food",
            duration: "1.5小时",
            cost: 200,
            notes: "具有几百年历史的豆腐店，在日式庭院里品尝纯粹的汤豆腐，味道清甜淡雅。"
          }
        ]
      },
      {
        dayNum: 3,
        theme: "清水舞台远眺与三年坂石阶淘宝",
        items: [
          {
            time: "08:30",
            activity: "漫步 清水寺 观清水舞台",
            type: "sight",
            duration: "2小时",
            cost: 25,
            notes: "全木质结构的清水舞台悬空而建，宏伟巍峨，顺便去音羽瀑布喝一口清泉祈福。"
          },
          {
            time: "11:00",
            activity: "闲逛 三年坂二年坂 石板老街",
            type: "culture",
            duration: "2小时",
            cost: 0,
            notes: "两旁都是日式古老铺子，可以租一套和服体验，买清水烧瓷器和抹茶冰淇淋。"
          },
          {
            time: "13:30",
            activity: "午餐：茶寮都路里 抹茶圣代与荞麦面",
            type: "food",
            duration: "1小时",
            cost: 100,
            notes: "抹茶控的天堂！抹茶荞麦面口味清新，冰淇淋圣代甜而不腻。"
          },
          {
            time: "15:00",
            activity: "体验 宇治川茶道 或 返回市区购物",
            type: "culture",
            duration: "3小时",
            cost: 150,
            notes: "在榻榻米上体验正宗的点茶仪式，感悟侘寂美学。"
          }
        ]
      }
    ],
    budgetBreakdown: {
      accommodation: 3600,
      food: 1400,
      transport: 150,
      activities: 250,
      shopping: 800,
    }
  },
  {
    id: "itinerary-bali-3d",
    title: "巴厘岛蓝色海岸与椰林越野",
    destination: "巴厘岛, 印度尼西亚",
    creator: {
      username: "BackpackerBen",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      dnaType: "硬核探险家",
    },
    days: [
      {
        dayNum: 1,
        theme: "悬崖情人角与印度洋震撼日落",
        items: [
          {
            time: "10:00",
            activity: "入住 乌布安缦达瑞 度假村",
            type: "hotel",
            duration: "2小时",
            cost: 2200,
            notes: "被椰树环抱的安享隐世别墅，管家会递上冰椰子水作为欢迎饮品。"
          },
          {
            time: "14:00",
            activity: "前往 乌鲁瓦图断崖 听涛观海",
            type: "sight",
            duration: "3小时",
            cost: 30,
            notes: "高达百米的悬崖直插入深蓝的印度洋，浪花拍击绝壁极度壮观。小心随处出没的调皮猴子！"
          },
          {
            time: "18:00",
            activity: "金巴兰海滩 伴着晚霞吃炭烤海鲜",
            type: "food",
            duration: "2小时",
            cost: 180,
            notes: "在软绵绵的沙滩上摆好桌椅，吹着海风，剥着比手掌还大的椒盐虎虾，看着天边火红的夕阳。"
          }
        ]
      },
      {
        dayNum: 2,
        theme: "梯田秋千与激流冲浪大冒险",
        items: [
          {
            time: "08:30",
            activity: "体验 德格拉朗梯田 高空秋千",
            type: "sight",
            duration: "2.5小时",
            cost: 80,
            notes: "穿上艳丽的长裙，荡漾在绿油油的梯田深谷上空，AI会自动拍摄出绝美大片。"
          },
          {
            time: "12:00",
            activity: "午餐：Naughty Nuri's 享用香糯炭烤猪肋排",
            type: "food",
            duration: "1.5小时",
            cost: 90,
            notes: "火爆巴厘岛的烤肋排，肉质脱骨软烂，秘制甜辣酱汁在炭火上滋滋作响。"
          },
          {
            time: "14:30",
            activity: "库塔海滩 冲浪极速体验",
            type: "sight",
            duration: "3小时",
            cost: 150,
            notes: "库塔浪高适合新手，找一位热情的当地助教，带你体验第一次在浪尖站起来的尖叫感！"
          }
        ]
      }
    ],
    budgetBreakdown: {
      accommodation: 4400,
      food: 540,
      transport: 200,
      activities: 450,
      shopping: 300,
    }
  }
];

export const sampleBuddies: Buddy[] = [
  {
    id: "buddy-1",
    name: "Sarah (程橙)",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    age: 26,
    location: "杭州, 中国",
    styleTags: ["美食探店", "逛吃拍照", "慢节奏"],
    bio: "想去京都看红叶！吃遍宇治所有的抹茶甜品。希望找个爱拍照、性格温和的女孩子一起拼房和探店。",
    upcomingTrip: "京都 • 10月中旬",
    dnaMatchPercentage: 94,
  },
  {
    id: "buddy-2",
    name: "Leon (李昂)",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    age: 29,
    location: "上海, 中国",
    styleTags: ["徒步登山", "风光摄影", "野外露营"],
    bio: "计划11月去冰岛南岸自驾环岛！一架相机一架无人机。想找个会开车、皮实耐造、能一起早起追光的搭子。",
    upcomingTrip: "冰岛环岛 • 11月上旬",
    dnaMatchPercentage: 88,
  },
  {
    id: "buddy-3",
    name: "Molly (莫莉)",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    age: 24,
    location: "深圳, 中国",
    styleTags: ["海岛冲浪", "蹦迪小酌", "不醉不归"],
    bio: "巴厘岛常驻选手！平时在苍古冲浪瑜伽，周末去夜店蹦迪。欢迎任何喜欢阳光、运动的小伙伴加入我的椰子小队！",
    upcomingTrip: "巴厘岛 • 9月整月",
    dnaMatchPercentage: 91,
  },
  {
    id: "buddy-4",
    name: "Chris (周铭)",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    age: 32,
    location: "北京, 中国",
    styleTags: ["艺术展览", "历史文化", "精品酒店"],
    bio: "热爱古老建筑和博物馆，巴黎是我第5次去了。主要是去罗浮宫看几个不常开的展，以及体验几家安缦和罗莱夏朵，求一个共同品味的朋友同游。",
    upcomingTrip: "巴黎 • 10月黄金周",
    dnaMatchPercentage: 76,
  }
];
