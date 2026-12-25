import { COOKIE, getAdminPassword } from "@/lib/auth";
import {
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  safeEqual,
} from "@/lib/session-token";
import { NextResponse } from "next/server";

/**
 * Basit, süreç içi kaba-kuvvet freni: pencere içinde IP başına ve toplamda sınırlı deneme.
 * Toplam sınır, sahte `X-Forwarded-For` ile her istekte IP değiştirmeyi etkisiz kılar.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const MAX_TOTAL_ATTEMPTS = 60;
const TOTAL_KEY = "*";
const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  // Son değeri kendi ters proxy'miz ekler; öncekileri istemci uydurabilir.
  const fwd = request.headers.get("x-forwarded-for");
  return (
    fwd?.split(",").at(-1)?.trim() || request.headers.get("x-real-ip") || "local"
  );
}

function isLimited(key: string, max: number): number {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) return 0;
  return entry.count >= max ? entry.resetAt - now : 0;
}

function recordFailure(key: string) {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.resetAt < now) attempts.delete(k);
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function POST(request: Request) {
  const password = getAdminPassword();
  if (!password) {
    return NextResponse.json({ error: "Admin disabled" }, { status: 503 });
  }

  const key = clientKey(request);
  const waitMs = Math.max(
    isLimited(key, MAX_ATTEMPTS),
    isLimited(TOTAL_KEY, MAX_TOTAL_ATTEMPTS),
  );
  if (waitMs > 0) {
    return NextResponse.json(
      { error: "Too many attempts" },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(waitMs / 1000)) },
      },
    );
  }

  let body: { password?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof body?.password !== "string" ||
    !safeEqual(body.password, password)
  ) {
    recordFailure(key);
    recordFailure(TOTAL_KEY);
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  attempts.delete(key);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await createSessionToken(password), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
