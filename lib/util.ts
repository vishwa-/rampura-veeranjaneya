import crypto from "node:crypto";
import { db } from "./supabase";

export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return "+91" + digits;
}

export function cleanField(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim().slice(0, max);
  return t.length ? t : null;
}

const IST_OFFSET_MS = 5.5 * 3600 * 1000;

export function istDate(daysFromToday = 0): string {
  return new Date(Date.now() + IST_OFFSET_MS + daysFromToday * 86400000)
    .toISOString()
    .slice(0, 10);
}

export function hmacSha256Hex(secret: string, payload: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function timingSafeEqualHex(a: unknown, b: unknown): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function isValidDateStr(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_KN = ["ಜನವರಿ","ಫೆಬ್ರವರಿ","ಮಾರ್ಚ್","ಏಪ್ರಿಲ್","ಮೇ","ಜೂನ್","ಜುಲೈ","ಆಗಸ್ಟ್","ಸೆಪ್ಟೆಂಬರ್","ಅಕ್ಟೋಬರ್","ನವೆಂಬರ್","ಡಿಸೆಂಬರ್"];
const DAYS_EN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const DAYS_KN = ["ಭಾನುವಾರ","ಸೋಮವಾರ","ಮಂಗಳವಾರ","ಬುಧವಾರ","ಗುರುವಾರ","ಶುಕ್ರವಾರ","ಶನಿವಾರ"];

export function formatDate(dateStr: string, lang = "en"): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return lang === "kn"
    ? `${DAYS_KN[dow]}, ${d} ${MONTHS_KN[m - 1]} ${y}`
    : `${DAYS_EN[dow]}, ${d} ${MONTHS_EN[m - 1]} ${y}`;
}

export function formatRupees(paise: number): string {
  return (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

// The admin master password. There is deliberately no fallback: when
// ADMIN_PASSWORD is unset, password login and admin session tokens are disabled.
export function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.trim() ? password : null;
}

export function createAdminToken(): string {
  const secret = getAdminPassword();
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured");
  const timestamp = Date.now().toString();
  const signature = hmacSha256Hex(secret, `admin:${timestamp}`);
  return `${timestamp}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes(".")) return false;
  const [timestamp, signature] = token.split(".");
  const time = Number(timestamp);
  // Session valid for 14 days
  if (isNaN(time) || Date.now() - time > 14 * 86400000 || time > Date.now() + 60000) {
    return false;
  }
  const secret = getAdminPassword();
  if (!secret) return false;
  const expected = hmacSha256Hex(secret, `admin:${timestamp}`);
  return timingSafeEqualHex(signature, expected);
}

export async function requireAdmin(req: Request): Promise<{ email?: string; errorStatus?: number }> {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return { errorStatus: 401 };

  // 1. First check if it matches the master ADMIN_PASSWORD session token
  if (verifyAdminToken(token)) {
    return { email: "srikshetrarampura@gmail.com" };
  }

  // 2. Fallback to Supabase Auth token if configured
  try {
    const { data, error } = await db().auth.getUser(token);
    if (!error && data?.user?.email) {
      const allowed = (process.env.ADMIN_EMAILS || "srikshetrarampura@gmail.com,vishwa363@gmail.com")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      const email = data.user.email.toLowerCase();
      if (allowed.includes(email)) return { email };
      return { errorStatus: 403 };
    }
  } catch {
    // ignore
  }

  return { errorStatus: 401 };
}
