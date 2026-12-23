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
  User as UserIcon,
  Crown
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { View, UserProfile } from "@/src/types";
import { IMAGES } from "@/src/constants";
import { auth, signOut } from "../lib/firebase";
import { ResponsiveImage } from "@/src/components/ResponsiveImage";
import { Logo } from "@/src/components/Logo";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import { CoachIcon } from "@/src/components/CoachIcon";

import { ICONS } from "../constants";

interface NavProps {
  currentView: View;
  setView: (view: View) => void;
}

interface TopAppBarProps {
  profile: UserProfile | null;
  demoMode?: boolean;
}

export const TopAppBar = ({ profile, demoMode }: TopAppBarProps) => {
  const user = auth.currentUser;

  return (
    <header className="fixed top-0 w-full z-50 bg-background/85 backdrop-blur-xl border-b border-white/5 flex justify-between items-center px-3 md:px-4 h-14">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "profile" }))}
          aria-label="Profile"
          data-testid="nav-avatar-profile"
          className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-high border border-white/15 overflow-hidden shadow-md cursor-pointer hover:border-primary/60 transition-colors shrink-0"
        >
          <ResponsiveImage
            src={profile?.photoURL || user?.photoURL || IMAGES.profile.user}
            alt={profile?.name || user?.displayName || "Profile"}
            className="w-full h-full object-cover"
            widths={[48]}
            sizes="36px"
          />
        </button>
        <Logo size="sm" />
        {(demoMode || profile?.isDemo) && (
          <span
            data-testid="demo-badge"
            className="px-2 py-0.5 rounded bg-amber-400 text-black text-[11px] font-bold uppercase tracking-wider shrink-0 shadow-sm not-italic"
          >
            DEMO
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <ThemeToggle variant="compact" />
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("change-view", { detail: "subscription" }))}
          className="text-amber-400 hover:text-amber-300 transition-all p-2 rounded-full hover:bg-white/5 flex items-center gap-1"
          aria-label="Pro"
          data-testid="nav-crown-pro"
        >
          <Crown className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export const BottomNavBar = ({ currentView, setView }: NavProps & { profile: UserProfile | null }) => {
  const navItems: { id: View; label: string; icon: any; isCenterScan?: boolean; isCoach?: boolean }[] = [
    { id: "dashboard", label: "Home", icon: Home },
    { id: "nutrition", label: "Food", icon: Utensils },
    { id: "scanner", label: "Scan", icon: Camera, isCenterScan: true },
    { id: "exercises", label: "Train", icon: Dumbbell },
    { id: "ai-coach", label: "Coach", icon: CoachIcon, isCoach: true },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 w-full h-16 pb-safe grid grid-cols-5 bg-surface/95 backdrop-blur-2xl border-t border-white/10 z-50 px-1"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;

        if (item.isCenterScan) {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-label="Scan"
              data-testid="bottom-nav-scan"
              className="flex flex-col items-center justify-center relative group py-1"
            >
              <span
                className={cn(
                  "-mt-5 w-12 h-12 rounded-full bg-emerald-500 text-black shadow-lg shadow-emerald-500/30 border-4 border-surface flex items-center justify-center transition-transform duration-200 group-hover:scale-105",
                  isActive && "ring-2 ring-emerald-300"
                )}
              >
                <Icon className="w-5 h-5" />
              </span>
              <span
                className={cn(
                  "text-[13px] font-semibold not-italic leading-none mt-0.5",
                  isActive ? "text-primary" : "text-slate-200"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            className={cn(
              "flex flex-col items-center justify-center transition-all duration-200 relative rounded-xl mx-0.5 group py-1",
              isActive ? "text-primary bg-primary/10" : "text-slate-300 hover:text-white hover:bg-white/5"
            )}
          >
            {item.isCoach ? (
              <CoachIcon className={cn("w-6 h-6 mb-0.5 transition-transform", isActive && "scale-105")} />
            ) : (
              <Icon className={cn("w-5 h-5 mb-0.5 transition-transform", isActive && "scale-105 text-primary")} />
            )}
            <span className="text-[13px] font-medium not-italic leading-none">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
