declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Use only the fixed service categories offered on the public site. Never
// forward the booking URL, arbitrary query values, or any visitor input.
export function bookingService(href: string) {
  if (href.split("?")[0] === "/book-assessment") return "athlete_assessment";
  if (!href.startsWith("https://movementmedicinellc.janeapp.com/")) return null;

  switch (new URL(href).searchParams.get("service")) {
    case "pt":
    case "sports_medical_pt":
      return "sports_pt";
    case "arm_care":
      return "arm_care";
    case "athlete_assessment":
      return "athlete_assessment";
    case "remote_program":
      return "remote_program";
    default:
      return "general";
  }
}

function sendEvent(name: "booking_click" | "inquiry_submit", fields: Record<string, string>) {
  try {
    window.gtag?.("event", name, {
      ...fields,
      page_location: window.location.origin + window.location.pathname,
      page_path: window.location.pathname,
      transport_type: "beacon",
    });
  } catch {
    // Analytics must never interrupt booking or change a form's success state.
  }
}

export function trackBooking(href: string, intent: string) {
  const service = bookingService(href);
  if (service) {
    sendEvent("booking_click", { booking_service: service, booking_button: intent });
  }
}

// GA4 derives generate_lead from this event. Sending both would double-count.
export function trackInquiry(source: string) {
  sendEvent("inquiry_submit", { form_id: source });
}
