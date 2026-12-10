/**
 * Web Haptic Feedback Utility
 * Safe wrapper around standard navigator.vibrate API with optional Web Audio API fallback for tactile feedback.
 */

export type HapticType = "light" | "medium" | "heavy" | "scan" | "success" | "goal" | "error";

export const triggerHaptic = (type: HapticType = "light") => {
  if (typeof window === "undefined") return;

  const patterns: Record<HapticType, number | number[]> = {
    light: [15],
    medium: [35],
    heavy: [60],
    scan: [30, 40, 50],
    success: [40, 50, 40],
    goal: [70, 50, 100, 50, 150],
    error: [80, 50, 80]
  };

  const pattern = patterns[type] || [20];

  // 1. Try native Web Vibration API
  if ("vibrate" in navigator && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      // Ignore restriction errors
    }
  }

  // 2. Web Audio API subtle click audio synthesis fallback for tactile feel on desktop
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type === "goal" ? "triangle" : "sine";
      
      const freqs: Record<HapticType, number> = {
        light: 220,
        medium: 330,
        heavy: 440,
        scan: 587.33,
        success: 880,
        goal: 523.25,
        error: 150
      };

      osc.frequency.setValueAtTime(freqs[type] || 300, ctx.currentTime);

      if (type === "goal") {
        // High octave celebratory sweep
        osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.15);
      } else if (type === "scan") {
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      }

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (type === "goal" ? 0.2 : 0.08));

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + (type === "goal" ? 0.22 : 0.09));
    }
  } catch (e) {
    // Ignore audio synth fallback errors
  }
};
