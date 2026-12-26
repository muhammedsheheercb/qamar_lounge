"use server";

import nodemailer from "nodemailer";
import {
  type Inquiry,
  type InquiryResult,
  inquirySchema,
} from "@/lib/inquiry-schema";
import { SITE } from "@/lib/routes";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildPlainText(v: Inquiry): string {
  return [
    `New lounge inquiry for ${SITE.name}`,
    "----------------------------------------",
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    `Party size: ${v.partySize} ${v.partySize === "1" ? "guest" : "guests"}`,
    `Preferred date: ${v.date}`,
    `Preferred time: ${v.time}`,
    `Seating: ${v.seating}`,
    v.notes ? `Shisha / seating notes: ${v.notes}` : null,
    v.dietary ? `Dietary / allergy notes: ${v.dietary}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

function buildHtml(v: Inquiry): string {
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #2a2f36;color:#c29b61;font-size:13px;text-transform:uppercase;letter-spacing:0.08em;white-space:nowrap;vertical-align:top;">${label}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #2a2f36;color:#f2ebe0;font-size:15px;line-height:1.5;">${value}</td>
    </tr>
  `;

  const rows = [
    row("Name", escapeHtml(v.name)),
    row(
      "Email",
      `<a href="mailto:${escapeHtml(v.email)}" style="color:#dfc498;text-decoration:underline;">${escapeHtml(v.email)}</a>`,
    ),
    row(
      "Party size",
      `${escapeHtml(v.partySize)} ${v.partySize === "1" ? "guest" : "guests"}`,
    ),
    row("Date & Time", `${escapeHtml(v.date)} at ${escapeHtml(v.time)}`),
    row("Seating", escapeHtml(v.seating)),
    v.notes
      ? row("Shisha / Notes", escapeHtml(v.notes).replaceAll("\n", "<br/>"))
      : "",
    v.dietary
      ? row(
          "Dietary / Allergies",
          escapeHtml(v.dietary).replaceAll("\n", "<br/>"),
        )
      : "",
  ].join("");

  return `
    <div style="background:#0e1013;padding:28px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:580px;margin:0 auto;background:#161a1f;border:1px solid #3a3022;border-radius:14px;overflow:hidden;">
        <div style="padding:22px 24px;border-bottom:1px solid #2e281d;background:#111418;">
          <p style="margin:0;color:#c29b61;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;">${SITE.name} · ${SITE.tagline}</p>
          <h1 style="margin:8px 0 0;color:#f2ebe0;font-size:22px;font-weight:600;">New Lounge Inquiry</h1>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          ${rows}
        </table>
        <div style="padding:16px 24px;background:#111418;color:#8a8478;font-size:12px;">
          Reply directly to this email to respond to ${escapeHtml(v.name)}.
        </div>
      </div>
    </div>
  `;
}

/**
 * Lounge & dining inquiry handler. Input is re-validated on the server.
 *
 * Delivery priority:
 * 1. Gmail SMTP via Nodemailer when `SMTP_USER` and `SMTP_PASS` are configured.
 * 2. JSON webhook POST when `INQUIRY_WEBHOOK_URL` is configured.
 * 3. Fallback: returns `delivered: false` so the form offers a pre-filled `mailto:` link.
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

  // 1. Direct Gmail SMTP delivery (Option 2)
  const cleanEnv = (v?: string) => v?.trim().replace(/^["']|["']$/g, "");
  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const smtpPass = cleanEnv(process.env.SMTP_PASS)?.replace(/\s+/g, "");
  if (smtpUser && smtpPass) {
    const to = cleanEnv(process.env.INQUIRY_TO_EMAIL) || SITE.email;
    const customHost = cleanEnv(process.env.SMTP_HOST);
    const customPort = cleanEnv(process.env.SMTP_PORT);
    try {
      const transporter = nodemailer.createTransport(
        customHost
          ? {
              host: customHost,
              port: Number(customPort || 587),
              secure: customPort === "465",
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 10_000,
              socketTimeout: 10_000,
            }
          : {
              service: "gmail",
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 10_000,
              socketTimeout: 10_000,
            },
      );

      await transporter.sendMail({
        from: `"${SITE.name} Website" <${smtpUser}>`,
        to,
        replyTo: inquiry.email,
        subject: `Lounge Inquiry — ${inquiry.name} (${inquiry.partySize} guests, ${inquiry.date} ${inquiry.time})`,
        text: buildPlainText(inquiry),
        html: buildHtml(inquiry),
      });

      return { ok: true, delivered: true };
    } catch (error) {
      const err = error as {
        code?: string;
        responseCode?: number;
        response?: string;
        message?: string;
      };
      console.error("SMTP inquiry delivery failed:", {
        code: err.code,
        responseCode: err.responseCode,
        response: err.response,
        message: err.message,
      });
      return {
        ok: false,
        error:
          "We couldn’t send your inquiry just now. Please try again, or email us directly.",
      };
    }
  }

  // 2. Optional webhook delivery fallback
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
