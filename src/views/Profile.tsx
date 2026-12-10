import React, { useRef } from "react";
import { UserProfile } from "@/src/types";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { User, Settings, Shield, LogOut, ChevronRight, Award, Activity, Camera, Upload, Crown, Zap, Flame, Target, Bookmark, Timer } from "lucide-react";
import { IMAGES, ICONS } from "@/src/constants";
import { auth, signOut } from "../lib/firebase";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { AppScaffold } from "@/src/components/AppScaffold";
import { triggerBioSyncToast } from "@/src/components/BioSyncToast";
import { ThemeToggle } from "@/src/components/ThemeToggle";

import { ALL_RECIPES } from "@/src/constants/recipes";

interface ProfileProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onOpenSubscription?: () => void;
}

const COMMON_CONDITIONS = [
  "Diabetes", "Gluten-Free", "Vegan", "Vegetarian", "Keto", "Paleo", 
  "Low-FODMAP", "Dairy-Free", "Nut-Free", "Shellfish-Free", "Hypertension"
];

export const Profile = ({ profile, onUpdateProfile, onOpenSubscription }: ProfileProps) => {
  const user = auth.currentUser;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateProfile({
          ...profile,
          photoURL: base64String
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
  const [localBodyType, setLocalBodyType] = React.useState(profile.bodyType || "");
  const [localHealthIssues, setLocalHealthIssues] = React.useState(profile.healthIssues || "");
  const [localConditions, setLocalConditions] = React.useState<string[]>(profile.conditions || []);

  const [showQuiz, setShowQuiz] = React.useState(false);
  const [quizStep, setQuizStep] = React.useState(0);
  const [quizPoints, setQuizPoints] = React.useState({ Ectomorph: 0, Mesomorph: 0, Endomorph: 0 });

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
    const newPoints = { ...quizPoints, [type]: (quizPoints[type as keyof typeof quizPoints] || 0) + 1 };
    setQuizPoints(newPoints);
    
    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      let winner = "Mesomorph";
      if (newPoints.Ectomorph >= newPoints.Mesomorph && newPoints.Ectomorph >= newPoints.Endomorph) winner = "Ectomorph";
      else if (newPoints.Endomorph >= newPoints.Mesomorph && newPoints.Endomorph >= newPoints.Ectomorph) winner = "Endomorph";
      
      setLocalBodyType(winner);
      setShowQuiz(false);
    }
  };

  const [localProteinTarget, setLocalProteinTarget] = React.useState(profile.dailyGoals?.protein?.toString() || "150");
  const [localCarbsTarget, setLocalCarbsTarget] = React.useState(profile.dailyGoals?.carbs?.toString() || "250");
  const [localFatsTarget, setLocalFatsTarget] = React.useState(profile.dailyGoals?.fats?.toString() || "60");
  const [localKcalTarget, setLocalKcalTarget] = React.useState(profile.dailyGoals?.kcal?.toString() || "2140");

  const handleSaveMetrics = () => {
    const pTarget = parseInt(localProteinTarget) || profile.dailyGoals.protein;
    const cTarget = parseInt(localCarbsTarget) || profile.dailyGoals.carbs;
    const fTarget = parseInt(localFatsTarget) || profile.dailyGoals.fats;
    const kTarget = parseInt(localKcalTarget) || profile.dailyGoals.kcal;

    onUpdateProfile({
      ...profile,
      age: parseInt(localAge) || 0,
      weight: parseInt(localWeight) || 0,
      height: parseInt(localHeight) || 0,
      bodyType: localBodyType,
      healthIssues: localHealthIssues,
      conditions: localConditions,
      dailyGoals: {
        protein: pTarget,
        carbs: cTarget,
        fats: fTarget,
        kcal: kTarget
      }
    });

    triggerBioSyncToast({
      title: "PROFILE & GOALS SYNCHRONIZED",
      message: `Daily goal: ${kTarget} kcal (${pTarget}g P | ${cTarget}g C | ${fTarget}g F)`,
      type: "goal",
      haptic: "goal",
      details: "Biometric targets & user profile updated"
    });
  };

  const toggleCondition = (condition: string) => {
    setLocalConditions(prev => 
      prev.includes(condition) 
        ? prev.filter(c => c !== condition) 
        : [...prev, condition]
    );
  };

  return (
    <AppScaffold className="pb-40 relative">
      {/* Profile Background Mesh */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.15] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover brightness-[0.6]" 
            alt="profile-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/8 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/8 blur-[120px] rounded-full animate-pulse" />
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-profile" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-profile)" />
        </svg>
      </div>

      <motion.section 
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex flex-col md:flex-row items-center gap-6 pt-6 border-l-[8px] border-primary pl-6 py-2"
      >
        <div className="relative group shrink-0">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-24 h-24 rounded-2xl bg-surface-high p-1 overflow-hidden transition-all cursor-pointer shadow-xl relative z-10 border border-white/5" 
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
          </motion.div>
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.5 }}
            className="absolute -bottom-2 -right-2 bg-primary text-black p-1.5 md:p-2 rounded-lg shadow-xl border-2 border-background z-20 group-hover:rotate-12 transition-transform"
          >
            <Settings size={ICONS.tiny} className="w-3 h-3 md:w-4 md:h-4" />
          </motion.div>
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
          <h2 className="text-display-lg font-black lowercase tracking-tighter text-secondary truncate mb-1 italic">{profile.name || user?.displayName || "bio_entity"}</h2>
          <div className="flex items-center justify-center md:justify-start gap-2 text-slate-400 font-bold text-label-sm lowercase tracking-tight truncate italic">
             <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
             {user?.email}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Elite Milestones", val: "12", icon: Award, color: "text-primary", img: "https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=400&auto=format&fit=crop" },
          { label: "Sync Consistency", val: "84%", icon: Activity, color: "text-accent", img: "https://images.unsplash.com/photo-1511688826399-13f729519a71?q=80&w=400&auto=format&fit=crop" },
          { label: "Bio-Age", val: profile.age?.toString() || "20", icon: User, color: "text-secondary", img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop" },
          { label: "Mass (kg)", val: profile.weight?.toString() || "70", icon: Activity, color: "text-primary", img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop" }
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 + (idx * 0.05) }}
          >
            <Card className="p-4 flex flex-col justify-between border border-white/5 shadow-2xl rounded-3xl bg-surface group hover:bg-surface-high transition-all duration-500 min-h-[120px] relative overflow-hidden">
               <div className="absolute inset-0 z-0">
                  <img src={stat.img} className="w-full h-full object-cover opacity-[0.03] group-hover:opacity-[0.1] group-hover:scale-110 transition-all duration-1000" alt={stat.label} />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent opacity-60" />
               </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-500 shadow-inner border border-white/5 bg-surface-high relative z-10">
                <stat.icon className={cn("w-5 h-5", stat.color)} />
              </div>
              <div className="relative z-10">
                <p className={cn("text-2xl font-black italic tracking-tighter leading-none mb-1", stat.color)}>{stat.val}</p>
                <p className="text-[7px] font-black uppercase tracking-widest text-slate-400 italic">{stat.label}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bio-Matrix Account Tier */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <div className="flex items-center gap-4 px-4 overflow-hidden">
           <h3 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400 italic flex-shrink-0">Sync Subscription Tier</h3>
           <div className="flex-1 h-px bg-white/5" />
        </div>

        <Card className="p-8 bg-surface-high/30 backdrop-blur-xl border border-white/5 rounded-3xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full pointer-events-none" />
           
           <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              <div className="flex items-center gap-6">
                 <div className={cn(
                   "w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-700 group-hover:rotate-12",
                   profile.subscription?.plan === "PRO" 
                     ? "bg-accent/10 border-accent/20 text-accent" 
                     : "bg-surface-high border-white/5 text-slate-400"
                 )}>
                   {profile.subscription?.plan === "PRO" ? <Crown className="w-8 h-8" /> : <Award className="w-8 h-8" />}
                 </div>
                 <div className="space-y-1">
                   <div className="flex items-center gap-2">
                     <h4 className="text-2xl font-black text-secondary tracking-tighter italic lowercase">
                       {profile.subscription?.plan || "Neural Basic"} <span className="text-slate-400 tracking-normal opacity-40">//</span>
                     </h4>
                     <span className={cn(
                       "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                       profile.subscription?.status === "ACTIVE" ? "bg-primary/20 text-primary" : "bg-white/5 text-slate-400"
                     )}>
                       {profile.subscription?.status || "Free Access"}
                     </span>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 lowercase italic">
                     {profile.subscription?.expiryDate 
                        ? `Bio-matrix logic active until ${new Date(profile.subscription.expiryDate).toLocaleDateString()}` 
                        : "Limited genetic optimization active"}
                   </p>
                 </div>
              </div>

              <Button 
                onClick={onOpenSubscription}
                size="lg" 
                className={cn(
                  "px-8 py-4 rounded-xl font-black tracking-tighter italic transition-all",
                  profile.subscription?.plan === "PRO" 
                    ? "bg-surface-high text-slate-400 hover:bg-surface-highest" 
                    : "bg-primary text-black shadow-xl shadow-primary/20 hover:scale-105"
                )}
              >
                {profile.subscription?.plan === "PRO" ? "Manage Portal" : "Upgrade Capability"}
              </Button>
           </div>
        </Card>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <div className="flex items-center gap-4 px-4 overflow-hidden">
           <h3 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400 italic flex-shrink-0">DAILY NUTRITION PROTOCOL</h3>
           <div className="flex-1 h-px bg-white/5" />
        </div>

        <Card className="p-8 bg-surface/30 backdrop-blur-xl border border-white/5 rounded-3xl space-y-8 relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-[0.03]">
               <img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1200&auto=format&fit=crop" className="w-full h-full object-cover" alt="nutrition-calibration" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
               {[
                 { label: "Protein (g)", val: localProteinTarget, set: setLocalProteinTarget, icon: Zap, color: "text-primary" },
                 { label: "Carbs (g)", val: localCarbsTarget, set: setLocalCarbsTarget, icon: Activity, color: "text-accent" },
                 { label: "Fats (g)", val: localFatsTarget, set: setLocalFatsTarget, icon: Crown, color: "text-secondary" },
                 { label: "Energy (Kcal)", val: localKcalTarget, set: setLocalKcalTarget, icon: Flame, color: "text-primary" }
               ].map((item) => (
                 <div key={item.label} className="space-y-2">
                   <div className="flex items-center gap-2 mb-1 px-1">
                     <item.icon className={cn("w-3 h-3", item.color)} />
                     <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 italic">{item.label}</label>
                   </div>
                   <input 
                     type="number"
                     value={item.val}
                     onChange={(e) => item.set(e.target.value)}
                     className="w-full bg-surface-high/50 border border-white/5 rounded-2xl p-4 text-secondary font-black text-lg outline-none focus:ring-1 focus:ring-primary/30 transition-all text-center"
                   />
                 </div>
               ))}
            </div>

            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between gap-4 relative z-10">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                     <Target className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none mb-1">Current Sync Target</p>
                     <p className="text-sm font-bold text-slate-300 italic lowercase tracking-tight">
                        {profile.dailyGoals?.kcal} kcal // {profile.dailyGoals?.protein}p {profile.dailyGoals?.carbs}c {profile.dailyGoals?.fats}f
                     </p>
                  </div>
               </div>
               <div className="text-right">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Protocol Type</span>
                  <p className="text-xs font-black text-primary italic lowercase tracking-tighter">{profile.goal.replace("-", " ")}</p>
               </div>
            </div>
        </Card>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <div className="flex items-center gap-4 px-2 overflow-hidden">
           <h3 className="text-label-sm font-black uppercase tracking-[0.3em] text-slate-400 italic shrink-0">BIO-MATRIX CALIBRATION</h3>
           <div className="flex-1 h-px bg-white/5" />
        </div>

        <Card className="p-6 md:p-8 bg-surface/30 backdrop-blur-xl border border-white/5 rounded-3xl space-y-8 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <img src="https://images.unsplash.com/photo-1549439602-43ebca2327af?q=80&w=1200&auto=format&fit=crop" className="w-full h-full object-cover opacity-[0.03]" alt="calibration" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 relative z-10">
              <div className="space-y-2">
                <label className="text-label-sm !text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 italic">Age Calibration</label>
                <input 
                  type="number"
                  value={localAge}
                  onChange={(e) => setLocalAge(e.target.value)}
                  className="w-full bg-surface-high/50 border border-white/10 rounded-2xl p-4 text-secondary font-black text-headline-md outline-none focus:ring-1 focus:ring-primary/30 transition-all italic"
                />
              </div>
              <div className="space-y-2">
                <label className="text-label-sm !text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 italic">Weight (KG)</label>
                <input 
                  type="number"
                  value={localWeight}
                  onChange={(e) => setLocalWeight(e.target.value)}
                  className="w-full bg-surface-high/50 border border-white/10 rounded-2xl p-4 text-secondary font-black text-headline-md outline-none focus:ring-1 focus:ring-primary/30 transition-all italic"
                />
              </div>
              <div className="space-y-2 sm:col-span-2 md:col-span-1">
                <label className="text-label-sm !text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 italic">Height (CM)</label>
                <input 
                  type="number"
                  value={localHeight}
                  onChange={(e) => setLocalHeight(e.target.value)}
                  className="w-full bg-surface-high/50 border border-white/10 rounded-2xl p-4 text-secondary font-black text-headline-md outline-none focus:ring-1 focus:ring-primary/30 transition-all italic"
                />
              </div>
           </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic text-primary underline underline-offset-4 decoration-primary/30">biological morphology (body type)</label>
                {!showQuiz && (
                  <button 
                    onClick={() => { setShowQuiz(true); setQuizStep(0); setQuizPoints({ Ectomorph: 0, Mesomorph: 0, Endomorph: 0 }); }}
                    className="text-[9px] font-black text-primary uppercase tracking-widest underline decoration-primary/30"
                  >
                    help me find my type
                  </button>
                )}
              </div>

              <div className="relative min-h-[140px]">
                <AnimatePresence mode="wait">
                  {showQuiz ? (
                    <motion.div
                      key="quiz"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-surface-high p-6 rounded-3xl border border-white/5 relative overflow-hidden"
                    >
                      <h4 className="text-sm font-black text-white lowercase italic mb-4 leading-tight">{QUIZ_QUESTIONS[quizStep].question}</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                          <button
                            key={opt.label}
                            onClick={() => handleQuizAnswer(opt.type)}
                            className="p-3 bg-background/50 border border-white/5 rounded-xl text-left text-[10px] font-bold text-slate-300 hover:bg-primary hover:text-black transition-all lowercase italic"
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
                      className="grid grid-cols-1 md:grid-cols-3 gap-3"
                    >
                      {[
                        { 
                          id: "Ectomorph", 
                          label: "Ectomorph", 
                          desc: "Naturally thin, fast metabolism, high carb tolerance",
                          img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop"
                        },
                        { 
                          id: "Mesomorph", 
                          label: "Mesomorph", 
                          desc: "Athletic build, efficient metabolism, easy muscle gain",
                          img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop"
                        },
                        { 
                          id: "Endomorph", 
                          label: "Endomorph", 
                          desc: "Sturdy build, slower metabolism, focus on fat oxidation",
                          img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop"
                        }
                      ].map((type) => (
                        <button
                          key={type.id}
                          onClick={() => setLocalBodyType(type.id)}
                          className={cn(
                            "p-4 rounded-2xl text-left transition-all border relative overflow-hidden group min-h-[100px]",
                            localBodyType === type.id 
                              ? "bg-primary text-black border-primary shadow-2xl scale-105" 
                              : "bg-surface-high/50 text-slate-400 border-white/5 hover:bg-surface-highest"
                          )}
                        >
                          <div className="absolute inset-0 z-0">
                            <img src={type.img} className={cn("w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-opacity", localBodyType === type.id && "grayscale-0 opacity-30")} alt={type.label} />
                            <div className="absolute inset-0 bg-gradient-to-t from-surface-high via-transparent to-transparent" />
                          </div>
                          <div className="relative z-10 flex flex-col h-full justify-end">
                            <h4 className={cn("text-xs font-black uppercase italic tracking-tighter leading-none", localBodyType === type.id ? "text-black" : "text-white")}>{type.label}</h4>
                            <p className={cn("text-[8px] font-bold uppercase tracking-tight mt-1 opacity-70", localBodyType === type.id ? "text-black" : "text-slate-500")}>{type.desc}</p>
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 italic text-primary underline underline-offset-4 decoration-primary/30">dietary protocols & restrictions</label>
              <div className="flex flex-wrap gap-2">
                {COMMON_CONDITIONS.map((condition) => (
                  <button
                    key={condition}
                    onClick={() => toggleCondition(condition)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                      localConditions.includes(condition)
                        ? "bg-primary text-black border-primary shadow-lg shadow-primary/20"
                        : "bg-surface-high/50 text-slate-400 border-white/5 hover:bg-surface-highest"
                    )}
                  >
                    {condition}
                  </button>
                ))}
              </div>
            </div>

           <div className="space-y-2 border-t border-white/5 pt-8">
              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary ml-2 underline decoration-2 underline-offset-4">DETAILED HEALTH ISSUES & CONCERNS</label>
              <p className="text-[9px] text-slate-300 italic ml-2 mb-4">Please specify any medical conditions, recent injuries, or genetic factors requiring special consideration in your training protocols.</p>
              <textarea 
                placeholder="Declare any medical conditions, injuries or specific health requirements for recalibration..."
                value={localHealthIssues}
                onChange={(e) => setLocalHealthIssues(e.target.value)}
                className="w-full bg-surface-high/70 border border-white/10 rounded-2xl p-6 text-secondary font-bold text-sm outline-none focus:ring-1 focus:ring-primary/50 transition-all min-h-[160px] resize-none shadow-2xl"
              />
           </div>

           <div className="flex justify-end pt-4">
              <Button 
                onClick={handleSaveMetrics}
                className="px-10 py-4 bg-primary text-black font-black uppercase tracking-widest italic rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 transition-all"
              >
                Apply Profile Sync
              </Button>
           </div>
        </Card>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-4"
      >
        <div className="bg-surface-high/30 backdrop-blur-sm p-1.5 rounded-3xl space-y-1.5 border border-white/5 shadow-2xl">
          {[
            { label: "Personal Matrix", icon: User },
            { label: "Preference Center", icon: Settings },
            { label: "Privacy Protocol", icon: Shield },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button 
                key={item.label} 
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="w-full bg-surface-high/50 p-4 rounded-2xl flex justify-between items-center group hover:bg-surface-highest transition-all duration-300 border border-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center text-slate-400 group-hover:text-primary shadow-inner">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-black text-sm lowercase text-secondary tracking-tight italic opacity-80 group-hover:opacity-100">{item.label}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center shadow-xl group-hover:translate-x-1 transition-all">
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* Visual Color Theme Matrix Protocol */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-4"
      >
        <Card className="p-6 md:p-8 bg-surface/70 backdrop-blur-xl border border-white/5 shadow-2xl rounded-3xl">
          <ThemeToggle variant="full" />
        </Card>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-8 pt-8"
      >
        <h3 className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-200 flex items-center gap-6 italic px-4">
           BIO-OBJECTIVE <div className="flex-1 h-[4px] bg-slate-50 rounded-full" />
        </h3>
        
        <div className="grid grid-cols-1">
          <Card className="p-12 bg-surface/50 backdrop-blur-2xl border border-white/5 shadow-[0_32px_128px_-12px_rgba(0,0,0,0.4)] rounded-[64px] relative overflow-hidden group">
            <div className="absolute -top-16 -right-16 opacity-[0.05] text-primary group-hover:scale-125 group-hover:rotate-0 -rotate-12 transition-transform duration-[2s]">
               <Activity className="w-96 h-96" />
            </div>
            <div className="flex flex-col lg:flex-row lg:items-center gap-12 relative z-10">
              <div className="w-24 h-24 rounded-[36px] bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 shadow-2xl group-hover:rotate-6 transition-transform">
                <Activity className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.4em] text-slate-400 leading-none mb-4 italic">Baseline Target</p>
                <h4 className="text-4xl md:text-5xl font-extrabold lowercase tracking-tighter leading-none text-secondary mb-6">{profile.goal.replace("-", " ")}</h4>
                <div className="bg-surface p-6 rounded-[32px] lg:w-fit backdrop-blur-sm shadow-2xl border border-white/5">
                  <p className="text-base text-slate-300 font-bold lowercase tracking-tight italic opacity-80 leading-relaxed max-w-xl">
                    {profile.goal === "fat-loss" && "Focusing on sustainable energy deficit and maintaining lean mass through professional metabolic tracking."}
                    {profile.goal === "muscle-gain" && "Fueling continuous hyper-trophy with precise nutrient surplus and elite strength focusing."}
                    {profile.goal === "endurance" && "Building aerobic peak capacity and elite consistent glycogen management protocols."}
                    {profile.goal === "maintain" && "Stabilizing bio-composition and prioritizing daily metabolic vitality through calibrated balance."}
                    {profile.goal === "rehab" && "Supporting bio-recovery cycles and elite mindful movement focus for structural integrity."}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-6"
      >
        <div className="flex justify-between items-baseline px-4">
          <h3 className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-200 italic">SAVED_PROTOCOLS</h3>
          <span className="text-[8px] font-black text-primary uppercase tracking-widest italic">{profile.savedRecipes?.length || 0} active assets</span>
        </div>

        {profile.savedRecipes && profile.savedRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.savedRecipes.map(recipeId => {
              const recipe = ALL_RECIPES.find(r => r.id === recipeId);
              if (!recipe) return null;
              return (
                <Card 
                  key={recipe.id}
                  onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'recipes' }))}
                  className="bg-surface/40 backdrop-blur-xl border border-white/5 p-4 flex items-center gap-4 group hover:bg-surface-high transition-all cursor-pointer rounded-3xl overflow-hidden relative"
                >
                  <div className="absolute inset-0 z-0 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity">
                    <img src={recipe.img} className="w-full h-full object-cover" alt={recipe.title} />
                  </div>
                  <div className="w-16 h-16 rounded-2xl overflow-hidden relative z-10 shrink-0 border border-white/5">
                    <img src={recipe.img} className="w-full h-full object-cover" alt={recipe.title} />
                  </div>
                  <div className="flex-1 min-w-0 relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                      <Bookmark className="w-2.5 h-2.5 text-primary fill-current" />
                      <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em] italic">{recipe.tag}</span>
                    </div>
                    <h4 className="text-sm md:text-base font-black text-secondary lowercase tracking-tight italic truncate">{recipe.title}</h4>
                    <div className="flex items-center gap-3 mt-1 opacity-60">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <Flame className="w-2 h-2" /> {recipe.kcal} kcal
                      </span>
                      <span className="w-1 h-1 bg-slate-800 rounded-full" />
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <Timer className="w-2 h-2" /> {recipe.time}
                      </span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center shadow-xl relative z-10 group-hover:translate-x-1 transition-all flex-shrink-0">
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 border border-dashed border-white/10 rounded-[48px] bg-white/2 flex flex-col items-center justify-center text-center space-y-4">
             <div className="w-20 h-20 bg-white/5 rounded-[32px] flex items-center justify-center">
                <Bookmark className="w-10 h-10 text-slate-600" />
             </div>
             <div>
                <p className="text-sm font-black text-secondary lowercase tracking-tight italic">Zero saved protocols detected.</p>
                <p className="text-[10px] font-bold text-slate-500 lowercase tracking-tight">Visit the fuel matrix to calibrate and save your roadmap.</p>
             </div>
             <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'recipes' }))}
                className="mt-4 lowercase font-black italic tracking-widest border-white/10 text-primary hover:bg-primary hover:text-black transition-all"
             >
                Discovery Protocols
             </Button>
          </Card>
        )}
      </motion.section>

      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="pt-12"
      >
        <Button 
          variant="ghost" 
          size="xl"
          className="w-full py-5 md:py-8 flex gap-4 text-red-500 hover:text-white hover:bg-red-500 rounded-3xl md:rounded-[48px] border-none bg-red-50/50 transition-all active:scale-[0.98] shadow-sm hover:shadow-2xl shadow-red-500/10"
          onClick={() => signOut()}
        >
          <LogOut className="w-5 h-5 md:w-6 md:h-6" />
          <span className="font-extrabold lowercase tracking-tight text-lg md:text-xl">Sign Out of Wellness Journey</span>
        </Button>
        <p className="text-center mt-8 text-[11px] font-black text-slate-200 uppercase tracking-[0.5em] italic opacity-40">Protocol version 9.2-sync certified</p>
      </motion.div>
      </AppScaffold>
    );
  };
