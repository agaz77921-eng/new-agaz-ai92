import React, { useEffect, useRef } from "react";
import { UserProfile } from "@/src/types";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import {
  User,
  Settings,
  Shield,
  LogOut,
  ChevronRight,
  Award,
  Activity,
  Camera,
  Crown,
  Zap,
  Flame,
  Target,
  Bookmark,
  Timer,
  SlidersHorizontal,
} from "lucide-react";
import { IMAGES, ICONS } from "@/src/constants";
import { auth, signOut } from "../lib/firebase";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { AppScaffold } from "@/src/components/AppScaffold";
import { triggerBioSyncToast } from "@/src/components/BioSyncToast";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import {
  BODY_TYPE_NOTE,
  BODY_TYPE_OPTIONS,
  BODY_TYPE_QUIZ_QUESTIONS,
  BodyTypeId,
  GOAL_DETAIL_OPTIONS,
  GoalDetailId,
  calcTargets,
  getRemainingKcal,
  getTodayEatenTotals,
  mapGoalDetailToLegacyGoal,
  resolveGoalDetail,
  scoreBodyTypeQuiz,
} from "@/src/lib/nutritionCalc";

import { ALL_RECIPES } from "@/src/constants/recipes";

interface ProfileProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onOpenSubscription?: () => void;
  demoMode?: boolean;
  onToggleDemoMode?: (enabled: boolean) => void;
  onEditPlan?: () => void;
}

const COMMON_CONDITIONS = [
  "Halal",
  "Diabetes",
  "Gluten-Free",
  "Vegan",
  "Vegetarian",
  "Keto",
  "Paleo",
  "Low-FODMAP",
  "Dairy-Free",
  "Nut-Free",
  "Shellfish-Free",
  "Hypertension",
];

export const Profile = ({
  profile,
  onUpdateProfile,
  onOpenSubscription,
  demoMode = false,
  onToggleDemoMode,
  onEditPlan,
}: ProfileProps) => {
  const user = auth.currentUser;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDemoActive = Boolean(demoMode || profile.isDemo);
  const todayEaten = getTodayEatenTotals(profile.mealLogs);
  const targetKcal = profile.dailyGoals.kcal;
  const remainingKcal = getRemainingKcal(targetKcal, todayEaten.kcal);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateProfile({
          ...profile,
          photoURL: base64String,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const [localAge, setLocalAge] = React.useState(profile.age?.toString() || "");
  const [localWeight, setLocalWeight] = React.useState(profile.weight?.toString() || "");
  const [localHeight, setLocalHeight] = React.useState(profile.height?.toString() || "");
  const [localGoalDetail, setLocalGoalDetail] = React.useState<GoalDetailId>(() =>
    resolveGoalDetail(profile)
  );
  const [localBodyType, setLocalBodyType] = React.useState(profile.bodyType || "none");
  const [localHealthIssues, setLocalHealthIssues] = React.useState(profile.healthIssues || "");
  const [localConditions, setLocalConditions] = React.useState<string[]>(profile.conditions || []);

  const [localProteinTarget, setLocalProteinTarget] = React.useState(
    profile.dailyGoals.protein.toString()
  );
  const [localCarbsTarget, setLocalCarbsTarget] = React.useState(
    profile.dailyGoals.carbs.toString()
  );
  const [localFatsTarget, setLocalFatsTarget] = React.useState(profile.dailyGoals.fats.toString());
  const [localKcalTarget, setLocalKcalTarget] = React.useState(profile.dailyGoals.kcal.toString());

  useEffect(() => {
    setLocalAge(profile.age?.toString() || "");
    setLocalWeight(profile.weight?.toString() || "");
    setLocalHeight(profile.height?.toString() || "");
    setLocalGoalDetail(resolveGoalDetail(profile));
    setLocalBodyType(profile.bodyType || "none");
    setLocalHealthIssues(profile.healthIssues || "");
    setLocalConditions(profile.conditions || []);
    setLocalProteinTarget(profile.dailyGoals.protein.toString());
    setLocalCarbsTarget(profile.dailyGoals.carbs.toString());
    setLocalFatsTarget(profile.dailyGoals.fats.toString());
    setLocalKcalTarget(profile.dailyGoals.kcal.toString());
  }, [profile]);

  const [showQuiz, setShowQuiz] = React.useState(false);
  const [quizStep, setQuizStep] = React.useState(0);
  const [quizScore, setQuizScore] = React.useState(0);
  const [quizResult, setQuizResult] = React.useState<BodyTypeId | null>(null);

  const computeTargetsForLocal = (overrides?: {
    goalDetail?: GoalDetailId;
    bodyType?: string;
    age?: number;
    weight?: number;
    height?: number;
  }) => {
    const nextGoalDetail = overrides?.goalDetail ?? localGoalDetail;
    const nextBodyType = overrides?.bodyType ?? localBodyType;
    return calcTargets({
      ...profile,
      age: overrides?.age ?? (parseInt(localAge, 10) || profile.age),
      weight: overrides?.weight ?? (parseFloat(localWeight) || profile.weight),
      height: overrides?.height ?? (parseFloat(localHeight) || profile.height),
      goalDetail: nextGoalDetail,
      goal: mapGoalDetailToLegacyGoal(nextGoalDetail),
      bodyType: nextBodyType || "none",
    });
  };

  const handleSelectGoalDetail = (nextGoalDetail: GoalDetailId) => {
    setLocalGoalDetail(nextGoalDetail);
    const plan = computeTargetsForLocal({ goalDetail: nextGoalDetail });
    setLocalProteinTarget(String(plan.protein));
    setLocalCarbsTarget(String(plan.carbs));
    setLocalFatsTarget(String(plan.fat));
    setLocalKcalTarget(String(plan.kcal));

    onUpdateProfile({
      ...profile,
      goalDetail: nextGoalDetail,
      goal: plan.mappedGoal,
      dailyGoals: {
        protein: plan.protein,
        carbs: plan.carbs,
        fats: plan.fat,
        kcal: plan.kcal,
      },
    });

    triggerBioSyncToast({
      title: "Goal updated",
      message: `Daily goal: ${plan.kcal} kcal (${plan.protein}g P | ${plan.carbs}g C | ${plan.fat}g F)`,
      type: "goal",
      haptic: "goal",
    });
  };

  const handleSelectBodyType = (nextBodyType: string) => {
    setLocalBodyType(nextBodyType);
    const plan = computeTargetsForLocal({ bodyType: nextBodyType });
    setLocalProteinTarget(String(plan.protein));
    setLocalCarbsTarget(String(plan.carbs));
    setLocalFatsTarget(String(plan.fat));
    setLocalKcalTarget(String(plan.kcal));
  };

  const handleQuizAnswer = (points: 0 | 1 | 2) => {
    const nextScore = quizScore + points;
    setQuizScore(nextScore);

    if (quizStep < BODY_TYPE_QUIZ_QUESTIONS.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setQuizResult(scoreBodyTypeQuiz(nextScore));
    }
  };

  const handleSaveMetrics = () => {
    const pTarget = parseInt(localProteinTarget, 10) || profile.dailyGoals.protein;
    const cTarget = parseInt(localCarbsTarget, 10) || profile.dailyGoals.carbs;
    const fTarget = parseInt(localFatsTarget, 10) || profile.dailyGoals.fats;
    const kTarget = parseInt(localKcalTarget, 10) || profile.dailyGoals.kcal;

    onUpdateProfile({
      ...profile,
      age: parseInt(localAge, 10) || profile.age,
      weight: parseFloat(localWeight) || profile.weight,
      height: parseFloat(localHeight) || profile.height,
      goalDetail: localGoalDetail,
      goal: mapGoalDetailToLegacyGoal(localGoalDetail),
      bodyType: localBodyType || "none",
      healthIssues: localHealthIssues,
      conditions: localConditions,
      dailyGoals: {
        protein: pTarget,
        carbs: cTarget,
        fats: fTarget,
        kcal: kTarget,
      },
    });

    triggerBioSyncToast({
      title: "Profile & goals saved",
      message: `Daily goal: ${kTarget} kcal (${pTarget}g P | ${cTarget}g C | ${fTarget}g F)`,
      type: "goal",
      haptic: "goal",
      details: "Your targets and profile details were updated.",
    });
  };

  const toggleCondition = (condition: string) => {
    setLocalConditions((prev) =>
      prev.includes(condition) ? prev.filter((c) => c !== condition) : [...prev, condition]
    );
  };

  const realMilestones = (profile.workouts?.length || 0) + (profile.mealLogs?.length || 0);
  const statsCards = [
    {
      label: "Logged Sessions",
      val: isDemoActive ? "12" : String(realMilestones),
      icon: Award,
      color: "text-primary",
    },
    {
      label: "Streak",
      val: isDemoActive ? "84%" : `${profile.performance?.streak || 0}d`,
      icon: Activity,
      color: "text-accent",
    },
    {
      label: "Age",
      val: profile.age?.toString() || "0",
      icon: User,
      color: "text-secondary",
    },
    {
      label: "Weight (kg)",
      val: profile.weight?.toString() || "0",
      icon: Activity,
      color: "text-primary",
    },
  ];

  return (
    <AppScaffold className="pb-40 relative">
      {/* Header */}
      <motion.section
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 pl-4 py-2"
      >
        <div className="flex flex-col md:flex-row items-center gap-6 min-w-0">
          <div className="relative group shrink-0">
            <div
              className="w-24 h-24 rounded-2xl bg-surface-high p-1 overflow-hidden transition-all cursor-pointer shadow-xl relative z-10 border border-white/10"
              onClick={triggerFileInput}
            >
              <div className="w-full h-full rounded-xl overflow-hidden">
                <ResponsiveImage
                  src={profile.photoURL || user?.photoURL || IMAGES.profile.user}
                  alt="Profile"
                  className="w-full h-full object-cover transition-all duration-700"
                  widths={[96, 192]}
                  sizes="96px"
                />
              </div>
              <div className="absolute inset-0 bg-primary/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <Camera size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              capture="user"
              className="hidden"
            />
          </div>

          <div className="text-center md:text-left min-w-0">
            <h1 className="text-[20px] font-semibold tracking-tight text-secondary truncate mb-1 not-italic">
              {profile.name || user?.displayName || "Profile"}
            </h1>
            {user?.email && (
              <div className="text-slate-400 font-medium text-[13px] truncate">{user.email}</div>
            )}
          </div>
        </div>

        <Button
          type="button"
          onClick={() => {
            if (onEditPlan) onEditPlan();
            else window.dispatchEvent(new CustomEvent("open-edit-plan"));
          }}
          className="px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 shrink-0 text-[15px]"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Edit plan</span>
        </Button>
      </motion.section>

      {/* Profile Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statsCards.map((stat) => (
          <Card
            key={stat.label}
            className="p-4 flex flex-col justify-between border border-white/10 shadow-xl rounded-3xl bg-surface min-h-[110px]"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/5 bg-surface-high">
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </div>
            <div>
              <p className={cn("text-[20px] font-bold tracking-tight leading-none mb-1 tabular-nums", stat.color)}>
                {stat.val}
              </p>
              <p className="text-[13px] font-medium text-slate-400">
                {stat.label}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Your progress link card */}
      <Card
        onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "progress" }))}
        data-testid="profile-your-progress"
        className="p-5 bg-surface-high border border-white/10 hover:border-primary/40 rounded-3xl cursor-pointer transition-all"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-left">
            <h2 className="text-[20px] font-semibold text-secondary not-italic">Your progress</h2>
            <p className="text-[13px] text-slate-400 not-italic">
              Weight graph, streak, and weekly summary
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-primary shrink-0" />
        </div>
      </Card>

      {/* Settings & Demo Mode Switch */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <div className="flex items-center gap-4 px-2">
          <h3 className="text-[20px] font-semibold text-slate-200 shrink-0 not-italic">
            Settings
          </h3>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <Card className="p-6 bg-surface/80 backdrop-blur-xl border border-white/10 rounded-3xl space-y-6">
          {/* Demo Mode Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 text-left">
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white">Demo mode</span>
                {demoMode && (
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black uppercase tracking-wider">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Preview sample meals, workouts, and progress charts using demo data. Turn off anytime to return to your own data.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={demoMode}
              aria-label="Demo mode"
              data-testid="demo-mode-switch"
              onClick={() => onToggleDemoMode?.(!demoMode)}
              className={cn(
                "relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                demoMode ? "bg-amber-400" : "bg-slate-700"
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out",
                  demoMode ? "translate-x-6" : "translate-x-0"
                )}
              />
            </button>
          </div>

          <div className="h-px bg-white/10" />

          {/* Theme Toggle */}
          <ThemeToggle variant="full" />
        </Card>
      </motion.section>

      {/* Subscription Tier */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <div className="flex items-center gap-4 px-2">
          <h3 className="text-[20px] font-semibold text-slate-200 shrink-0 not-italic">
            Your plan
          </h3>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <Card className="p-6 md:p-8 bg-surface-high/40 border border-white/10 rounded-3xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center border",
                  profile.subscription?.plan === "PRO"
                    ? "bg-accent/10 border-accent/20 text-accent"
                    : "bg-surface-high border-white/10 text-slate-300"
                )}
              >
                {profile.subscription?.plan === "PRO" ? (
                  <Crown className="w-7 h-7" />
                ) : (
                  <Award className="w-7 h-7" />
                )}
              </div>
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <div>
                    <h4 className="text-[18px] font-semibold text-secondary not-italic">
                      {profile.subscription?.plan === "PRO"
                        ? "Elite plan"
                        : profile.subscription?.plan === "BASIC"
                        ? "Core plan"
                        : "Free plan"}
                    </h4>
                    <p className="text-[12px] text-slate-400 not-italic">
                      {profile.subscription?.plan === "PRO"
                        ? "Elite Performance Matrix"
                        : profile.subscription?.plan === "BASIC"
                        ? "Core Performance"
                        : "Base Matrix"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded text-[11px] font-bold self-start mt-1",
                      profile.subscription?.status === "ACTIVE"
                        ? "bg-primary/20 text-primary"
                        : "bg-white/10 text-slate-300"
                    )}
                  >
                    {profile.subscription?.status || "Free"}
                  </span>
                </div>
                <p className="text-[13px] text-slate-400 not-italic">
                  {profile.subscription?.expiryDate
                    ? `Active until ${new Date(profile.subscription.expiryDate).toLocaleDateString()}`
                    : "Upgrade in Google Play for more scans and coaching"}
                </p>
              </div>
            </div>

            <Button onClick={onOpenSubscription} size="lg" className="px-6 py-3.5 rounded-xl font-semibold text-[15px]">
              {profile.subscription?.plan === "PRO" ? "Manage plan" : "See plans"}
            </Button>
          </div>
        </Card>
      </motion.section>

      {/* Daily Nutrition Targets (Single Source) */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between gap-4 px-2">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">
            Daily Nutrition Plan
          </h3>
          <button
            type="button"
            onClick={() => {
              if (onEditPlan) onEditPlan();
              else window.dispatchEvent(new CustomEvent("open-edit-plan"));
            }}
            className="text-xs font-bold text-primary hover:underline"
          >
            Recalculate via Edit plan
          </button>
        </div>

        <Card className="p-6 md:p-8 bg-surface/50 border border-white/10 rounded-3xl space-y-6">
          <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/20 rounded-xl">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-primary uppercase tracking-wider">
                  Daily Target & Balance
                </p>
                <p className="text-sm font-bold text-white tabular-nums">
                  {targetKcal} kcal · {profile.dailyGoals.protein}g P · {profile.dailyGoals.carbs}g C ·{" "}
                  {profile.dailyGoals.fats}g F
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Remaining Today
              </span>
              <p
                data-testid="profile-remaining-kcal"
                className="text-xl font-black text-primary tabular-nums"
              >
                {remainingKcal} kcal
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-primary block">
              Goal
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {GOAL_DETAIL_OPTIONS.map((opt) => {
                const active = localGoalDetail === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectGoalDetail(opt.id)}
                    className={cn(
                      "p-3.5 rounded-2xl text-left transition-all border",
                      active
                        ? "bg-primary text-black border-primary shadow-lg"
                        : "bg-surface-high text-slate-200 border-white/10 hover:border-primary/40"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black">{opt.label}</span>
                      <span
                        className={cn(
                          "text-[11px] font-bold shrink-0",
                          active ? "text-black/80" : "text-primary"
                        )}
                      >
                        {opt.deltaLabel}
                      </span>
                    </div>
                    <p className={cn("text-xs mt-1", active ? "text-black/85" : "text-slate-400")}>
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Protein (g)", val: localProteinTarget, set: setLocalProteinTarget, icon: Zap, color: "text-primary" },
              { label: "Carbs (g)", val: localCarbsTarget, set: setLocalCarbsTarget, icon: Activity, color: "text-accent" },
              { label: "Fats (g)", val: localFatsTarget, set: setLocalFatsTarget, icon: Crown, color: "text-secondary" },
              { label: "Calories (kcal)", val: localKcalTarget, set: setLocalKcalTarget, icon: Flame, color: "text-primary" },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center gap-1.5 px-1">
                  <item.icon className={cn("w-3.5 h-3.5", item.color)} />
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </label>
                </div>
                <input
                  type="number"
                  value={item.val}
                  onChange={(e) => item.set(e.target.value)}
                  className="w-full bg-surface-high border border-white/10 rounded-2xl p-3.5 text-secondary font-black text-lg outline-none focus:ring-1 focus:ring-primary/40 text-center tabular-nums"
                />
              </div>
            ))}
          </div>
        </Card>
      </motion.section>

      {/* Body & Diet Details */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <div className="flex items-center gap-4 px-2">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 shrink-0">
            Body & Diet Details
          </h3>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <Card className="p-6 md:p-8 bg-surface/50 border border-white/10 rounded-3xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">
                Age
              </label>
              <input
                type="number"
                value={localAge}
                onChange={(e) => setLocalAge(e.target.value)}
                className="w-full bg-surface-high border border-white/10 rounded-2xl p-3.5 text-secondary font-black text-lg outline-none tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={localWeight}
                onChange={(e) => setLocalWeight(e.target.value)}
                className="w-full bg-surface-high border border-white/10 rounded-2xl p-3.5 text-secondary font-black text-lg outline-none tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">
                Height (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={localHeight}
                onChange={(e) => setLocalHeight(e.target.value)}
                className="w-full bg-surface-high border border-white/10 rounded-2xl p-3.5 text-secondary font-black text-lg outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold uppercase tracking-wider text-primary">
                Body Type
              </label>
              <div className="flex items-center gap-3">
                {!showQuiz && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuiz(true);
                      setQuizStep(0);
                      setQuizScore(0);
                      setQuizResult(null);
                    }}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Not sure - help me pick
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuiz(false);
                    setQuizResult(null);
                    handleSelectBodyType("none");
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-white underline"
                >
                  Skip
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {showQuiz ? (
                quizResult ? (
                  <motion.div
                    key="quiz-result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-surface-high p-5 rounded-2xl border border-primary/40 space-y-3"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                        Quiz result
                      </span>
                      <h4 className="text-base font-black text-white">{quizResult}</h4>
                      <p className="text-xs text-slate-300">
                        {BODY_TYPE_OPTIONS.find((b) => b.id === quizResult)?.desc}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        onClick={() => {
                          handleSelectBodyType(quizResult);
                          setShowQuiz(false);
                          setQuizResult(null);
                        }}
                        className="px-4 py-2 bg-primary text-black font-black rounded-xl text-xs"
                      >
                        Accept {quizResult}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizStep(0);
                          setQuizScore(0);
                          setQuizResult(null);
                        }}
                        className="px-3 py-2 text-xs font-bold text-slate-300 hover:text-white"
                      >
                        Retake quiz
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="quiz"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-surface-high p-5 rounded-2xl border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-bold">Question {quizStep + 1} of 4</span>
                      <button
                        type="button"
                        onClick={() => setShowQuiz(false)}
                        className="text-primary font-bold hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-white leading-snug break-words">
                        {BODY_TYPE_QUIZ_QUESTIONS[quizStep].question}
                      </h4>
                      {BODY_TYPE_QUIZ_QUESTIONS[quizStep].helper && (
                        <p className="text-xs text-slate-400 leading-snug break-words">
                          {BODY_TYPE_QUIZ_QUESTIONS[quizStep].helper}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {BODY_TYPE_QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleQuizAnswer(opt.points)}
                          className="group p-3 bg-background border border-white/10 rounded-xl text-left text-xs font-bold text-slate-200 hover:bg-primary hover:text-black transition-all"
                        >
                          <div className="leading-snug">{opt.label}</div>
                          {opt.desc && (
                            <div className="text-[11px] font-normal text-slate-400 group-hover:text-black/75 mt-0.5 leading-snug break-words">
                              {opt.desc}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {BODY_TYPE_OPTIONS.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleSelectBodyType(type.id)}
                      className={cn(
                        "p-4 rounded-2xl text-left transition-all border",
                        localBodyType === type.id
                          ? "bg-primary text-black border-primary shadow-lg"
                          : "bg-surface-high text-slate-300 border-white/10 hover:bg-surface-highest"
                      )}
                    >
                      <h4 className="text-sm font-black">{type.label}</h4>
                      <p className={cn("text-xs mt-1", localBodyType === type.id ? "text-black/80" : "text-slate-400")}>
                        {type.desc}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <p className="text-xs text-slate-400 leading-relaxed">{BODY_TYPE_NOTE}</p>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-primary block">
              Diet Preferences & Restrictions
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_CONDITIONS.map((condition) => (
                <button
                  key={condition}
                  type="button"
                  onClick={() => toggleCondition(condition)}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-all border",
                    localConditions.includes(condition)
                      ? "bg-primary text-black border-primary"
                      : "bg-surface-high text-slate-300 border-white/10 hover:bg-surface-highest"
                  )}
                >
                  {condition}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-5">
            <label className="text-xs font-bold uppercase tracking-wider text-primary block">
              Health Notes
            </label>
            <textarea
              placeholder="Anything else about injuries, allergies, or health goals?"
              value={localHealthIssues}
              onChange={(e) => setLocalHealthIssues(e.target.value)}
              className="w-full bg-surface-high border border-white/10 rounded-2xl p-4 text-secondary font-medium text-sm outline-none focus:ring-1 focus:ring-primary/50 min-h-[110px] resize-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              onClick={handleSaveMetrics}
              className="px-8 py-4 bg-primary text-black font-black rounded-2xl shadow-xl shadow-primary/20"
            >
              Save Changes
            </Button>
          </div>
        </Card>
      </motion.section>

      {/* Saved Recipes */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <div className="flex justify-between items-baseline px-2">
          <div>
            <h3 className="text-[20px] font-semibold text-slate-200 not-italic">
              Saved meals
            </h3>
            <p className="text-[12px] text-slate-400 not-italic">Protocols</p>
          </div>
          <span className="text-[13px] font-semibold text-primary">
            {profile.savedRecipes?.length || 0} saved
          </span>
        </div>

        {profile.savedRecipes && profile.savedRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.savedRecipes.map((recipeId) => {
              const recipe = ALL_RECIPES.find((r) => r.id === recipeId);
              if (!recipe) return null;
              return (
                <Card
                  key={recipe.id}
                  onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "recipes" }))}
                  className="bg-surface border border-white/10 p-4 flex items-center gap-4 hover:bg-surface-high transition-all cursor-pointer rounded-3xl"
                >
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-white/10">
                    <img src={recipe.img} className="w-full h-full object-cover" alt={recipe.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-primary text-[13px] font-semibold">
                      <Bookmark className="w-3 h-3 fill-current" />
                      <span>{recipe.tag}</span>
                    </div>
                    <h4 className="text-[15px] font-semibold text-secondary truncate not-italic">{recipe.title}</h4>
                    <div className="flex items-center gap-3 mt-1 text-[13px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3" /> {recipe.kcal} kcal
                      </span>
                      <span className="flex items-center gap-1">
                        <Timer className="w-3 h-3" /> {recipe.time}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-8 border border-dashed border-white/10 rounded-3xl bg-surface/40 flex flex-col items-center justify-center text-center space-y-3">
            <Bookmark className="w-8 h-8 text-slate-500" />
            <p className="text-[15px] font-medium text-slate-300">No saved meals yet.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "recipes" }))}
              className="border-white/15 text-primary text-[13px]"
            >
              Browse recipes
            </Button>
          </Card>
        )}
      </motion.section>

      <div className="pt-6 space-y-4">
        <Button
          variant="ghost"
          size="xl"
          className="w-full py-5 flex gap-3 text-red-400 hover:text-white hover:bg-red-500/80 rounded-3xl bg-red-500/10"
          onClick={() => signOut()}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-semibold text-[15px]">Sign out</span>
        </Button>

        <p className="text-center text-[13px] text-slate-400 not-italic">
          FittGenZ v1.2
        </p>
      </div>
    </AppScaffold>
  );
};
