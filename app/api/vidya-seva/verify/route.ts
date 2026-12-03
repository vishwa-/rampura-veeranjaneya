import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { hmacSha256Hex, timingSafeEqualHex } from "@/lib/util";
import { formatVidyaSevaSummary } from "@/lib/vidya-seva";

export const dynamic = "force-dynamic";

// Client-side confirmation after Razorpay Checkout. Only a valid Razorpay
// signature can move an offering to "paid" here; the webhook
// (app/api/rzp-webhook) remains the source of truth for payment status.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "bad_request" }, { status: 400 });

    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, booking_ref } = body;
    if (
      typeof razorpay_order_id !== "string" || !razorpay_order_id ||
      typeof razorpay_payment_id !== "string" || !razorpay_payment_id ||
      typeof razorpay_signature !== "string" || !razorpay_signature
    ) {
      return NextResponse.json({ error: "bad_request" }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error("[VidyaSeva Verify Error] RAZORPAY_KEY_SECRET is not configured in environment variables.");
      return NextResponse.json({ error: "gateway_not_configured" }, { status: 500 });
    }

    const expected = hmacSha256Hex(keySecret, `${razorpay_order_id}|${razorpay_payment_id}`);
    if (!timingSafeEqualHex(expected, razorpay_signature)) {
      console.error("[VidyaSeva Verify Error]: Signature mismatch for order", razorpay_order_id);
      return NextResponse.json({ error: "bad_signature" }, { status: 400 });
    }

    const supa = db();

    // The row is matched on the signed order id only.
    const { data: found, error: findErr } = await supa
      .from("vidya_sevas")
      .select("*")
      .eq("razorpay_order_id", razorpay_order_id)
      .maybeSingle();

    if (findErr) {
      console.error("[VidyaSeva Verify DB Error]:", findErr);
      return NextResponse.json({ error: "server_error" }, { status: 500 });
    }
    if (!found) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (booking_ref !== undefined && booking_ref !== found.booking_ref) {
      return NextResponse.json({ error: "order_mismatch" }, { status: 400 });
    }

    let record = found;
    if (record.status === "pending") {
      const { data: updated, error: updateErr } = await supa
        .from("vidya_sevas")
        .update({
          status: "paid",
          razorpay_payment_id,
          paid_at: new Date().toISOString(),
        })
        .eq("id", record.id)
        .eq("status", "pending")
        .select()
        .maybeSingle();

      if (updateErr) {
        console.error("[VidyaSeva Verify update error]:", updateErr);
        return NextResponse.json({ error: "server_error" }, { status: 500 });
      }

      if (updated) {
        record = updated;
      } else {
        // The webhook marked it paid in the meantime; re-read the row.
        const { data: latest } = await supa
          .from("vidya_sevas")
          .select("*")
          .eq("id", record.id)
          .maybeSingle();
        if (latest) record = latest;
      }
    }

    if (record.status !== "paid") {
      return NextResponse.json({ error: "not_paid", status: record.status }, { status: 409 });
    }

    return NextResponse.json({
      verified: true,
      status: "paid",
      booking_ref: record.booking_ref,
      devotee_name: record.devotee_name,
      amount_rupees: record.total_amount_paise / 100,
      payment_id: record.razorpay_payment_id || razorpay_payment_id,
      summary: formatVidyaSevaSummary(record.items, record.lang === "kn"),
      date: new Date(record.paid_at || Date.now()).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    });
  } catch (err) {
    console.error("[VidyaSeva Verify Server Error]:", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
