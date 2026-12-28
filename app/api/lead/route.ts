import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  applyIdentityCookies,
  getAttribution,
  getClientIp,
  getIdentity,
  insertWebsiteLead,
  persistWebsiteIdentity,
  InvalidReceipt,
  ProviderRejection,
  recordOutcome,
  sanitizeText,
} from "../../../lib/server/website-data";

type LeadPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  goal?: string;
  interests?: string[];
  source?: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LeadNotificationInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  goal: string;
  interests: string[];
  source: string;
  pagePath: string;
  currentUrl: string;
};

const defaultLeadNotificationTo = "eric@mmptperformance.com";
const defaultLeadNotificationFrom = "MMPT Website <notifications@mmptperformance.com>";

function normalizeInterests(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((value) => sanitizeText(value, 160)).filter(Boolean).slice(0, 8);
}

function escapeHtml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parseNotificationRecipients(input: string | undefined) {
  const recipients = (input || defaultLeadNotificationTo)
    .split(/[,;\n]/)
    .map((value) => sanitizeText(value, 320))
    .filter(Boolean);

  return recipients.length ? recipients : [defaultLeadNotificationTo];
}

// Bind the retry token to the normalized fields. A reused token with edited
// answers must not silently match a previous row. Never log either value.
function inquiryId(token: string | null, fields: LeadPayload) {
  if (!token || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(token)) {
    return crypto.randomUUID();
  }
  const hex = createHash("sha256").update(JSON.stringify([token, fields])).digest("hex");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join("-");
}

// Keep the email identical on retries. Server timestamps belong on the CRM row.
async function sendLeadNotificationEmail(id: string, lead: LeadNotificationInput) {
  const resendApiKey = process.env.RESEND_API_KEY;

  if (!resendApiKey) {
    return "skipped" as const;
  }

  const to = parseNotificationRecipients(process.env.LEAD_NOTIFICATION_TO);
  const from = sanitizeText(process.env.LEAD_NOTIFICATION_FROM, 320) || defaultLeadNotificationFrom;
  const interestList = lead.interests.length ? lead.interests.join(", ") : "No interests selected";
  const fullName = `${lead.firstName} ${lead.lastName}`;
  const safeLead = {
    fullName: escapeHtml(fullName),
    email: escapeHtml(lead.email),
    phone: escapeHtml(lead.phone),
    source: escapeHtml(lead.source),
    pagePath: escapeHtml(lead.pagePath || "Unknown"),
    interestList: escapeHtml(interestList),
    goal: escapeHtml(lead.goal),
    currentUrl: escapeHtml(lead.currentUrl || "Unknown"),
  };

  const text = [
    "New MMPT website lead submitted.",
    "",
    `Name: ${fullName}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone}`,
    `Source: ${lead.source}`,
    `Page: ${lead.pagePath || "Unknown"}`,
    `Interests: ${interestList}`,
    "",
    "Goal:",
    lead.goal,
    "",
    `Current URL: ${lead.currentUrl || "Unknown"}`,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827;">
      <h2 style="margin:0 0 16px;">New MMPT website lead</h2>
      <p style="margin:0 0 12px;"><strong>Name:</strong> ${safeLead.fullName}</p>
      <p style="margin:0 0 12px;"><strong>Email:</strong> ${safeLead.email}</p>
      <p style="margin:0 0 12px;"><strong>Phone:</strong> ${safeLead.phone}</p>
      <p style="margin:0 0 12px;"><strong>Source:</strong> ${safeLead.source}</p>
      <p style="margin:0 0 12px;"><strong>Page:</strong> ${safeLead.pagePath}</p>
      <p style="margin:0 0 12px;"><strong>Interests:</strong> ${safeLead.interestList}</p>
      <div style="margin:20px 0;padding:16px;border:1px solid #e5e7eb;border-radius:12px;background:#f9fafb;">
        <p style="margin:0 0 8px;"><strong>Goal</strong></p>
        <p style="margin:0;white-space:pre-line;">${safeLead.goal}</p>
      </div>
      <p style="margin:0;"><strong>Current URL:</strong> ${safeLead.currentUrl}</p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Idempotency-Key": `website-lead/${id}`,
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({
      from,
      to,
      reply_to: lead.email,
      subject: `New MMPT lead: ${fullName}`,
      text,
      html,
    }),
  });

  if (!response.ok) throw new ProviderRejection();
  const receipt = await response.json().catch(() => null);
  if (typeof receipt?.id !== "string" || !receipt.id.trim()) throw new InvalidReceipt();
  return "accepted" as const;
}

export async function POST(request: NextRequest) {
  const payload: LeadPayload = (await request.json().catch(() => null)) ?? {};

  const firstName = sanitizeText(payload.firstName, 160);
  const lastName = sanitizeText(payload.lastName, 160);
  const email = sanitizeText(payload.email, 200);
  const phone = sanitizeText(payload.phone, 80);
  const goal = sanitizeText(payload.goal, 1200);
  const interests = normalizeInterests(payload.interests);
  const source = sanitizeText(payload.source, 120) || "unknown";

  if (!firstName || !lastName || !email || !phone || !goal) {
    return NextResponse.json({ error: "Required fields are missing." }, { status: 400 });
  }

  if (!emailPattern.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  const identity = getIdentity(request);
  const submittedAt = Date.now();
  const attribution = getAttribution(request);
  let pagePath = "";
  if (attribution.currentUrl) {
    try {
      const url = new URL(attribution.currentUrl);
      pagePath = `${url.pathname}${url.search}`;
    } catch {
      pagePath = "";
    }
  }
  const userAgent = sanitizeText(request.headers.get("user-agent"), 500);
  const ip = getClientIp(request);

  const requestId = crypto.randomUUID();
  const fields = { firstName, lastName, email, phone, goal, interests, source };
  const id = inquiryId(request.headers.get("Idempotency-Key"), fields);
  const path = pagePath || "/contact";

  // Neither a slow email API nor a failed analytics identity should block capture.
  const emailResult = recordOutcome(requestId, "lead_email", () =>
    sendLeadNotificationEmail(id, { ...fields, pagePath: path, currentUrl: attribution.currentUrl })
  );
  const identityResult = await recordOutcome(requestId, "lead_identity", () =>
    persistWebsiteIdentity({
      request,
      path,
      referrer: attribution.currentUrl,
      userAgent,
      timestamp: submittedAt,
      identity,
    })
  );
  const storage = await recordOutcome(requestId, "lead_storage", () =>
    insertWebsiteLead({
      id,
      visitor_id: identityResult === "supabase" ? identity.visitorId : null,
      session_id: identityResult === "supabase" ? identity.sessionId : null,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      goal,
      interests,
      source,
      path,
      current_url: attribution.currentUrl,
      utm_source: attribution.utmSource,
      utm_medium: attribution.utmMedium,
      utm_campaign: attribution.utmCampaign,
      utm_term: attribution.utmTerm,
      utm_content: attribution.utmContent,
      ip_address: ip,
      user_agent: userAgent,
      submitted_at: new Date(submittedAt).toISOString(),
    })
  );
  const notification = await emailResult;
  const channels = { storage, notification };
  if (storage !== "supabase" && notification !== "accepted") {
    return NextResponse.json(
      { ok: false, ...channels, error: "We couldn't confirm your request. Please try again or call MMPT." },
      { status: 503 }
    );
  }

  const response = storage === "supabase"
    ? NextResponse.json({ ok: true, ...channels, leadId: id }, { status: 201 })
    : NextResponse.json({ ok: true, ...channels }, { status: 202 });
  if (identityResult === "supabase") applyIdentityCookies(response, identity);
  return response;
}
