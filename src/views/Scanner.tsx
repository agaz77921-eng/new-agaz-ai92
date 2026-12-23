import React, { useState, useRef, useEffect } from "react";
import { Card } from "@/src/components/Card";
import { Button } from "@/src/components/Button";
import { Camera, Search, ArrowRight, Zap, Info, Activity, AlertTriangle, X, Upload, Mic, Check, Shield, Utensils, Flame, Egg, Droplets } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { IMAGES } from "@/src/constants";
import { motion, AnimatePresence } from "motion/react";
import { FoodPattern } from "@/src/components/FoodPattern";

import { UserProfile, MealLog } from "../types";
import { getFoodImg } from "../lib/food";
import { scanImage, searchNutrition, generateFoodImage } from "../services/aiService";
import { AppScaffold } from "@/src/components/AppScaffold";
import { NutrientMiniChart } from "@/src/components/NutrientMiniChart";
import { VerifiedDataBadge } from "@/src/components/VerifiedDataBadge";
import { NutrientBadgeSimple } from "@/src/components/NutrientBadgeSimple";
import { EasyNutritionGuide } from "@/src/components/EasyNutritionGuide";
import { triggerHaptic } from "../lib/haptics";
import { triggerBioSyncToast } from "@/src/components/BioSyncToast";
import { ICONS } from "../constants";
import {
  canRunPhotoScan,
  getScanCountToday,
  getScanLimitForPlan,
  incrementScanCountToday,
} from "../lib/scanLimit";
import { getMealTypeForDate } from "../lib/mealTime";

interface ScannerProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onClose?: () => void;
  isModal?: boolean;
}

interface ScanResult {
  name: string;
  bioLink: string;
  portionSize: string;
  macros: {
    protein: number;
    carbs: number;
    fats: number;
  };
  details: {
    energy: string;
    fatDetail?: string;
    carbDetail?: string;
    proteinDetail?: string;
    vitamins?: string;
    minerals?: string;
    [key: string]: string | undefined;
  };
  coachNote: string;
  imageUrl?: string;
  description?: string;
  tags?: string[];
}

export const Scanner = ({ profile, onUpdateProfile, onClose, isModal }: ScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [pendingAction, setPendingAction] = useState<"log" | "rescan" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanErrorCode, setScanErrorCode] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [searchCache, setSearchCache] = useState<Record<string, ScanResult>>({});
  const [isCapturing, setIsCapturing] = useState(false);
  const [showFlash, setShowFlash] = useState(false);

  const plan = profile.subscription?.plan || "FREE";
  const maxScans = getScanLimitForPlan(plan);
  const [scansToday, setScansToday] = useState<number>(() => getScanCountToday());
  const [scanLimitReached, setScanLimitReached] = useState(false);

  useEffect(() => {
    setScansToday(getScanCountToday());
  }, [plan]);

  const startCamera = async () => {
    setError(null);
    setScanErrorCode(null);
    setScanResult(null);
    setScanComplete(false);

    if (!canRunPhotoScan(plan)) {
      setScansToday(getScanCountToday());
      setScanLimitReached(true);
      return;
    }

    setScanLimitReached(false);
    setIsScanning(true);
    
    try {
      if (!navigator || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("CAMERA_HARDWARE_INTERFACE_UNAVAILABLE");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        try {
          const capabilities = (videoTrack.getCapabilities?.() ?? {}) as MediaTrackCapabilities & {
            focusMode?: string[];
          };
          if (Array.isArray(capabilities.focusMode) && capabilities.focusMode.includes("continuous")) {
            await videoTrack.applyConstraints({
              advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
            });
          }
        } catch {
          // Ignore focusMode constraint errors on unsupported devices
        }
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      const isPermissionDenied = err.name === "NotAllowedError" || err.message?.includes("Permission") || err.message?.includes("denied");
      if (isPermissionDenied) {
        setError("CAMERA_ACCESS_DENIED // GO TO SETTINGS -> APPS -> FITTGENZ -> PERMISSIONS -> ALLOW CAMERA.");
      } else if (err.message === "CAMERA_HARDWARE_INTERFACE_UNAVAILABLE") {
        setError("CAMERA_INTERFACE_UNAVAILABLE // PLEASE MANUALLY CHOOSE/UPLOAD FILE FROM GALLERY.");
      } else {
        setError(`CAMERA_INITIALIZATION_ERROR [${err.name || "FAULT"}] // PLEASE RESTART THE APP.`);
      }
      setIsScanning(false);
    }
  };

  const takeSnapshot = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    // shutter effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 150);
    
    await captureAndAnalyze(videoRef.current);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanResult(null);
    setScanComplete(false);
    setError(null);
    setScanErrorCode(null);

    if (!canRunPhotoScan(plan)) {
      setScansToday(getScanCountToday());
      setScanLimitReached(true);
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const img = new Image();
      img.onload = async () => {
        await captureAndAnalyze(img);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const captureAndAnalyze = async (source: HTMLVideoElement | HTMLImageElement) => {
    if (!canvasRef.current) return;

    // Always clear any previous scan before starting a new one
    setScanResult(null);
    setScanComplete(false);
    setError(null);
    setScanErrorCode(null);

    if (!canRunPhotoScan(plan)) {
      setScansToday(getScanCountToday());
      setScanLimitReached(true);
      stopCamera();
      setIsScanning(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true); // Re-use searching state for the "analyzing" phase

    const rawWidth =
      source instanceof HTMLVideoElement
        ? source.videoWidth
        : source.naturalWidth || source.width;
    const rawHeight =
      source instanceof HTMLVideoElement
        ? source.videoHeight
        : source.naturalHeight || source.height;

    const safeWidth = rawWidth > 0 ? rawWidth : 1280;
    const safeHeight = rawHeight > 0 ? rawHeight : 960;
    const longestSide = Math.max(safeWidth, safeHeight);
    const scale = longestSide < 1280 ? 1280 / longestSide : 1;
    const captureWidth = Math.round(safeWidth * scale);
    const captureHeight = Math.round(safeHeight * scale);

    const canvas = canvasRef.current;
    canvas.width = captureWidth;
    canvas.height = captureHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setIsSearching(false);
      setScanErrorCode("SCAN_FAILED");
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.filter = "none";
    ctx.drawImage(source, 0, 0, captureWidth, captureHeight);
    const imageData = canvas.toDataURL("image/jpeg", 0.92);
    const base64Data = imageData.split(",")[1];

    try {
      triggerHaptic("scan");
      const result = await scanImage(base64Data);
      if (!result || typeof result.name !== "string" || !result.name.trim() || !result.macros) {
        throw new Error("SCAN_FAILED");
      }
      const nextCount = incrementScanCountToday();
      setScansToday(nextCount);
      setScanResult({ ...result, imageUrl: imageData });
      stopCamera();
      setIsScanning(false);
      setIsSearching(false);
      setScanComplete(true);
      triggerHaptic("success");
    } catch (err: any) {
      console.error("AI Analysis failed:", err);
      const code = typeof err?.message === "string" && err.message.trim() ? err.message.trim() : "SCAN_FAILED";
      setScanResult(null);
      setScanComplete(false);
      setError(null);
      setScanErrorCode(code);
      triggerHaptic("error");
      setIsSearching(false);
      setIsScanning(false);
      stopCamera();
    }
  };

  const handleSearch = async (query: string) => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return;

    // 1. Instant Cache Check
    if (searchCache[normalizedQuery]) {
      setScanResult(searchCache[normalizedQuery]);
      setScanComplete(true);
      setShowSearch(false);
      return;
    }

    // 2. Pre-calculated Instant Results for common foods (Super Smooth/Quick)
    const instantProtocols: Record<string, Partial<ScanResult> & { vitamins?: string; minerals?: string }> = {
      "chicken breast": {
        name: "Grilled Chicken Breast",
        portionSize: "150g",
        macros: { protein: 46, carbs: 0, fats: 5 },
        coachNote: "Excellent lean protein source. High bioavailability for muscle repair."
      },
      "egg": {
        name: "Large Boiled Egg",
        portionSize: "1 unit (50g)",
        macros: { protein: 6, carbs: 1, fats: 5 },
        coachNote: "Perfect amino acid profile. High in choline for neural health."
      },
      "banana": {
        name: "Medium Banana",
        portionSize: "120g",
        macros: { protein: 1, carbs: 27, fats: 0.3 },
        coachNote: "Fast-acting glycogen replenishment. High in potassium."
      },
      "oats": {
        name: "Rolled Oats",
        portionSize: "50g (dry)",
        macros: { protein: 7, carbs: 34, fats: 3.5 },
        coachNote: "Complex carbohydrate source. Sustained energy release."
      },
      "apple": {
        name: "Medium Apple",
        portionSize: "180g",
        macros: { protein: 0.5, carbs: 25, fats: 0.3 },
        coachNote: "High in pectin fiber. Supports gut motility."
      },
      "roti": {
        name: "Whole Wheat Roti",
        portionSize: "1 piece (40g)",
        macros: { protein: 3, carbs: 18, fats: 0.5 },
        coachNote: "Complex carb source with fiber. Essential fuel module."
      },
      "camel milk": {
        name: "Fresh Whole Camel Milk",
        portionSize: "100ml / 1 cup",
        macros: { protein: 3.1, carbs: 4.4, fats: 3.0 },
        vitamins: "Vitamin C 5.0mg (high antioxidant), Vitamin B1 (Thiamine), Vitamin B2 (Riboflavin), Vitamin B3 (Niacin), Vitamin B5, Vitamin B6, Vitamin B9 (Folate), Vitamin B12, Vitamin A, Vitamin D, Vitamin E, Vitamin K",
        minerals: "Calcium 114mg, Iron 0.2mg (10x higher than cow milk), Potassium 156mg, Phosphorus 84mg, Sodium 59mg, Magnesium 12mg, Zinc 0.5mg, Copper, Manganese, Selenium",
        coachNote: "Exceptionally nutrient-dense bio-fluid. Rich in protective immunoglobulins, bioactive peptides, and 3-5x higher Vitamin C than bovine milk."
      },
      "camel's milk": {
        name: "Fresh Whole Camel Milk",
        portionSize: "100ml / 1 cup",
        macros: { protein: 3.1, carbs: 4.4, fats: 3.0 },
        vitamins: "Vitamin C 5.0mg (high antioxidant), Vitamin B1, B2, B3, B5, B6, B9, B12, Vitamin A, D, E, K",
        minerals: "Calcium 114mg, Iron 0.2mg (10x higher than cow milk), Potassium 156mg, Phosphorus, Sodium, Magnesium, Zinc, Copper, Manganese, Selenium",
        coachNote: "Exceptionally nutrient-dense bio-fluid. Rich in immunoglobulins and natural insulin-like proteins."
      },
      "milk": {
        name: "Whole Milk",
        portionSize: "100ml / 1 cup",
        macros: { protein: 3.2, carbs: 4.8, fats: 3.3 },
        vitamins: "Vitamin B12, Vitamin B2 (Riboflavin), Vitamin B5, Vitamin A, Vitamin D, Vitamin B1, Vitamin B6",
        minerals: "Calcium 113mg, Phosphorus 91mg, Potassium 132mg, Sodium 43mg, Magnesium 10mg, Zinc, Selenium",
        coachNote: "High bio-available calcium and complete protein emulsion."
      }
    };

    if (instantProtocols[normalizedQuery]) {
      const base = instantProtocols[normalizedQuery] as any;
      const result: ScanResult = {
        name: base.name!,
        bioLink: `BIO_LINK:${normalizedQuery.replace(/\s+/g, '_')}`,
        portionSize: base.portionSize!,
        macros: base.macros as any,
        details: {
          energy: `${(base.macros!.protein * 4 + base.macros!.carbs * 4 + base.macros!.fats * 9).toFixed(0)} kcal`,
          vitamins: base.vitamins || "Vitamin A (ocular & immune health), Vitamin C (antioxidant & collagen synthesis), Vitamin D (calcium uptake), Vitamin E (lipid defense), Vitamin K (coagulation), Vitamin B1 (Thiamine), Vitamin B2 (Riboflavin), Vitamin B3 (Niacin), Vitamin B5, Vitamin B6, Vitamin B9 (Folate), Vitamin B12 (RBC synthesis)",
          minerals: base.minerals || "Calcium (bone structure), Iron (hemoglobin oxygenation), Magnesium (300+ enzymatic reactions), Phosphorus (cellular ATP), Potassium (fluid balance & cardiac rhythm), Sodium (osmotic balance), Zinc (immune cell replication), Copper, Manganese, Selenium"
        },
        coachNote: base.coachNote!,
        imageUrl: getFoodImg(base.name!)
      };
      setScanResult(result);
      setSearchCache(prev => ({ ...prev, [normalizedQuery]: result }));
      setScanComplete(true);
      setShowSearch(false);
      return;
    }

    setError(null);
    setIsSearching(true);
    setScanResult(null);

    try {
      const result = await searchNutrition(query);
      
      // Attempt to get representative image
      let searchImage = getFoodImg(result.name || query);
      const fallbackImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop";
      
      // If no specific image available (using fallback), generate one
      if (searchImage === fallbackImage) {
        const generatedImg = await generateFoodImage(result.name || query);
        if (generatedImg) searchImage = generatedImg;
      }
      
      const finalResult: ScanResult = {
        name: result.name,
        bioLink: "BIO_LINK:" + searchImage,
        portionSize: result.servingSize || "100g",
        macros: {
          protein: Number(result.protein || 0),
          carbs: Number(result.carbs || 0),
          fats: Number(result.fats || 0)
        },
        details: {
          energy: `${result.kcal || 0} kcal`,
          proteinDetail: `${result.protein || 0}g protein`,
          carbDetail: `${result.carbs || 0}g carbs`,
          fatDetail: `${result.fats || 0}g fats`
        },
        coachNote: result.coachNote || `Grounded DB Result (${result.source || 'Verified DB'})`,
        imageUrl: searchImage,
        description: result.description,
        tags: result.tags
      };

      setScanResult(finalResult);
      setSearchCache(prev => ({ ...prev, [normalizedQuery]: finalResult }));
      setScanComplete(true);
    } catch (err) {
      console.error("Search failed:", err);
      setError("LEDGER_SEARCH_FAILED // TIMEOUT");
    } finally {
      setIsSearching(false);
      setShowSearch(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("VOICE_SENSOR_NOT_SUPPORTED");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log("Voice search transcript:", transcript);
      setSearchQuery(transcript);
      setShowSearch(true);
      handleSearch(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (event.error === "not-allowed") {
        setError("VOICE_ACCESS_DENIED // CHECK_MICROPHONE_PERMISSIONS");
      } else if (event.error !== "no-speech") {
        setError("VOICE_SENSOR_FAILED // INTERFERENCE");
      }
      setIsListening(false);
    };

    recognition.start();
  };

  const handleUpdateScanResult = (field: string, value: any, isMacro: boolean = false) => {
    if (!scanResult) return;
    if (isMacro) {
      setScanResult({
        ...scanResult,
        macros: {
          ...scanResult.macros,
          [field]: value
        }
      });
    } else {
      setScanResult({
        ...scanResult,
        details: {
          ...scanResult.details,
          [field]: value
        }
      });
    }
  };

  const handleConfirmSync = () => {
    if (!scanComplete || !scanResult || !scanResult.name?.trim()) return;

    triggerHaptic("goal");

    const mealLog: MealLog = {
      id: Math.random().toString(36).substring(7),
      name: scanResult.name || "Unknown Fuel Unit",
      kcal: parseInt(scanResult.details?.energy || "0") || 0,
      protein: Number(scanResult.macros?.protein || 0),
      carbs: Number(scanResult.macros?.carbs || 0),
      fats: Number(scanResult.macros?.fats || 0),
      type: getMealTypeForDate(),
      timestamp: new Date().toISOString()
    };

    onUpdateProfile({
      ...profile,
      mealLogs: [...(profile.mealLogs || []), mealLog]
    });

    triggerBioSyncToast({
      title: "Meal logged",
      message: `Logged ${mealLog.name} (${mealLog.kcal} kcal | ${mealLog.protein}g Protein)`,
      type: "scan",
      haptic: "scan",
      details: "Added from food scanner to today's log"
    });

    setScanComplete(false);
    setScanResult(null);
    setPendingAction(null);
    window.dispatchEvent(new CustomEvent('meal-logged'));
    
    if (onClose) onClose();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const cancelScan = () => {
    stopCamera();
    setIsScanning(false);
  };

  if (scanComplete && scanResult) {
    return (
      <AppScaffold className="pb-32 animate-in fade-in slide-in-from-bottom-3 duration-500">
        <section className="relative h-44 md:h-56 overflow-hidden rounded-3xl shadow-2xl border border-white/5 group mb-6">
          <FoodPattern className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
          
          {/* Active Scan Processing Line */}
          <motion.div 
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-px bg-primary/40 shadow-[0_0_15px_#10b981] z-10"
          />
          
          <div className="absolute bottom-6 left-6 relative z-20 flex items-end justify-between right-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-headline-md font-black text-slate-100 lowercase tracking-tighter drop-shadow-2xl italic leading-none">{scanResult.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-white/10 backdrop-blur-md rounded-full text-label-sm !text-[7px] text-slate-300 border border-white/20">
                  {scanResult.portionSize}
                </span>
                <VerifiedDataBadge itemName={scanResult.name} size="sm" />
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden p-4 md:p-8 rounded-[48px] border border-white/5 group mb-6">
          <FoodPattern className="absolute inset-0 opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-slate-900/40 backdrop-blur-xl z-[1]" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between px-2">
              <div>
                <h4 className="text-slate-100 font-semibold text-[16px] not-italic flex items-center gap-2">
                  <Shield size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5 text-primary" /> Nutrition summary
                </h4>
                <p className="text-[12px] text-slate-400 mt-1 ml-6 not-italic">Review before logging</p>
              </div>
              <VerifiedDataBadge itemName={scanResult.name} size="md" />
            </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              { label: "Energy", key: "energy", unit: "kcal", color: "text-slate-900", bg: "bg-slate-100", isMacro: false, icon: Flame },
              { label: "Protein", key: "protein", unit: "g", color: "text-emerald-900", bg: "bg-emerald-100", isMacro: true, icon: Egg },
              { label: "Carbs", key: "carbs", unit: "g", color: "text-blue-900", bg: "bg-blue-100", isMacro: true, icon: Utensils },
              { label: "Fats", key: "fats", unit: "g", color: "text-amber-900", bg: "bg-amber-100", isMacro: true, icon: Droplets },
            ].map(item => (
              <div key={item.label} className={cn("p-4 rounded-2xl border border-white/10 transition-all focus-within:ring-1 focus-within:ring-primary/20", item.bg)}>
                <div className="flex items-center gap-1.5 mb-1 opacity-100">
                  <item.icon size={ICONS.tiny} className={cn("w-3 h-3 md:w-4 md:h-4 opacity-70", item.color)} />
                  <span className={cn("text-label-sm !text-[9px] font-black italic", item.color)}>{item.label}</span>
                </div>
                <div className="flex items-baseline gap-0.5">
                  <input 
                    type="number"
                    value={item.isMacro ? (scanResult.macros?.[item.key as keyof typeof scanResult.macros] || 0) : (scanResult.details?.[item.key] || "0")}
                    onChange={(e) => handleUpdateScanResult(item.key, e.target.value, item.isMacro)}
                    className={cn(
                      "w-full bg-transparent border-none p-0 font-black text-headline-md tracking-tighter italic focus:ring-0",
                      item.color
                    )}
                  />
                  <span className={cn("text-label-sm !text-[10px] font-bold opacity-50 italic", item.color)}>{item.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Mini-Chart Visualization for Macronutrients and Micronutrients */}
          <NutrientMiniChart 
            protein={Number(scanResult.macros?.protein) || 0}
            carbs={Number(scanResult.macros?.carbs) || 0}
            fats={Number(scanResult.macros?.fats) || 0}
            energy={scanResult.details?.energy || (Math.round((Number(scanResult.macros?.protein || 0) * 4) + (Number(scanResult.macros?.carbs || 0) * 4) + (Number(scanResult.macros?.fats || 0) * 9)))}
            vitamins={scanResult.details?.vitamins}
            minerals={scanResult.details?.minerals}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="p-4 md:p-6 bg-surface border border-white/5 rounded-3xl shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Zap size={ICONS.small} className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary" />
                </div>
                <h4 className="text-title-md font-black text-secondary uppercase tracking-wider italic">Vitamins</h4>
              </div>
              <div className="flex flex-col gap-2">
                {(scanResult.details?.vitamins 
                  ? scanResult.details.vitamins.split(/[,;\n]+(?![^(]*\))/).map(s => s.trim()).filter(Boolean)
                  : ["Folate (Vitamin B9): 130 mcg (33% DV)", "Thiamine (Vitamin B1): 0.16 mg (13% DV)", "Vitamin K: 8.4 mcg (7% DV)", "Pyridoxine (Vitamin B6): 0.12 mg (9% DV)"]
                ).map((v: string) => (
                  <NutrientBadgeSimple key={v} rawNutrient={v} type="vitamin" />
                ))}
              </div>
            </div>
            <div className="p-4 md:p-6 bg-surface border border-white/5 rounded-3xl shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/20">
                  <Activity size={ICONS.small} className="w-3.5 h-3.5 md:w-5 md:h-5 text-accent" />
                </div>
                <h4 className="text-title-md font-black text-secondary uppercase tracking-wider italic">Minerals</h4>
              </div>
              <div className="flex flex-col gap-2">
                {(scanResult.details?.minerals 
                  ? scanResult.details.minerals.split(/[,;\n]+(?![^(]*\))/).map(s => s.trim()).filter(Boolean)
                  : ["Iron: 2.94 mg (16% DV)", "Potassium: 405 mg (9% DV)", "Magnesium: 42 mg (10% DV)", "Phosphorus: 138 mg (11% DV)"]
                ).map((m: string) => (
                  <NutrientBadgeSimple key={m} rawNutrient={m} type="mineral" />
                ))}
              </div>
            </div>
          </div>

          {/* Beginner Friendly Nutrition Guide */}
          <EasyNutritionGuide />

          {/* Food Description & Profile */}
          {scanResult.description && (
            <div className="p-5 rounded-3xl bg-surface border border-white/5 shadow-2xl space-y-2.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-primary">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Info size={16} />
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                    Food Description & Profile
                  </span>
                </div>
                {scanResult.tags && scanResult.tags.length > 0 && (
                  <div className="hidden sm:flex flex-wrap gap-1.5 items-center">
                    {scanResult.tags.slice(0, 3).map((tag: string) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary border border-primary/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-body-md text-slate-300 font-medium leading-relaxed">
                {scanResult.description}
              </p>
              {scanResult.tags && scanResult.tags.length > 0 && (
                <div className="flex sm:hidden flex-wrap gap-1.5 items-center pt-1">
                  {scanResult.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary border border-primary/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="wellness-card bg-primary/5 border border-primary/20 p-5 rounded-3xl shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 text-primary group-hover:scale-125 transition-transform duration-[2s]">
                <Zap size={80} className="fill-primary" />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={ICONS.small} className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary fill-primary shadow-[0_0_8px_#10b981]" />
              <span className="text-label-sm text-primary">Wellness Insight</span>
            </div>
            <p className="text-body-md text-slate-300 font-bold leading-relaxed italic text-left opacity-90 relative z-10">
              "{scanResult.coachNote}"
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button 
              variant="primary" 
              size="lg" 
              className="flex-1 text-on-primary shadow-2xl shadow-primary/20 rounded-3xl py-6 text-body-md font-black italic tracking-tighter flex items-center justify-center gap-2" 
              onClick={handleConfirmSync}
            >
              <Check size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" /> Log Food
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="flex-1 text-red-500 border-red-500/20 hover:bg-red-500/10 rounded-3xl py-6 text-body-md font-black italic tracking-tighter flex items-center justify-center gap-2"
              onClick={() => { setScanComplete(false); setScanResult(null); }}
            >
              <X size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" /> Discard
            </Button>
          </div>
        </div>
      </section>
    </AppScaffold>
  );
}

  return (
    <AppScaffold className="pb-32 relative">
      {/* Bio-Sensor Background Mesh & Image */}
      <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.14] transition-opacity duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1543362906-acfc16c67564?q=80&w=2000&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.5]" 
            alt="scanner-bg" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
        
        <div className="absolute top-[-5%] left-[-10%] w-[50%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full animate-pulse" />
        
        {/* Subtle Bio-Scan Branding */}
        <div className="absolute top-[10%] right-[5%] opacity-[0.04] text-primary rotate-12">
          <Camera className="w-40 h-40 md:w-80 md:h-80" />
        </div>
        <div className="absolute bottom-[40%] left-[10%] opacity-[0.04] text-secondary -rotate-12">
          <Utensils className="w-32 h-32 md:w-64 md:h-64" />
        </div>
        
        <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-scan" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <rect width="10" height="10" x="25" y="25" fill="currentColor" fillOpacity="0.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-scan)" />
        </svg>

        {/* Global Hub Pattern Overload */}
        <div className="absolute inset-0 bg-primary/5 opacity-[0.03]" />
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />

      <AnimatePresence>
        {isScanning && !scanComplete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-md flex flex-col items-center justify-center p-4 overflow-y-auto"
          >
            <div className="w-full max-w-md flex flex-col items-center space-y-4 my-auto">
              <div className="text-center space-y-1">
                <h3 className="text-base font-bold text-white">Point camera at your food</h3>
                <p className="text-xs text-slate-400">
                  {isSearching ? "Analyzing meal..." : "Align food within the viewfinder"}
                </p>
              </div>

              {/* Framed Viewfinder */}
              <div className="relative w-[min(88vw,420px)] aspect-[3/4] rounded-[24px] overflow-hidden bg-slate-950 border border-white/10 shadow-2xl">
                {/* 4 emerald corner brackets */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#10B981] rounded-tl-md z-20 pointer-events-none" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#10B981] rounded-tr-md z-20 pointer-events-none" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#10B981] rounded-bl-md z-20 pointer-events-none" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#10B981] rounded-br-md z-20 pointer-events-none" />

                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />

                {/* Shutter Flash */}
                <AnimatePresence>
                  {showFlash && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-white z-[100]"
                    />
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons Below Viewfinder */}
              <div className="flex items-center justify-center gap-6 pt-2">
                <button 
                  onClick={cancelScan}
                  className="w-12 h-12 rounded-2xl bg-surface-high border border-white/10 flex items-center justify-center text-white hover:bg-surface-highest transition-all shadow-md"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <button 
                  onClick={takeSnapshot}
                  className="w-20 h-20 rounded-full bg-slate-900 border-4 border-white/20 flex items-center justify-center shadow-xl active:scale-95 transition-all p-1 group"
                  title="Capture"
                >
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center group-hover:scale-95 transition-all">
                    <Zap className="w-7 h-7 text-black fill-black" />
                  </div>
                </button>

                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-12 h-12 rounded-2xl bg-surface-high border border-white/10 flex items-center justify-center text-white hover:bg-surface-highest transition-all shadow-md"
                  title="Upload from Gallery"
                >
                  <Upload className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header 
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-10 text-left border-l-[8px] border-primary pl-6 py-2 flex justify-between items-start"
      >
        <div className="min-w-0">
          <h1 className="text-[20px] font-semibold text-secondary not-italic leading-tight">
            Scan food
          </h1>
          <p className="text-[12px] text-slate-400 not-italic mb-1">Bio-Scan</p>
          <p className="text-[15px] text-slate-300 font-normal not-italic">Take a photo or search any meal.</p>
        </div>
        
        {isModal && (
          <button 
            onClick={onClose}
            className="p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all border border-white/5 shrink-0"
          >
            <X size={ICONS.standard} />
          </button>
        )}
      </motion.header>

      {/* Daily AI Photo Scan Counter & Limit Prompt */}
      <div className="mb-6 space-y-4">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-surface border border-white/10 shadow-md">
          <Camera className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-slate-200">
            {maxScans === Infinity
              ? `AI scans today: ${scansToday} (Unlimited)`
              : `AI scans today: ${scansToday}/${maxScans}`}
          </span>
        </div>

        {(scanLimitReached || (maxScans !== Infinity && scansToday >= maxScans)) && (
          <Card className="p-6 bg-surface-high border border-amber-500/30 rounded-3xl space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-black text-white">
                  Aaj ke free scans poore. Core mein 10 roz.
                </p>
                <p className="text-xs font-medium text-slate-300">
                  Text food search is always unlimited.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => {
                  if (onClose) onClose();
                  window.dispatchEvent(new CustomEvent('change-view', { detail: 'subscription' }));
                }}
                className="px-5 py-2.5 rounded-2xl bg-primary text-black font-black text-xs"
              >
                See plans
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setScanLimitReached(false);
                  setShowSearch(true);
                }}
                className="px-5 py-2.5 rounded-2xl border-white/15 text-slate-200 hover:text-white font-bold text-xs"
              >
                Search instead
              </Button>
            </div>
          </Card>
        )}
        {scanErrorCode && (() => {
          const copy =
            scanErrorCode === "KEY_INVALID"
              ? {
                  title: "Food scan is offline",
                  text: "We couldn't reach the food AI right now. Your photo was not scanned. Search the food by name instead.",
                }
              : scanErrorCode === "BUSY"
              ? {
                  title: "Scanner is busy",
                  text: "Too many scans right now. Please try again in a minute.",
                }
              : scanErrorCode === "NOT_FOOD"
              ? {
                  title: "No food found",
                  text: "We couldn't see any food in this photo. Try a clear photo of your plate.",
                }
              : {
                  title: "Couldn't scan this photo",
                  text: "Please try again with a clear, well-lit photo, or search the food by name.",
                };
          return (
            <Card
              role="alert"
              className="w-full p-4 sm:p-5 bg-surface-high border border-red-500/30 rounded-3xl space-y-4 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-base font-bold text-white leading-snug break-words">
                    {copy.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed break-words">
                    {copy.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScanErrorCode(null)}
                  aria-label="Dismiss"
                  className="p-1.5 text-slate-400 hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  onClick={() => {
                    setScanErrorCode(null);
                    startCamera();
                  }}
                  className="w-full px-3 py-2.5 rounded-2xl bg-primary text-black font-bold text-xs sm:text-sm"
                >
                  Try again
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setScanErrorCode(null);
                    if (onClose) onClose();
                    window.dispatchEvent(new CustomEvent("change-view", { detail: "nutrition" }));
                  }}
                  className="w-full px-3 py-2.5 rounded-2xl border-white/15 text-slate-100 hover:text-white font-bold text-xs sm:text-sm"
                >
                  Search by name
                </Button>
              </div>
            </Card>
          );
        })()}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Photo Selection Option */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Card 
            onClick={startCamera}
            className="wellness-card group flex flex-col items-center justify-center gap-6 min-h-[260px] md:min-h-[300px] cursor-pointer hover:bg-surface-high transition-all duration-500 border border-white/5 bg-surface relative overflow-hidden rounded-[48px] shadow-2xl"
          >
            {/* Visual Flair Background */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
               <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-transparent" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 border border-primary/10 rounded-full group-hover:scale-150 transition-transform duration-[2s]" />
               </div>
            </div>
            
            {/* Corner Markers */}
            <div className="absolute top-8 left-8 w-6 h-6 border-t-2 border-l-2 border-primary group-hover:w-10 group-hover:h-10 transition-all opacity-40" />
            <div className="absolute top-8 right-8 w-6 h-6 border-t-2 border-r-2 border-primary group-hover:w-10 group-hover:h-10 transition-all opacity-40" />
            <div className="absolute bottom-8 left-8 w-6 h-6 border-b-2 border-l-2 border-primary group-hover:w-10 group-hover:h-10 transition-all opacity-40" />
            <div className="absolute bottom-8 right-8 w-6 h-6 border-b-2 border-r-2 border-primary group-hover:w-10 group-hover:h-10 transition-all opacity-40" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-primary/10 border border-primary/20 rounded-[24px] md:rounded-[32px] flex items-center justify-center text-primary shadow-2xl transition-all group-hover:scale-110 group-hover:rotate-3 duration-500 relative">
                <Camera size={ICONS.hero} className="w-7 h-7 md:w-10 md:h-10 relative z-10" />
                <div className="absolute inset-0 bg-primary/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="mt-6 text-center pt-2">
                <h3 className="text-[20px] font-semibold text-secondary not-italic group-hover:text-primary transition-colors">Start scan</h3>
                <p className="text-[12px] text-slate-400 mt-1 not-italic">Bio-Scan</p>
              </div>
            </div>
            
            {/* Action Hint */}
            <div className="absolute bottom-8 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
               <span className="text-[13px] font-medium text-primary not-italic">Tap to open camera</span>
            </div>
          </Card>
        </motion.div>

        {/* Upload Image Option */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <Card 
            onClick={() => {
              if (!canRunPhotoScan(plan)) {
                setScansToday(getScanCountToday());
                setScanLimitReached(true);
                return;
              }
              fileInputRef.current?.click();
            }}
            className="wellness-card group flex flex-col items-center justify-center gap-6 min-h-[220px] cursor-pointer hover:bg-surface-high transition-all duration-500 border border-white/5 bg-surface relative overflow-hidden rounded-3xl"
          >
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-secondary/10 border border-white/5 rounded-2xl flex items-center justify-center text-secondary shadow-xl transition-all group-hover:scale-110 duration-500">
                <Upload size={ICONS.standard} className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div className="mt-6 text-center">
                <h3 className="text-[20px] font-semibold text-secondary not-italic">Choose photo</h3>
                <p className="text-[13px] font-medium text-slate-300 mt-1">From your gallery</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Text Search Option */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="md:col-span-2"
        >
          <Card 
            onClick={() => setShowSearch(true)}
            className="wellness-card group flex items-center gap-6 cursor-pointer hover:bg-surface-high transition-all duration-500 border border-white/5 bg-surface p-6 md:p-8 rounded-3xl"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 bg-background border border-white/5 rounded-xl flex items-center justify-center text-slate-400 transition-all shadow-inner shrink-0">
              <Search size={ICONS.small} className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <h3 className="text-[20px] font-semibold text-secondary not-italic truncate">Search food</h3>
              <p className="text-[13px] font-medium text-slate-400 mt-1">Type a meal or ingredient</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-background border border-white/5 transition-all shadow-xl group-hover:bg-primary group-hover:text-black shrink-0">
              <ArrowRight size={ICONS.small} className="w-3.5 h-3.5 md:w-5 md:h-5" />
            </div>
          </Card>
        </motion.div>
      </div>

      <AnimatePresence>
        {(showSearch || isSearching) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/90 backdrop-blur-3xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 40 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-xl wellness-card p-6 md:p-12 shadow-[0_64px_128px_-12px_rgba(0,0,0,0.8)] border border-white/5 bg-surface rounded-[40px] md:rounded-[64px] relative"
            >
              <div className="flex justify-between items-center mb-6 md:mb-10 min-w-0">
                <h3 className="text-[20px] font-semibold text-secondary not-italic pr-4 truncate">Search food</h3>
                <button 
                  onClick={() => setShowSearch(false)} 
                  className="p-2 md:p-4 text-slate-400 hover:text-secondary hover:bg-surface-high rounded-xl transition-all shrink-0 active:scale-90"
                >
                  <X size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" />
                </button>
              </div>
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSearch(searchQuery); }}
                className="relative flex items-center gap-2"
              >
                <div className="flex-1 min-w-0 relative">
                  <input 
                    autoFocus
                    className="w-full bg-surface-high rounded-3xl md:rounded-[40px] border border-white/5 p-4 md:p-8 pl-6 md:pl-10 pr-6 text-[15px] text-secondary font-semibold placeholder:text-slate-500 outline-none focus:bg-surface-highest focus:ring-2 focus:ring-primary/20 transition-all shadow-inner"
                    placeholder="e.g. 2 roti + daal..."
                    value={searchQuery}
                    autoComplete="off"
                    spellCheck="false"
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchQuery(val);
                    }}
                  />
                </div>
                <button type="submit" className="w-11 h-11 md:w-16 md:h-16 bg-primary text-black rounded-2xl md:rounded-[32px] flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all shrink-0">
                  <ArrowRight size={ICONS.standard} className="w-4 h-4 md:w-6 md:h-6" />
                </button>
              </form>

              {!isSearching && searchQuery === "" && (
                <div className="mt-8 md:mt-12 space-y-3 md:space-y-4">
                  <p className="text-[13px] font-medium text-slate-400 not-italic px-2 md:px-4">Quick picks</p>
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {["chicken breast", "egg", "banana", "oats", "apple", "roti"].map(food => (
                      <button 
                        key={food}
                        onClick={() => {
                          setSearchQuery(food);
                          handleSearch(food);
                        }}
                        className="px-4 py-2 md:px-6 md:py-3 bg-white/5 border border-white/5 rounded-full text-[13px] font-semibold text-secondary hover:bg-primary hover:text-black transition-all not-italic"
                      >
                        {food}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {isSearching && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-12 flex flex-col items-center justify-center gap-6"
                >
                  <div className="flex gap-2">
                    {[0, 0.2, 0.4].map((delay, i) => (
                      <motion.div 
                        key={i}
                        animate={{ y: [-10, 0, -10], opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay }}
                        className="w-3 h-3 bg-primary rounded-full shadow-lg shadow-primary/20"
                      />
                    ))}
                  </div>
                  <span className="font-extrabold text-lg lowercase italic tracking-tighter text-primary">Cross-referencing global databases...</span>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="p-8 bg-surface border border-red-500/20 rounded-[48px] flex items-center gap-6 mx-auto max-w-md shadow-2xl shadow-red-500/10"
          >
            <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center shrink-0">
              <AlertTriangle className="w-7 h-7 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-extrabold text-red-500 uppercase tracking-widest mb-1">Signal Failure</p>
              <p className="text-sm font-bold text-slate-300 lowercase leading-snug opacity-90">{error.toLowerCase()}</p>
            </div>
            <button onClick={() => setError(null)} className="p-3 text-slate-400 hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frequent Loads Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="pt-16 pb-20"
      >
        <div className="flex items-center justify-between mb-10 px-4">
          <h2 className="text-[20px] font-semibold text-secondary not-italic">Recent meals</h2>
          <button className="text-primary text-[13px] font-semibold not-italic">Quick picks</button>
        </div>
        <div className="grid gap-6">
          {[
            { name: "Keto Power Bowl", kcal: 450, pro: "35g", img: IMAGES.food.ketoBowl, accent: "primary" },
            { name: "Whey + Oats Shake", kcal: 320, pro: "28g", img: IMAGES.food.wheyOats, accent: "secondary" },
          ].map((item, idx) => (
            <motion.div 
              key={item.name}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="wellness-card p-4 flex items-center gap-6 cursor-pointer group active:scale-98 shadow-2xl border border-white/5 bg-surface hover:border-white/10 transition-all duration-500 rounded-[40px]"
            >
              <div className="w-24 h-24 rounded-[32px] overflow-hidden flex-shrink-0 shadow-2xl shadow-black/40 group-hover:rotate-3 transition-transform duration-700">
                <img src={item.img} className="w-full h-full object-cover transition-all duration-[2s] group-hover:scale-125 grayscale group-hover:grayscale-0 brightness-75 group-hover:brightness-100" alt={item.name} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xl font-extrabold text-secondary lowercase tracking-tight mb-2 italic group-hover:text-primary transition-colors">{item.name}</p>
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-slate-700" />
                    <span className="text-[11px] font-extrabold text-slate-300 uppercase tracking-widest italic">{item.kcal} kcal</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", item.accent === "primary" ? "bg-primary shadow-[0_0_8px_#10b981]" : "bg-secondary")} />
                    <span className={cn("text-[11px] font-extrabold uppercase tracking-widest italic", item.accent === "primary" ? "text-primary" : "text-secondary")}>{item.pro} protein</span>
                  </div>
                </div>
              </div>
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-slate-400 group-hover:text-primary transition-all duration-500 bg-surface-high border border-white/5 group-hover:bg-primary/20 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] mr-4">
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </AppScaffold>
  );
};
