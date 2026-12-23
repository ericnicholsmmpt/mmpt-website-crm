"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { trackInquiry } from "../../lib/website-analytics";
import { TrackedLink } from "../ui/TrackedLink";

type FormStatus = "idle" | "sending" | "sent" | "error";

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

    const response = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(result?.error ?? "Unable to submit lead.");
    }

    // The API also returns 201 on its console-only fallback. Only count an
    // inquiry when the clinic has a stored record or a delivered notification.
    if (result?.ok === true && (result.storage === "supabase" || result.notification === "sent")) {
      trackInquiry(source);
    }

    setStatus("sent");
    setMessage(
      result?.message ??
        "Your request has been submitted. MMPT will review it and reach out with next steps soon."
    );
    formRef.current?.reset();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;
    const formData = new FormData(event.currentTarget);
    submitting.current = true;

    try {
      await submitLead(formData);
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unexpected issue submitting. Please try again."
      );
    } finally {
      submitting.current = false;
    }
  }

  const disabled = status === "sending";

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
          ref={formRef}
          onSubmit={onSubmit}
          className={home ? "grid gap-5" : "grid gap-4 rounded-none border border-white/10 bg-black/45 p-4 sm:p-5"}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm text-zinc-200">
              First Name
              <input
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
              name="goal"
              required
              rows={4}
              maxLength={700}
              placeholder="Describe the pain point, performance issue, or timeline you want help with."
              className="rounded-none border border-white/12 bg-white/[0.03] px-3 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            />
          </label>

          <fieldset className="grid gap-3">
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
              className={`rounded-none border px-4 py-3 text-sm ${
                status === "error"
                  ? "border-rose-400/40 bg-rose-500/10 text-rose-200"
                  : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              {message}
            </div>
          )}

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={disabled}
              className="brand-button brand-button-primary focus-outline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {disabled ? "Submitting priorities..." : "Get best-fit recommendation"}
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
