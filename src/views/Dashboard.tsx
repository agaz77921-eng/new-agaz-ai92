import React, { useState } from "react";
import { UserProfile } from "@/src/types";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import {
  Activity,
  Flame,
  Clock,
  Sprout,
  Crown,
  ArrowRight,
  Camera,
  Utensils,
  Dna,
  Shield,
  Zap,
  Brain,
  Footprints,
  Dumbbell,
  Search,
} from "lucide-react";
import { ICONS } from "@/src/constants";
import { AICoach } from "@/src/components/AICoach";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { CircularMacronutrients } from "@/src/components/CircularMacronutrients";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { AppScaffold } from "@/src/components/AppScaffold";
import { DEMO_TRAINING_SESSIONS } from "@/src/data/demoProfile";
import { getRemainingKcal, getTodayEatenTotals, getTodayMealLogs } from "@/src/lib/nutritionCalc";

const Tooltip = ({ children, content }: { children: React.ReactNode; content: string }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div
      className="relative inline-block w-full"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
            className="absolute bottom-full left-1/2 mb-3 px-4 py-2 bg-surface-high border border-white/10 rounded-2xl shadow-2xl z-[100] w-56 text-center pointer-events-none backdrop-blur-xl"
          >
            <p className="text-[10px] font-black text-slate-300 lowercase italic leading-relaxed tracking-tight">
              {content}
            </p>
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-surface-high border-r border-b border-white/10 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface DashboardProps {
  profile: UserProfile;
  demoMode?: boolean;
  onUpdateProfile?: (p: UserProfile) => void;
  onOpenSubscription?: () => void;
  onQuickFoodSearch?: (query: string) => void;
}

const ONE_TAP_MEAL_EXAMPLES = [
  "2 roti + daal",
  "Chai + paratha",
  "1 plate chicken biryani",
];

export const Dashboard = ({
  profile,
  demoMode = false,
  onUpdateProfile,
  onOpenSubscription,
  onQuickFoodSearch,
}: DashboardProps) => {
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [showStepInput, setShowStepInput] = useState(false);
  const [stepsInput, setStepsInput] = useState<string>("");

  const isDemoActive = Boolean(demoMode || profile.isDemo);
  const perf = profile.performance || { steps: 0, caloriesBurned: 0, streak: 0 };

  const todayLogs = getTodayMealLogs(profile.mealLogs);
  const todayEaten = getTodayEatenTotals(profile.mealLogs);
  const targetKcal = profile.dailyGoals.kcal;
  const remainingKcal = getRemainingKcal(targetKcal, todayEaten.kcal);
  const kcalPct = targetKcal > 0 ? Math.min(100, Math.round((todayEaten.kcal / targetKcal) * 100)) : 0;

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (kcalPct / 100) * ringCircumference;

  const hasMealsToday = todayLogs.length > 0;
  const hasAnyMealsEver = (profile.mealLogs || []).length > 0;
  const hasActivity = isDemoActive || perf.steps > 0 || (profile.workouts || []).length > 0 || Boolean(profile.stepsConnected);

  const handleSaveSteps = () => {
    const parsed = Math.max(0, parseInt(stepsInput, 10) || 0);
    if (onUpdateProfile) {
      onUpdateProfile({
        ...profile,
        stepsConnected: true,
        performance: {
          ...perf,
          steps: parsed,
        },
      });
    }
    setShowStepInput(false);
  };

  const triggerExampleSearch = (query: string) => {
    if (onQuickFoodSearch) {
      onQuickFoodSearch(query);
    } else {
      window.dispatchEvent(new CustomEvent("trigger-food-search", { detail: query }));
    }
  };

  return (
    <AppScaffold className="pb-40 relative">
      {/* Dynamic Background Mesh & Bio-Motifs */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.12] transition-opacity duration-1000">
          <img
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2000&auto=format&fit=crop"
            className="w-full h-full object-cover brightness-[0.5]"
            alt="dashboard-bg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/15 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/15 blur-[120px] rounded-full" />
        <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="0" cy="0" r="1" fill="currentColor" fillOpacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Welcome Header & Daily Calorie Ring */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-2 mb-8 text-center md:text-left"
      >
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-[20px] font-semibold text-secondary tracking-tight leading-snug not-italic">
            Salam <span className="text-primary">{profile.name?.trim() || "Friend"}</span>
          </h1>
          <p className="text-[15px] text-slate-300 font-normal max-w-sm not-italic">
            {hasMealsToday
              ? `${remainingKcal} kcal remaining for today.`
              : "Track your meals, macros, and workouts in one place."}
          </p>
        </div>

        {/* Single-Source Calorie Ring Summary */}
        <Card className="p-4 md:p-5 bg-surface-high border border-white/10 rounded-3xl flex items-center gap-5 shrink-0 mx-auto md:mx-0">
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            <svg width="112" height="112" className="transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="transparent"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="transparent"
                stroke="currentColor"
                className="text-primary transition-all duration-500"
                strokeWidth="8"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                data-testid="home-eaten-kcal"
                className="text-xl font-black text-white tabular-nums leading-none"
              >
                {Math.round(todayEaten.kcal)}
              </span>
              <span className="text-[10px] font-bold text-slate-400 tabular-nums mt-0.5">
                of {targetKcal}
              </span>
            </div>
          </div>

          <div className="text-left space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Remaining
            </span>
            <div
              data-testid="home-remaining-kcal"
              className="text-2xl font-black text-primary tabular-nums leading-none"
            >
              {remainingKcal} <span className="text-xs font-bold text-slate-300">kcal</span>
            </div>
            <div className="text-[11px] font-bold text-slate-400 tabular-nums">
              Target: {targetKcal} kcal{(profile as any)._fuel ? ((profile as any)._fuel.train ? " · Training day" : " · Rest day") : ""}
            </div>
          </div>
        </Card>
      </motion.div>

      <AICoach isOpen={isCoachOpen} onClose={() => setIsCoachOpen(false)} profile={profile} />

      {/* Empty State: Scan Your First Meal Card (when no meals logged yet today) */}
      {!hasMealsToday && (
        <Card className="p-6 md:p-8 bg-surface-high border border-primary/25 rounded-3xl mb-8 space-y-5 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1 text-left">
              <h2 className="text-[20px] font-semibold text-white tracking-tight not-italic">
                Scan your first meal
              </h2>
              <p className="text-[15px] text-slate-300 not-italic">
                Snap a photo of your plate or tap a common meal below to calculate calories, macros, and %DV.
              </p>
            </div>
            <Button
              type="button"
              size="lg"
              onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "scanner" }))}
              className="px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 shrink-0 text-[15px] not-italic"
            >
              <Camera className="w-5 h-5" />
              <span>Scan food</span>
            </Button>
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-medium text-slate-400 block text-left">
              Try a one-tap example:
            </span>
            <div className="flex flex-wrap gap-2.5">
              {ONE_TAP_MEAL_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => triggerExampleSearch(example)}
                  className="px-4 py-2.5 rounded-xl bg-background border border-white/10 hover:border-primary/50 hover:bg-primary/10 text-[13px] font-medium text-white transition-all flex items-center gap-2 min-h-[44px]"
                >
                  <Search className="w-3.5 h-3.5 text-primary" />
                  <span>{example}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Your progress card (1-tap access to Progress screen) */}
      <Card
        onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "progress" }))}
        data-testid="home-your-progress"
        className="p-5 bg-surface-high border border-white/10 hover:border-primary/40 rounded-3xl mb-6 cursor-pointer transition-all"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1 text-left">
            <h2 className="text-[20px] font-semibold text-secondary tracking-tight not-italic">
              Your progress
            </h2>
            <p className="text-[13px] text-slate-400 not-italic">
              Weight graph, {perf.streak || 0}-day streak, and weekly summary
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <ArrowRight className="w-5 h-5" />
          </div>
        </div>
      </Card>

      {/* Upgrade Card */}
      {profile.subscription?.plan !== "PRO" && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 px-1"
        >
          <Card
            onClick={() => {
              if (onOpenSubscription) {
                onOpenSubscription();
              } else {
                window.dispatchEvent(new CustomEvent("change-view", { detail: "subscription" }));
              }
            }}
            className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-3xl border-none shadow-2xl shadow-emerald-900/30 relative overflow-hidden group cursor-pointer"
          >
            <div className="flex items-center justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-0.5 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[18px] font-semibold text-white leading-snug not-italic">
                      Upgrade
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#FF6B6B] text-white text-[11px] font-bold">
                      Pro
                    </span>
                  </div>
                  <p className="text-[12px] text-white/75 not-italic">Pro Matrix</p>
                  <p className="text-[13px] text-white/95 pt-0.5 not-italic">
                    Lab report reader, unlimited AI scans
                  </p>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white shrink-0 group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Activities / Active Training Grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-semibold text-secondary tracking-tight not-italic">Activities</h2>
          <div className="px-3.5 py-1 bg-primary/10 text-primary text-[13px] font-semibold rounded-full border border-primary/20 tabular-nums">
            {perf.streak} day streak
          </div>
        </div>

        {!hasActivity ? (
          <Card className="p-6 md:p-8 bg-surface-high border border-white/10 rounded-3xl text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Footprints className="w-6 h-6" />
            </div>
            <p className="text-[15px] font-medium text-white not-italic">
              No activity yet. Connect steps or start a workout.
            </p>
            {showStepInput && (
              <div className="max-w-xs mx-auto flex items-center gap-2 pt-1">
                <input
                  type="number"
                  placeholder="Today's steps"
                  value={stepsInput}
                  onChange={(e) => setStepsInput(e.target.value)}
                  className="flex-1 bg-background border border-white/10 rounded-xl px-3 py-2 text-[15px] font-medium text-white outline-none focus:border-primary"
                />
                <Button type="button" size="sm" onClick={handleSaveSteps}>
                  Save
                </Button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowStepInput((v) => !v)}
                className="rounded-xl border-white/15 text-white hover:border-primary min-h-[44px] text-[13px]"
              >
                <Footprints className="w-4 h-4 mr-2 text-primary" />
                Connect steps
              </Button>
              <Button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "exercises" }))}
                className="rounded-xl min-h-[44px] text-[13px]"
              >
                <Dumbbell className="w-4 h-4 mr-2" />
                Start a workout
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <Tooltip content="Cumulative daily steps synced to your profile.">
              <Card
                className="wellness-card border-none bg-primary text-black p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-3xl relative overflow-hidden shadow-[0_0_30px_rgba(0,255,148,0.2)] cursor-pointer w-full text-left"
                onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "progress" }))}
              >
                <Activity size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 relative z-10" />
                <div className="relative z-10">
                  <p className="text-[20px] font-bold leading-none tabular-nums not-italic">
                    {perf.steps.toLocaleString()}
                  </p>
                  <p className="text-[13px] font-medium opacity-85 mt-1.5 not-italic">
                    Steps
                  </p>
                </div>
              </Card>
            </Tooltip>

            <Tooltip content="Snap a food photo for instant calorie & macro logging.">
              <Card
                className="wellness-card border-none bg-surface-high text-white p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-3xl relative overflow-hidden cursor-pointer w-full text-left border-2 border-primary/20"
                onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "scanner" }))}
              >
                <div className="relative z-10 flex justify-between items-start">
                  <Camera size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div className="relative z-10">
                  <p className="text-[18px] font-semibold leading-tight text-white group-hover:text-primary transition-colors not-italic">
                    Scan food
                  </p>
                  <p className="text-[12px] text-slate-400 mt-1 not-italic">
                    Bio-Scan
                  </p>
                </div>
              </Card>
            </Tooltip>

            <Tooltip content="Calories burned from logged workouts today.">
              <Card
                className="wellness-card border-none bg-surface-high text-white p-4 md:p-6 flex flex-col justify-between h-36 md:h-44 group rounded-3xl relative overflow-hidden cursor-pointer w-full text-left"
                onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "exercises" }))}
              >
                <Flame size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-secondary relative z-10" />
                <div className="relative z-10">
                  <p className="text-[20px] font-bold leading-none text-secondary tabular-nums not-italic">
                    {perf.caloriesBurned.toLocaleString()}
                  </p>
                  <p className="text-[13px] font-medium text-slate-300 mt-1.5 not-italic">
                    Calories burned
                  </p>
                </div>
              </Card>
            </Tooltip>
          </div>
        )}
      </motion.section>

      {/* Vitamins & Minerals Quick Access */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <Card
          className="p-5 md:p-8 bg-surface border border-white/5 rounded-3xl relative overflow-hidden group cursor-pointer hover:bg-surface-high transition-all"
          onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "bio-intelligence" }))}
        >
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 relative z-10">
            <div className="w-14 h-14 md:w-16 md:h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary relative shrink-0">
              <Dna className="w-7 h-7 md:w-8 md:h-8" />
            </div>

            <div className="flex-1 text-center md:text-left min-w-0 space-y-1">
              <h3 className="text-[20px] font-semibold text-secondary leading-snug not-italic">
                Vitamins & minerals
              </h3>
              <p className="text-[12px] text-slate-400 not-italic">
                Micronutrient Matrix
              </p>
              <p className="text-[15px] text-slate-300 max-w-lg leading-relaxed pt-1 not-italic">
                Personalized vitamin & mineral targets calibrated to your {profile.dietPreferences?.join(", ") || "daily"} preferences and measurements.
              </p>
            </div>

            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary flex items-center justify-center text-black shadow-xl hover:scale-105 active:scale-95 transition-all shrink-0">
              <ArrowRight size={ICONS.standard} className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Training Sessions (Demo sessions ONLY in Demo Mode, real workouts otherwise) */}
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <h2 className="text-[20px] font-semibold text-secondary tracking-tight not-italic">
            {isDemoActive ? "Active training sessions" : "Recent workouts"}
          </h2>

          {isDemoActive ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DEMO_TRAINING_SESSIONS.map((session, i) => (
                <Card
                  key={i}
                  onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "exercises" }))}
                  className="wellness-card group bg-surface p-5 relative overflow-hidden rounded-3xl border border-white/5 cursor-pointer"
                >
                  <div className="relative z-10 space-y-4">
                    <div>
                      <h4 className="text-[16px] font-semibold text-secondary truncate not-italic">{session.title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-[13px] text-slate-400">
                        <span className="text-primary font-semibold">{session.type}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {session.time}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[13px] font-medium text-slate-300 mb-1.5">
                        <span>Progress</span>
                        <span className="text-primary">{session.progress}%</span>
                      </div>
                      <div className="w-full bg-background h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-primary h-full rounded-full"
                          style={{ width: `${session.progress}%` }}
                        />
                      </div>
                    </div>
                    <Button size="sm" className="w-full rounded-xl font-semibold bg-primary text-black text-[13px]">
                      Resume
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (profile.workouts || []).length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {(profile.workouts || []).slice(-3).reverse().map((w) => (
                <Card
                  key={w.id}
                  onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "exercises" }))}
                  className="p-4 bg-surface border border-white/10 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-surface-high"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-semibold text-white truncate not-italic">{w.name}</h4>
                      <p className="text-[13px] text-slate-400 not-italic">
                        {w.type} · {w.duration} min · {w.intensity}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6 bg-surface border border-white/10 rounded-3xl space-y-3 text-left">
              <p className="text-[15px] font-medium text-slate-300 not-italic">
                No activity yet. Connect steps or start a workout.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setShowStepInput(true)}
                  className="rounded-xl border-white/15 text-white text-[13px]"
                >
                  Connect steps
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "exercises" }))}
                  className="rounded-xl text-[13px]"
                >
                  Start a workout
                </Button>
              </div>
            </Card>
          )}
        </motion.section>

        {/* Today's calories */}
        <motion.section
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <h2 className="text-[20px] font-semibold text-secondary tracking-tight not-italic">Today's calories</h2>
          <Card className="wellness-card bg-surface p-6 md:p-8 relative overflow-hidden rounded-3xl">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h4 className="text-[17px] font-semibold text-secondary not-italic">Macros breakdown</h4>
                <p className="text-[13px] text-slate-400 not-italic">Daily target: {targetKcal} kcal</p>
              </div>
              <div className="p-2 md:p-3 bg-accent/10 border border-accent/20 rounded-xl shrink-0">
                <Sprout size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6 text-accent" />
              </div>
            </div>
            <div className="space-y-6">
              <CircularMacronutrients profile={profile} />

              <div
                className="flex items-center gap-4 p-4 bg-surface-high/50 rounded-2xl border border-white/5 cursor-pointer hover:bg-surface-highest transition-all duration-300"
                onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "nutrition" }))}
              >
                <div className="w-8 h-8 md:w-10 md:h-10 bg-surface rounded-xl border border-white/5 flex items-center justify-center shrink-0">
                  <Utensils size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-slate-400 mb-0.5 not-italic">
                    Recent meal
                  </p>
                  <p className="text-[15px] font-semibold text-secondary truncate not-italic">
                    {profile.mealLogs?.length
                      ? profile.mealLogs[profile.mealLogs.length - 1].name
                      : "Nothing logged today yet"}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.section>
      </div>

      {/* AI Coach Engagement Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="pt-2"
      >
        <Card
          className="p-1 border border-white/5 cursor-pointer relative overflow-hidden bg-surface rounded-3xl"
          onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "ai-coach" }))}
        >
          <div className="wellness-card bg-transparent border-none flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 relative z-10">
            <div className="w-12 h-12 md:w-14 md:h-14 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary shrink-0">
              <Brain size={ICONS.hero} className="w-6 h-6 md:w-8 md:h-8" />
            </div>

            <div className="flex-1 text-center md:text-left space-y-1.5 min-w-0">
              <div className="flex items-center justify-center md:justify-start gap-2.5">
                <h3 className="text-[20px] font-semibold text-secondary leading-none not-italic">
                  AI Coach
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online
                </span>
              </div>
              <p className="text-[15px] text-slate-300 font-normal leading-relaxed not-italic">
                {hasAnyMealsEver
                  ? "Ready to review your meals, macros, and recovery plan."
                  : "Log your first meal and I will review it."}
              </p>
            </div>

            <Button
              size="lg"
              className="w-full md:w-40 py-3 md:py-4 rounded-xl font-semibold bg-primary text-black text-[15px] not-italic"
            >
              Ask coach
            </Button>
          </div>
        </Card>
      </motion.section>
    </AppScaffold>
  );
};
