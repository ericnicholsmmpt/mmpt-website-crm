import type { Metadata } from "next";
import dynamic from "next/dynamic";
import HomeHero from "../components/marketing/HomeHero";
import HomeActionGrid from "../components/marketing/HomeActionGrid";
import MarketingShell from "../components/marketing/MarketingShell";
import ConversionBand from "../components/marketing/ConversionBand";
import FaqSection from "../components/marketing/FaqSection";
import PerformanceBoard from "../components/marketing/PerformanceBoard";
import ProcessGrid from "../components/marketing/ProcessGrid";
import ProofSection from "../components/marketing/ProofSection";
import { TrackedLink } from "../components/ui/TrackedLink";
import { bookingUrl, homeFaqs } from "../lib/content/site";
import JsonLd from "../components/seo/JsonLd";
import { buildFaqJsonLd, buildPageMetadata } from "../lib/seo";

const LeadCaptureForm = dynamic(
  () => import("../components/forms/LeadCaptureForm")
);

export const metadata: Metadata = buildPageMetadata({
  title: "Baseball Performance & Sports Physical Therapy in Atlanta",
  description:
    "Explore baseball performance training and injury rehab in Atlanta. Book movement testing, sports physical therapy or return-to-throwing support with MMPT.",
  path: "/",
  keywords: [
    "sports physical therapy atlanta",
    "baseball rehab atlanta",
    "athlete assessment atlanta",
    "strength and power testing atlanta",
    "return to throwing program atlanta",
  ],
});

export default function Home() {
  return (
    <MarketingShell hero={<HomeHero />} overlayHeader>
      <JsonLd data={buildFaqJsonLd(homeFaqs)} />
      <HomeActionGrid />
      <ProofSection />

      <ProcessGrid
        id="process"
        kicker="How MMPT works"
        title="Assess. Review. Program. Reassess."
        copy="See how your first assessment shapes your program and how we track your progress."
      />

      <PerformanceBoard />

      <FaqSection
        kicker="Questions before booking"
        title="Before your first visit"
        copy="What to bring, how payment works and what to expect at MMPT."
        items={homeFaqs}
      />

      <LeadCaptureForm source="homepage_intent_form" home />

      <ConversionBand
        kicker="Ready for the next step?"
        title="Book the right path for recovery and performance."
        copy="Choose Sports Physical Therapy or Athlete Assessment, or share your goals first and let Movement Medicine guide the best-fit next step."
        actions={
          <>
            <TrackedLink
              href={bookingUrl}
              intent="bottom_booking"
              label="Book Appointment"
            >
              Book Appointment
            </TrackedLink>
            <a href="#book" className="pill px-6 py-3 focus-outline">
              Share Goals
            </a>
          </>
        }
      />
    </MarketingShell>
  );
}
