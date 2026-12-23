import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Shield, Crown, Zap, ArrowRight, ArrowLeft, ChevronRight, Lock, ExternalLink, RotateCcw } from "lucide-react";
import type { Product } from "@capgo/native-purchases";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { cn } from "../lib/utils";
import { UserProfile, View } from "../types";
import { AppScaffold } from "../components/AppScaffold";
import { ICONS } from "../constants";
import {
  BILLING_BASE_PLAN_IDS,
  BillingBasePlanId,
  PLAY_PRODUCT_IDS,
  PLAY_STORE_URL,
  findLocalizedPriceString,
  isNativeAndroidOrMobile,
  loadNativeSubscriptionProducts,
  purchasePlaySubscription,
  restoreAndVerifyNativePurchases,
} from "../lib/billing";

interface SubscriptionProps {
  onBack: () => void;
  onComplete: (plan: UserProfile["subscription"]) => void;
  onOpenFeature?: (target: { view: View; title: string; subtitle?: string }) => void;
  currentProfile?: UserProfile;
}

interface PlanFeatureItem {
  label: string;
  sublabel?: string;
  targetView: View;
  placeholderTitle?: string;
}

interface PlanConfig {
  id: "FREE" | "BASIC" | "PRO";
  productId?: string;
  name: string;
  subtitle: string;
  description: string;
  features: PlanFeatureItem[];
  color: string;
  recommended?: boolean;
}

const PLANS: PlanConfig[] = [
  {
    id: "FREE",
    name: "Free plan",
    subtitle: "Base Matrix",
    description: "Essential tracking tools to build daily nutrition and training habits.",
    features: [
      { label: "Food search (unlimited)", targetView: "nutrition" },
      { label: "3 AI scans per day", targetView: "scanner" },
      { label: "Calorie and macro tracking", targetView: "macro-analytics" },
      { label: "Micros with %DV", targetView: "bio-intelligence" },
    ],
    color: "surface",
  },
  {
    id: "BASIC",
    productId: PLAY_PRODUCT_IDS.BASIC,
    name: "Core plan",
    subtitle: "Core Performance",
    description: "Expanded scanning and recovery insights for dedicated athletes and gym-goers.",
    features: [
      { label: "10 AI scans per day", targetView: "scanner" },
      { label: "Weekly recovery report", targetView: "reports" },
      {
        label: "Barcode and label scan",
        targetView: "feature-placeholder",
        placeholderTitle: "Barcode and label scan",
      },
      {
        label: "Water and weight tracking",
        targetView: "feature-placeholder",
        placeholderTitle: "Water and weight tracking",
      },
    ],
    color: "primary",
  },
  {
    id: "PRO",
    productId: PLAY_PRODUCT_IDS.PRO,
    name: "Elite plan",
    subtitle: "Elite Performance Matrix",
    description: "Built by an IFA-certified sports nutritionist for athletes and gym-goers",
    features: [
      {
        label: "Unlimited AI scans",
        sublabel: "Bio-Scanning",
        targetView: "scanner",
      },
      {
        label: "Lab report reader",
        sublabel: "Blood-Marker Analysis",
        targetView: "feature-placeholder",
        placeholderTitle: "Lab report reader",
      },
      {
        label: "Family-history plan",
        sublabel: "Genetic Protocols · family-history profile, no DNA test",
        targetView: "feature-placeholder",
        placeholderTitle: "Family-history plan",
      },
      {
        label: "Hormone-friendly plan",
        sublabel: "Questionnaire and cycle tracking",
        targetView: "feature-placeholder",
        placeholderTitle: "Hormone-friendly plan",
      },
      { label: "24/7 AI Recovery Coach", targetView: "ai-coach" },
      {
        label: "Real-time Cloud Sync across devices",
        targetView: "feature-placeholder",
        placeholderTitle: "Real-time Cloud Sync across devices",
      },
    ],
    color: "accent",
    recommended: true,
  },
];

const TIERS: {
  id: NonNullable<UserProfile["subscription"]>["tier"];
  basePlanId: BillingBasePlanId;
  label: string;
  discountText?: string;
}[] = [
  { id: "MONTHLY", basePlanId: BILLING_BASE_PLAN_IDS.MONTHLY, label: "Monthly" },
  { id: "QUARTERLY", basePlanId: BILLING_BASE_PLAN_IDS.QUARTERLY, label: "3 months (-10%)" },
  { id: "SEMI_ANNUAL", basePlanId: BILLING_BASE_PLAN_IDS.SEMI_ANNUAL, label: "6 months (-15%)" },
  { id: "ANNUAL", basePlanId: BILLING_BASE_PLAN_IDS.ANNUAL, label: "Yearly (-25%)" },
];

export const Subscription = ({ onBack, onComplete, onOpenFeature, currentProfile }: SubscriptionProps) => {
  const [selectedPlan, setSelectedPlan] = useState<"FREE" | "BASIC" | "PRO">("PRO");
  const [selectedTier, setSelectedTier] = useState<NonNullable<UserProfile["subscription"]>["tier"]>("MONTHLY");
  const [nativeProducts, setNativeProducts] = useState<Product[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isNative = isNativeAndroidOrMobile();
  const activeTierObj = TIERS.find((t) => t.id === selectedTier) || TIERS[0];

  useEffect(() => {
    if (!isNative) return;
    let mounted = true;
    loadNativeSubscriptionProducts()
      .then((products) => {
        if (mounted) setNativeProducts(products);
      })
      .catch((err) => {
        console.warn("Unable to load Google Play products:", err);
      });
    return () => {
      mounted = false;
    };
  }, [isNative]);

  const getDisplayPrice = (plan: PlanConfig): string => {
    if (plan.id === "FREE") return "Free";
    if (!isNative) return "Price shown in Google Play";
    const localized = plan.productId
      ? findLocalizedPriceString(nativeProducts, plan.productId, activeTierObj.basePlanId)
      : null;
    return localized || "Price shown in Google Play";
  };

  const handleFeatureClick = (e: React.MouseEvent, feature: PlanFeatureItem) => {
    e.stopPropagation();
    if (onOpenFeature) {
      onOpenFeature({
        view: feature.targetView,
        title: feature.placeholderTitle || feature.label,
        subtitle: feature.sublabel,
      });
      return;
    }
    window.dispatchEvent(new CustomEvent("change-view", { detail: feature.targetView }));
  };

  const handleNativePurchase = async () => {
    setErrorMessage(null);
    setStatusMessage(null);

    if (selectedPlan === "FREE") {
      onComplete({
        plan: "FREE",
        tier: "MONTHLY",
        status: "ACTIVE",
        expiryDate: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString(),
      });
      return;
    }

    const productIdentifier =
      selectedPlan === "PRO" ? PLAY_PRODUCT_IDS.PRO : PLAY_PRODUCT_IDS.BASIC;

    setIsProcessing(true);
    try {
      const sub = await purchasePlaySubscription({
        productIdentifier,
        planIdentifier: activeTierObj.basePlanId,
        tier: selectedTier,
        products: nativeProducts,
      });
      setStatusMessage("Subscription verified with Google Play.");
      onComplete(sub);
    } catch (err: any) {
      setErrorMessage(err?.message || "Google Play purchase was not completed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestorePurchases = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsProcessing(true);
    try {
      const restored = await restoreAndVerifyNativePurchases();
      if (restored) {
        setStatusMessage("Active Google Play subscription restored.");
        onComplete(restored);
      } else {
        setStatusMessage("No active Google Play subscriptions found.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to restore Google Play purchases.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AppScaffold className="bg-background relative overflow-hidden pb-32">
      {/* Visual Accents */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 pt-10">
        <button
          onClick={onBack}
          className="group mb-8 flex items-center gap-2 text-slate-400 hover:text-secondary transition-all"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-[13px] font-medium not-italic">Back to Home</span>
        </button>

        <header className="text-center mb-10 space-y-2.5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-surface-high border border-white/10 rounded-full mb-1"
          >
            <Shield size={ICONS.tiny} className="w-4 h-4 text-primary" />
            <span className="text-[13px] font-medium text-primary not-italic">
              Payments by Google Play
            </span>
          </motion.div>
          <h1 className="text-[20px] font-semibold text-secondary tracking-tight leading-snug not-italic">
            Upgrade
          </h1>
          <p className="text-[12px] text-slate-400 not-italic">Pro Matrix</p>
          <p className="text-[15px] max-w-xl mx-auto text-slate-300 not-italic">
            Built by an IFA-certified sports nutritionist for athletes and gym-goers
          </p>
        </header>

        {/* Billing Period Chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {TIERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTier(tier.id)}
              className={cn(
                "px-4 py-2.5 rounded-2xl text-[13px] font-semibold not-italic transition-all border",
                selectedTier === tier.id
                  ? "bg-secondary text-white border-secondary shadow-xl"
                  : "bg-surface-high text-slate-300 border-white/10 hover:bg-surface-highest"
              )}
            >
              {tier.label}
            </button>
          ))}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
          {PLANS.map((plan) => {
            const isActive = selectedPlan === plan.id;
            const isCurrent = currentProfile?.subscription?.plan === plan.id && currentProfile?.subscription?.status === "ACTIVE";
            const priceLabel = getDisplayPrice(plan);

            return (
              <Card
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={cn(
                  "p-7 relative overflow-hidden transition-all duration-500 border-2 cursor-pointer group flex flex-col",
                  isActive
                    ? "bg-surface border-primary shadow-[0_0_50px_rgba(16,185,129,0.15)] lg:scale-[1.02]"
                    : "bg-surface/60 border-white/5 hover:border-white/15"
                )}
              >
                {plan.recommended && (
                  <div className="absolute top-0 right-0 px-4 py-1 bg-primary text-black font-semibold text-[12px] rounded-bl-2xl not-italic">
                    Recommended
                  </div>
                )}

                <div className="flex flex-col h-full gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={cn(
                          "w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
                          plan.id === "PRO"
                            ? "bg-accent/10 text-accent"
                            : plan.id === "BASIC"
                            ? "bg-primary/10 text-primary"
                            : "bg-white/5 text-slate-300"
                        )}
                      >
                        {plan.id === "PRO" ? (
                          <Crown className="w-5 h-5" />
                        ) : plan.id === "BASIC" ? (
                          <Zap className="w-5 h-5" />
                        ) : (
                          <Shield className="w-5 h-5" />
                        )}
                      </div>
                      {isCurrent && (
                        <span className="px-2.5 py-1 rounded-full text-[12px] font-semibold bg-primary/20 text-primary">
                          Active plan
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-[20px] font-semibold text-secondary tracking-tight not-italic">
                        {plan.name}
                      </h3>
                      <p className="text-[12px] text-slate-400 not-italic">{plan.subtitle}</p>
                      <p className="text-slate-300 text-[15px] leading-relaxed mt-2 not-italic">
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  <div className="py-1">
                    {plan.id === "FREE" ? (
                      <div className="text-[20px] font-bold text-secondary not-italic">Free</div>
                    ) : (
                      <div className="text-[20px] font-bold text-secondary not-italic">
                        {priceLabel}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 py-5 border-y border-white/5 flex-1">
                    {plan.features.map((feature, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={(e) => handleFeatureClick(e, feature)}
                        className="w-full flex items-start justify-between gap-3 text-left p-2 -mx-2 rounded-xl hover:bg-white/5 transition-colors group/feat"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={cn(
                              "w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                              isActive ? "bg-primary/20 text-primary" : "bg-surface-high text-slate-400"
                            )}
                          >
                            <Check className="w-3 h-3" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[15px] font-medium text-slate-200 group-hover/feat:text-primary transition-colors">
                              {feature.label}
                            </span>
                            {feature.sublabel && (
                              <span className="block text-[12px] text-slate-400 mt-0.5">
                                {feature.sublabel}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover/feat:text-primary shrink-0 mt-1 transition-colors" />
                      </button>
                    ))}
                  </div>

                  <div className="mt-auto">
                    <div className="text-[13px] text-slate-400">
                      {plan.id === "FREE"
                        ? "No card required."
                        : "Renews automatically. Cancel anytime in Google Play."}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Checkout / App Store Action Footer */}
        <div className="max-w-xl mx-auto">
          <Card className="p-8 bg-surface-high/60 backdrop-blur-xl border border-white/5 rounded-3xl flex flex-col items-center text-center gap-6">
            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-slate-400 not-italic">
                Google Play subscription
              </p>
              <div className="flex items-center gap-2 justify-center text-secondary">
                {selectedPlan === "PRO" ? (
                  <Crown className="w-5 h-5 text-accent" />
                ) : (
                  <Zap className="w-5 h-5 text-primary" />
                )}
                <span className="text-[20px] font-semibold not-italic">
                  {PLANS.find((p) => p.id === selectedPlan)?.name} · {activeTierObj.label}
                </span>
              </div>
              <p className="text-[13px] text-slate-400">
                Renews automatically. Cancel anytime in Google Play.
              </p>
            </div>

            {statusMessage && (
              <div className="w-full rounded-2xl bg-primary/10 border border-primary/30 px-4 py-3 text-[13px] font-semibold text-primary">
                {statusMessage}
              </div>
            )}

            {errorMessage && (
              <div className="w-full rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-[13px] font-semibold text-red-400">
                {errorMessage}
              </div>
            )}

            <div className="w-full flex flex-col gap-3">
              {isNative ? (
                <>
                  <Button
                    size="xl"
                    disabled={isProcessing}
                    onClick={handleNativePurchase}
                    className="w-full py-5 rounded-3xl shadow-2xl shadow-primary/20 bg-primary text-black group overflow-hidden relative"
                  >
                    <div className="relative z-10 flex items-center justify-center gap-3">
                      <span className="text-[16px] font-semibold not-italic">
                        {isProcessing ? "Verifying with Google Play..." : "Start 7-day free trial"}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </Button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleRestorePurchases}
                    className="inline-flex items-center justify-center gap-2 text-[13px] font-medium text-slate-300 hover:text-primary transition-colors py-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore purchases
                  </button>
                </>
              ) : (
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 rounded-3xl shadow-2xl shadow-primary/20 bg-primary text-black font-semibold text-[16px] not-italic flex items-center justify-center gap-3 hover:opacity-95 transition-opacity"
                >
                  <span>Get the Android app</span>
                  <ExternalLink className="w-5 h-5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-bold text-slate-400">
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" /> Payments by Google Play
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-primary" /> Cancel anytime in Google Play
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary" /> Data encrypted in transit
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppScaffold>
  );
};
