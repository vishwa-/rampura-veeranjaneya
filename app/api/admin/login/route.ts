import { NextResponse } from "next/server";
import { timingSafeEqualHex, hmacSha256Hex, createAdminToken, getAdminPassword } from "@/lib/util";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const password = typeof body?.password === "string" ? body.password : "";

    // Fail closed: no ADMIN_PASSWORD means no password login.
    const masterPassword = getAdminPassword();
    if (!masterPassword) {
      console.error("[Admin Login Error] ADMIN_PASSWORD is not configured in environment variables.");
      return NextResponse.json(
        { error: "admin_not_configured", message: "Admin password is not configured on the server (ADMIN_PASSWORD)." },
        { status: 503 }
      );
    }

    // Timing-safe verification
    const hashProvided = hmacSha256Hex("rampura-salt", password.trim());
    const hashExpected = hmacSha256Hex("rampura-salt", masterPassword.trim());

    if (!timingSafeEqualHex(hashProvided, hashExpected)) {
      return NextResponse.json({ error: "invalid_password" }, { status: 401 });
    }

    const token = createAdminToken();

    return NextResponse.json({
      ok: true,
      token,
      email: "srikshetrarampura@gmail.com",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "server_error", message: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
