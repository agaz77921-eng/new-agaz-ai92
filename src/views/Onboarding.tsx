import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Goal, UserProfile } from "@/src/types";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";
import { ArrowRight, Check, Bolt, Activity, Heart, Shield, Zap, Mail, Lock, CheckCircle2, Clock, Crown, Timer } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { IMAGES } from "@/src/constants";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { Logo } from "@/src/components/Logo";
import { triggerHaptic } from "@/src/lib/haptics";

interface OnboardingProps {
  onComplete: (profile: Omit<UserProfile, "onboardingComplete">) => void;
}

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>("fat-loss");
  const [conditions, setConditions] = useState<string[]>([]);
  const [age, setAge] = useState<string>("20");
  const [weight, setWeight] = useState<string>("70");
  const [height, setHeight] = useState<string>("175");
  const [healthIssues, setHealthIssues] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizPoints, setQuizPoints] = useState({ Ectomorph: 0, Mesomorph: 0, Endomorph: 0 });

  const QUIZ_QUESTIONS = [
    {
      question: "how does your body respond to overeating?",
      options: [
        { label: "i stay lean no matter what", type: "Ectomorph" },
        { label: "i gain muscle or solid weight", type: "Mesomorph" },
        { label: "i gain weight easily & hold it", type: "Endomorph" },
      ]
    },
    {
      question: "describe your natural bone structure:",
      options: [
        { label: "small frame, narrow shoulders", type: "Ectomorph" },
        { label: "medium frame, broad shoulders", type: "Mesomorph" },
        { label: "large frame, wide hips", type: "Endomorph" },
      ]
    },
    {
      question: "describe your natural physique:",
      options: [
        { label: "lanky and slender", type: "Ectomorph" },
        { label: "fit and athletic", type: "Mesomorph" },
        { label: "stocky or rounded", type: "Endomorph" },
      ]
    }
  ];

  const handleQuizAnswer = (type: string) => {
    const newPoints = { ...quizPoints, [type]: quizPoints[type as keyof typeof quizPoints] + 1 };
    setQuizPoints(newPoints);
    
    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      // Determine winner
      let winner = "Mesomorph";
      if (newPoints.Ectomorph >= newPoints.Mesomorph && newPoints.Ectomorph >= newPoints.Endomorph) winner = "Ectomorph";
      else if (newPoints.Endomorph >= newPoints.Mesomorph && newPoints.Endomorph >= newPoints.Ectomorph) winner = "Endomorph";
      
      setBodyType(winner);
      setShowQuiz(false);
    }
  };
  const [activityLevel, setActivityLevel] = useState<UserProfile["activityLevel"]>("MODERATE");
  
  // Account state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [biometricsError, setBiometricsError] = useState("");

  const validateAccount = () => {
    let valid = true;
    setEmailError("");
    setPasswordError("");

    if (!email) {
      setEmailError("Email is required");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Enter a valid email address");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      valid = false;
    }

    return valid;
  };

  const validateBiometrics = () => {
    const ageVal = parseInt(age);
    const weightVal = parseInt(weight);
    const heightVal = parseInt(height);
    
    if (!ageVal || !weightVal || !heightVal || ageVal <= 0 || weightVal <= 0 || heightVal <= 0) {
      setBiometricsError("ALL BIOMETRIC DATA MUST BE POSITIVE VALUES");
      return false;
    }
    if (ageVal > 120 || weightVal > 500 || heightVal > 300) {
      setBiometricsError("DETECTION ERROR // VALUES OUTSIDE GENETIC RANGE");
      return false;
    }
    setBiometricsError("");
    return true;
  };

  const next = () => {
    if (step === 1 && !validateAccount()) return;
    if (step === 2 && !validateBiometrics()) return;
    setStep(s => s + 1);
  };

  const steps = [
    // Welcome
    <div key="welcome" className="relative min-h-[70vh] flex flex-col items-start justify-center px-4 md:px-8 lg:px-24 overflow-hidden bg-background text-white rounded-[48px] my-4">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] opacity-50"></div>
        <div className="absolute top-[60%] -right-[5%] w-[30%] h-[40%] bg-accent/20 rounded-full blur-[120px] opacity-50"></div>
      </div>
      
      <div className="absolute right-0 top-0 w-full lg:w-1/2 h-full z-0 opacity-20 lg:opacity-100 p-4 md:p-8">
        <div className="w-full h-full rounded-[40px] md:rounded-[64px] overflow-hidden shadow-2xl shadow-primary/20 relative border border-white/5">
          <ResponsiveImage 
            src={IMAGES.welcome.athlete} 
            alt="Welcome" 
            className="h-full w-full object-cover"
            widths={[800, 1200, 1600]}
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent lg:block hidden"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent lg:hidden"></div>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl">
        <div className="mb-12 md:mb-16">
          <Logo size="xl" />
        </div>

        <div className="space-y-4 mb-10">
          <h1 className="text-display-lg font-black lowercase leading-[0.85] tracking-tighter text-white italic">
            begin your <br/>
            <span className="text-primary italic animate-pulse">wellness</span> <br/>
            journey
          </h1>
          <p className="text-body-md font-bold lowercase max-w-sm text-slate-300 italic">calibrating peak performance protocols for the modern biological athlete.</p>
        </div>
          <div className="h-2 w-32 bg-primary rounded-full mt-6 shadow-[0_0_20px_rgba(0,255,148,0.5)]"></div>

        <p className="text-lg md:text-xl font-bold text-slate-300 max-w-sm mb-12 lowercase leading-relaxed">
          professional guidance tailored to your unique biology and lifestyle goals.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
          <Button size="xl" onClick={next} className="group py-8 px-10 rounded-[32px] shadow-2xl shadow-primary/30 transition-all hover:scale-105 active:scale-95">
            <span className="text-xl font-extrabold lowercase">start journey</span>
            <ArrowRight className="ml-6 group-hover:translate-x-2 transition-transform w-6 h-6" />
          </Button>
          <Button variant="ghost" size="xl" className="py-8 px-10 rounded-[32px] text-slate-400 hover:text-secondary hover:bg-slate-50 transition-colors">
            <span className="text-xl font-extrabold lowercase">log in</span>
          </Button>
        </div>
      </div>
    </div>,

    // Account Setup
    <div key="account" className="min-h-screen bg-background flex flex-col items-center justify-center px-6 max-w-md mx-auto w-full">
      <header className="mb-12 text-center w-full">
        <div className="flex justify-center mb-8">
          <div className="p-5 bg-surface-high border border-primary/20 rounded-[32px] shadow-2xl shadow-primary/10">
            <Logo size="md" showText={false} />
          </div>
        </div>
        <h2 className="text-4xl font-black tracking-tighter lowercase mb-3 text-white">
          create <span className="text-primary italic">account</span>
        </h2>
        <p className="text-slate-400 font-bold text-sm lowercase">
          secure your personalized wellness profile
        </p>
      </header>

      <div className="w-full space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-4 italic">email address</label>
          <div className={cn(
            "flex items-center bg-surface-high border border-white/5 rounded-[28px] p-5 transition-all shadow-inner",
            emailError ? "ring-2 ring-red-500/50" : "focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10"
          )}>
            <Mail className={cn("w-5 h-5 mr-4", emailError ? "text-red-500" : "text-primary")} />
            <input 
              type="email" 
              placeholder="name@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-white font-black placeholder:text-slate-600 text-lg"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-4 italic">secure password</label>
          <div className={cn(
            "flex items-center bg-surface-high border border-white/5 rounded-[28px] p-5 transition-all shadow-inner",
            passwordError ? "ring-2 ring-red-500/50" : "focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10"
          )}>
            <Lock className={cn("w-5 h-5 mr-4", passwordError ? "text-red-500" : "text-primary")} />
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-white font-black placeholder:text-slate-600 text-lg"
            />
          </div>
        </div>

        <div className="pt-6">
          <Button size="xl" onClick={next} className="w-full py-8 rounded-[32px] shadow-xl shadow-primary/20 group">
            <span className="text-xl font-extrabold lowercase">continue setup</span>
            <ArrowRight className="ml-4 w-5 h-5 opacity-40 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>

      <div className="mt-16 text-center">
        <p className="text-[10px] font-extrabold text-slate-300 tracking-[0.3em] uppercase flex items-center gap-2">
          <Shield className="w-3 h-3" /> data encrypted & secure
        </p>
      </div>
    </div>,

    <div key="biometrics" className="min-h-screen bg-background flex flex-col px-6 pt-16 pb-24 max-w-xl mx-auto w-full">
      <header className="mb-12 text-left">
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter lowercase mb-3 text-white">
          your <span className="text-primary italic">stats</span>
        </h2>
        <p className="text-slate-400 font-bold text-lg lowercase italic">
          we use this to personalize your nutrition and training.
        </p>
      </header>

      <div className="space-y-6 max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between px-4">
          <label className="text-[10px] font-black uppercase tracking-[0.4em] text-primary italic">biological morphology (body type)</label>
          {!showQuiz && (
            <button 
              onClick={() => { setShowQuiz(true); setQuizStep(0); setQuizPoints({ Ectomorph: 0, Mesomorph: 0, Endomorph: 0 }); }}
              className="text-[9px] font-black text-primary uppercase tracking-widest underline decoration-primary/30"
            >
              i don't know my type
            </button>
          )}
        </div>

        <div className="relative min-h-[220px]">
          <AnimatePresence mode="wait">
            {showQuiz ? (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-surface-high p-8 rounded-[40px] border border-white/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4">
                   <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">morphology scan: step {quizStep + 1}/3</span>
                </div>
                <h4 className="text-xl font-extrabold text-white lowercase italic mb-6 leading-tight">{QUIZ_QUESTIONS[quizStep].question}</h4>
                <div className="grid grid-cols-1 gap-3">
                  {QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleQuizAnswer(opt.type)}
                      className="p-4 bg-background/50 border border-white/5 rounded-2xl text-left text-xs font-bold text-slate-300 hover:bg-primary hover:text-black transition-all lowercase italic"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="selection"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                {[
                  { 
                    id: "Ectomorph", 
                    label: "Ectomorph", 
                    desc: "Naturally thin with a fast metabolism, requiring high calories to gain mass", 
                    img: "https://images.unsplash.com/photo-1541534351335-51523315a676?q=80&w=400&auto=format&fit=crop"
                  },
                  { 
                    id: "Mesomorph", 
                    label: "Mesomorph", 
                    desc: "Athletic and robust build with efficient metabolism, capable of easy muscle gain", 
                    img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop"
                  },
                  { 
                    id: "Endomorph", 
                    label: "Endomorph", 
                    desc: "Sturdier build with slower metabolism, focus on fat loss and strength gains", 
                    img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop"
                  }
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setBodyType(type.id)}
                    className={cn(
                      "p-6 rounded-[32px] text-left transition-all border relative overflow-hidden group min-h-[160px]",
                      bodyType === type.id 
                        ? "bg-primary text-black border-primary shadow-2xl scale-105" 
                        : "bg-surface-high text-slate-400 border-white/5 hover:bg-surface-highest"
                    )}
                  >
                    <div className="absolute inset-0 z-0">
                      <img src={type.img} className={cn("w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-opacity", bodyType === type.id && "grayscale-0 opacity-30")} alt={type.label} />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-high via-transparent to-transparent" />
                    </div>
                    <div className="relative z-10 flex flex-col h-full justify-end">
                      <h4 className={cn("text-lg font-black uppercase italic tracking-tighter leading-none", bodyType === type.id ? "text-black" : "text-white")}>{type.label}</h4>
                      <p className={cn("text-[9px] font-bold uppercase tracking-tight mt-1.5 opacity-80 leading-tight", bodyType === type.id ? "text-black/80" : "text-slate-500")}>{type.desc}</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-primary ml-4 italic">age</label>
            <input 
              type="number" 
              value={age}
              min="1"
              onChange={(e) => setAge(e.target.value)}
              className={cn(
                "w-full bg-surface-high border border-white/5 rounded-[32px] p-6 font-black text-3xl outline-none transition-all text-white text-center shadow-2xl",
                biometricsError && (!age || parseInt(age) <= 0) ? "border-red-500 shadow-red-500/20" : "focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
              )}
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-primary ml-4 italic">weight (kg)</label>
            <input 
              type="number" 
              value={weight}
              min="1"
              onChange={(e) => setWeight(e.target.value)}
              className={cn(
                "w-full bg-surface-high border border-white/5 rounded-[32px] p-6 font-black text-3xl outline-none transition-all text-white text-center shadow-2xl",
                biometricsError && (!weight || parseInt(weight) <= 0) ? "border-red-500 shadow-red-500/20" : "focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
              )}
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-primary ml-4 italic">height (cm)</label>
            <input 
              type="number" 
              value={height}
              min="1"
              onChange={(e) => setHeight(e.target.value)}
              className={cn(
                "w-full bg-surface-high border border-white/5 rounded-[32px] p-6 font-black text-3xl outline-none transition-all text-white text-center shadow-2xl",
                biometricsError && (!height || parseInt(height) <= 0) ? "border-red-500 shadow-red-500/20" : "focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
              )}
            />
          </div>
        </div>
      </div>

        {biometricsError && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-red-500/10 rounded-2xl border border-red-500/20 my-4"
          >
            <p className="text-xs font-bold text-red-500 lowercase text-center">{biometricsError.toLowerCase()}</p>
          </motion.div>
        )}

        <div className="space-y-4 mt-8">
          <label className="text-[10px] font-black uppercase tracking-[0.4em] text-primary ml-4 italic">performance baseline</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "SEDENTARY", label: "Sedentary", desc: "low kinetic output / recovery focus", icon: Clock },
              { id: "MODERATE", label: "Moderate", desc: "3-4 sessions per week / standard optimization", icon: Activity },
              { id: "ATHLETIC", label: "Athletic", desc: "daily training / high metabolic demand", icon: Zap },
              { id: "ELITE", label: "Elite", desc: "professional protocol / maximal yield", icon: Crown },
            ].map(lvl => {
               const Icon = lvl.icon;
               return (
                <button 
                  key={lvl.id}
                  onClick={() => setActivityLevel(lvl.id as any)}
                  className={cn(
                    "p-6 rounded-[32px] text-left transition-all border group",
                    activityLevel === lvl.id 
                      ? "bg-primary text-black border-primary shadow-[0_0_40px_rgba(0,255,148,0.2)] scale-[1.02]" 
                      : "bg-surface-high text-slate-400 border-white/5 hover:bg-surface-highest"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border transition-all", activityLevel === lvl.id ? "bg-black/10 border-black/20" : "bg-background border-white/5")}>
                       <Icon className={cn("w-6 h-6", activityLevel === lvl.id ? "text-black" : "text-slate-600")} />
                    </div>
                    <div>
                      <h4 className={cn("text-xl font-black uppercase italic tracking-tighter leading-none", activityLevel === lvl.id ? "text-black" : "text-white")}>{lvl.label}</h4>
                      <p className={cn("text-[8px] font-black uppercase tracking-[0.2em] mt-1.5 opacity-60", activityLevel === lvl.id ? "text-black" : "text-slate-500")}>{lvl.desc}</p>
                    </div>
                  </div>
                </button>
               )
            })}
          </div>
        </div>

        <div className="pt-8 text-center mt-8">
          <Button size="xl" onClick={next} className="w-full py-8 rounded-[32px] shadow-xl shadow-primary/20">
            <span className="text-xl font-extrabold lowercase">save details</span>
          </Button>
        </div>
    </div>,

    // Goal Selection
    <div key="goal" className="min-h-screen pt-16 pb-24 px-6 max-w-6xl mx-auto">
      <header className="mb-12 text-center md:text-left">
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter lowercase mb-4 leading-none text-secondary">
          your core <br/><span className="text-primary italic">objective</span>
        </h2>
        <p className="text-slate-400 font-medium text-lg md:text-xl lowercase max-w-md">
          selective guidance starts here. tell us what you're training for.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[240px]">
        {[
          { id: "fat-loss", title: "Fat Loss", desc: "lose weight sustainably.", img: IMAGES.goals.fatLoss, span: "md:col-span-8" },
          { id: "muscle-gain", title: "Muscle Gain", desc: "build strength & size.", img: IMAGES.goals.muscleGain, span: "md:col-span-4" },
          { id: "endurance", title: "Endurance", desc: "go further, longer.", img: IMAGES.goals.endurance, span: "md:col-span-4" },
          { id: "maintain", title: "Maintain", desc: "optimize daily vitality.", img: IMAGES.goals.maintain, span: "md:col-span-4" },
          { id: "rehab", title: "Rehab", desc: "recover & build foundation.", img: IMAGES.goals.rehab, span: "md:col-span-4" },
        ].map((g) => (
          <div 
            key={g.id}
            onClick={() => setGoal(g.id as Goal)}
            className={cn(
              "group relative overflow-hidden cursor-pointer rounded-[48px] transition-all duration-500 shadow-sm",
              g.span,
              goal === g.id 
                ? "ring-8 ring-primary/20 scale-[0.98]" 
                : "hover:scale-[1.02] hover:shadow-2xl"
            )}
          >
            <div className="absolute inset-0 z-0">
              <ResponsiveImage 
                src={g.img} 
                className={cn(
                  "absolute inset-0 w-full h-full object-cover transition-all duration-1000",
                  goal === g.id ? "scale-110" : "grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-40"
                )}
                alt={g.title}
                widths={[400, 800]}
              />
              <div className={cn("absolute inset-0 transition-opacity duration-500", goal === g.id ? "bg-primary/40" : "bg-secondary/40")}></div>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-8 z-10 text-left">
              <h3 className="text-3xl font-extrabold lowercase italic tracking-tighter text-white mb-1">{g.title}</h3>
              <p className="text-sm font-medium lowercase text-white/80">{g.desc}</p>
            </div>
            {goal === g.id && (
              <div className="absolute top-8 right-8 h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-xl">
                <Check className="text-primary w-6 h-6 stroke-[4]" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 w-full p-8 bg-white/80 backdrop-blur-xl border-t border-slate-100 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
          <div className="hidden md:flex flex-col text-left">
            <span className="text-slate-300 text-[10px] font-extrabold uppercase tracking-widest mb-1">active selection</span>
            <p className="text-secondary font-extrabold text-2xl lowercase tracking-tighter leading-none">{goal.replace("-", " ")}</p>
          </div>
          <Button size="xl" onClick={next} className="w-full md:w-auto px-16 py-8 rounded-[32px] shadow-xl shadow-primary/30">
            <span className="text-xl font-extrabold lowercase">proceed to journey</span>
          </Button>
        </div>
      </div>
    </div>,

    // Health Conditions
    <div key="health" className="min-h-screen flex flex-col px-6 pt-16 pb-24 max-w-xl mx-auto w-full">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tighter leading-none mb-4 lowercase text-secondary">
          mindful <span className="text-primary italic">guards</span>
        </h1>
        <p className="text-slate-400 font-medium text-base lowercase max-w-xs mx-auto">
          any conditions we should keep in mind for your bio-matrix?
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 mb-6">
        <button 
          onClick={() => setConditions([])}
          className={cn(
            "flex items-center justify-between p-6 rounded-[28px] transition-all",
            conditions.length === 0 ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
          )}
        >
          <span className="text-lg font-extrabold lowercase italic tracking-tight">no conditions</span>
          <CheckCircle2 className={cn("w-5 h-5", conditions.length === 0 ? "text-white" : "opacity-0")} />
        </button>

        <div className="grid grid-cols-2 gap-3">
          {[
            { id: "knee", label: "Knee Focus", icon: Activity },
            { id: "back", label: "Back Support", icon: Heart },
            { id: "heart", label: "Heart Care", icon: Shield },
            { id: "diabetes", label: "Diabetes", icon: Zap },
          ].map((c) => {
            const isSelected = conditions.includes(c.id);
            return (
              <button 
                key={c.id}
                onClick={() => {
                  if (isSelected) setConditions(conditions.filter(x => x !== c.id));
                  else setConditions([...conditions, c.id]);
                }}
                className={cn(
                  "flex flex-col items-start justify-between p-6 rounded-[28px] transition-all h-32",
                  isSelected 
                    ? "bg-secondary text-white shadow-xl" 
                    : "bg-slate-50 text-slate-400 hover:bg-slate-100 group"
                )}
              >
                <c.icon className={cn("w-5 h-5", isSelected ? "text-primary" : "text-slate-300")} />
                <span className="text-[10px] font-black uppercase tracking-widest italic text-left leading-tight">
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 mb-8">
        <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300 ml-4">extra health notes (optional)</label>
        <textarea 
          placeholder="describe any medical concerns, injuries or specific health requirements..."
          value={healthIssues}
          onChange={(e) => setHealthIssues(e.target.value)}
          className="w-full bg-slate-50 border-none rounded-[32px] p-6 font-bold text-xs outline-none transition-all text-secondary focus:bg-white focus:ring-2 focus:ring-primary/20 min-h-[100px] resize-none"
        />
      </div>

      <div className="p-6 bg-slate-50 rounded-[32px] mb-10 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center flex-shrink-0 text-primary shadow-sm">
          <Zap className="w-6 h-6" />
        </div>
        <p className="text-xs font-medium text-slate-400 lowercase leading-relaxed italic text-left">
          our logic will automatically adapt intensity based on your guards.
        </p>
      </div>

      <div className="mt-auto">
        <Button size="xl" className="w-full py-8 rounded-[32px] shadow-2xl shadow-primary/30" onClick={() => {
          triggerHaptic("goal");
          onComplete({ 
            goal, 
            conditions, 
            healthIssues,
            bodyType,
            email, 
            password,
            age: parseInt(age) || 0,
            weight: parseInt(weight) || 0,
            height: parseInt(height) || 0,
            activityLevel,
            dailyGoals: (() => {
              const w = parseInt(weight) || 70;
              const protein = goal === "muscle-gain" ? Math.round(w * 2.2) : Math.round(w * 1.8);
              const carbs = goal === "fat-loss" ? 150 : 300;
              const fats = 70;
              return {
                protein,
                carbs,
                fats,
                kcal: (protein * 4) + (carbs * 4) + (fats * 9)
              };
            })(),
            performance: {
              steps: 0,
              caloriesBurned: 0,
              streak: 0
            },
            workouts: [],
            mealLogs: []
          });
        }}>
          <span className="text-2xl font-extrabold lowercase">generate my plan</span>
        </Button>
      </div>
    </div>
  ];

  return (
    <AppScaffold className="bg-background">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {steps[step]}
        </motion.div>
      </AnimatePresence>
    </AppScaffold>
  );
};
