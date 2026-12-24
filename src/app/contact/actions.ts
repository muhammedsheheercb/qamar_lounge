"use server";

import { type InquiryResult, inquirySchema } from "@/lib/inquiry-schema";

/**
 * Lounge & dining inquiry handler. Input is re-validated on the server.
 *
 * Delivery: when INQUIRY_WEBHOOK_URL is set (e.g. a Zapier/Make/Formspree
 * style endpoint that emails the lounge), the inquiry is POSTed there as
 * JSON. Without it, the action reports `delivered: false` and the form offers
 * a pre-filled email to send instead.
 */
export async function submitInquiry(input: unknown): Promise<InquiryResult> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some details need another look. Please check the form.",
    };
  }
  // Honeypot filled: accept silently, do nothing.
  if (parsed.data.company) return { ok: true, delivered: true };

  const { company: _honeypot, ...inquiry } = parsed.data;
  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  if (!webhook) return { ok: true, delivered: false };

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "lounge-inquiry",
        submittedAt: new Date().toISOString(),
        ...inquiry,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return { ok: true, delivered: true };
  } catch (error) {
    console.error("Inquiry delivery failed:", error);
    return {
      ok: false,
      error:
        "We couldn’t send your inquiry just now. Please try again, or email us directly.",
    };
  }
}
