"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackBooking } from "../../lib/website-analytics";

type TrackedLinkProps = {
  href: string;
  intent: string;
  label: string;
  className?: string;
  children: ReactNode;
  newTab?: boolean;
  variant?: "button" | "ghost";
};

function sendIntentEvent(intent: string, label: string) {
  const payload = JSON.stringify({
    type: "cta_click",
    intent,
    label,
    path: window.location.pathname,
  });

  if (typeof navigator === "undefined") {
    return;
  }

  const data = new Blob([payload], { type: "application/json" });
  if (typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/track", data);
    return;
  }

  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  });
}

export function TrackedLink({
  href,
  intent,
  label,
  className = "",
  children,
  variant = "button",
  newTab = false,
}: TrackedLinkProps) {
  const base = "brand-button focus-outline";
  const primary = "brand-button-primary";
  const ghost = "brand-button-ghost";
  const classes =
    variant === "ghost"
      ? `${base} ${ghost} ${className}`
      : `${base} ${primary} ${className}`;

  function handleClick() {
    trackBooking(href, intent);
    sendIntentEvent(intent, label);
  }

  // A booking redirect can cross origins. Let the browser follow it without
  // a speculative Next.js page fetch or a client-side navigation request.
  const Destination = newTab || href.split("?")[0] === "/book-assessment" ? "a" : Link;
  return (
    <Destination
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noreferrer" : undefined}
      onClick={handleClick}
      onAuxClick={(event) => {
        if (event.button === 1) handleClick();
      }}
      className={classes}
    >
      {children}
    </Destination>
  );
}
