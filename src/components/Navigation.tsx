import { 
  Home, 
  Utensils, 
  Camera, 
  BookOpen, 
  BarChart2, 
  Bell, 
  Bolt,
  LogOut,
  Dumbbell,
  TrendingUp,
  Brain,
  Sparkles,
  User as UserIcon
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { View, UserProfile } from "@/src/types";
import { IMAGES } from "@/src/constants";
import { auth, signOut } from "../lib/firebase";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { Logo } from "@/src/components/Logo";

import { ICONS } from "../constants";

interface NavProps {
  currentView: View;
  setView: (view: View) => void;
}

interface TopAppBarProps {
  profile: UserProfile | null;
}

export const TopAppBar = ({ profile }: TopAppBarProps) => {
  const user = auth.currentUser;

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center px-4 h-14">
      <Logo size="sm" />
      <div className="flex items-center gap-4">
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('change-view', { detail: 'scanner' }))}
          className="text-slate-300 hover:text-primary transition-all p-2 rounded-xl hover:bg-white/5"
        >
          <Camera size={ICONS.small} />
        </button>
        <button className="text-slate-300 hover:text-primary transition-all p-2 rounded-xl hover:bg-white/5">
          <Bell size={ICONS.small} />
        </button>
        <div className="w-8 h-8 rounded-xl bg-surface-high border border-white/5 overflow-hidden shadow-xl">
          <ResponsiveImage 
            src={profile?.photoURL || user?.photoURL || IMAGES.profile.user} 
            alt={user?.displayName || "User"} 
            className="w-full h-full grayscale brightness-110 hover:grayscale-0 transition-all object-cover"
            widths={[48]}
            sizes="36px"
          />
        </div>
      </div>
    </header>
  );
};

export const BottomNavBar = ({ currentView, setView, profile }: NavProps & { profile: UserProfile | null }) => {
  const plan = profile?.subscription?.plan || "FREE";
  
  const navItems: { id: View; label: string; icon: any; restricted?: boolean }[] = [
    { id: "dashboard", label: "home", icon: Home },
    { id: "nutrition", label: "fuel", icon: Utensils },
    { id: "ai-coach", label: "guide", icon: Brain, restricted: plan === "FREE" },
    { id: "progress", label: "sync", icon: TrendingUp, restricted: plan === "FREE" },
    { id: "exercises", label: "ops", icon: Dumbbell },
    { id: "profile", label: "bio", icon: UserIcon },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full h-16 pb-safe grid grid-cols-6 bg-surface/95 backdrop-blur-2xl border-t border-white/5 z-50 px-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => {
              if (item.restricted) {
                setView("subscription");
                return;
              }
              setView(item.id);
            }}
            className={cn(
              "flex flex-col items-center justify-center transition-all duration-300 relative rounded-xl mx-0.5 group",
              isActive ? "text-primary bg-primary/10" : "text-slate-200 hover:text-white hover:bg-white/10"
            )}
          >
            {item.restricted && (
              <div className="absolute top-1 right-1">
                <Bolt size={ICONS.tiny} className="text-amber-500 animate-pulse" />
              </div>
            )}
            <Icon size={ICONS.tiny} className={cn("mb-1 transition-all duration-500", isActive && "scale-110 rotate-3 text-primary")} />
            <span className={cn(
               "font-black text-[7px] tracking-[0.1em] transition-all uppercase italic",
               isActive ? "opacity-100" : "opacity-90"
            )}>
              {item.restricted ? "pro" : item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
