import React, { useState, useEffect, useCallback, startTransition, Suspense } from "react";
import { View, UserProfile } from "./types";
import { TopAppBar, BottomNavBar } from "./components/Navigation";
import { Logo } from "./components/Logo";
import { CoachIcon } from "./components/CoachIcon";
import { Onboarding } from "./views/Onboarding";

const loadDashboard = () => import("./views/Dashboard").then((m) => ({ default: m.Dashboard }));
const loadNutrition = () => import("./views/Nutrition").then((m) => ({ default: m.Nutrition }));
const loadScanner = () => import("./views/Scanner").then((m) => ({ default: m.Scanner }));
const loadRecipes = () => import("./views/Recipes").then((m) => ({ default: m.Recipes }));
const loadProfile = () => import("./views/Profile").then((m) => ({ default: m.Profile }));
import FgzTrain from "../FgzTrain";
import FgzWorkout, { applyFuel, stripFuel } from "../FgzWorkout";
const loadExercises = () => import("./views/Exercises").then((m) => ({ default: m.Exercises }));
const loadProgress = () => import("./views/Progress").then((m) => ({ default: m.Progress }));
const loadReports = () => import("./views/Reports").then((m) => ({ default: m.Reports }));
const loadSubscription = () => import("./views/Subscription").then((m) => ({ default: m.Subscription }));
const loadBioIntelligence = () =>
  import("./views/BioIntelligence").then((m) => ({ default: m.BioIntelligence }));
const loadAICoach = () => import("./views/AICoach").then((m) => ({ default: m.AICoach }));
const loadMacroAnalytics = () =>
  import("./views/MacroAnalytics").then((m) => ({ default: m.MacroAnalytics }));
const loadFeaturePlaceholder = () =>
  import("./views/FeaturePlaceholder").then((m) => ({ default: m.FeaturePlaceholder }));
const loadLogin = () => import("./views/Login").then((m) => ({ default: m.Login }));

const Dashboard = React.lazy(loadDashboard);
const Nutrition = React.lazy(loadNutrition);
const Scanner = React.lazy(loadScanner);
const Recipes = React.lazy(loadRecipes);
const Profile = React.lazy(loadProfile);
const Exercises = React.lazy(loadExercises);
const Progress = React.lazy(loadProgress);
const Reports = React.lazy(loadReports);
const Subscription = React.lazy(loadSubscription);
const BioIntelligence = React.lazy(loadBioIntelligence);
const AICoach = React.lazy(loadAICoach);
const MacroAnalytics = React.lazy(loadMacroAnalytics);
const FeaturePlaceholder = React.lazy(loadFeaturePlaceholder);
const Login = React.lazy(loadLogin);
import { aggregateDailyMetrics } from "./services/trackingService";
import { auth, db, onAuthStateChangeWrapper } from "./lib/firebase";
import { User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { handleFirestoreError, OperationType } from "./lib/firestoreUtils";
import { isNativeAndroidOrMobile, restoreAndVerifyNativePurchases } from "./lib/billing";
import { DEMO_PROFILE } from "./data/demoProfile";
import { BioSyncToast } from "./components/BioSyncToast";
import { useTheme } from "./hooks/useTheme";
import { safeLoadProfile, safeSaveProfile, sanitizeProfile } from "./lib/safeStorage";

const LOCAL_GUEST_USER: any = {
  uid: "guest-user",
  displayName: "Local User",
  email: "",
};

export default function App() {
  useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [demoMode, setDemoMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("fittgenz_demo_mode") === "true";
    } catch {
      return false;
    }
  });
  const [demoProfile, setDemoProfile] = useState<UserProfile>(() =>
    aggregateDailyMetrics({ ...DEMO_PROFILE, isDemo: true })
  );
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [pendingFoodSearch, setPendingFoodSearch] = useState<string | null>(null);
  const [placeholderFeature, setPlaceholderFeature] = useState<{ title: string; subtitle?: string } | null>(null);



  const navigateToView = useCallback((nextView: View) => {
    startTransition(() => {
      setIsEditingPlan(false);
      setCurrentView(nextView);
    });
  }, []);

  // Preload all tab views right after first load so switching tabs is instant with no black flash
  useEffect(() => {
    if (loading) return;
    const timer = window.setTimeout(() => {
      void loadDashboard();
      void loadNutrition();
      void loadScanner();
      void loadAICoach();
      void loadProfile();
      void loadExercises();
      void loadSubscription();
      void loadProgress();
      void loadRecipes();
      void loadMacroAnalytics();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const handleViewChange = (e: any) => {
      if (e.detail) {
        navigateToView(e.detail as View);
      }
    };
    const handleEditPlan = () => {
      setIsEditingPlan(true);
    };
    const handleTriggerFoodSearch = (e: any) => {
      if (typeof e.detail === "string" && e.detail.trim()) {
        setPendingFoodSearch(e.detail.trim());
        navigateToView("nutrition");
      }
    };

    window.addEventListener("change-view", handleViewChange);
    window.addEventListener("open-edit-plan", handleEditPlan);
    window.addEventListener("trigger-food-search", handleTriggerFoodSearch);
    return () => {
      window.removeEventListener("change-view", handleViewChange);
      window.removeEventListener("open-edit-plan", handleEditPlan);
      window.removeEventListener("trigger-food-search", handleTriggerFoodSearch);
    };
  }, [navigateToView]);

  const activeProfile: UserProfile | null = demoMode ? demoProfile : profile;

  // Paywall trigger (a): show once right after the user logs their first meal
  useEffect(() => {
    const handleMealLogged = () => {
      if (demoMode) return;
      try {
        const alreadyShown = localStorage.getItem("fittgenz_first_meal_paywall_shown");
        const isPaid = profile?.subscription?.plan === "BASIC" || profile?.subscription?.plan === "PRO";
        if (!alreadyShown && !isPaid) {
          localStorage.setItem("fittgenz_first_meal_paywall_shown", "1");
          navigateToView("subscription");
        }
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener("meal-logged", handleMealLogged);
    return () => window.removeEventListener("meal-logged", handleMealLogged);
  }, [demoMode, profile?.subscription?.plan, navigateToView]);

  // Paywall trigger (b): show once on day 3
  useEffect(() => {
    if (demoMode || !profile || !profile.onboardingComplete) return;
    try {
      const firstOpenKey = "fittgenz_first_open_ts";
      let firstOpen = Number(localStorage.getItem(firstOpenKey) || "0");
      if (!firstOpen) {
        firstOpen = Date.now();
        localStorage.setItem(firstOpenKey, String(firstOpen));
      }
      const day3Shown = localStorage.getItem("fittgenz_day3_paywall_shown");
      const isPaid = profile.subscription?.plan === "BASIC" || profile.subscription?.plan === "PRO";
      const elapsedMs = Date.now() - firstOpen;
      const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
      if (!day3Shown && !isPaid && elapsedMs >= twoDaysMs) {
        localStorage.setItem("fittgenz_day3_paywall_shown", "1");
        navigateToView("subscription");
      }
    } catch {
      // ignore storage errors
    }
  }, [demoMode, profile?.onboardingComplete, profile?.subscription?.plan, navigateToView]);

  useEffect(() => {
    const unsubscribe = onAuthStateChangeWrapper(async (authUser) => {
      try {
        if (authUser) {
          setUser(authUser);
          try {
            if (db && Object.keys(db).length > 0) {
              const docRef = doc(db, "users", authUser.uid);
              const docSnap = await getDoc(docRef);
              if (docSnap.exists()) {
                const loadedProfile = sanitizeProfile(docSnap.data());
                setProfile(aggregateDailyMetrics(loadedProfile));
                setLoading(false);
                return;
              }
            }

            const { profile: localProfile } = safeLoadProfile();
            if (localProfile) {
              setProfile(aggregateDailyMetrics(localProfile));
            } else {
              setProfile(null);
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, `users/${authUser.uid}`);
            const { profile: localProfile } = safeLoadProfile();
            if (localProfile) {
              setProfile(aggregateDailyMetrics(localProfile));
            } else {
              setProfile(null);
            }
          }
        } else {
          setUser(LOCAL_GUEST_USER as User);
          const { profile: localProfile } = safeLoadProfile();
          if (localProfile) {
            setProfile(aggregateDailyMetrics(localProfile));
          } else {
            setProfile(null);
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

    if (demoMode) {
      setDemoProfile(aggregateDailyMetrics({ ...newProfile, isDemo: true }));
      return;
    }

    const sanitized = sanitizeProfile(newProfile);
    const profileWithLogs = aggregateDailyMetrics(sanitized);
    setProfile(profileWithLogs);

    if (user && user.uid !== "guest-user") {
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

    safeSaveProfile(profileWithLogs);
  };

  const handleToggleDemoMode = (enabled: boolean) => {
    try {
      localStorage.setItem("fittgenz_demo_mode", String(enabled));
    } catch {
      // ignore storage error
    }
    if (enabled) {
      setDemoProfile(aggregateDailyMetrics({ ...DEMO_PROFILE, isDemo: true }));
    }
    setDemoMode(enabled);
  };

  // Restore Google Play subscriptions automatically on app start (native only)
  useEffect(() => {
    if (demoMode || !isNativeAndroidOrMobile() || !profile) return;
    let cancelled = false;
    restoreAndVerifyNativePurchases()
      .then((restored) => {
        if (cancelled || !restored) return;
        const currentSub = profile.subscription;
        if (
          currentSub?.plan !== restored.plan ||
          currentSub?.status !== restored.status ||
          currentSub?.expiryDate !== restored.expiryDate
        ) {
          updateProfile({ ...profile, subscription: restored });
        }
      })
      .catch((err) => {
        console.warn("Native subscription restore error:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [demoMode, profile !== null]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse space-y-4 text-center">
          <div className="flex flex-col items-center gap-3">
            <Logo size="lg" />
          </div>
          <div className="text-[13px] font-medium text-primary not-italic">
            Loading FittGenZ...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={null}>
        <Login />
      </Suspense>
    );
  }

  if (!activeProfile || !activeProfile.onboardingComplete) {
    return (
      <Onboarding
        onComplete={(p) => updateProfile({ ...p, onboardingComplete: true })}
      />
    );
  }

  if (isEditingPlan) {
    return (
      <div className="min-h-screen bg-background text-on-background">
        {demoMode && (
          <div className="bg-amber-400 text-black text-center py-1 text-[10px] font-black uppercase tracking-widest">
            DEMO
          </div>
        )}
        <Onboarding
          mode="edit-plan"
          initialProfile={activeProfile}
          onCancel={() => setIsEditingPlan(false)}
          onComplete={(p) => {
            updateProfile({ ...activeProfile, ...p, onboardingComplete: true });
            setIsEditingPlan(false);
            setCurrentView("profile");
          }}
        />
      </div>
    );
  }

  // Training days get more food, rest days a little less (weekly total stays the same). Never saved into the profile.
  const dayProfile = demoMode ? activeProfile : applyFuel(activeProfile);
  const updateDayProfile = (p: UserProfile) => updateProfile(stripFuel(p));

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <Dashboard
            profile={dayProfile}
            demoMode={demoMode}
            onUpdateProfile={updateDayProfile}
            onOpenSubscription={() => navigateToView("subscription")}
            onQuickFoodSearch={(query) => {
              setPendingFoodSearch(query);
              navigateToView("nutrition");
            }}
          />
        );
      case "nutrition":
        return (
          <Nutrition
            profile={dayProfile}
            onUpdateProfile={updateDayProfile}
            pendingSearchQuery={pendingFoodSearch}
            onConsumePendingSearch={() => setPendingFoodSearch(null)}
          />
        );
      case "scanner":
        return <Scanner profile={dayProfile} onUpdateProfile={updateDayProfile} />;
      case "recipes":
        return <Recipes profile={dayProfile} onUpdateProfile={updateDayProfile} />;
      case "exercises":
        return (
          <div className="relative pb-16">
            <FgzWorkout legacy={<FgzTrain 
              profile={activeProfile} 
              onUpdateProfile={updateProfile} 
              onUpgrade={() => navigateToView("subscription")} 
            />} />
            <div className="flex justify-center pb-8 pt-2">
              <button
                type="button"
                onClick={() => navigateToView("exercise-library" as any)}
                className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1.5 py-2 px-4 rounded-xl bg-surface-high border border-white/10"
              >
                <span>Exercise library</span>
              </button>
            </div>
          </div>
        );
      case "exercise-library":
        return <Exercises profile={activeProfile} onUpdateProfile={updateProfile} demoMode={demoMode} />;
      case "progress":
        return <Progress profile={activeProfile} onUpdateProfile={updateProfile} demoMode={demoMode} />;
      case "reports":
        return <Reports profile={activeProfile} onUpdateProfile={updateProfile} />;
      case "bio-intelligence":
        return <BioIntelligence profile={activeProfile} onUpdateProfile={updateProfile} />;
      case "ai-coach":
        return <AICoach profile={dayProfile} onUpdateProfile={updateDayProfile} />;
      case "macro-analytics":
        return <MacroAnalytics profile={activeProfile} onBack={() => navigateToView("nutrition")} />;
      case "feature-placeholder":
        return (
          <FeaturePlaceholder
            title={placeholderFeature?.title || "Feature Preview"}
            subtitle={placeholderFeature?.subtitle}
            onBack={() => navigateToView("subscription")}
          />
        );
      case "profile":
        return (
          <Profile
            profile={activeProfile}
            onUpdateProfile={updateProfile}
            onOpenSubscription={() => navigateToView("subscription")}
            demoMode={demoMode}
            onToggleDemoMode={handleToggleDemoMode}
            onEditPlan={() => setIsEditingPlan(true)}
          />
        );
      case "subscription":
        return (
          <Subscription
            onBack={() => navigateToView("dashboard")}
            onOpenFeature={({ view, title, subtitle }) => {
              if (view === "feature-placeholder") {
                setPlaceholderFeature({ title, subtitle });
                navigateToView("feature-placeholder");
              } else {
                navigateToView(view);
              }
            }}
            onComplete={(sub) => {
              updateProfile({ ...activeProfile, subscription: sub });
              navigateToView("profile");
            }}
            currentProfile={activeProfile}
          />
        );
      default:
        return (
          <Dashboard
            profile={dayProfile}
            demoMode={demoMode}
            onUpdateProfile={updateDayProfile}
            onOpenSubscription={() => navigateToView("subscription")}
            onQuickFoodSearch={(query) => {
              setPendingFoodSearch(query);
              navigateToView("nutrition");
            }}
          />
        );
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
        <div
          className="absolute inset-0 transition-all duration-1000 opacity-[0.35] grayscale-0"
          style={{
            backgroundImage: `url(${getBackgroundForView(currentView)})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(0.5px) brightness(0.7)",
          }}
        />
        <div className="bio-blob w-[600px] h-[600px] bg-primary/5 -top-48 -left-48" />
        <div className="bio-blob w-[500px] h-[500px] bg-accent/5 top-1/2 -right-48" />
        <div className="bio-blob w-[400px] h-[400px] bg-primary/5 bottom-0 left-1/3" />
        <svg className="absolute top-0 left-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <BioSyncToast />
      <TopAppBar profile={activeProfile} demoMode={demoMode} />
      <main className="pt-14 pb-20 relative min-h-screen">
        <Suspense fallback={null}>{renderView()}</Suspense>
      </main>
      {currentView !== "ai-coach" && (
        <button
          type="button"
          onClick={() => navigateToView("ai-coach")}
          aria-label="Open AI Coach"
          data-testid="floating-coach-btn"
          className="fixed right-4 bottom-20 z-50 w-12 h-12 rounded-full bg-surface-high/95 backdrop-blur-md border border-emerald-400/35 shadow-[0_8px_24px_rgba(14,116,144,0.45)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <CoachIcon className="w-7 h-7" />
        </button>
      )}
      <BottomNavBar currentView={currentView} setView={navigateToView} profile={activeProfile} />
    </div>
  );
}
