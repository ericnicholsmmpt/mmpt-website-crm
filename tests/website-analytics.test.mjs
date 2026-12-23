import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { bookingService, trackBooking, trackInquiry } from "../lib/website-analytics.ts";

const jane = "https://movementmedicinellc.janeapp.com/?utm_source=mmpt";

test("booking routes have limited service values and unrelated links are ignored", () => {
  for (const [href, service] of [
    ["/book-assessment", "athlete_assessment"],
    ["/book-assessment?utm_source=homepage", "athlete_assessment"],
    [jane, "general"],
    [jane + "&service=arm_care", "arm_care"],
    [jane + "&service=pt", "sports_pt"],
    [jane + "&service=sports_medical_pt", "sports_pt"],
    [jane + "&service=remote_program", "remote_program"],
    [jane + "&service=unrecognized", "general"],
    ["https://movementmedicinellc.janeapp.com.example.org/", null],
    ["/contact#book", null],
    ["https://www.google.com/", null],
  ]) assert.equal(bookingService(href), service, href);
});

test("events identify the source without forwarding URL parameters or form values", (t) => {
  const events = [];
  globalThis.window = {
    location: new URL("https://www.mmptperformance.com/contact?extra=private#book"),
    gtag: (...args) => events.push(args),
  };
  t.after(() => { delete globalThis.window; });
  trackBooking("/contact", "team_assessment_contact");
  trackBooking(jane + "&service=pt", "contact_pt_booking");
  trackInquiry("contact_intent_form");
  const page = {
    page_location: "https://www.mmptperformance.com/contact",
    page_path: "/contact",
    transport_type: "beacon",
  };
  assert.deepEqual(events, [
    ["event", "booking_click", { ...page, booking_service: "sports_pt", booking_button: "contact_pt_booking" }],
    ["event", "inquiry_submit", { ...page, form_id: "contact_intent_form" }],
  ]);
  window.gtag = () => { throw new Error("tag blocked"); };
  assert.doesNotThrow(() => trackInquiry("homepage_intent_form"));
  delete window.gtag;
  assert.doesNotThrow(() => trackBooking("/book-assessment", "global_booking"));
});

test("a configured production build queues one initial view before the tag loads", {
  skip: !process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
}, () => {
  for (const page of ["index", "contact", "services", "team", "blog"]) {
    const html = readFileSync(new URL(`../.next/server/app/${page}.html`, import.meta.url), "utf8");
    const tags = [...html.matchAll(/<script id="ga4-base">([\s\S]*?)<\/script>/g)];
    assert.equal(tags.length, 1, page);
    const window = {};
    runInNewContext(tags[0][1], { window });
    const commands = Array.from(window.dataLayer, args => Array.from(args));
    assert.equal(commands.length, 2);
    assert.equal(commands[0][0], "js");
    assert.equal(commands[1][0], "config");
    assert.equal(commands[1][1], process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
    assert.equal(commands[1][2].send_page_view, true);
  }
});
