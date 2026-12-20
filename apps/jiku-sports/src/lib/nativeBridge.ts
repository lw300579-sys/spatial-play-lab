/**
 * Typed bridge to the native iOS Swift shell (apps/jiku-sports/ios/JikuSportsNative).
 * Gracefully no-ops in ordinary web browsers so PWA & native share one codebase.
 */

export type NativeBridgeAction =
  | { type: "logWorkout"; sport: string; durationSeconds: number; caloriesEstimate: number; score: number }
  | { type: "scheduleHabitPush"; hour: number; minute: number; title: string; body: string }
  | { type: "triggerHaptic"; style: "light" | "medium" | "heavy" | "success" }
  | { type: "requestProPurchase"; productId: "com.jiku.sports.pro.monthly" | "com.jiku.sports.pro.yearly" }
  | { type: "restorePurchases" }
  | { type: "presentAirPlayPicker" };

interface WebkitHost {
  messageHandlers?: {
    jikuNative?: {
      postMessage: (payload: string) => void;
    };
  };
}

export function isNativeIosShell(): boolean {
  if (typeof window === "undefined") return false;
  const host = (window as unknown as { webkit?: WebkitHost }).webkit;
  return Boolean(host?.messageHandlers?.jikuNative);
}

export function postNativeMessage(action: NativeBridgeAction): boolean {
  if (!isNativeIosShell()) return false;
  try {
    const host = (window as unknown as { webkit?: WebkitHost }).webkit;
    host?.messageHandlers?.jikuNative?.postMessage(JSON.stringify(action));
    return true;
  } catch {
    return false;
  }
}

export function triggerCrossPlatformHaptic(style: "light" | "medium" | "heavy" | "success" = "light"): void {
  if (postNativeMessage({ type: "triggerHaptic", style })) return;
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(style === "success" ? [15, 40, 20] : style === "heavy" ? 30 : 12);
  }
}
