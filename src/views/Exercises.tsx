import React, { useState, useRef } from "react";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { UserProfile, Workout } from "../types";
import { IMAGES } from "@/src/constants";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Dumbbell, Activity, Timer, Flame, CheckCircle2, Info, ChevronRight, X, Footprints, ArrowRightCircle, Zap, Search, Crown, Shield, Lock } from "lucide-react";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { SuccessFeedback } from "@/src/components/SuccessFeedback";
import { AppScaffold } from "../components/AppScaffold";
import { triggerHaptic } from "@/src/lib/haptics";
import { ICONS } from "../constants";
import { triggerBioSyncToast } from "@/src/components/BioSyncToast";

interface ExercisesProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  demoMode?: boolean;
}

type Category = "STRENGTH" | "CARDIO" | "HYPERTROPHY" | "FUNCTIONAL" | "ALL";

const imageMap: Record<string, string> = {
  "LOW BAR SQUAT": "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop",
  "CONVENTIONAL DEADLIFT": "https://images.unsplash.com/photo-1541534741688-6078c64b52d3?q=80&w=400&auto=format&fit=crop",
  "OVERHEAD PRESS (OHP)": "https://images.unsplash.com/photo-1541534351335-51523315a676?q=80&w=400&auto=format&fit=crop",
  "INCLINE DB PRESS": "https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?q=80&w=400&auto=format&fit=crop",
  "PENDLAY ROWS": "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?q=80&w=400&auto=format&fit=crop",
  "BICEP SPIDER CURLS": "https://images.unsplash.com/photo-1581009146145-b5ef03a7403f?q=80&w=400&auto=format&fit=crop",
  "LATERAL RAISES (LEANING)": "https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?q=80&w=400&auto=format&fit=crop",
  "HAMSTRING CURLS": "https://images.unsplash.com/photo-1434608519344-49d77a699e1d?q=80&w=400&auto=format&fit=crop",
  "TRICEP ROPE PUSHDOWNS": "https://images.unsplash.com/photo-1590239068178-b77ff08efbf1?q=80&w=400&auto=format&fit=crop",
  "LEG PRESS (ELITE)": "https://images.unsplash.com/photo-1541600391510-dc4099516637?q=80&w=400&auto=format&fit=crop",
  "BULGARIAN SPLIT SQUATS": "https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=400&auto=format&fit=crop",
  "ASSAULT BIKE SPRINTS": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop",
  "BATTLE ROPES": "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop",
  "HIIT BOX JUMPS": "https://images.unsplash.com/photo-1434608519344-49d77a699e1d?q=80&w=400&auto=format&fit=crop",
  "MOUNT CLIMBERS": "https://images.unsplash.com/photo-1599058917233-a750084c5822?q=80&w=400&auto=format&fit=crop",
  "BEER PULPS (BURPEES)": "https://images.unsplash.com/photo-1594911772125-07dad7d28820?q=80&w=400&auto=format&fit=crop",
  "ROWING INTERVALS": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
  "JUMPING JACKS (KINETIC)": "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=400&auto=format&fit=crop",
  "SECTION BIKE (SPIN)": "https://images.unsplash.com/photo-1518310383802-640c2de311b2?q=80&w=400&auto=format&fit=crop",
  "90/90 HIP SWITCH": "https://images.unsplash.com/photo-1518611012118-2969c6390ec.jpg?q=80&w=400&auto=format&fit=crop",
  "BANDED FACE PULLS": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop",
  "DEEP LUNGE + T-SPINE": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
  "TURKISH GET-UP": "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=400&auto=format&fit=crop",
  "BEAST CRAWL": "https://images.unsplash.com/photo-1518611012118-2969c6390ec.jpg?q=80&w=400&auto=format&fit=crop",
  "COSSACK SQUATS": "https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=400&auto=format&fit=crop",
  "CAT-COW (SPINAL FLOW)": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
  "CHILD'S POSE (RECOVERY)": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
  "PIGEON POSE (KINETIC)": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
  "SCORPION STRETCH": "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop",
  "NECK & TRAP RELEASE": "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop",
  "WRIST MOBILITY FLOW": "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop",
};

export const Exercises = ({ profile, onUpdateProfile, demoMode = false }: ExercisesProps) => {
  const [selectedCategory, setSelectedCategory] = useState<Category>(
    profile.goal === "muscle-gain" ? "HYPERTROPHY" : 
    profile.goal === "fat-loss" ? "CARDIO" : 
    profile.goal === "endurance" ? "CARDIO" : "STRENGTH"
  );
  const [activeExercise, setActiveExercise] = useState<any>(null);
  const [duration, setDuration] = useState(45);
  const [isLogged, setIsLogged] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<Category | "ALL">("ALL");
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionSummary, setSessionSummary] = useState<{ label: string; value: string }[]>([]);
  const libraryRef = useRef<HTMLElement>(null);

  const repRangeTip =
    profile.bodyType === "Ectomorph"
      ? "Ectomorph rep tip: 6–10 controlled reps on heavy compounds with 90–120s rest."
      : profile.bodyType === "Endomorph"
      ? "Endomorph rep tip: 12–15 steady reps with shorter 45–60s rest and conditioning finishers."
      : profile.bodyType === "Mesomorph"
      ? "Mesomorph rep tip: 8–12 balanced hypertrophy reps with progressive overload."
      : null;

  const handleLogWorkout = () => {
    if (!activeExercise) return;

    triggerHaptic("goal");

    const newWorkout: Workout = {
      id: Math.random().toString(36).substring(7),
      name: activeExercise.name,
      duration: duration,
      intensity: activeExercise.intensity as any,
      timestamp: new Date().toISOString(),
      type: selectedCategory
    };

    onUpdateProfile({
      ...profile,
      workouts: [...(profile.workouts || []), newWorkout]
    });

    setSessionSummary([
      { label: "duration", value: `${duration}m` },
      { label: "intensity", value: activeExercise.intensity.toLowerCase() },
      { label: "load type", value: selectedCategory.toLowerCase() },
      { label: "status", value: "certified" }
    ]);

    setIsLogged(true);
    setShowSuccess(true);
    setTimeout(() => {
      setIsLogged(false);
      setActiveExercise(null);
    }, 2500);
  };

  const filteredHistory = (profile.workouts || [])
    .filter(w => historyFilter === "ALL" || w.type === historyFilter)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const categories = [
    { id: "ALL", title: "All", desc: "All workouts", icon: Activity, img: IMAGES.welcome.athlete, bg: "bg-surface-high", border: "border-white/10", text: "text-white" },
    { id: "STRENGTH", title: "Strength", desc: "Raw strength", icon: Activity, img: IMAGES.goals.maintain, bg: "bg-primary/20", border: "border-primary/30", text: "text-primary" },
    { id: "HYPERTROPHY", title: "Hypertrophy", desc: "Muscle growth", icon: Dumbbell, img: IMAGES.goals.muscleGain, bg: "bg-surface-high", border: "border-white/10", text: "text-secondary" },
    { id: "CARDIO", title: "Endurance", desc: "Cardio & stamina", icon: Flame, img: IMAGES.goals.endurance, bg: "bg-accent/20", border: "border-accent/30", text: "text-accent" },
    { id: "FUNCTIONAL", title: "Flow & Stretch", desc: "Kinetic fluidity", icon: CheckCircle2, img: IMAGES.goals.rehab, bg: "bg-surface-high", border: "border-white/10", text: "text-slate-400" },
  ];

  const exercises = {
    STRENGTH: [
      {
        name: "LOW BAR SQUAT",
        target: "Posterior Chain / Quads",
        level: "ADVANCED",
        posture: [
          "Feet: Slightly wider than shoulder-width. Toes pointed 15-30 degrees out.",
          "Bar: Positioned on the rear deltoids (not the traps). Rigid upper back.",
          "Grip: Thumbs-around or suicide grip, pull the bar into your back.",
          "Descent: Hip-hinge first. Sit 'back' into the lift. Knees track over toes.",
          "Bottom: Break parallel. Keep chest 'proud' to avoid torso collapse.",
          "Drive: Think about 'spreading the floor' with your feet as you stand."
        ],
        technique: "Maximal motor unit recruitment. Used by elite powerlifters to maintain spine integrity under extreme load.",
        strategy: "The 'Elisarmosi' technique: Focus on the root—your feet. Spread the floor to ignite the glute-medius. Drive as if through concrete.",
        intensity: "ELITE"
      },
      {
        name: "CONVENTIONAL DEADLIFT",
        target: "Full Posterior / Core",
        level: "INTERMEDIATE",
        posture: [
          "Footing: Hip-width. Bar over mid-foot (1 inch from shins).",
          "Grip: Just outside the legs. Double overhand or mixed.",
          "Set-up: Drop hips until shins touch bar. Pull chest up, flatten spine.",
          "Pull: Pull the 'slack' out of the bar first. Squeeze armpits shut.",
          "Execution: Push the floor away. Bar must travel in a vertical line up shins.",
          "Lockout: Hips through. Do not hyper-extend the spine."
        ],
        technique: "The king of raw strength. Do not compromise spine neutrality for more weight. Reset after every rep.",
        strategy: "World-class sailors use deadlifts to build the lower-back armor needed for extreme oceanic conditions. Focus on the 'hinge'—not the 'pull'.",
        intensity: "ELITE"
      },
      {
        name: "OVERHEAD PRESS (OHP)",
        target: "Shoulders / Triceps",
        level: "BEGINNER",
        posture: [
          "Stance: Shoulder-width. Squeeze glutes and quads to lock your base.",
          "Grip: Slightly wider than shoulders. Elbows slightly in front of bar.",
          "Path: Head back as bar travels up. Press vertically.",
          "Lock: Punch through at the top, rotating shoulders to 'show armpits'.",
          "Breath: Hold top position, inhale, control the eccentric to chin."
        ],
        technique: "Strict press only. No leg drive permitted. Keep core braced.",
        intensity: "HIGH"
      }
    ],
    HYPERTROPHY: [
      {
        name: "INCLINE DB PRESS",
        target: "Upper Pectorals",
        level: "INTERMEDIATE",
        posture: [
          "Bench: 30-45 degrees.",
          "Retraction: Pull scapula together and DOWN.",
          "Stretch: Deep eccentric pause at the bottom of the rep.",
          "Squeeze: Imagine your biceps trying to touch each other."
        ],
        technique: "Upper chest focus. Essential for the 'armor-plated' look.",
        strategy: "The 'Elisarmosi' Mind-Muscle connection: Don't push the weight, pull your chest muscles together to move the load.",
        intensity: "HIGH"
      },
      {
        name: "PENDLAY ROWS",
        target: "Lats / Rhomboids",
        level: "ADVANCED",
        posture: [
          "Back: Perfectly parallel to the floor.",
          "Dead-Stop: The bar MUST touch the floor between every rep.",
          "Pull: Explosively to the lower chest/upper abdomen.",
          "Spine: Rigid. Use zero body-english (swinging)."
        ],
        technique: "Raw pulling power. Builds a back like a world-class sailor hauling massive lines.",
        strategy: "Focus on 'elbow drive'. Imagine pulling your elbows to the ceiling while your hands are just hooks.",
        intensity: "ELITE"
      },
      {
        name: "BICEP SPIDER CURLS",
        target: "Bicep Peak",
        level: "BEGINNER",
        posture: [
          "Leaning: Chest against the incline bench (45 deg).",
          "Arms: Hanging straight down, perpendicular to floor.",
          "Execution: Curl toward nose without moving the elbows.",
          "Contraction: 2-second hold at the top is mandatory."
        ],
        technique: "Absolute isolation. Eliminates all momentum and shoulder help.",
        strategy: "Squeeze the pinky against the bar more than the index finger to maximize bicep supination.",
        intensity: "MODERATE"
      },
      {
        name: "LATERAL RAISES (LEANING)",
        target: "Medial Deltoids",
        level: "BEGINNER",
        posture: [
          "Setup: Hold a pole or rack with one hand, lean away from it.",
          "Path: Lift DB to shoulder height in the scapular plane (30 deg forward).",
          "Tension: Constant tension at the bottom, don't let it rest."
        ],
        technique: "Maximizes the stretch on the medial deltoid for shoulder width.",
        intensity: "LOW"
      },
      {
        name: "HAMSTRING CURLS",
        target: "Hamstrings",
        level: "BEGINNER",
        posture: [
          "Machine: Adjust lever to sit just above your heels.",
          "Back: Pressed firmly against the pad.",
          "Pull: Smoothly toward your glutes.",
          "Release: Controlled eccentric phase is vital."
        ],
        technique: "Direct hamstring isolation. Perfect for metabolic stress.",
        intensity: "MODERATE"
      },
      {
        name: "TRICEP ROPE PUSHDOWNS",
        target: "Triceps (Lateral Head)",
        level: "BEGINNER",
        posture: [
          "Elbows: Glued to your ribs.",
          "Grip: Pull the rope ends apart at the bottom.",
          "Squeeze: Peak contraction for 1 second."
        ],
        technique: "Premier tricep isolation for arm thickness.",
        intensity: "MODERATE"
      },
      {
        name: "LEG PRESS (ELITE)",
        target: "Quads / Glutes",
        level: "ADVANCED",
        posture: [
          "Deeper: Lower the platform as deep as mobility allows without hip lift.",
          "Footing: Shoulder width, mid-track.",
          "Lockout: NEVER fully lock your knees under heavy load."
        ],
        technique: "Massive mechanical tension for quad growth.",
        strategy: "The 'Elisarmosi' Piston: Maintain constant rhythm. No rest at the top or bottom. Stay in the tension zone.",
        intensity: "ELITE"
      },
      {
        name: "BULGARIAN SPLIT SQUATS",
        target: "Quads / Glutes",
        level: "ADVANCED",
        posture: [
          "Balance: Rear foot elevated on a bench or roller.",
          "Stance: Deep enough to keep front knee from tracking too far past toes.",
          "Torso: Lean forward slightly for glute focus, stay upright for quads.",
          "Depth: Back knee should almost touch the floor."
        ],
        technique: "Unilateral growth. Fixes strength imbalances while torching the quads.",
        strategy: "The 'Elisarmosi' Rooting: Root your front foot like a tripod. Drive through the mid-foot to maximize stability.",
        intensity: "ELITE"
      }
    ],
    CARDIO: [
       {
         name: "ASSAULT BIKE SPRINTS",
         target: "Anaerobic conditioning",
         level: "INTERMEDIATE",
         posture: [
           "Saddle: Set to hip-bone height.",
           "Push: 50% leg drive, 50% arm push-pull.",
           "Core: Do not collapse. Breathe through the diaphragm."
         ],
         technique: "Total metabolic ignition. Used for VO2 max expansion.",
         strategy: "The 'Sailor's Lung': Rhythm is everything. Breathe 2x per full cycle. Do not hold your breath during the sprint.",
         intensity: "ELITE"
       },
       {
         name: "BATTLE ROPES",
         target: "Shoulders / Core / Cardio",
         level: "BEGINNER",
         posture: [
           "Stance: Quarter-squat, stable base.",
           "Grip: Firm but not 'choking' the rope.",
           "Motion: Alternating waves, keep the waves small and fast."
         ],
         technique: "Excellent for low-impact high-intensity conditioning.",
         intensity: "HIGH"
       },
       {
         name: "HIIT BOX JUMPS",
         target: "Plyometric Explosiveness",
         level: "INTERMEDIATE",
         posture: [
           "Landing: Soft as a cat. Sink into a 1/4 squat.",
           "Hips: Fully extend at the top before stepping down.",
           "Hands: Use as counter-weights for height."
         ],
         technique: "Fast-twitch fiber recruitment. High calorie expenditure.",
         strategy: "Focus on 'spring' effect. Spend as little time on the ground as possible between jumps.",
         intensity: "HIGH"
       },
       {
         name: "MOUNT CLIMBERS",
         target: "Core / Cardio",
         level: "BEGINNER",
         posture: [
           "Position: High plank. Shoulders over wrists.",
           "Legs: Drive knees to chest rapidly.",
           "Hips: Keep them low, avoid 'piking' into the air."
         ],
         technique: "Core stability under cardiovascular stress.",
         intensity: "MODERATE"
       },
       {
         name: "BEER PULPS (BURPEES)",
         target: "Full Body Conditioning",
         level: "ADVANCED",
         posture: [
           "Descent: Chest MUST touch the floor.",
           "Jump: Immediately into a pull-up from the floor jump.",
           "Tempo: Steady. Avoid long pauses between reps."
         ],
         technique: "Full-body conditioning for stamina and fat loss.",
         strategy: "The 'Elisarmosi' Flow: Maintain a consistent breathing rhythm. Slow is smooth, smooth is fast.",
         intensity: "ELITE"
       },
       {
         name: "ROWING INTERVALS",
         target: "Full Body Endurance",
         level: "BEGINNER",
         posture: [
           "Catch: Lean forward, shins vertical.",
           "Drive: Legs first, then swing back, then pull arms.",
           "Recovery: Reverse order (arms, swing, legs)."
         ],
         technique: "Premier cardiovascular baseline builder.",
         strategy: "Focus on the 'drive'. Power comes from the legs, the arms just finish the stroke.",
         intensity: "HIGH"
       },
       {
         name: "JUMPING JACKS (KINETIC)",
         target: "Full Body / Vascular",
         level: "BEGINNER",
         posture: [
           "Arms: Full range of motion above head.",
           "Feet: Light on the balls of your feet.",
           "Tempo: Fast and consistent."
         ],
         technique: "Essential movement for dynamic warm-up and basic conditioning.",
         intensity: "LOW"
       },
       {
         name: "SECTION BIKE (SPIN)",
         target: "Aerobic Base",
         level: "BEGINNER",
         posture: [
           "Cadence: 80-90 RPM.",
           "Heart Rate: Maintain 60-70% of Max HR.",
           "Duration: 30-60 minutes."
         ],
         technique: "The foundation of all performance. Builds mitochondrial density.",
         intensity: "MODERATE"
       }
    ],
    FUNCTIONAL: [
      {
        name: "90/90 HIP SWITCH",
        target: "Hip Internal/External Rotation",
        level: "BEGINNER",
        posture: [
          "Setup: Legs at 90-degree angles on the floor.",
          "Torso: Perfectly upright. Avoid leaning back too much.",
          "Switch: Slowly rotate across the center using hip power only."
        ],
        technique: "Fundamental mobility. Unlocks performance for squats and runs.",
        strategy: "Imagine your pelvis is a bowl of water—don't let it spill during the transition.",
        intensity: "LOW"
      },
      {
        name: "BANDED FACE PULLS",
        target: "Rear Delts / External Rotators",
        level: "BEGINNER",
        posture: [
          "Grip: Neutral, pull toward your forehead.",
          "Elbows: Keep them higher than your wrists.",
          "Squeeze: Hold the contraction for 2s at the back."
        ],
        technique: "Essential for shoulder health and posture.",
        intensity: "LOW"
      },
      {
        name: "DEEP LUNGE + T-SPINE",
        target: "Full Body Mobility",
        level: "BEGINNER",
        posture: [
          "Stance: Deep lunge, inside hand on floor.",
          "Rotation: Reach free hand to ceiling, following with eyes.",
          "Breath: Exhale as you reach higher."
        ],
        technique: "The 'World's Greatest Stretch'. Opens hips, back, and shoulders.",
        strategy: "Helps warm up your hips, upper back, and shoulders before every training session.",
        intensity: "MODERATE"
      },
      {
        name: "TURKISH GET-UP",
        target: "Shoulder Stability / Core",
        level: "ADVANCED",
        posture: [
          "Focus: Eyes NEVER leave the weight.",
          "Stability: Shoulder packed and locked throughout.",
          "Sequence: Elbow -> Hand -> Hips -> Knee -> Stand."
        ],
        technique: "The ultimate survival movement. Total joint integrity.",
        strategy: "Move meticulously. Each stage of the TGU is its own exercise. Do not rush.",
        intensity: "HIGH"
      },
      {
        name: "BEAST CRAWL",
        target: "Core / Shoulder Stability",
        level: "INTERMEDIATE",
        posture: [
          "Start: All fours, knees hovering 1 inch off floor.",
          "Movement: Opposite hand and foot move forward together.",
          "Back: Flat as a table. No rocking hips."
        ],
        technique: "Total core integration and coordination.",
        intensity: "HIGH"
      },
      {
        name: "COSSACK SQUATS",
        target: "Adductor / Hip Strength",
        level: "INTERMEDIATE",
        posture: [
          "Stance: Very wide. One leg stays straight.",
          "Descent: Sit back into the folded leg. Heel MUST stay on the floor.",
          "Pivot: Point the straight leg's toes to the ceiling."
        ],
        technique: "Lateral mobility and strength. Critical for athletic change of direction.",
        strategy: "The 'Elisarmosi' Balance: Keep your chest up like you're holding a heavy goblet. Don't let your torso collapse.",
        intensity: "MODERATE"
      },
      {
        name: "CAT-COW (SPINAL FLOW)",
        target: "Spinal Mobility",
        level: "BEGINNER",
        posture: [
          "Position: On all fours, shoulders over wrists.",
          "Cow: Inhale, drop belly, look up.",
          "Cat: Exhale, round spine, tuck chin."
        ],
        technique: "Smooth spinal mobility warm-up.",
        strategy: "Move with your breath. Imagine every vertebra moving one by one like a wave.",
        intensity: "LOW"
      },
      {
        name: "CHILD'S POSE (RECOVERY)",
        target: "Lower Back / Hips",
        level: "BEGINNER",
        posture: [
          "Knees: Wide, big toes touching.",
          "Arms: Extended forward or relaxed by sides.",
          "Breathe: Deeply into the back of your ribcage."
        ],
        technique: "Parasympathetic nervous system activation. Elite recovery.",
        strategy: "The 'Safe Harbor': Use this to reset after extreme intensity bouts.",
        intensity: "LOW"
      },
      {
        name: "PIGEON POSE (KINETIC)",
        target: "Glutes / External Rotators",
        level: "BEGINNER",
        posture: [
          "Front Leg: Folded in front at 90 degrees if possible.",
          "Back Leg: Extended straight back, hips square to the floor.",
          "Active: Press the front knee and foot into the floor for 5s, then relax and sink deeper."
        ],
        technique: "Deep hip recovery stretch for athletes and lifters.",
        strategy: "Focus on the 'sink'. Exhale profoundly as you lower your torso toward the front shin.",
        intensity: "LOW"
      },
      {
        name: "SCORPION STRETCH",
        target: "Hip Flexors / Lower Back",
        level: "INTERMEDIATE",
        posture: [
          "Start: Lying face down, arms out like a 'T'.",
          "Movement: Lift one leg and reach across to the opposite hand.",
          "Ground: Keep both shoulders pinned to the floor."
        ],
        technique: "Dynamic rotational mobility. Unlocks the entire anterior chain.",
        strategy: "The 'Sailor's Rotation': Imagine wringing out a wet towel through your core. Smooth, controlled motion only.",
        intensity: "MODERATE"
      },
      {
        name: "NECK & TRAP RELEASE",
        target: "Cervical Spine / Traps",
        level: "BEGINNER",
        posture: [
          "Sit tall, shoulder blades down.",
          "Drop ear to shoulder, keeping shoulders level.",
          "Apply light pressure with hand only if needed."
        ],
        technique: "Essential for sedentary operatives with high screen-time.",
        intensity: "LOW"
      },
      {
        name: "WRIST MOBILITY FLOW",
        target: "Forearms / Wrists",
        level: "BEGINNER",
        posture: [
          "On all fours, fingers pointing toward knees.",
          "Gently rock back to stretch the forearms.",
          "Rotate hands to point outwards and rock side to side."
        ],
        technique: "Prevents RSIs and prepares joints for heavy pressing.",
        intensity: "LOW"
      }
    ]
  };

  return (
    <AppScaffold className="pb-32 relative">
      {/* Precision Bio-Matrix Background */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.1] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1541534741688-6078c64b52d3?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.4]" 
            alt="sync-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 blur-[120px] rounded-full animate-pulse" />
        
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-ex" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-ex)" />
        </svg>
      </div>

      <motion.header 
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mt-8 border-l-[8px] md:border-l-[12px] border-primary pl-6 py-2 text-left"
      >
        <h1 className="text-[20px] font-semibold leading-tight text-secondary not-italic">
          Workouts
        </h1>
        <p className="text-[12px] text-slate-400 not-italic mt-0.5">Bio-Sync Studio</p>
        <p className="mt-2 text-slate-300 max-w-sm md:max-w-md font-normal text-[15px] not-italic">
          Strength, cardio, and mobility workouts for your goals.
        </p>
      </motion.header>

      {/* Categories Grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <motion.button 
              key={cat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              onClick={() => {
                setSelectedCategory(cat.id as Category);
                setSearchQuery("");
              }}
              className={cn(
                "group relative h-40 overflow-hidden rounded-[32px] transition-all duration-500 shadow-2xl border",
                isActive ? cn(cat.bg, cat.border, "ring-4 ring-primary/10 bg-surface") : "bg-surface/40 hover:bg-surface-high border-white/5 text-secondary"
              )}
            >
              {isActive && (
                <div className="absolute top-4 right-4 z-20">
                  <div className="bg-primary text-black p-1 rounded-full shadow-lg">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                </div>
              )}
              <div className="absolute inset-0 z-0">
                <ResponsiveImage 
                  src={cat.img} 
                  className={cn("w-full h-full transition-all duration-1000 object-cover grayscale brightness-[0.2]", isActive ? "opacity-30 grayscale-0 brightness-[0.4] scale-110" : "opacity-[0.05] group-hover:opacity-10")}
                  alt={cat.title}
                  widths={[300]}
                />
                {isActive && <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />}
              </div>
              <div className="relative z-10 p-4 md:p-6 h-full flex flex-col justify-between items-start text-left">
                <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-all duration-500 border shadow-2xl", isActive ? "bg-primary text-black scale-110 border-primary" : "bg-background text-slate-400 border-white/10")}>
                  <Icon className={cn("w-4 h-4 md:w-5 md:h-5", isActive && "animate-pulse")} />
                </div>
                <div className="space-y-1">
                  <h3 className={cn("text-[16px] font-semibold not-italic", isActive ? "text-primary" : "text-white")}>{cat.title}</h3>
                  <p className={cn("text-[12px] font-medium not-italic mt-1", isActive ? "text-white/90" : "text-slate-400")}>{cat.desc}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* Body Type Rep-Range Tip (never alters calories) */}
      {repRangeTip && (
        <div className="mt-6 p-4 rounded-2xl bg-primary/10 border border-primary/25 flex items-center gap-3 text-left">
          <Dumbbell className="w-5 h-5 text-primary shrink-0" />
          <div className="text-xs text-slate-200 font-bold">
            <span>{repRangeTip}</span>{" "}
            <span className="text-slate-400 font-medium">(Training guidance only — calorie targets stay unchanged.)</span>
          </div>
        </div>
      )}

      {/* Exercises List */}
      <section ref={libraryRef} className="space-y-8 mt-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-[20px] font-semibold text-secondary not-italic">
              {searchQuery ? "Filtered workouts" : `${selectedCategory.charAt(0) + selectedCategory.slice(1).toLowerCase()} exercises`}
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative group w-full md:w-80"
          >
            <div className="absolute inset-0 bg-primary/5 blur-xl group-focus-within:opacity-100 transition-opacity opacity-0" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary opacity-50" />
              <input 
                type="text" 
                placeholder="filter exercises..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-high/50 border border-white/5 rounded-2xl px-5 py-3 pl-10 pr-10 font-bold lowercase tracking-tight text-xs text-secondary focus:ring-2 focus:ring-primary/10 focus:border-primary/40 transition-all placeholder:text-slate-500"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-primary transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(searchQuery 
            ? Object.values(exercises).flat().filter(ex => 
                ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                ex.target.toLowerCase().includes(searchQuery.toLowerCase())
              )
            : selectedCategory === "ALL" 
              ? Object.values(exercises).flat()
              : (exercises as any)[selectedCategory] || []
          ).map((ex: any, idx: number) => {
            const plan = profile.subscription?.plan || "FREE";
            const isLocked = (plan === "FREE" && ex.level === "ADVANCED") || 
                             (plan === "FREE" && ex.level === "ELITE") ||
                             (plan === "BASIC" && ex.level === "ELITE");

            // Mapping names to Unsplash images for better relevance
            const bgImg = imageMap[ex.name] || "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=400&auto=format&fit=crop";

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.05 }}
              >
                <Card 
                  className={cn(
                    "p-8 bg-surface-high/40 border border-white/5 shadow-2xl transition-all group relative overflow-hidden rounded-[32px] cursor-pointer",
                    isLocked ? "opacity-75 grayscale hover:opacity-95 hover:border-primary/40" : "hover:bg-surface-high hover:border-primary/30"
                  )}
                  onClick={() => {
                    if (isLocked) {
                      window.dispatchEvent(new CustomEvent('change-view', { detail: 'subscription' }));
                      return;
                    }
                    setActiveExercise(ex);
                  }}
                >
                  <div className="absolute inset-0 z-0">
                    <img src={bgImg} className="w-full h-full object-cover opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-1000" alt={ex.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-high via-surface-high/60 to-transparent" />
                  </div>
                  
                  {isLocked && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[2px]">
                      <Lock className="w-8 h-8 text-primary mb-3" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Unlock with {ex.level === "ELITE" ? "Elite" : "Core"}</span>
                    </div>
                  )}
                  <div className="space-y-6 relative z-10 text-left">
                    <div className="space-y-2">
                      <div className={cn(
                        "text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full w-fit border border-white/5 italic",
                        ex.level === "BEGINNER" ? "bg-primary/20 text-primary border-primary/30" : 
                        ex.level === "INTERMEDIATE" ? "bg-secondary/20 text-secondary border-secondary/30" : 
                        "bg-red-500/20 text-red-500 border-red-500/30"
                      )}>
                        {ex.level.toLowerCase()}
                      </div>
                      <h3 className="text-2xl font-black lowercase tracking-tighter leading-none text-white group-hover:text-primary transition-colors italic">{ex.name.toLowerCase()}</h3>
                      <p className="text-[10px] font-extrabold text-slate-300 lowercase tracking-tight italic">{ex.target.toLowerCase()}</p>
                    </div>
                    
                    <div className="flex justify-between items-center bg-background/50 backdrop-blur-sm p-4 rounded-2xl transition-all border border-white/5 group-hover:border-primary/20">
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Intensity <span className="text-primary opacity-100 ml-1 font-black">[{ex.intensity.toLowerCase()}]</span></span>
                       <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center border border-white/5 group-hover:bg-primary group-hover:text-black transition-all">
                        {isLocked ? <Lock className="w-4 h-4" /> : <ChevronRight className="w-5 h-5" />}
                       </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Posture Overlay */}
      <AnimatePresence>
        {activeExercise && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-secondary/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              className="w-full max-w-5xl my-auto"
            >
              <Card className="p-0 bg-surface border-white/10 shadow-[0_32px_128px_-12px_rgba(0,0,0,0.8)] relative overflow-hidden rounded-[48px] border">
                <div className="absolute top-8 right-8 z-50">
                  <button 
                    onClick={() => setActiveExercise(null)}
                    className="text-slate-500 hover:text-secondary transition-colors group"
                  >
                    <div className="p-3 rounded-full bg-black/40 backdrop-blur-xl group-hover:bg-primary border border-white/10 group-hover:text-black">
                      <X className="w-6 h-6" />
                    </div>
                  </button>
                </div>

                <div className="relative h-64 md:h-80 overflow-hidden">
                   <ResponsiveImage 
                    src={imageMap[activeExercise.name] || "https://images.unsplash.com/photo-1517838276537-9229614441df?q=80&w=1200&auto=format&fit=crop"} 
                    className="w-full h-full object-cover grayscale brightness-[0.6] group-hover:grayscale-0 transition-all duration-[3s]" 
                    alt={activeExercise.name} 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
                  <div className="absolute bottom-10 left-10 right-10 flex flex-col items-start gap-4">
                     <div className="flex items-center gap-3">
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.4em] px-4 py-2 bg-primary text-black rounded-full italic shadow-2xl">Verified Session</span>
                        <div className={cn(
                          "px-4 py-2 text-[9px] font-extrabold uppercase rounded-full border border-white/10 bg-black/40 backdrop-blur-md",
                          activeExercise.level === "BEGINNER" ? "text-emerald-400" : 
                          activeExercise.level === "INTERMEDIATE" ? "text-amber-400" : 
                          "text-red-400"
                        )}>
                          {activeExercise.level.toLowerCase()}
                        </div>
                     </div>
                     <h2 className="text-[20px] md:text-2xl font-semibold text-white not-italic">{activeExercise.name.charAt(0) + activeExercise.name.slice(1).toLowerCase()}</h2>
                     <p className="text-primary text-[15px] font-medium not-italic opacity-90">Target: {activeExercise.target}</p>
                  </div>
                </div>

                <div className="relative z-10 p-10 md:p-16 space-y-16">
                   <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                      <div className="lg:col-span-12 xl:col-span-12 space-y-8">
                          <div className="space-y-6">
                            <div className="flex items-center gap-4 border-l-4 border-primary pl-4">
                               <Footprints className="text-primary w-5 h-5 animate-bounce" />
                               <h4 className="text-xl font-extrabold text-on-background lowercase italic tracking-tight">Form & Execution</h4>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                               {activeExercise.posture.map((step: string, i: number) => (
                                 <div key={i} className="flex gap-4 p-6 rounded-3xl bg-surface-high hover:bg-primary/5 transition-all group border border-white/5 hover:border-primary/20">
                                    <div className="w-10 h-10 flex-shrink-0 bg-surface shadow-xl rounded-xl flex items-center justify-center font-extrabold text-sm text-primary transition-all group-hover:bg-primary group-hover:text-white border border-white/5 group-hover:rotate-6">
                                      {i+1}
                                    </div>
                                    <p className="text-base font-bold text-slate-300 group-hover:text-on-background transition-colors leading-relaxed text-left lowercase tracking-tight">
                                      {step.toLowerCase()}
                                    </p>
                                 </div>
                               ))}
                            </div>
                         </div>

                         {activeExercise.strategy && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              className="p-8 rounded-[40px] bg-primary/10 border border-primary/20 shadow-2xl relative overflow-hidden"
                            >
                               <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                                 <Crown className="w-12 h-12 md:w-24 md:h-24 text-primary" />
                               </div>
                               <div className="relative z-10 space-y-4">
                                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary italic flex items-center gap-2">
                                     <Shield className="w-3 h-3" /> Elite Performance Strategy
                                  </h4>
                                  <p className="text-xl md:text-2xl font-black text-white italic tracking-tighter leading-tight lowercase">
                                    "{activeExercise.strategy.toLowerCase()}"
                                  </p>
                                  <div className="pt-4 flex gap-4">
                                    <div className="px-4 py-2 bg-black/40 rounded-full border border-white/5 text-[12px] font-semibold text-primary not-italic">Pro technique</div>
                                    <div className="px-4 py-2 bg-black/40 rounded-full border border-white/5 text-[12px] font-semibold text-secondary not-italic">Coach tip</div>
                                  </div>
                               </div>
                            </motion.div>
                         )}
                      </div>

                      <div className="lg:col-span-12 xl:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-white/5 pt-10">
                         <Card className="p-8 bg-surface-high border border-white/5 rounded-[40px] relative overflow-hidden group shadow-2xl">
                            <div className="absolute -top-10 -right-10 opacity-[0.05] text-primary group-hover:scale-110 transition-transform duration-1000">
                                <Zap className="w-20 h-20 md:w-40 md:h-40" />
                            </div>
                            <h4 className="text-[13px] font-semibold text-primary mb-6 flex items-center gap-2 not-italic">
                              <Zap className="w-3 h-3" /> Form cue
                            </h4>
                            <p className="text-xl font-extrabold lowercase tracking-tighter text-secondary leading-relaxed italic text-left opacity-90">
                              "{activeExercise.technique.toLowerCase()}"
                            </p>
                            <div className="mt-10 pt-10 border-t border-white/5 flex flex-col gap-6">
                              <div className="flex justify-between items-center bg-background p-5 rounded-3xl border border-white/5">
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Prime Cue</span>
                                <span className="text-xs font-extrabold uppercase tracking-widest text-primary italic text-left">Zero momentum. Peak tension.</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Target Intensity</span>
                                <div className="flex gap-1">
                                  {[1,2,3,4,5].map(tick => (
                                    <div key={tick} className={cn("w-6 h-1.5 rounded-full transition-all", tick <= (activeExercise.intensity === 'ELITE' ? 5 : 4) ? "bg-primary" : "bg-slate-700")} />
                                  ))}
                                </div>
                              </div>
                            </div>
                         </Card>
                         
                         <div className="flex flex-col justify-between space-y-10">
                            <div className="space-y-8 bg-surface-high p-8 rounded-[40px] border border-white/5 shadow-2xl">
                               <div className="flex justify-between items-end">
                                  <span className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-slate-300">session window</span>
                                  <span className="text-4xl font-extrabold italic text-secondary tracking-tighter">{duration} <span className="text-sm text-slate-400 uppercase italic opacity-60">MIN</span></span>
                               </div>
                               <input 
                                 type="range" 
                                 min="5" 
                                 max="120" 
                                 step="5"
                                 value={duration}
                                 onChange={(e) => setDuration(parseInt(e.target.value))}
                                 className="w-full h-2 bg-surface rounded-full appearance-none cursor-pointer accent-primary border border-white/5"
                               />
                            </div>

                            <Button 
                              size="xl" 
                              className={cn(
                                "w-full py-8 group transition-all duration-700 rounded-[32px] shadow-2xl shadow-primary/20 text-xl font-black italic tracking-tighter border-none",
                                isLogged ? "bg-accent/40 scale-[0.98]" : "bg-primary hover:bg-primary-dark"
                              )} 
                              onClick={handleLogWorkout}
                              disabled={isLogged}
                            >
                               {isLogged ? (
                                 <span className="lowercase flex items-center justify-center gap-4">
                                   <CheckCircle2 className="w-8 h-8 animate-bounce" /> session certified
                                 </span>
                               ) : (
                                 <span className="lowercase flex items-center justify-center gap-4">
                                   finalize session <ArrowRightCircle className="w-8 h-8 group-hover:translate-x-3 transition-transform" />
                                 </span>
                               )}
                            </Button>
                         </div>
                      </div>
                   </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission History */}
      <section className="space-y-8 pt-16 border-t border-slate-100">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="border-l-8 border-secondary pl-6">
            <h2 className="text-3xl font-extrabold tracking-tight lowercase text-secondary leading-none mb-2">Activities</h2>
            <p className="text-sm text-slate-300 font-medium lowercase">Your personal history of growth and resilience</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["ALL", "STRENGTH", "HYPERTROPHY", "CARDIO", "FUNCTIONAL"].map((filter) => (
              <button
                key={filter}
                onClick={() => setHistoryFilter(filter as any)}
                className={cn(
                  "px-5 py-2.5 rounded-2xl text-[10px] font-extrabold uppercase tracking-widest transition-all",
                  historyFilter === filter 
                    ? "bg-secondary text-white shadow-lg" 
                    : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-secondary"
                )}
              >
                {filter.toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHistory.length > 0 ? (
            filteredHistory.map((w) => {
               const workoutImg = "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop";
               return (
                <Card key={w.id} className="p-8 bg-surface border-white/5 shadow-2xl group hover:shadow-primary/5 hover:border-white/10 transition-all rounded-[40px] hover:-translate-y-1 relative overflow-hidden">
                  <div className="absolute inset-0 z-0 opacity-[0.05] group-hover:opacity-[0.12] transition-all duration-700">
                    <img src={workoutImg} className="w-full h-full object-cover scale-110 group-hover:scale-100" alt={w.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-transparent" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-2 px-3 py-1 bg-primary/10 rounded-full w-fit border border-primary/20 italic">{w.type.toLowerCase()}</span>
                        <h4 className="text-2xl font-black tracking-tighter lowercase text-secondary group-hover:text-primary transition-colors line-clamp-1 italic">{w.name.toLowerCase()}</h4>
                      </div>
                      <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1 italic">
                        {new Date(w.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center bg-surface-high p-5 rounded-[28px] group-hover:bg-primary/5 transition-all border border-white/5 shadow-inner">
                       <div className="flex items-center gap-3">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest">Load</span>
                          <span className={cn(
                             "text-xs font-black uppercase tracking-widest italic",
                             w.intensity === "ELITE" ? "text-red-500" : 
                             w.intensity === "HIGH" ? "text-accent" : 
                             "text-primary"
                          )}>{w.intensity.toLowerCase()}</span>
                       </div>
                       <div className="flex items-center gap-3">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest">Time</span>
                          <span className="text-sm font-black text-secondary lowercase italic">{w.duration} <span className="text-[10px] opacity-40">min</span></span>
                       </div>
                    </div>
                  </div>
                </Card>
               );
            })
          ) : (
            <div className="col-span-full py-16 px-6 bg-surface-high/60 rounded-3xl border border-white/10 flex flex-col items-center justify-center text-center space-y-5 shadow-inner">
               <Activity className="w-12 h-12 text-primary/70" />
               <p className="text-lg font-bold text-slate-200">
                 No activity yet. Connect steps or start a workout.
               </p>
               <div className="flex flex-wrap justify-center gap-3">
                 <Button
                   type="button"
                   variant="ghost"
                   onClick={() => {
                     onUpdateProfile({
                       ...profile,
                       stepsConnected: true,
                       performance: {
                         steps: profile.performance?.steps || 0,
                         caloriesBurned: profile.performance?.caloriesBurned || 0,
                         streak: profile.performance?.streak || 0,
                       },
                     });
                     triggerBioSyncToast({
                       title: "STEPS CONNECTED",
                       message: "Step tracking enabled. Log or sync daily steps from Home.",
                       type: "success",
                       haptic: "success",
                     });
                     window.dispatchEvent(new CustomEvent("change-view", { detail: "dashboard" }));
                   }}
                   className="px-5 py-3 rounded-2xl border border-white/15 font-black text-xs flex items-center gap-2"
                 >
                   <Footprints className="w-4 h-4 text-primary" />
                   <span>Connect steps</span>
                 </Button>
                 <Button
                   type="button"
                   onClick={() => libraryRef.current?.scrollIntoView({ behavior: "smooth" })}
                   className="px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2"
                 >
                   <Dumbbell className="w-4 h-4" />
                   <span>Start a workout</span>
                 </Button>
               </div>
            </div>
          )}
        </div>
      </section>

      <SuccessFeedback 
        isVisible={showSuccess} 
        onClose={() => setShowSuccess(false)} 
        title="Workout Logged"
        subtitle="Your journey continues with strength"
        summary={sessionSummary}
        type="MISSION"
      />
    </AppScaffold>
  );
};
