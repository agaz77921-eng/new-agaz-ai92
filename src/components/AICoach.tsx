import React, { useState, useEffect, useRef } from "react";
import { Card } from "./Card";
import { Button } from "./Button";
import { 
  Bot, 
  Send, 
  X, 
  Terminal, 
  Activity, 
  Zap, 
  Shield, 
  Cpu, 
  Lock, 
  Globe, 
  History, 
  Plus, 
  Trash2, 
  MessageSquare, 
  Clock, 
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { CoachIcon } from "./CoachIcon";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../types";
import { getCoachAdvice, getProactiveInsights } from "../services/aiService";
import { auth, db } from "../lib/firebase";
import { 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  collection, 
  query, 
  orderBy, 
  onSnapshot 
} from "firebase/firestore";
import { handleFirestoreError, OperationType } from "../lib/firestoreUtils";
import { ICONS } from "../constants";

interface AICoachProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp?: string;
}

export interface ChatSessionData {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const Waveform = ({ isProcessing }: { isProcessing: boolean }) => (
  <div className="flex items-center gap-1 h-4 px-1 min-w-0">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        animate={{ 
          height: isProcessing ? [4, 16, 8, 14, 4] : [2, 6, 3, 5, 2],
          opacity: isProcessing ? [0.6, 1, 0.6] : [0.2, 0.4, 0.2]
        }}
        transition={{ 
          duration: isProcessing ? 0.6 : 3, 
          repeat: Infinity, 
          delay: i * 0.05,
          ease: "easeInOut"
        }}
        className={cn(
          "w-0.5 min-w-[2px] rounded-full transition-colors duration-700",
          isProcessing ? "bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-slate-700"
        )}
      />
    ))}
  </div>
);

export const AICoach = ({ isOpen, onClose, profile }: AICoachProps) => {
  const [sessions, setSessions] = useState<ChatSessionData[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const hasMeals = (profile.mealLogs || []).length > 0;
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: "model",
      text: (profile.mealLogs || []).length === 0
        ? "Log your first meal and I will review it."
        : "hello! i've analyzed your recent wellness activity. how can I help you optimize your recovery or nutrition today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    failedPrompt: string;
    priorHistory: { role: "user" | "model"; text: string }[];
  } | null>(null);
  const [showHistorySidebar, setShowHistorySidebar] = useState(false);
  const [proactiveInsights, setProactiveInsights] = useState<{ type: string; title: string; description: string; impact: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const userId = auth?.currentUser?.uid || "default_user";

  // Load chat sessions from Firestore
  useEffect(() => {
    if (!isOpen) return;

    let isSubscribed = true;
    const path = `users/${userId}/chatSessions`;

    // Try Firestore real-time snapshot or one-time fetch
    const fetchSessions = async () => {
      try {
        if (db && Object.keys(db).length > 0 && userId !== "default_user") {
          const sessionsRef = collection(db, "users", userId, "chatSessions");
          const q = query(sessionsRef, orderBy("updatedAt", "desc"));
          
          const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!isSubscribed) return;
            const loadedSessions: ChatSessionData[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as ChatSessionData;
              loadedSessions.push(data);
            });

            setSessions(loadedSessions);

            // If no active session selected or current is invalid, select most recent or create new
            if (loadedSessions.length > 0 && (!currentSessionId || !loadedSessions.find(s => s.id === currentSessionId))) {
              setCurrentSessionId(loadedSessions[0].id);
              setMessages(loadedSessions[0].messages || []);
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, path);
            fallbackLoadLocal();
          });

          return () => unsubscribe();
        } else {
          fallbackLoadLocal();
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, path);
        fallbackLoadLocal();
      }
    };

    const fallbackLoadLocal = () => {
      try {
        const saved = localStorage.getItem(`fittgenz_chat_sessions_${userId}`);
        if (saved) {
          const parsed = JSON.parse(saved) as ChatSessionData[];
          if (Array.isArray(parsed)) {
            setSessions(parsed);
            if (parsed.length > 0 && (!currentSessionId || !parsed.find(s => s.id === currentSessionId))) {
              setCurrentSessionId(parsed[0].id);
              setMessages(parsed[0].messages || []);
            }
          }
        }
      } catch (e) {
        console.warn("Local chat sessions load error:", e);
      }
    };

    fetchSessions();

    return () => {
      isSubscribed = false;
    };
  }, [isOpen, userId]);

  // Load proactive insights on open
  useEffect(() => {
    if (isOpen && hasMeals) {
      let isMounted = true;
      const loadInsights = async () => {
        try {
          const insights = await getProactiveInsights(profile);
          if (!isMounted) return;
          setProactiveInsights(insights || []);
          
          // Find high impact macro or training alerts
          const criticalAlert = (insights || []).find(i => i?.impact === "HIGH");
          if (criticalAlert && messages.length <= 1) {
            setIsTyping(true);
            setTimeout(() => {
              if (isMounted) {
                const alertMsg: ChatMessage = { 
                  role: "model", 
                  text: `[PROACTIVE_ANALYSIS] detected ${criticalAlert.type} variance. ${criticalAlert.title}: ${criticalAlert.description}. would you like a detailed meal plan or exercise adjustment to compensate?` 
                };
                setMessages(prev => [...prev, alertMsg]);
                setIsTyping(false);
              }
            }, 1000);
          }
        } catch (err) {
          console.warn("Modal insights load error handled:", err);
        }
      };
      loadInsights();
      return () => { isMounted = false; };
    }
  }, [isOpen, profile, hasMeals]);

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Save current active session to Firestore & local storage
  const saveSessionToStorage = async (updatedMessages: ChatMessage[], existingTitle?: string) => {
    const activeId = currentSessionId || `session_${Date.now()}`;
    if (!currentSessionId) setCurrentSessionId(activeId);

    // Generate intelligent session title from user's first input
    const firstUserMsg = updatedMessages.find(m => m.role === "user")?.text;
    const computedTitle = existingTitle || (firstUserMsg 
      ? (firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + "..." : firstUserMsg) 
      : "Fitness advice");

    const sessionData: ChatSessionData = {
      id: activeId,
      title: computedTitle,
      createdAt: sessions.find(s => s.id === activeId)?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: updatedMessages
    };

    // Update state list
    setSessions(prev => {
      const exists = prev.some(s => s.id === activeId);
      if (exists) {
        return prev.map(s => s.id === activeId ? sessionData : s);
      }
      return [sessionData, ...prev];
    });

    // Save to Firestore if connected
    if (db && Object.keys(db).length > 0 && userId !== "default_user") {
      try {
        const docRef = doc(db, "users", userId, "chatSessions", activeId);
        await setDoc(docRef, sessionData, { merge: true });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${userId}/chatSessions/${activeId}`);
        } catch (e) {
          console.warn("Firestore write session handled locally:", e);
        }
      }
    }

    // Always fallback to LocalStorage as well
    try {
      const currentList = sessions.filter(s => s.id !== activeId);
      const updatedList = [sessionData, ...currentList];
      localStorage.setItem(`fittgenz_chat_sessions_${userId}`, JSON.stringify(updatedList));
    } catch (e) {
      console.warn("Local storage session save error:", e);
    }
  };

  const createNewSession = () => {
    const newId = `session_${Date.now()}`;
    const initialMsgs: ChatMessage[] = [
      {
        role: "model",
        text: hasMeals
          ? "hello! starting a new advisory session. what fitness or nutrition topic would you like to explore?"
          : "Log your first meal and I will review it.",
      },
    ];
    setCurrentSessionId(newId);
    setMessages(initialMsgs);
    setShowHistorySidebar(false);

    saveSessionToStorage(initialMsgs, "New chat");
  };

  const selectSession = (session: ChatSessionData) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages || []);
    setShowHistorySidebar(false);
  };

  const handleDeleteSession = async (e: React.MouseEvent, idToDelete: string) => {
    e.stopPropagation();
    
    // Remove from state
    const updatedSessions = sessions.filter(s => s.id !== idToDelete);
    setSessions(updatedSessions);

    if (currentSessionId === idToDelete) {
      if (updatedSessions.length > 0) {
        setCurrentSessionId(updatedSessions[0].id);
        setMessages(updatedSessions[0].messages || []);
      } else {
        createNewSession();
      }
    }

    // Delete from Firestore
    if (db && Object.keys(db).length > 0 && userId !== "default_user") {
      try {
        const docRef = doc(db, "users", userId, "chatSessions", idToDelete);
        await deleteDoc(docRef);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `users/${userId}/chatSessions/${idToDelete}`);
        } catch (e) {
          console.warn("Firestore delete session handled:", e);
        }
      }
    }

    // Update LocalStorage
    try {
      localStorage.setItem(`fittgenz_chat_sessions_${userId}`, JSON.stringify(updatedSessions));
    } catch (e) {
      console.warn("Local storage delete session error:", e);
    }
  };

  const handleSend = async (
    overridePrompt?: string,
    opts?: { isRetry?: boolean; retryHistory?: { role: "user" | "model"; text: string }[] }
  ) => {
    const prompt = (overridePrompt ?? input).trim();
    if (!prompt || isTyping) return;

    const priorHistory = opts?.isRetry
      ? opts.retryHistory || []
      : messages.map((m) => ({
          role: m.role === "model" ? ("model" as const) : ("user" as const),
          text: m.text,
        }));

    let updatedMsgsWithUser = messages;
    if (!opts?.isRetry) {
      const userMessage: ChatMessage = {
        role: "user",
        text: prompt,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      updatedMsgsWithUser = [...messages, userMessage];
      setMessages(updatedMsgsWithUser);
      setInput("");
      saveSessionToStorage(updatedMsgsWithUser);
    }

    setErrorState(null);
    setIsTyping(true);

    try {
      const advice = await getCoachAdvice(prompt, profile, priorHistory);
      if (!advice || !advice.trim()) {
        throw new Error("Coach returned an empty response. Please try again.");
      }
      const modelMessage: ChatMessage = {
        role: "model",
        text: advice.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalMsgs = [...updatedMsgsWithUser, modelMessage];
      setMessages(finalMsgs);
      saveSessionToStorage(finalMsgs);
    } catch (err: any) {
      const msg =
        err?.message && typeof err.message === "string"
          ? err.message
          : "Could not reach AI Coach right now. Please try again.";
      setErrorState({
        message: msg,
        failedPrompt: prompt,
        priorHistory,
      });
    } finally {
      setIsTyping(false);
    }
  };

  const baseSuggestions = [
    "Recovery Guide",
    "Nutrition Focus",
    "Energy Analysis",
    "Smart Goals"
  ];

  const suggestionChips = proactiveInsights.length > 0 
    ? [...proactiveInsights.map(i => i.title), ...baseSuggestions].slice(0, 5)
    : baseSuggestions;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-xl z-[999] flex flex-col items-center justify-end md:justify-center p-0 md:p-4 touch-none"
        >
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="w-full max-w-4xl h-[100dvh] md:h-[85vh] flex flex-col relative overflow-hidden bg-surface border-t border-x md:border border-white/10 rounded-t-[40px] md:rounded-[48px] shadow-2xl"
          >
            {/* Header */}
            <header className="relative z-40 p-4 md:p-6 flex justify-between items-center bg-surface-high/80 backdrop-blur-md border-b border-white/5 gap-3">
               <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 md:w-10 md:h-10 bg-surface border border-white/10 rounded-xl flex items-center justify-center relative shadow-lg">
                       <CoachIcon className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                  </div>
                  <div className="text-left min-w-0">
                    <h2 className="text-[20px] font-semibold text-secondary not-italic leading-none mb-1 truncate">AI Coach</h2>
                    <div className="flex items-center gap-2 min-w-0">
                        <Waveform isProcessing={isTyping} />
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        <span className={cn(
                          "text-[13px] font-medium not-italic truncate",
                          isTyping ? "text-[#F59E0B]" : "text-emerald-400"
                        )}>
                          {isTyping ? "Thinking..." : "Online"}
                        </span>
                    </div>
                  </div>
               </div>

               <div className="flex items-center gap-2">
                 {/* Past Sessions Drawer Toggle */}
                 <button
                  type="button"
                  onClick={() => setShowHistorySidebar(!showHistorySidebar)}
                  className={cn(
                    "px-2.5 md:px-3 py-1.5 md:py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border cursor-pointer",
                    showHistorySidebar 
                      ? "bg-primary text-slate-950 border-primary" 
                      : "bg-surface-high text-slate-300 border-white/10 hover:bg-white/5"
                  )}
                 >
                   <History size={16} className="w-3.5 h-3.5 md:w-4 md:h-4" />
                   <span className="hidden sm:inline italic uppercase text-[10px] tracking-wider">Past Sessions ({sessions.length})</span>
                 </button>

                 <button
                  type="button"
                  onClick={createNewSession}
                  className="px-2.5 md:px-3 py-1.5 md:py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="New Session"
                 >
                   <Plus size={16} className="w-3.5 h-3.5 md:w-4 md:h-4" />
                   <span className="hidden sm:inline italic uppercase text-[10px] tracking-wider">New</span>
                 </button>

                 <button 
                  onClick={onClose} 
                  className="w-8 h-8 md:w-10 md:h-10 bg-background border border-white/5 rounded-xl flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-95 shrink-0"
                 >
                   <X size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5" />
                 </button>
               </div>
            </header>

            <div className="flex flex-1 min-h-0 overflow-hidden relative z-30">
              {/* History Sidebar */}
              <AnimatePresence>
                {showHistorySidebar && (
                  <motion.aside
                    initial={{ x: -280, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -280, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 250 }}
                    className="w-72 bg-slate-950/95 border-r border-white/10 flex flex-col z-40 absolute md:relative inset-y-0 left-0 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
                        <History size={14} className="text-primary" />
                        <span className="uppercase tracking-wider italic">Chat History</span>
                      </div>
                      <button
                        type="button"
                        onClick={createNewSession}
                        className="p-1.5 bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-slate-950 rounded-lg transition-all"
                        title="New Chat"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                      {sessions.length === 0 ? (
                        <div className="p-6 text-center text-slate-500 text-xs italic">
                          No saved sessions found in Firestore. Start a session to record advice.
                        </div>
                      ) : (
                        sessions.map((sess) => {
                          const isActive = sess.id === currentSessionId;
                          return (
                            <div
                              key={sess.id}
                              onClick={() => selectSession(sess)}
                              className={cn(
                                "p-3 rounded-2xl border transition-all cursor-pointer group flex items-start justify-between gap-2",
                                isActive 
                                  ? "bg-primary/15 border-primary/40 text-slate-100 shadow-md" 
                                  : "bg-surface-high/40 border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200"
                              )}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <MessageSquare size={12} className={isActive ? "text-primary" : "text-slate-500"} />
                                  <h4 className="text-xs font-bold truncate italic lowercase">{sess.title}</h4>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                  <Clock size={10} />
                                  <span>{new Date(sess.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                  <span>• {sess.messages?.length || 0} msgs</span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => handleDeleteSession(e, sess.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-all rounded"
                                title="Delete Session"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.aside>
                )}
              </AnimatePresence>

              {/* Chat View */}
              <main className="flex-1 flex flex-col min-h-0 relative bg-surface">
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto px-4 md:px-10 py-6 space-y-6 scroll-smooth overscroll-contain"
                >
                  {messages.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={cn(
                        "flex flex-col gap-1.5",
                        m.role === "user" ? "items-end max-w-[85%] text-right" : "items-start max-w-[85%] text-left"
                      )}>
                        <div className={cn(
                          "px-4 py-3 rounded-2xl shadow-sm leading-snug font-medium transition-all text-[15px] break-words w-full not-italic",
                          m.role === "user" 
                            ? "bg-primary text-black rounded-tr-none" 
                            : "bg-surface-high text-slate-300 border border-white/5 rounded-tl-none"
                        )}>
                          <p className="tracking-tight whitespace-pre-wrap overflow-hidden">
                            {m.text}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 px-2 shrink-0">
                          <span className="text-label-sm text-slate-600">
                            {m.role === "model" ? "Agent Feedback" : "Direct Link"}
                          </span>
                          {m.timestamp && <span className="text-[9px] text-slate-600">• {m.timestamp}</span>}
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start w-full">
                      <div className="px-4 py-3 bg-surface-high border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-3 transition-all">
                        <div className="flex gap-1 h-3 shrink-0">
                           {[0,1,2].map(d => (
                             <motion.div 
                               key={d} 
                               animate={{ height: [4, 12, 4] }} 
                               transition={{ repeat: Infinity, duration: 0.6, delay: d*0.1 }}
                               className="w-1 bg-primary rounded-full" 
                             />
                           ))}
                        </div>
                        <span className="text-label-sm text-primary animate-pulse whitespace-nowrap">Computing...</span>
                      </div>
                    </div>
                  )}
                  {errorState && !isTyping && (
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
                          handleSend(errorState.failedPrompt, {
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
                </div>

                {/* Tactical Console Interface */}
                <div className="p-4 md:p-6 bg-surface-high border-t border-white/5 space-y-4 pb-safe-offset shadow-[0_-8px_30px_rgb(0,0,0,0.4)]">
                  {/* Suggestions HUD */}
                  <div className="flex gap-2 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide no-scrollbar">
                     {suggestionChips.map(chip => (
                       <button
                        key={chip}
                        type="button"
                        onClick={() => setInput(chip)}
                        className="px-4 py-1.5 bg-background border border-white/5 text-label-sm text-slate-500 hover:bg-primary/20 hover:text-primary transition-all whitespace-nowrap rounded-xl lowercase italic active:scale-95 shrink-0"
                       >
                        {chip}
                       </button>
                     ))}
                  </div>

                  <div className="flex gap-2 md:gap-4 items-center w-full">
                    <div className="flex-1 min-w-0 relative">
                         <input 
                           type="text"
                           value={input}
                           onChange={(e) => setInput(e.target.value)}
                           onKeyDown={(e) => e.key === "Enter" && handleSend()}
                           placeholder="Ask a question..."
                           className="w-full bg-background border border-white/10 rounded-2xl px-4 py-3 md:py-4 text-[15px] font-medium text-secondary outline-none focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-slate-600 shadow-inner"
                         />
                    </div>
                    <button 
                      type="button"
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isTyping}
                      className="w-10 h-10 md:w-12 md:h-12 shrink-0 bg-primary text-black rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-20 translate-z-0 cursor-pointer"
                    >
                      <Send size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" />
                    </button>
                  </div>
                </div>
              </main>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

