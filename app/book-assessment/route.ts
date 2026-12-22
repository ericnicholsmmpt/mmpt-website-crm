import { bookingUrl } from "../../lib/content/site";

// Keep a single ad destination. Activate each environment independently after
// its Platform callback queue is ready. Never accept a redirect target from the URL.
export function GET(request: Request) {
  const platform =
    process.env.VERCEL_ENV === "production"
      ? "https://dashboard.mmptperformance.com"
      : process.env.VERCEL_ENV === "preview"
        ? "https://dev.dashboard.mmptperformance.com"
        : "http://localhost:3170";
  const defaults = new URL(bookingUrl);
  const enabled = process.env.MMPT_ASSESSMENT_BOOKING_ENABLED === "true";
  const destination = enabled ? new URL("/book-assessment", platform) : defaults;
  if (enabled) destination.search = defaults.search;
  else destination.searchParams.set("service", "athlete_assessment");

  const incoming = new URL(request.url).searchParams;
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = incoming.get(key)?.trim();
    if (value && value.length <= 160) destination.searchParams.set(key, value);
  }
  return new Response(null, {
    status: 307,
    headers: { Location: destination.href, "Cache-Control": "private, no-store" },
  });
}
