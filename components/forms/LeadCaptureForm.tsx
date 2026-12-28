"use client";

import type { FormEvent } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { displayPhone, phoneNumber } from "../../lib/seo";
import { trackInquiry } from "../../lib/website-analytics";
import { TrackedLink } from "../ui/TrackedLink";

type FormStatus = "idle" | "sending" | "sent" | "error";

// The route expects JSON. Enable native controls only once React can submit it.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

const interests = [
  "Athlete Assessment",
  "Sports PT / Return to Sport",
  "Arm Care / Throwing Durability",
  "Strength & Performance Training",
  "Remote / Hybrid Programming",
  "Coach / Team Assessment",
];

const nextStepPoints = [
  "Pain, injury history, or performance bottlenecks",
  "Sport demands, training volume, and current workload",
  "Need for athlete assessment, Sports PT, or precision arm care",
  "Best-fit next step for support, scheduling, and follow-up",
];

type LeadCaptureFormProps = {
  source?: string;
  home?: boolean;
};

export default function LeadCaptureForm({
  source = "lead_capture_form",
  home = false,
}: LeadCaptureFormProps) {
  const retryKey = useRef<string | null>(null);
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  async function submitLead(formData: FormData) {
    const selectedInterests = formData.getAll("interests").map(String);

    const payload = {
      firstName: String(formData.get("firstName") || ""),
      lastName: String(formData.get("lastName") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      goal: String(formData.get("goal") || ""),
      interests: selectedInterests,
      source,
    };

    setStatus("sending");
    setMessage("");

    retryKey.current ??= crypto.randomUUID();
    const response = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": retryKey.current },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => null);

    const saved = result?.storage === "supabase";
    if (!response.ok || result?.ok !== true || (!saved && result.notification !== "accepted")) {
      setStatus("error");
      setMessage(response.status === 400
        ? "Please check all required fields and your email address."
        : "We couldn’t confirm your request.");
      return;
    }

    retryKey.current = null;
    trackInquiry(source);
    setStatus("sent");
    setMessage(saved
      ? "Thank you. MMPT has saved your request for review."
      : "Our email service accepted your request. Delivery to MMPT’s inbox hasn’t been confirmed.");
    formRef.current?.reset();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;
    const formData = new FormData(event.currentTarget);
    submitting.current = true;

    try {
      await submitLead(formData);
    } catch {
      setStatus("error");
      setMessage("We couldn’t confirm your request.");
    } finally {
      submitting.current = false;
    }
  }

  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const disabled = !ready || status === "sending";

  return (
    <section id="book" className={home ? "section-shell home-booking" : "section-shell"}>
      <div className="booking-intro">
        <p className="kicker">Book with context</p>
        <h2 className="mt-2 text-[1.55rem] font-bold heading sm:text-[2rem]">
          Tell us what you need, and we will help guide the right next step.
        </h2>
        <p className="mt-3 text-sm text-zinc-300 sm:text-[0.97rem]">
          {home
            ? "Tell us your sport, your goals and when you’d like to get back to playing. Our team will help you choose a service."
            : "Share what you are working through, what you are aiming for, and where you need help. Our team can use that context to point you toward the right service or plan."}
        </p>

      </div>
      <div className={home ? "min-w-0" : "mt-6 grid gap-5 xl:grid-cols-[1.45fr_0.8fr]"}>
        <form
          method="post"
          action="/api/lead"
          ref={formRef}
          onSubmit={onSubmit}
          aria-busy={status === "sending"}
          className={home ? "grid gap-5" : "grid gap-4 rounded-none border border-white/10 bg-black/45 p-4 sm:p-5"}
        >
          {!ready && (
            <p className="text-sm text-zinc-200">
              This form needs JavaScript. If it doesn’t load, call MMPT at{" "}
              <a className="underline" href={`tel:${phoneNumber}`}>{displayPhone}</a>
              {" "}or book directly below.
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm text-zinc-200">
              First Name
              <input
                disabled={disabled}
                name="firstName"
                required
                placeholder="First name"
                className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                autoComplete="given-name"
              />
            </label>
            <label className="grid gap-1 text-sm text-zinc-200">
              Last Name
              <input
                disabled={disabled}
                name="lastName"
                required
                placeholder="Last name"
                className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                autoComplete="family-name"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm text-zinc-200">
              Email
              <input
                disabled={disabled}
                name="email"
                type="email"
                required
                placeholder="you@athletemail.com"
                className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                autoComplete="email"
              />
            </label>
            <label className="grid gap-1 text-sm text-zinc-200">
              Phone
              <input
                disabled={disabled}
                name="phone"
                type="tel"
                required
                placeholder="(555) 555-1234"
                className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                autoComplete="tel"
              />
            </label>
          </div>

          <label className="grid gap-1 text-sm text-zinc-200">
            Immediate Goal
            <textarea
              disabled={disabled}
              name="goal"
              required
              rows={4}
              maxLength={700}
              placeholder="Describe the pain point, performance issue, or timeline you want help with."
              className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            />
          </label>

          <fieldset disabled={disabled} className="grid gap-3">
            <legend className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-zinc-200">
              Most interested in
            </legend>
            <div className="grid gap-1 border-y border-white/10 sm:grid-cols-2 sm:gap-x-4">
              {interests.map((interest) => (
                <label
                  key={interest}
                  className="flex items-start gap-2 py-3 text-sm"
                >
                  <input
                    type="checkbox"
                    name="interests"
                    value={interest}
                    className="mt-1 accent-red-500"
                  />
                  <span className="text-zinc-300">
                    {source === "homepage_intent_form"
                      ? interest.replace("Sports PT", "Sports Physical Therapy")
                      : interest}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {message && (
            <div
              role={status === "error" ? "alert" : "status"}
              className={`rounded-none border px-4 py-3 text-sm ${
                status === "error"
                  ? "border-rose-400/40 bg-rose-500/10 text-rose-200"
                  : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              {message}
              {status === "error" && (
                <>
                  {" "}Please try again or call MMPT at{" "}
                  <a className="underline" href={`tel:${phoneNumber}`}>{displayPhone}</a>.
                </>
              )}
            </div>
          )}

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={disabled}
              className="brand-button brand-button-primary focus-outline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "sending" ? "Submitting priorities..." : "Get best-fit recommendation"}
            </button>

            <TrackedLink
              href="/book-assessment?utm_source=mmpt&utm_medium=lead_form&utm_campaign=assessment"
              intent="direct_booking"
              label="Book Assessment"
              variant="ghost"
              className="h-10 w-full px-4 py-0 text-[0.64rem] leading-none tracking-[0.08em] sm:w-auto"
            >
              Book Assessment Directly
            </TrackedLink>
          </div>
        </form>

        {!home && (
          <aside className="rounded-none border border-white/10 bg-black/45 p-4 sm:p-5">
            <div className="pill pill-active px-3.5 py-1.5">Start with your goal</div>
            <h3 className="mt-4 text-[1.12rem] font-semibold heading sm:text-[1.3rem]">
              The more context you share, the better we can guide the process.
            </h3>
            <p className="mt-3 text-sm text-zinc-300 sm:text-[0.94rem]">
              This helps us understand what you are dealing with, what support you may need, and how to point you toward the best-fit next step.
            </p>

            <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {nextStepPoints.map((signal, index) => (
                <div
                  key={signal}
                  className="py-3.5"
                >
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                    Focus 0{index + 1}
                  </p>
                  <p className="mt-1.5 text-sm text-zinc-200 sm:text-[0.92rem]">{signal}</p>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

    </section>
  );
}
