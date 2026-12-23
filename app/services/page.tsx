import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import MarketingShell from "../../components/marketing/MarketingShell";
import PageHero from "../../components/marketing/PageHero";
import ServicesGrid from "../../components/marketing/ServicesGrid";
import ServiceDetailSections from "../../components/marketing/ServiceDetailSections";
import ConversionBand from "../../components/marketing/ConversionBand";
import JsonLd from "../../components/seo/JsonLd";
import { TrackedLink } from "../../components/ui/TrackedLink";
import { bookingUrl, services } from "../../lib/content/site";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "../../lib/seo";

const serviceFaqs = services.flatMap((service) => service.faqs);
const teamAssessmentEmailHref = `mailto:eric@mmptperformance.com?subject=${encodeURIComponent(
  "Team Assessments Inquiry"
)}&body=${encodeURIComponent(
  "Hi Eric,\n\nI'm interested in learning more about team assessments.\n\nThank you,"
)}`;

export const metadata: Metadata = buildPageMetadata({
  title: "Sports Physical Therapy & Athlete Testing in Atlanta",
  description:
    "Compare MMPT services and pricing for sports physical therapy, baseball assessments, strength training, arm care and remote coaching in Atlanta.",
  path: "/services",
  keywords: [
    "sports physical therapy atlanta",
    "baseball rehab atlanta",
    "athlete movement assessment atlanta",
    "return to throwing program atlanta",
    "strength and power testing atlanta",
  ],
});

export default function ServicesPage() {
  return (
    <MarketingShell>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(serviceFaqs)} />
      <PageHero
        kicker="Services"
        title={<>Sports physical therapy and <span>athlete testing in Atlanta</span></>}
        image="/images/IMG_57B05D271616-1.jpeg"
        imageAlt="An athlete facing the testing station at MMPT"
        copy={
          <>
            Compare services and prices below. For baseball players, see how
            our <Link href="/services/baseball-performance">performance training</Link> starts
            with testing or what to expect from <Link href="/services/baseball-injury-rehab">baseball injury rehab</Link>.
          </>
        }
        actions={
          <>
            <TrackedLink
              href="/book-assessment"
              intent="services_assessment_booking"
              label="Book Assessment"
            >
              Book Assessment
            </TrackedLink>
            <TrackedLink
              href={`${bookingUrl}&service=pt`}
              intent="services_pt_booking"
              label="Book Sports PT"
              variant="ghost"
            >
              Book Sports PT
            </TrackedLink>
          </>
        }
      />

      <ServicesGrid />

      <section id="team-assessments" className="section-shell team-assessments">
        <div>
          <p className="kicker">Team Assessments</p>
          <h2 className="mt-2 heading">Baseball movement testing for teams</h2>
          <p className="mt-4 text-zinc-300">
            Schedule your roster together at team rates. We test each player’s mobility,
            strength and power, then identify priorities for training and arm care.
          </p>
          <p className="mt-3 text-zinc-300">
            Coaches can review results and track each player’s progress on the MMPT performance platform.
          </p>
          <div className="assessment-actions">
            <TrackedLink
              href="/contact#book"
              intent="team_assessment_contact"
              label="Request Team Assessment"
              className="brand-button brand-button-primary focus-outline"
            >
              Request Team Assessment
            </TrackedLink>
            <a
              href={teamAssessmentEmailHref}
              className="pill focus-outline"
            >
              Email Team Pricing
            </a>
            <a
              href="/files/movement-performance-app-team-price-sheet.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center text-sm text-[var(--accent)] hover:underline"
            >
              View Team Price Sheet
            </a>
          </div>
        </div>

        <Image
          src="/images/mmpt-dashboard-login-preview.png"
          alt="Movement Performance dashboard sign-in with player profiles, training programs, coaching tools, and parent access"
          width={2940}
          height={1364}
          sizes="(min-width: 1024px) 45vw, 100vw"
        />
      </section>

      <ServiceDetailSections />

      <ConversionBand
        kicker="Need help choosing?"
        title="Not sure which service is the right fit?"
        copy="Tell us what you want to work on and we’ll help you choose an appointment."
        actions={
          <>
            <Link
              href="/contact"
              className="pill focus-outline"
            >
              Share Your Goals
            </Link>
            <TrackedLink
              href={bookingUrl}
              intent="services_bottom_booking"
              label="Book From Services"
            >
              Book Now
            </TrackedLink>
          </>
        }
      />
    </MarketingShell>
  );
}
