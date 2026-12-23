import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier === "../../lib/content/site" ? specifier + ".ts" : specifier, context);
  },
});
const { GET } = await import("../app/book-assessment/route.ts");

test("homepage offers assessment and sports PT separately above the video", () => {
  const html = readFileSync(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
  const hero = html.match(/<section class="home-hero".*?<\/section>/s)?.[0] ?? "";
  const links = [...hero.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
  assert.equal(links.length, 2);
  assert.match(links[0][2], /Book Athlete Assessment/);
  assert.equal(links[0][1], "/book-assessment");
  assert.match(links[1][2], /Book Sports Physical Therapy/);
  assert.match(html, />Sports Physical Therapy<\/h3>/);
  assert.match(html, />Sports Physical Therapy \/ Return to Sport<\/span>/);
  const pt = new URL(links[1][1].replaceAll("&amp;", "&"));
  assert.equal(pt.origin, "https://movementmedicinellc.janeapp.com");
  assert.equal(pt.searchParams.get("service"), "pt");
  assert.ok(hero.indexOf("Watch our assessment") > hero.indexOf("Book Sports Physical Therapy"));
  assert.ok(html.indexOf("Know your numbers.") > html.indexOf(hero) + hero.length);
});

test("rendered assessment buttons use Platform routing while PT and arm care keep Jane", () => {
  for (const page of ["index", "services", "about", "contact", "team", "services/baseball-performance"]) {
    const html = readFileSync(new URL(`../.next/server/app/${page}.html`, import.meta.url), "utf8");
    const labels = [];
    for (const [, href, content] of html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)) {
      const label = content.replace(/<[^>]+>/g, "").replace(/↗/g, "").trim();
      if (/^(?:book (?:an |athlete )?)?assessment(?: directly)?$/i.test(label)) {
        assert.equal(href.split("?")[0], "/book-assessment", `${page} – ${label}`);
        labels.push(label);
      } else if (/^book (?:sports (?:PT|physical therapy)|arm capacity assessment|appointment)$/i.test(label)) {
        assert.equal(new URL(href).hostname, "movementmedicinellc.janeapp.com");
      }
    }
    assert.ok(labels.includes("Assessment") && labels.includes("Book Assessment"), page);
    assert.ok(labels.length > 2, `Missing page-specific assessment link on ${page}`);
  }
});

for (const [environment, enabled, target] of [
  ["production", "false", "https://movementmedicinellc.janeapp.com/"],
  ["production", "true", "https://dashboard.mmptperformance.com/book-assessment"],
  ["preview", "true", "https://dev.dashboard.mmptperformance.com/book-assessment"],
  ["development", "true", "http://localhost:3170/book-assessment"],
]) {
  test(`${environment} with Platform booking ${enabled} uses only its own destination`, () => {
    process.env.VERCEL_ENV = environment;
    process.env.MMPT_ASSESSMENT_BOOKING_ENABLED = enabled;
    const response = GET(new Request("https://example.test/book-assessment?utm_source=ad&utm_campaign=spring&next=https://example.test&service=pt"));
    assert.equal(response.status, 307);
    assert.match(response.headers.get("cache-control"), /no-store/);
    const url = new URL(response.headers.get("location"));
    assert.equal(url.origin + url.pathname, target);
    assert.equal(url.searchParams.get("utm_campaign"), "spring");
    assert.equal(url.searchParams.get("utm_source"), "ad");
    assert.equal(url.searchParams.get("service"), enabled === "true" ? null : "athlete_assessment");
    assert.equal(url.searchParams.has("next"), false);
  });
}
