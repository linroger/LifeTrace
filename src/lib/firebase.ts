import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc,
  orderBy,
  limit
} from "firebase/firestore";

// Firebase App configuration loaded from configuration JSON values
const firebaseConfig = {
  projectId: "gen-lang-client-0846485706",
  appId: "1:702811783236:web:6a02019d86a6ed47dbfc11",
  apiKey: "AIzaSyB-Y8zHpVS2vnL7uwPE0z_I2omX3heb8y8",
  authDomain: "gen-lang-client-0846485706.firebaseapp.com",
  databaseId: "ai-studio-lifetrace-77b3a6f7-663d-46b6-80b4-382920562580",
  storageBucket: "gen-lang-client-0846485706.firebasestorage.app",
  messagingSenderId: "702811783236"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.databaseId);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // Sync/create user profile in Firestore
    const user = result.user;
    await syncUserProfile(user);
    return user;
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout Error:", error);
    throw error;
  }
};

// --- FIRESTORE USER PROFILE HELPERS ---
export interface UserProfileData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  dnaBadge?: string;
  dnaScores?: {
    adventure: number;
    culture: number;
    food: number;
    luxury: number;
    social: number;
    relaxation: number;
  };
  createdAt: string;
}

export const syncUserProfile = async (user: FirebaseUser, additionalData?: Partial<UserProfileData>) => {
  const userRef = doc(db, "users", user.uid);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    const defaultData: UserProfileData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || "旅行足迹探索者",
      photoURL: user.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      dnaBadge: additionalData?.dnaBadge || "待测定旅行者 50%",
      dnaScores: additionalData?.dnaScores || {
        adventure: 50,
        culture: 50,
        food: 50,
        luxury: 50,
        social: 50,
        relaxation: 50
      },
      createdAt: new Date().toISOString()
    };
    await setDoc(userRef, defaultData);
  } else if (additionalData) {
    await updateDoc(userRef, { ...additionalData });
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfileData | null> => {
  const userRef = doc(db, "users", uid);
  const userDoc = await getDoc(userRef);
  if (userDoc.exists()) {
    return userDoc.data() as UserProfileData;
  }
  return null;
};

// --- FIRESTORE ITINERARIES HELPERS ---
export interface SavedItinerary {
  id?: string;
  userId: string;
  title: string;
  destination: string;
  days: any[];
  budgetBreakdown: {
    accommodation: number;
    food: number;
    transport: number;
    activities: number;
    shopping: number;
  };
  createdAt: string;
}

export const saveItineraryToFirebase = async (userId: string, itinerary: Omit<SavedItinerary, "userId" | "createdAt">) => {
  const itinerariesCol = collection(db, "itineraries");
  const data = {
    ...itinerary,
    userId,
    createdAt: new Date().toISOString()
  };
  if (itinerary.id) {
    const docRef = doc(db, "itineraries", itinerary.id);
    await setDoc(docRef, data, { merge: true });
    return itinerary.id;
  } else {
    const docRef = await addDoc(itinerariesCol, data);
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  }
};

export const getUserItineraries = async (userId: string): Promise<SavedItinerary[]> => {
  const itinerariesCol = collection(db, "itineraries");
  const q = query(itinerariesCol, where("userId", "==", userId), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  const items: SavedItinerary[] = [];
  querySnapshot.forEach((doc) => {
    items.push(doc.data() as SavedItinerary);
  });
  return items;
};

// --- FIRESTORE VLOGS / POSTS HELPERS ---
export interface FirebaseVlog {
  id?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title: string;
  description: string;
  coverUrl: string;
  videoUrl?: string;
  tags: string[];
  musicId: string;
  colorGrade: string;
  likes: number;
  commentsCount: number;
  createdAt: string;
}

export const saveVlogToFirebase = async (vlog: FirebaseVlog) => {
  const vlogsCol = collection(db, "vlogs");
  const data = {
    ...vlog,
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(vlogsCol, data);
  await updateDoc(docRef, { id: docRef.id });
  return docRef.id;
};

export const getAllVlogsFromFirebase = async (): Promise<FirebaseVlog[]> => {
  const vlogsCol = collection(db, "vlogs");
  const q = query(vlogsCol, orderBy("createdAt", "desc"), limit(20));
  const querySnapshot = await getDocs(q);
  const items: FirebaseVlog[] = [];
  querySnapshot.forEach((doc) => {
    items.push(doc.data() as FirebaseVlog);
  });
  return items;
};
