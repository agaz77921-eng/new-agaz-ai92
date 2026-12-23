import React, { useState, useEffect, useMemo, useRef } from "react";
import { UserProfile } from "../types";
import { Card } from "../components/Card";
import {
  Terminal,
  Activity,
  Zap,
  Shield,
  RefreshCw,
  ArrowRight,
  ChevronRight,
  Sprout,
  Dna,
  Send,
  AlertCircle,
  Plus,
} from "lucide-react";
import { cn } from "../lib/utils";
import { getProactiveInsights, getCoachAdvice } from "../services/aiService";
import { CoachIcon } from "../components/CoachIcon";
import { Button } from "../components/Button";
import { getTodayEatenTotals, getRemainingKcal } from "../lib/nutritionCalc";

interface AICoachViewProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

interface CoachChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

const STARTER_PROMPTS = [
  "How much protein do I need?",
  "Give me a high protein breakfast",
  "Review my intake today",
  "Quick fat-loss dinner idea",
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function buildGreeting(profile: UserProfile): string {
  const goalProtein = Math.round(Number(profile.dailyGoals?.protein) || 0);
  const goalKcal = Math.round(Number(profile.dailyGoals?.kcal) || 0);
  if (goalProtein > 0 && goalKcal > 0) {
    return `Hi ${profile.name || "there"}! Your daily target is ${goalKcal} kcal with ${goalProtein}g protein. Ask me anything about meals, macros, or workouts.`;
  }
  return "Hi! Ask me anything about your nutrition, macros, meal ideas, or training.";
}

export const AICoach: React.FC<AICoachViewProps> = ({ profile }) => {
  const [activeTab, setActiveTab] = useState<"chat" | "summary" | "strategy">("chat");
  const [insights, setInsights] = useState<any[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const [messages, setMessages] = useState<CoachChatMessage[]>(() => [
    {
      id: "greeting",
      role: "model",
      text: buildGreeting(profile),
      timestamp: formatTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    failedPrompt: string;
    priorHistory: { role: "user" | "model"; text: string }[];
  } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const hasMeals = (profile.mealLogs || []).length > 0;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isSending, errorState]);

  useEffect(() => {
    let isMounted = true;
    if (activeTab !== "summary" || !hasMeals) {
      if (!hasMeals) {
        setInsights([]);
        setLoadingInsights(false);
      }
      return;
    }
    const fetchInsights = async () => {
      try {
        setLoadingInsights(true);
        const data = await getProactiveInsights(profile);
        if (isMounted) setInsights(data || []);
      } catch (err) {
        console.warn("Proactive insights fetch error handled:", err);
      } finally {
        if (isMounted) setLoadingInsights(false);
      }
    };
    fetchInsights();
    return () => {
      isMounted = false;
    };
  }, [profile, hasMeals, activeTab]);

  const stats = useMemo(() => {
    const currentMacros = getTodayEatenTotals(profile.mealLogs);
    const goals = profile.dailyGoals;
    const remainingKcal = getRemainingKcal(goals.kcal, currentMacros.kcal);
    return [
      { label: "Calorie Target", val: `${goals.kcal} kcal`, color: "text-primary" },
      { label: "Protein Goal", val: `${goals.protein}g`, color: "text-emerald-400" },
      { label: "Eaten Today", val: `${Math.round(currentMacros.kcal)} kcal`, color: "text-accent" },
      { label: "Remaining", val: `${remainingKcal} kcal`, color: "text-secondary" },
    ];
  }, [profile]);

  const sendMessage = async (
    rawPrompt: string,
    opts?: { isRetry?: boolean; retryHistory?: { role: "user" | "model"; text: string }[] }
  ) => {
    const prompt = rawPrompt.trim();
    if (!prompt || isSending) return;

    const historyToSend = opts?.isRetry
      ? opts.retryHistory || []
      : messages.map((m) => ({ role: m.role, text: m.text }));

    setErrorState(null);

    if (!opts?.isRetry) {
      const userMsg: CoachChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: prompt,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
    }

    setIsSending(true);
    try {
      const reply = await getCoachAdvice(prompt, profile, historyToSend);
      if (!reply || !reply.trim()) {
        throw new Error("Coach returned an empty response. Please try again.");
      }
      const modelMsg: CoachChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        text: reply.trim(),
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      const msg =
        err?.message && typeof err.message === "string"
          ? err.message
          : "Could not reach AI Coach right now. Please try again.";
      setErrorState({
        message: msg,
        failedPrompt: prompt,
        priorHistory: historyToSend,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    setErrorState(null);
    setInput("");
    setMessages([
      {
        id: `greeting-${Date.now()}`,
        role: "model",
        text: buildGreeting(profile),
        timestamp: formatTime(),
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-4 pb-24 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-surface-high border border-white/10 flex items-center justify-center shrink-0">
            <CoachIcon className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-semibold text-secondary not-italic leading-tight truncate">
                AI Coach
              </h1>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Online
              </span>
            </div>
            <p className="text-slate-400 text-[13px] truncate">
              Personalized to your {profile.dailyGoals.kcal} kcal &amp; {profile.dailyGoals.protein}g protein target
            </p>
          </div>
        </div>

        {activeTab === "chat" && (
          <button
            type="button"
            onClick={handleResetChat}
            className="px-3 py-2 rounded-xl bg-surface-high border border-white/10 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New chat
          </button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex gap-2">
        {(
          [
            { id: "chat", label: "Ask coach" },
            { id: "summary", label: "Summary" },
            { id: "strategy", label: "Plan" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-4 py-2 rounded-xl text-[13px] font-semibold not-italic border transition-colors cursor-pointer",
              activeTab === tab.id
                ? "bg-primary text-black border-primary"
                : "bg-surface-high text-slate-300 border-white/10 hover:bg-white/5"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "chat" && (
        <div className="bg-surface/90 border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-xl">
          {/* Messages */}
          <div className="p-4 md:p-5 space-y-4 max-h-[54vh] min-h-[300px] overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex w-full",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] md:max-w-[78%] rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words",
                    m.role === "user"
                      ? "bg-primary text-black font-medium rounded-tr-sm"
                      : "bg-surface-high text-slate-100 border border-white/10 rounded-tl-sm"
                  )}
                >
                  {m.text}
                  <div
                    className={cn(
                      "text-[10px] mt-1.5",
                      m.role === "user" ? "text-black/60 text-right" : "text-slate-400"
                    )}
                  >
                    {m.role === "model" ? "Coach" : "You"} • {m.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start">
                <div className="px-4 py-3 bg-surface-high border border-white/10 rounded-2xl rounded-tl-sm flex items-center gap-2.5 text-slate-300 text-sm">
                  <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                  <span>Coach is thinking...</span>
                </div>
              </div>
            )}

            {errorState && !isSending && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-rose-200">Coach could not reply</p>
                    <p className="text-xs text-rose-300/90 mt-0.5">{errorState.message}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    sendMessage(errorState.failedPrompt, {
                      isRetry: true,
                      retryHistory: errorState.priorHistory,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-400 transition-colors flex items-center gap-1.5 self-start sm:self-center shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggestions + Input */}
          <div className="p-3.5 md:p-4 bg-surface-high/90 border-t border-white/10 space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendMessage(q)}
                  className="px-3 py-1.5 rounded-xl bg-background border border-white/10 text-xs font-medium text-slate-300 hover:border-primary/50 hover:text-primary transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about protein, meals, calories, or workouts..."
                disabled={isSending}
                className="flex-1 min-w-0 bg-background border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-secondary placeholder:text-slate-500 outline-none focus:border-primary/60"
              />
              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className="w-11 h-11 shrink-0 rounded-2xl bg-primary text-black flex items-center justify-center hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "summary" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {stats.map((s, i) => (
              <Card
                key={i}
                className="bg-surface-high p-5 border-white/5 rounded-3xl relative overflow-hidden"
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                  {s.label}
                </p>
                <p className={cn("text-2xl font-black tracking-tight", s.color)}>{s.val}</p>
                <Activity className="w-4 h-4 opacity-20 absolute top-4 right-4 text-slate-500" />
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[18px] font-semibold text-secondary not-italic flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-primary" /> Daily briefing
                </h2>
                <span className="text-[12px] font-medium text-primary">Live summary</span>
              </div>

              {!hasMeals ? (
                <Card className="p-7 bg-surface-high border border-primary/25 rounded-3xl text-center space-y-4">
                  <CoachIcon className="w-10 h-10 mx-auto" />
                  <p className="text-base font-bold text-slate-100">
                    Log your first meal and I will review it.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(new CustomEvent("change-view", { detail: "scanner" }))
                      }
                      className="px-5 py-2.5 rounded-2xl font-black text-xs"
                    >
                      Scan Meal
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        window.dispatchEvent(new CustomEvent("change-view", { detail: "nutrition" }))
                      }
                      className="px-5 py-2.5 rounded-2xl border border-white/15 font-black text-xs"
                    >
                      Search Food
                    </Button>
                  </div>
                </Card>
              ) : loadingInsights ? (
                [...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-24 bg-surface-high rounded-3xl animate-pulse border border-white/5"
                  />
                ))
              ) : insights.length > 0 ? (
                insights.map((insight, i) => (
                  <Card
                    key={i}
                    className="p-5 bg-surface-high border-white/5 rounded-3xl hover:bg-surface-highest transition-colors group"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border",
                          insight.impact === "HIGH"
                            ? "bg-primary/10 border-primary/20 text-primary"
                            : "bg-accent/10 border-accent/20 text-accent"
                        )}
                      >
                        {insight.type === "NUTRITION" ? (
                          <Sprout className="w-5 h-5" />
                        ) : insight.type === "TRAINING" ? (
                          <Zap className="w-5 h-5" />
                        ) : (
                          <Shield className="w-5 h-5" />
                        )}
                      </div>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-base font-bold text-secondary">{insight.title}</h4>
                          <span
                            className={cn(
                              "text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                              insight.impact === "HIGH"
                                ? "border-primary/20 text-primary"
                                : "border-accent/20 text-accent"
                            )}
                          >
                            {insight.impact} IMPACT
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {insight.description}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
                    </div>
                  </Card>
                ))
              ) : (
                <div className="p-10 text-center text-slate-400 font-semibold">
                  Log your first meal and I will review it.
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-[18px] font-semibold text-secondary not-italic">Plan summary</h2>
              <Card className="p-6 bg-surface-high border-white/5 rounded-3xl items-center text-center space-y-5">
                <div className="w-20 h-20 mx-auto bg-background rounded-full border-2 border-primary/20 flex items-center justify-center">
                  <Dna className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Daily Goal
                  </p>
                  <h4 className="text-2xl font-black text-secondary">
                    {profile.dailyGoals.kcal} kcal
                  </h4>
                </div>
                <div className="grid grid-cols-3 gap-2 pb-4 border-b border-white/5 w-full text-center">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Protein</p>
                    <p className="text-lg font-black text-primary">
                      {profile.dailyGoals.protein}g
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Carbs</p>
                    <p className="text-lg font-black text-secondary">
                      {profile.dailyGoals.carbs}g
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Fat</p>
                    <p className="text-lg font-black text-accent">{profile.dailyGoals.fats}g</p>
                  </div>
                </div>
                {profile.bodyType && (
                  <p className="text-xs font-bold text-slate-400">
                    Body type: {profile.bodyType}
                  </p>
                )}
              </Card>
            </div>
          </div>
        </div>
      )}

      {activeTab === "strategy" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: "Weekly Macro Cycles",
              val: "Active",
              type: "Nutrition",
              prompt: "Help me set up a weekly macro plan for my current calorie and protein targets.",
              img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=400&auto=format&fit=crop",
            },
            {
              title: "Training Progression",
              val: "Steady",
              type: "Workouts",
              prompt: "How should I progress my weekly training for my goal?",
              img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop",
            },
            {
              title: "Sleep & Recovery",
              val: "Recommended",
              type: "Recovery",
              prompt: "Give me practical sleep and recovery tips to support my training.",
              img: "https://images.unsplash.com/photo-1511295744334-f44b2568478d?q=80&w=400&auto=format&fit=crop",
            },
            {
              title: "Balanced Energy Plan",
              val: "Active",
              type: "Nutrition",
              prompt: "Build me a full day of balanced meals hitting my daily calories and protein.",
              img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop",
            },
          ].map((s, i) => (
            <Card
              key={i}
              className="p-8 bg-surface-high border-white/5 rounded-3xl relative overflow-hidden group h-56 flex flex-col justify-between"
            >
              <div className="absolute inset-0">
                <img
                  src={s.img}
                  alt={s.title}
                  className="w-full h-full object-cover opacity-15 group-hover:opacity-25 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-high via-surface-high/60 to-transparent" />
              </div>
              <div className="relative z-10">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                  {s.type} STRATEGY
                </span>
                <h3 className="text-2xl font-bold text-secondary leading-tight mt-1.5">
                  {s.title}
                </h3>
              </div>
              <div className="relative z-10 flex justify-between items-end">
                <p className="text-sm font-bold text-slate-300">{s.val}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("chat");
                    sendMessage(s.prompt);
                  }}
                  aria-label={`Ask coach about ${s.title}`}
                  className="w-11 h-11 rounded-2xl bg-primary text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
