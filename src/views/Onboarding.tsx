import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/src/components/Button";
import { Goal, UserProfile } from "@/src/types";
import { Logo } from "@/src/components/Logo";
import { triggerHaptic } from "@/src/lib/haptics";
import {
  BODY_TYPE_NOTE,
  BODY_TYPE_OPTIONS,
  BODY_TYPE_QUIZ_QUESTIONS,
  BodyTypeId,
  GOAL_DETAIL_OPTIONS,
  GoalDetailId,
  calcTargets,
  cmToFtIn,
  ftInToCm,
  kgToLb,
  lbToKg,
  mapGoalDetailToLegacyGoal,
  resolveGoalDetail,
  scoreBodyTypeQuiz,
} from "@/src/lib/nutritionCalc";
import { cn } from "@/src/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Heart,
  Shield,
  Sparkles,
  User,
} from "lucide-react";

interface OnboardingProps {
  onComplete: (profile: Omit<UserProfile, "onboardingComplete">) => void;
  mode?: "onboarding" | "edit-plan";
  initialProfile?: UserProfile | null;
  onCancel?: () => void;
}

const DIET_OPTIONS = [
  "Halal",
  "Vegetarian",
  "Vegan",
  "Diabetes",
  "Hypertension",
  "Gluten-free",
  "Dairy-free",
  "Nut-free",
  "Shellfish-free",
  "Keto",
  "Paleo",
  "Low-FODMAP",
] as const;

const HEALTH_OPTIONS = [
  "Diabetes",
  "High BP",
  "PCOS",
  "Thyroid",
  "High cholesterol",
  "Gout",
  "Knee/back injury",
  "Pregnancy",
  "Food allergy",
  "None",
] as const;

const ACTIVITY_OPTIONS: {
  id: UserProfile["activityLevel"];
  label: string;
  multiplier: string;
  desc: string;
}[] = [
  { id: "SEDENTARY", label: "Sedentary", multiplier: "1.2", desc: "Desk job, little or no structured exercise" },
  { id: "LIGHT", label: "Light", multiplier: "1.375", desc: "Light exercise or sports 1–3 days a week" },
  { id: "MODERATE", label: "Moderate", multiplier: "1.55", desc: "Moderate workouts 3–5 days a week" },
  { id: "VERY_ACTIVE", label: "Very active", multiplier: "1.725", desc: "Hard training or physical work 6–7 days a week" },
];

export const Onboarding = ({
  onComplete,
  mode = "onboarding",
  initialProfile,
  onCancel,
}: OnboardingProps) => {
  const isEditMode = mode === "edit-plan";

  // Steps: 0=Name, 1=Sex, 2=Stats, 3=Activity, 4=Goal, 5=Diet, 6=Health, 7=BodyType, 8=PlanSummary
  const [step, setStep] = useState<number>(isEditMode ? 2 : 0);

  const [name, setName] = useState<string>(initialProfile?.name || "");
  const [nameError, setNameError] = useState<string>("");

  const [sex, setSex] = useState<"male" | "female">(initialProfile?.sex || "male");

  const [age, setAge] = useState<string>(
    initialProfile?.age ? String(initialProfile.age) : "24"
  );

  // Height unit handling
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const initialCm = initialProfile?.height || 175;
  const [heightCmInput, setHeightCmInput] = useState<string>(String(initialCm));
  const initialFtIn = cmToFtIn(initialCm);
  const [heightFtInput, setHeightFtInput] = useState<string>(String(initialFtIn.ft));
  const [heightInInput, setHeightInInput] = useState<string>(String(initialFtIn.inches));

  // Weight unit handling
  const [weightUnit, setWeightUnit] = useState<"kg" | "lb">("kg");
  const initialKg = initialProfile?.weight || 70;
  const [weightInput, setWeightInput] = useState<string>(String(initialKg));
  const [statsError, setStatsError] = useState<string>("");

  const normalizedActivity: UserProfile["activityLevel"] =
    initialProfile?.activityLevel === "ATHLETIC" || initialProfile?.activityLevel === "ELITE"
      ? "VERY_ACTIVE"
      : initialProfile?.activityLevel || "MODERATE";
  const [activityLevel, setActivityLevel] = useState<UserProfile["activityLevel"]>(normalizedActivity);

  const [goalDetail, setGoalDetail] = useState<GoalDetailId>(() =>
    resolveGoalDetail(initialProfile || {})
  );
  const goal: Goal = mapGoalDetailToLegacyGoal(goalDetail);

  const [dietPreferences, setDietPreferences] = useState<string[]>(
    initialProfile?.dietPreferences && initialProfile.dietPreferences.length > 0
      ? initialProfile.dietPreferences
      : ["Halal"]
  );

  const [healthConditions, setHealthConditions] = useState<string[]>(
    initialProfile?.healthConditions || []
  );
  const [healthIssues, setHealthIssues] = useState<string>(initialProfile?.healthIssues || "");
  const [bodyType, setBodyType] = useState<string>(initialProfile?.bodyType || "");
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizResult, setQuizResult] = useState<BodyTypeId | null>(null);
  const [showCalcDetails, setShowCalcDetails] = useState(false);

  const resolvedWeightKg = useMemo(() => {
    const val = parseFloat(weightInput);
    if (isNaN(val) || val <= 0) return 70;
    return weightUnit === "lb" ? lbToKg(val) : val;
  }, [weightInput, weightUnit]);

  const resolvedHeightCm = useMemo(() => {
    if (heightUnit === "cm") {
      const val = parseFloat(heightCmInput);
      return isNaN(val) || val <= 0 ? 175 : val;
    }
    const ft = parseFloat(heightFtInput) || 0;
    const inches = parseFloat(heightInInput) || 0;
    const cm = ftInToCm(ft, inches);
    return cm > 0 ? cm : 175;
  }, [heightUnit, heightCmInput, heightFtInput, heightInInput]);

  const resolvedAge = useMemo(() => {
    const val = parseInt(age, 10);
    return isNaN(val) || val <= 0 ? 24 : val;
  }, [age]);

  const calculatedPlan = useMemo(() => {
    return calcTargets({
      sex,
      age: resolvedAge,
      heightCm: resolvedHeightCm,
      weightKg: resolvedWeightKg,
      activityLevel,
      goal,
      goalDetail,
      bodyType: bodyType || "none",
    });
  }, [sex, resolvedAge, resolvedHeightCm, resolvedWeightKg, activityLevel, goal, goalDetail, bodyType]);

  const handleHeightUnitSwitch = (unit: "cm" | "ft") => {
    if (unit === heightUnit) return;
    if (unit === "ft") {
      const cm = parseFloat(heightCmInput) || 175;
      const { ft, inches } = cmToFtIn(cm);
      setHeightFtInput(String(ft));
      setHeightInInput(String(inches));
    } else {
      const ft = parseFloat(heightFtInput) || 5;
      const inches = parseFloat(heightInInput) || 9;
      setHeightCmInput(String(Math.round(ftInToCm(ft, inches))));
    }
    setHeightUnit(unit);
  };

  const handleWeightUnitSwitch = (unit: "kg" | "lb") => {
    if (unit === weightUnit) return;
    const current = parseFloat(weightInput) || 70;
    if (unit === "lb") {
      setWeightInput(String(kgToLb(current)));
    } else {
      setWeightInput(String(lbToKg(current)));
    }
    setWeightUnit(unit);
  };

  const toggleDiet = (item: string) => {
    triggerHaptic("light");
    setDietPreferences((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  const toggleHealth = (item: string) => {
    triggerHaptic("light");
    if (item === "None") {
      setHealthConditions((prev) => (prev.includes("None") ? [] : ["None"]));
      return;
    }
    setHealthConditions((prev) => {
      const withoutNone = prev.filter((c) => c !== "None");
      return withoutNone.includes(item)
        ? withoutNone.filter((c) => c !== item)
        : [...withoutNone, item];
    });
  };

  const handleQuizAnswer = (points: 0 | 1 | 2) => {
    triggerHaptic("light");
    const nextScore = quizScore + points;
    setQuizScore(nextScore);
    if (quizStep < BODY_TYPE_QUIZ_QUESTIONS.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setQuizResult(scoreBodyTypeQuiz(nextScore));
    }
  };

  const validateStats = () => {
    const a = parseInt(age, 10);
    if (!a || a < 10 || a > 120) {
      setStatsError("Please enter a valid age between 10 and 120.");
      return false;
    }
    if (resolvedHeightCm < 90 || resolvedHeightCm > 260) {
      setStatsError("Please enter a valid height.");
      return false;
    }
    if (resolvedWeightKg < 25 || resolvedWeightKg > 400) {
      setStatsError("Please enter a valid weight.");
      return false;
    }
    setStatsError("");
    return true;
  };

  const handleNext = () => {
    triggerHaptic("light");
    if (step === 0) {
      if (!name.trim()) {
        setNameError("Please enter your name to continue.");
        return;
      }
      setNameError("");
    }
    if (step === 2 && !validateStats()) return;

    if (isEditMode && step === 5) {
      // Edit plan opens steps 3-6 (indices 2..5), then goes directly to summary (index 8)
      setStep(8);
      return;
    }
    setStep((s) => Math.min(8, s + 1));
  };

  const handleBack = () => {
    triggerHaptic("light");
    if (isEditMode) {
      if (step === 2) {
        onCancel?.();
        return;
      }
      if (step === 8) {
        setStep(5);
        return;
      }
      setStep((s) => Math.max(2, s - 1));
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const handleFinish = () => {
    triggerHaptic("goal");
    const combinedConditions = Array.from(
      new Set([
        ...dietPreferences,
        ...healthConditions.filter((h) => h !== "None"),
      ])
    );

    const payload: Omit<UserProfile, "onboardingComplete"> = {
      ...(initialProfile || {}),
      name: name.trim() || initialProfile?.name || "User",
      sex,
      age: resolvedAge,
      weight: Math.round(resolvedWeightKg * 10) / 10,
      height: Math.round(resolvedHeightCm * 10) / 10,
      activityLevel,
      goal,
      goalDetail,
      dietPreferences,
      healthConditions,
      conditions: combinedConditions,
      healthIssues: healthIssues.trim() || "None",
      bodyType: bodyType || initialProfile?.bodyType || "none",
      dailyGoals: {
        kcal: calculatedPlan.kcal,
        protein: calculatedPlan.protein,
        carbs: calculatedPlan.carbs,
        fats: calculatedPlan.fat,
      },
      mealLogs: initialProfile?.mealLogs || [],
      workouts: initialProfile?.workouts || [],
      weightLogs: initialProfile?.weightLogs || [],
      dailyLogs: initialProfile?.dailyLogs || [],
      performance: initialProfile?.performance || {
        steps: 0,
        caloriesBurned: 0,
        streak: 0,
      },
      isDemo: false,
    };

    onComplete(payload);
  };

  // Progress bar calculation
  const editStepIndices = [2, 3, 4, 5, 8];
  const progressPct = isEditMode
    ? ((editStepIndices.indexOf(step) + 1) / editStepIndices.length) * 100
    : ((step + 1) / 9) * 100;

  const currentStepDisplay = isEditMode
    ? `Step ${Math.max(1, editStepIndices.indexOf(step) + 1)} of ${editStepIndices.length}`
    : `Step ${step + 1} of 9`;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col">
      {/* Top Progress & Back Bar */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-xl mx-auto space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            {step > 0 || isEditMode ? (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-high border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/10 transition-colors min-h-[40px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEditMode && step === 2 ? "Cancel" : "Back"}</span>
              </button>
            ) : (
              <Logo size="sm" />
            )}

            <span className="text-xs font-bold text-slate-400 tabular-nums">
              {currentStepDisplay}
            </span>
          </div>

          <div className="w-full h-2 bg-surface-high rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Single-Question Canvas */}
      <main className="flex-1 flex flex-col justify-center px-4 py-8 max-w-xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {/* STEP 1: NAME */}
          {step === 0 && (
            <motion.div
              key="step-name"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Welcome to FittGenZ
                </p>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  What is your name?
                </h1>
                <p className="text-sm text-slate-400">
                  We will use this to personalise your daily plan and greeting.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="onboarding-name" className="text-xs font-bold text-slate-300 block">
                  Your name
                </label>
                <div className="flex items-center gap-3 bg-surface-high border border-white/10 rounded-2xl px-4 py-4 focus-within:border-primary">
                  <User className="w-5 h-5 text-primary shrink-0" />
                  <input
                    id="onboarding-name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleNext()}
                    autoFocus
                    className="w-full bg-transparent text-lg font-bold text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
                {nameError && <p className="text-xs font-bold text-red-400">{nameError}</p>}
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 2: SEX */}
          {step === 1 && (
            <motion.div
              key="step-sex"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  Select your biological sex
                </h1>
                <p className="text-sm text-slate-400">
                  Used strictly to calculate your daily calorie baseline accurately.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(["male", "female"] as const).map((option) => {
                  const active = sex === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSex(option);
                        triggerHaptic("light");
                      }}
                      className={cn(
                        "p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between min-h-[84px]",
                        active
                          ? "bg-primary text-black border-primary shadow-xl"
                          : "bg-surface-high text-white border-white/10 hover:border-primary/40"
                      )}
                    >
                      <span className="text-xl font-black capitalize">{option}</span>
                      {active && <Check className="w-6 h-6" />}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 3: AGE, HEIGHT, WEIGHT */}
          {step === 2 && (
            <motion.div
              key="step-stats"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  Your body measurements
                </h1>
                <p className="text-sm text-slate-400">
                  Switch between metric or imperial units anytime.
                </p>
              </div>

              {statsError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-300">
                  {statsError}
                </div>
              )}

              <div className="space-y-4">
                {/* Age */}
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 space-y-2">
                  <label htmlFor="onboarding-age" className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                    Age (years)
                  </label>
                  <input
                    id="onboarding-age"
                    type="number"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-2xl font-black text-white outline-none focus:border-primary tabular-nums"
                  />
                </div>

                {/* Height */}
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Height
                    </span>
                    <div className="inline-flex bg-background p-1 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => handleHeightUnitSwitch("cm")}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-bold transition-colors",
                          heightUnit === "cm" ? "bg-primary text-black" : "text-slate-400"
                        )}
                      >
                        cm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleHeightUnitSwitch("ft")}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-bold transition-colors",
                          heightUnit === "ft" ? "bg-primary text-black" : "text-slate-400"
                        )}
                      >
                        ft + in
                      </button>
                    </div>
                  </div>

                  {heightUnit === "cm" ? (
                    <input
                      id="onboarding-height-cm"
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={heightCmInput}
                      onChange={(e) => setHeightCmInput(e.target.value)}
                      className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-2xl font-black text-white outline-none focus:border-primary tabular-nums"
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="onboarding-height-ft" className="text-[11px] font-bold text-slate-400 block mb-1">
                          Feet (ft)
                        </label>
                        <input
                          id="onboarding-height-ft"
                          type="number"
                          inputMode="numeric"
                          value={heightFtInput}
                          onChange={(e) => setHeightFtInput(e.target.value)}
                          className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-2xl font-black text-white outline-none focus:border-primary tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="onboarding-height-in" className="text-[11px] font-bold text-slate-400 block mb-1">
                          Inches (in)
                        </label>
                        <input
                          id="onboarding-height-in"
                          type="number"
                          inputMode="numeric"
                          value={heightInInput}
                          onChange={(e) => setHeightInInput(e.target.value)}
                          className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-2xl font-black text-white outline-none focus:border-primary tabular-nums"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Weight */}
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Weight
                    </span>
                    <div className="inline-flex bg-background p-1 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => handleWeightUnitSwitch("kg")}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-bold transition-colors",
                          weightUnit === "kg" ? "bg-primary text-black" : "text-slate-400"
                        )}
                      >
                        kg
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWeightUnitSwitch("lb")}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-bold transition-colors",
                          weightUnit === "lb" ? "bg-primary text-black" : "text-slate-400"
                        )}
                      >
                        lb
                      </button>
                    </div>
                  </div>
                  <input
                    id="onboarding-weight"
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-2xl font-black text-white outline-none focus:border-primary tabular-nums"
                  />
                </div>
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 4: ACTIVITY LEVEL */}
          {step === 3 && (
            <motion.div
              key="step-activity"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  How active are you?
                </h1>
                <p className="text-sm text-slate-400">
                  Pick the level that matches a typical week.
                </p>
              </div>

              <div className="space-y-3">
                {ACTIVITY_OPTIONS.map((opt) => {
                  const active = activityLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setActivityLevel(opt.id);
                        triggerHaptic("light");
                      }}
                      className={cn(
                        "w-full p-5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-4 min-h-[76px]",
                        active
                          ? "bg-primary text-black border-primary shadow-xl"
                          : "bg-surface-high text-white border-white/10 hover:border-primary/40"
                      )}
                    >
                      <div className="space-y-0.5">
                        <div className="text-lg font-black">
                          {opt.label}{" "}
                          <span className={cn("text-xs font-bold ml-1", active ? "text-black/70" : "text-slate-400")}>
                            ({opt.multiplier}x)
                          </span>
                        </div>
                        <p className={cn("text-xs font-medium", active ? "text-black/80" : "text-slate-400")}>
                          {opt.desc}
                        </p>
                      </div>
                      {active && <Check className="w-5 h-5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 5: GOAL */}
          {step === 4 && (
            <motion.div
              key="step-goal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  What is your main goal?
                </h1>
                <p className="text-sm text-slate-400">
                  Sets your daily calorie target and protein intake.
                </p>
              </div>

              <div className="space-y-2.5">
                {GOAL_DETAIL_OPTIONS.map((opt) => {
                  const active = goalDetail === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setGoalDetail(opt.id);
                        triggerHaptic("light");
                      }}
                      className={cn(
                        "w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-4",
                        active
                          ? "bg-primary text-black border-primary shadow-xl"
                          : "bg-surface-high text-white border-white/10 hover:border-primary/40"
                      )}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-base font-black flex items-center flex-wrap gap-1.5">
                          <span>{opt.label}</span>
                          <span className={cn("text-xs font-bold", active ? "text-black/75" : "text-primary")}>
                            ({opt.deltaLabel})
                          </span>
                        </div>
                        <p className={cn("text-xs font-medium", active ? "text-black/85" : "text-slate-300")}>
                          {opt.description}
                        </p>
                      </div>
                      {active && <Check className="w-5 h-5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 6: DIET */}
          {step === 5 && (
            <motion.div
              key="step-diet"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                  Any dietary preferences?
                </h1>
                <p className="text-sm text-slate-400">
                  Select all that apply. Halal is pre-selected by default.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {DIET_OPTIONS.map((item) => {
                  const selected = dietPreferences.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleDiet(item)}
                      className={cn(
                        "p-3.5 rounded-2xl border-2 text-left text-sm font-bold transition-all flex items-center justify-between gap-2 min-h-[52px]",
                        selected
                          ? "bg-primary text-black border-primary shadow-md"
                          : "bg-surface-high text-slate-200 border-white/10 hover:border-primary/40"
                      )}
                    >
                      <span className="truncate">{item}</span>
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleNext}
                className="w-full py-5 rounded-2xl text-base font-black"
              >
                {isEditMode ? "Recalculate Plan" : "Continue"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* STEP 7: HEALTH (OPTIONAL) */}
          {step === 6 && (
            <motion.div
              key="step-health"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                  <Heart className="w-4 h-4" />
                  <span>Optional step</span>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-white">
                  Health considerations
                </h1>
                <p className="text-xs text-slate-300 bg-surface-high border border-white/10 rounded-xl p-3 leading-relaxed">
                  This information is only used to personalise your plan. It stays on this phone and in your account if you sign in.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {HEALTH_OPTIONS.map((item) => {
                  const checked = healthConditions.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleHealth(item)}
                      className={cn(
                        "p-3.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2.5 min-h-[48px]",
                        checked
                          ? "bg-primary/20 text-primary border-primary"
                          : "bg-surface-high text-slate-200 border-white/10 hover:border-white/25"
                      )}
                    >
                      <span
                        className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                          checked ? "bg-primary border-primary text-black" : "border-slate-500"
                        )}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="health-anything-else" className="text-xs font-bold text-slate-300 block">
                  Anything else?
                </label>
                <textarea
                  id="health-anything-else"
                  placeholder="Optional notes on injuries, allergies, or health goals..."
                  value={healthIssues}
                  onChange={(e) => setHealthIssues(e.target.value)}
                  className="w-full bg-surface-high border border-white/10 rounded-2xl p-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-primary min-h-[92px] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="xl"
                  onClick={() => setStep(7)}
                  className="py-4 rounded-2xl text-sm font-bold border-white/15 text-slate-300"
                >
                  Skip
                </Button>
                <Button
                  type="button"
                  size="xl"
                  onClick={handleNext}
                  className="py-4 rounded-2xl text-sm font-black"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* STEP 8: MORE ABOUT YOU (BODY TYPE, OPTIONAL) */}
          {step === 7 && (
            <motion.div
              key="step-bodytype"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Optional · More about you
                </p>
                <h1 className="text-3xl font-black tracking-tight text-white">
                  Body type
                </h1>
              </div>

              {showQuiz ? (
                quizResult ? (
                  <div className="p-5 rounded-2xl bg-surface-high border border-primary/40 space-y-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary block">
                        Quiz result
                      </span>
                      <h2 className="text-2xl font-black text-white">{quizResult}</h2>
                      <p className="text-sm text-slate-300">
                        {BODY_TYPE_OPTIONS.find((b) => b.id === quizResult)?.desc}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <Button
                        type="button"
                        size="xl"
                        onClick={() => {
                          setBodyType(quizResult);
                          setShowQuiz(false);
                          setQuizResult(null);
                          triggerHaptic("light");
                        }}
                        className="flex-1 py-3.5 rounded-xl text-sm font-black"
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
                        className="px-4 py-3 rounded-xl border border-white/15 text-xs font-bold text-slate-300 hover:text-white"
                      >
                        Retake quiz
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-surface-high border border-white/10 space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>Quick quiz ({quizStep + 1}/4)</span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuiz(false);
                          setQuizResult(null);
                        }}
                        className="text-primary hover:underline"
                      >
                        Back to list
                      </button>
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-lg font-black text-white leading-snug break-words">
                        {BODY_TYPE_QUIZ_QUESTIONS[quizStep].question}
                      </h2>
                      {BODY_TYPE_QUIZ_QUESTIONS[quizStep].helper && (
                        <p className="text-xs text-slate-400 leading-snug break-words">
                          {BODY_TYPE_QUIZ_QUESTIONS[quizStep].helper}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2.5">
                      {BODY_TYPE_QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleQuizAnswer(opt.points)}
                          className="group w-full p-3.5 rounded-xl bg-background border border-white/10 text-left text-sm font-bold text-slate-200 hover:bg-primary hover:text-black transition-colors"
                        >
                          <div className="leading-snug">{opt.label}</div>
                          {opt.desc && (
                            <div className="text-xs font-normal text-slate-400 group-hover:text-black/75 mt-0.5 leading-snug break-words">
                              {opt.desc}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  {BODY_TYPE_OPTIONS.map((bt) => {
                    const active = bodyType === bt.id;
                    return (
                      <button
                        key={bt.id}
                        type="button"
                        onClick={() => {
                          setBodyType(bt.id);
                          triggerHaptic("light");
                        }}
                        className={cn(
                          "w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3",
                          active
                            ? "bg-primary text-black border-primary shadow-xl"
                            : "bg-surface-high text-white border-white/10 hover:border-primary/40"
                        )}
                      >
                        <div className="space-y-0.5">
                          <div className="text-base font-black">{bt.label}</div>
                          <div className={cn("text-xs", active ? "text-black/80" : "text-slate-400")}>
                            {bt.desc}
                          </div>
                        </div>
                        {active && <Check className="w-5 h-5 shrink-0" />}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setShowQuiz(true);
                      setQuizStep(0);
                      setQuizScore(0);
                      setQuizResult(null);
                    }}
                    className="w-full p-3.5 rounded-2xl border border-dashed border-primary/40 text-xs font-bold text-primary hover:bg-primary/10 transition-colors text-center"
                  >
                    Not sure - help me pick
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="xl"
                  onClick={() => {
                    setBodyType("none");
                    setShowQuiz(false);
                    setQuizResult(null);
                    setStep(8);
                  }}
                  className="py-4 rounded-2xl text-sm font-bold border-white/15 text-slate-300"
                >
                  Skip
                </Button>
                <Button
                  type="button"
                  size="xl"
                  onClick={handleNext}
                  className="py-4 rounded-2xl text-sm font-black"
                >
                  See My Plan
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </div>

              <p className="text-xs text-slate-400 text-center leading-relaxed">
                {BODY_TYPE_NOTE}
              </p>
            </motion.div>
          )}

          {/* STEP 9: FINAL DAILY PLAN SUMMARY */}
          {step === 8 && (
            <motion.div
              key="step-plan"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="space-y-2 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h1 className="text-3xl font-black tracking-tight text-white">
                  {isEditMode ? "Updated daily plan" : `Ready, ${name.trim() || "friend"}`}
                </h1>
                <p className="text-base md:text-lg font-bold text-primary tabular-nums">
                  Your daily plan: {calculatedPlan.kcal} kcal, protein {calculatedPlan.protein} g, carbs{" "}
                  {calculatedPlan.carbs} g, fat {calculatedPlan.fat} g
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 text-center">
                  <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-400 mb-1">
                    <Flame className="w-3.5 h-3.5 text-primary" />
                    <span>Calories</span>
                  </div>
                  <div className="text-2xl font-black text-white tabular-nums">{calculatedPlan.kcal}</div>
                  <div className="text-[11px] text-slate-400">kcal / day</div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 text-center">
                  <div className="text-xs font-bold text-slate-400 mb-1">Protein</div>
                  <div className="text-2xl font-black text-primary tabular-nums">{calculatedPlan.protein}g</div>
                  <div className="text-[11px] text-slate-400">{calculatedPlan.proteinPerKg} g/kg</div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 text-center">
                  <div className="text-xs font-bold text-slate-400 mb-1">Carbs</div>
                  <div className="text-2xl font-black text-cyan-400 tabular-nums">{calculatedPlan.carbs}g</div>
                  <div className="text-[11px] text-slate-400">remaining kcal</div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-high border border-white/10 text-center">
                  <div className="text-xs font-bold text-slate-400 mb-1">Fat</div>
                  <div className="text-2xl font-black text-amber-400 tabular-nums">{calculatedPlan.fat}g</div>
                  <div className="text-[11px] text-slate-400">{calculatedPlan.fatPct}% of target</div>
                </div>
              </div>

              {/* Expandable "How we calculated this" */}
              <div className="rounded-2xl bg-surface-high border border-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowCalcDetails((v) => !v)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white transition-colors"
                >
                  <span>How we calculated this</span>
                  {showCalcDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showCalcDetails && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/10 text-xs text-slate-300 space-y-1.5 leading-relaxed tabular-nums">
                    <p>
                      Mifflin-St Jeor BMR ({sex}):{" "}
                      <strong className="text-white">{calculatedPlan.bmr} kcal/day</strong>
                    </p>
                    <p>
                      Activity multiplier (× {calculatedPlan.activityFactor}):{" "}
                      <strong className="text-white">
                        {Math.round(calculatedPlan.bmr * calculatedPlan.activityFactor)} kcal/day
                      </strong>
                    </p>
                    <p>
                      Goal adjustment:{" "}
                      <strong className="text-white">
                        {calculatedPlan.goalAdjustment >= 0
                          ? `+${calculatedPlan.goalAdjustment}`
                          : calculatedPlan.goalAdjustment}{" "}
                        kcal
                      </strong>{" "}
                      → Target <strong className="text-primary">{calculatedPlan.kcal} kcal</strong>
                    </p>
                    <p>
                      Macros: Protein = round({calculatedPlan.proteinPerKg} × {Math.round(resolvedWeightKg * 10) / 10} kg) ={" "}
                      {calculatedPlan.protein} g · Fat = round({calculatedPlan.fatPct}% ÷ 9) = {calculatedPlan.fat} g · Carbs ={" "}
                      {calculatedPlan.carbs} g.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 justify-center">
                <Shield className="w-3.5 h-3.5 text-primary" />
                <span>Saved privately on this device and synced when signed in.</span>
              </div>

              <Button
                type="button"
                size="xl"
                onClick={handleFinish}
                className="w-full py-5 rounded-2xl text-lg font-black shadow-xl shadow-primary/20"
              >
                {isEditMode ? "Save Plan" : "Start"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
