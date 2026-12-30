/**
 * Single client+server mode flag.
 * Defaults strictly to `true` (synthetic local demo mode) unless
 * NEXT_PUBLIC_VEYRA_MODE=production is explicitly configured.
 */
export const IS_PRODUCTION_MODE =
  process.env.NEXT_PUBLIC_VEYRA_MODE === "production";

export const IS_DEMO_MODE = !IS_PRODUCTION_MODE;
