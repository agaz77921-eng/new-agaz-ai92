import React, { useState, useEffect } from "react";
import { View, UserProfile } from "./types";
import { TopAppBar, BottomNavBar } from "./components/Navigation";
import { Logo } from "./components/Logo";
import { Onboarding } from "./views/Onboarding";
import { Dashboard } from "./views/Dashboard";
import { Nutrition } from "./views/Nutrition";
import { Scanner } from "./views/Scanner";
import { Recipes } from "./views/Recipes";
import { Profile } from "./views/Profile";
import { Exercises } from "./views/Exercises";
import { Progress } from "./views/Progress";
import { Reports } from "./views/Reports";
import { Subscription } from "./views/Subscription";
import { BioIntelligence } from "./views/BioIntelligence";
import { AICoach } from "./views/AICoach";
import { MacroAnalytics } from "./views/MacroAnalytics";
import { Login } from "./views/Login";
import { aggregateDailyMetrics } from "./services/trackingService";
import { auth, db, onAuthStateChangeWrapper } from "./lib/firebase";
import { User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { handleFirestoreError, OperationType } from "./lib/firestoreUtils";

import { BioSyncToast } from "./components/BioSyncToast";
import { useTheme } from "./hooks/useTheme";

const DEFAULT_GUEST_USER: any = {
  uid: "guest-user",
  displayName: "Guest User",
  email: "guest@fittgenz.app",
};

const DEFAULT_GUEST_PROFILE: UserProfile = {
  name: "Alex Johnson",
  age: 24,
  weight: 76.5,
  height: 178,
  activityLevel: "MODERATE",
  goal: "maintain",
  healthIssues: "None",
  conditions: [],
  onboardingComplete: true,
  dailyGoals: {
    protein: 140,
    carbs: 220,
    fats: 65,
    kcal: 2030
  },
  mealLogs: [
    {
      id: "log-1",
      name: "Protein Oats with Blueberries",
      kcal: 420,
      protein: 32,
      carbs: 58,
      fats: 8,
      timestamp: new Date().toISOString(),
      type: "BREAKFAST"
    },
    {
      id: "log-2",
      name: "Grilled Chicken Salad",
      kcal: 510,
      protein: 48,
      carbs: 22,
      fats: 16,
      timestamp: new Date().toISOString(),
      type: "LUNCH"
    }
  ],
  dailyLogs: [],
  performance: {
    steps: 7450,
    caloriesBurned: 520,
    streak: 6
  }
};

export default function App() {
  const { theme } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<View>("dashboard");

  const sanitizeProfile = (data: any): UserProfile => {
    if (!data.dailyGoals) {
      data.dailyGoals = {
        protein: 150,
        carbs: 250,
        fats: 60,
        kcal: 2140
      };
    } else if (data.dailyGoals && !data.dailyGoals.kcal) {
      data.dailyGoals.kcal = (data.dailyGoals.protein * 4) + (data.dailyGoals.carbs * 4) + (data.dailyGoals.fats * 9);
    }
    return data as UserProfile;
  };

  useEffect(() => {
    const handleViewChange = (e: any) => {
      if (e.detail) setCurrentView(e.detail as View);
    };
    window.addEventListener('change-view', handleViewChange);
    return () => window.removeEventListener('change-view', handleViewChange);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChangeWrapper(async (user) => {
      try {
        setUser(user);
        if (user) {
          try {
            // 1. Try Firestore if available
            if (db && Object.keys(db).length > 0) {
              const docRef = doc(db, "users", user.uid);
              const docSnap = await getDoc(docRef);
              if (docSnap.exists()) {
                const loadedProfile = sanitizeProfile(docSnap.data());
                setProfile(aggregateDailyMetrics(loadedProfile));
                setLoading(false);
                return;
              }
            }
            
            // 2. Fallback to Local Storage
            const savedRaw = localStorage.getItem("fittgenz_profile");
            if (savedRaw) {
              try {
                const localProfile = JSON.parse(savedRaw);
                if (localProfile && typeof localProfile === "object") {
                  const loadedProfile = sanitizeProfile(localProfile);
                  setProfile(aggregateDailyMetrics(loadedProfile));
                }
              } catch (e) {
                console.warn("Local profile parse error:", e);
              }
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
            
            // Fallback to local storage on error
            const savedRaw = localStorage.getItem("fittgenz_profile");
            if (savedRaw) {
              try {
                const localProfile = JSON.parse(savedRaw);
                if (localProfile && typeof localProfile === "object") {
                  const loadedProfile = sanitizeProfile(localProfile);
                  setProfile(aggregateDailyMetrics(loadedProfile));
                }
              } catch (e) {
                console.warn("Local profile parse error on fallback:", e);
              }
            }
          }
        } else {
          setUser(DEFAULT_GUEST_USER as User);
          const savedRaw = localStorage.getItem("fittgenz_profile");
          if (savedRaw) {
            try {
              const localProfile = JSON.parse(savedRaw);
              if (localProfile && typeof localProfile === "object") {
                setProfile(aggregateDailyMetrics(sanitizeProfile(localProfile)));
              } else {
                setProfile(aggregateDailyMetrics(DEFAULT_GUEST_PROFILE));
              }
            } catch (e) {
              setProfile(aggregateDailyMetrics(DEFAULT_GUEST_PROFILE));
            }
          } else {
            setProfile(aggregateDailyMetrics(DEFAULT_GUEST_PROFILE));
          }
        }
      } catch (globalAuthErr) {
        console.warn("Auth state sync handled:", globalAuthErr);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const updateProfile = async (newProfile: UserProfile) => {
    if (!newProfile || typeof newProfile !== "object") {
      console.warn("Attempted to update profile with invalid data:", newProfile);
      return;
    }
    
    // Auto-calculate daily metrics
    const profileWithLogs = aggregateDailyMetrics(newProfile);
    setProfile(profileWithLogs);
    
    if (user) {
      try {
        const { password, ...safeProfile } = profileWithLogs;
        if (db && Object.keys(db).length > 0) {
           await setDoc(doc(db, "users", user.uid), safeProfile);
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        } catch (thrownErr) {
          console.error("Firestore write error caught locally:", thrownErr);
        }
      }
    }

    try {
      if (newProfile) {
        const stringified = JSON.stringify(newProfile);
        if (stringified && (stringified.startsWith("{") || stringified.startsWith("["))) {
          localStorage.setItem("fittgenz_profile", stringified);
        }
      }
    } catch (e) {
      console.error("Failed to save profile to localStorage:", e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse space-y-6 text-center">
           <div className="flex flex-col items-center gap-4">
             <Logo size="lg" />
           </div>
           <div className="text-[10px] font-black uppercase tracking-[0.5em] text-primary italic opacity-60">Initializing Data Streams...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (!profile || !profile.onboardingComplete) {
    return <Onboarding onComplete={(p) => updateProfile({ ...p, onboardingComplete: true })} />;
  }

  const renderView = () => {
    switch (currentView) {
      case "dashboard": return <Dashboard profile={profile} />;
      case "nutrition": return <Nutrition profile={profile} onUpdateProfile={updateProfile} />;
      case "scanner": return <Scanner profile={profile} onUpdateProfile={updateProfile} />;
      case "recipes": return <Recipes profile={profile} onUpdateProfile={updateProfile} />;
      case "exercises": return <Exercises profile={profile} onUpdateProfile={updateProfile} />;
      case "progress": return <Progress profile={profile} onUpdateProfile={updateProfile} />;
      case "reports": return <Reports profile={profile} onUpdateProfile={updateProfile} />;
      case "bio-intelligence": return <BioIntelligence profile={profile} onUpdateProfile={updateProfile} />;
      case "ai-coach": return <AICoach profile={profile} onUpdateProfile={updateProfile} />;
      case "macro-analytics": return <MacroAnalytics profile={profile} onBack={() => setCurrentView("nutrition")} />;
      case "profile": return <Profile profile={profile} onUpdateProfile={updateProfile} onOpenSubscription={() => setCurrentView("subscription")} />;
      case "subscription": return <Subscription onBack={() => setCurrentView("profile")} onComplete={(sub) => {
        updateProfile({ ...profile, subscription: sub });
        setCurrentView("profile");
      }} currentProfile={profile} />;
      default: return <Dashboard profile={profile} onOpenSubscription={() => setCurrentView("subscription")} />;
    }
  };

  const getBackgroundForView = (view: View) => {
    switch (view) {
      case "nutrition":
      case "macro-analytics":
      case "scanner":
      case "recipes":
        return "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2000&auto=format&fit=crop";
      case "exercises":
        return "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2000&auto=format&fit=crop";
      case "progress":
      case "reports":
      case "bio-intelligence":
      case "ai-coach":
        return "https://images.unsplash.com/photo-1540206351-d6465b3ac5c1?q=80&w=2000&auto=format&fit=crop";
      default:
        return "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=2000&auto=format&fit=crop";
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background relative overflow-hidden">
      {/* Decorative Bio-Patterns */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Context-Aware Subtle Background Image */}
        <div 
          className="absolute inset-0 transition-all duration-1000 opacity-[0.35] grayscale-0" 
          style={{ 
            backgroundImage: `url(${getBackgroundForView(currentView)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(0.5px) brightness(0.7)'
          }}
        />

        {/* Animated Bio-Blobs */}
        <div className="bio-blob w-[600px] h-[600px] bg-primary/5 -top-48 -left-48" />
        <div className="bio-blob w-[500px] h-[500px] bg-accent/5 top-1/2 -right-48" />
        <div className="bio-blob w-[400px] h-[400px] bg-primary/5 bottom-0 left-1/3" />
        
        {/* Subtle Tech Lines - Abstract Nutrition/Fitness visuals */}
        <svg className="absolute top-0 left-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          <path d="M0 400 Q 150 350 300 400 T 600 400 T 900 400 T 1200 400 T 1500 400" 
                fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10 20" />
          <path d="M0 600 Q 200 650 400 600 T 800 600 T 1200 600 T 1600 600" 
                fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="5 15" />
          
          <g transform="translate(100, 200) scale(0.5)">
             <path d="M50 0 L93.3 25 L93.3 75 L50 100 L6.7 75 L6.7 25 Z" fill="none" stroke="currentColor" strokeWidth="2" />
          </g>
          <g transform="translate(800, 100) scale(0.8)">
             <path d="M50 0 L93.3 25 L93.3 75 L50 100 L6.7 75 L6.7 25 Z" fill="none" stroke="currentColor" strokeWidth="1" />
          </g>
          <g transform="translate(300, 700) scale(0.6)">
             <path d="M50 0 L93.3 25 L93.3 75 L50 100 L6.7 75 L6.7 25 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        </svg>
      </div>

      <BioSyncToast />
      <TopAppBar profile={profile} />
      <main className="pt-14 pb-20 relative min-h-screen">
        {renderView()}
      </main>
      <BottomNavBar currentView={currentView} setView={setCurrentView} profile={profile} />
    </div>
  );
}
