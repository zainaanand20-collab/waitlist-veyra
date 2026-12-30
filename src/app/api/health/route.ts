import { NextResponse } from "next/server";
import { isProductionSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export function GET() {
  const mode = process.env.NEXT_PUBLIC_VEYRA_MODE === "production" ? "production" : "demo";
  return NextResponse.json({
    ok: true,
    mode,
    supabaseConfigured: isProductionSupabaseConfigured(),
    resendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    turnstileConfigured: Boolean(process.env.TURNSTILE_SECRET_KEY),
    timestamp: new Date().toISOString(),
  });
}
