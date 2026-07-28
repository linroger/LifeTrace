export interface User {
  username: string;
  avatar: string;
  bio: string;
  location: string;
  dnaBadge: string;
  dnaScores: {
    adventure: number;
    culture: number;
    food: number;
    luxury: number;
    social: number;
    relaxation: number;
  };
  stats: {
    vlogs: number;
    followers: number;
    following: number;
    countries: number;
    cities: number;
  };
  visitedCities: string[];
}

export interface Vlog {
  id: string;
  title: string;
  thumbnail: string;
  videoPlaceholderUrl?: string;
  duration: string;
  creator: {
    username: string;
    avatar: string;
    dnaType: string;
  };
  location: string;
  views: string;
  likes: number;
  comments: number;
  tags: string[];
  style?: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
  visitors: string;
  rating: number;
  tags: string[];
  itinerarySummary: string;
}

export interface ReviewItem {
  id: string;
  rank: number;
  name: string;
  image: string;
  category: "hotel" | "restaurant" | "attraction";
  city: string;
  rating: number;
  authenticityScore: number;
  reviewCount: number;
  priceLevel: string;
  tags: string[];
  topReviewSnippet: string;
  topReviewUser: {
    username: string;
    avatar: string;
  };
}

export interface ItineraryItem {
  time: string;
  activity: string;
  type: "sight" | "food" | "hotel" | "transport" | "culture";
  duration: string;
  cost: number;
  notes: string;
  image?: string;
}

export interface ItineraryDay {
  dayNum: number;
  theme: string;
  items: ItineraryItem[];
}

export interface CompleteItinerary {
  id: string;
  title: string;
  destination: string;
  creator: {
    username: string;
    avatar: string;
    dnaType: string;
  };
  days: ItineraryDay[];
  budgetBreakdown: {
    accommodation: number;
    food: number;
    transport: number;
    activities: number;
    shopping: number;
  };
}

export interface Buddy {
  id: string;
  name: string;
  avatar: string;
  age: number;
  location: string;
  styleTags: string[];
  bio: string;
  upcomingTrip: string;
  dnaMatchPercentage: number;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai" | "buddy";
  text: string;
  timestamp: string;
}
