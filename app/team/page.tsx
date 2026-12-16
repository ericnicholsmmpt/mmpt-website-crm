import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import MarketingShell from "../../components/marketing/MarketingShell";
import PageHero from "../../components/marketing/PageHero";
import ConversionBand from "../../components/marketing/ConversionBand";
import JsonLd from "../../components/seo/JsonLd";
import { TrackedLink } from "../../components/ui/TrackedLink";
import {
  bookingUrl,
  featuredTeamMembers,
} from "../../lib/content/site";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Atlanta Sports Physical Therapists & Baseball Rehab Team",
  description:
    "Meet the Movement Medicine clinicians behind sports physical therapy, baseball rehab, athlete assessment, arm care, and performance support in Atlanta.",
  path: "/team",
  keywords: [
    "sports physical therapy atlanta team",
    "baseball rehab atlanta team",
    "athlete assessment atlanta clinicians",
  ],
});

export default function TeamPage() {
  return (
    <MarketingShell>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Team", path: "/team" },
        ])}
      />
      <PageHero
        kicker="Team"
        title={<>Meet the team behind <span>the MMPT system.</span></>}
        image="/images/arm-care-clean.jpeg"
        imageAlt="Reviewing test results on a tablet during an arm assessment"
        copy="Our clinicians help athletes and families understand test results, work through injuries and plan a return to sport."
        actions={
          <>
            <Link
              href="/about"
              className="pill focus-outline"
            >
              Learn About MMPT
            </Link>
          </>
        }
      />

      <section className="section-shell">
        <div className="grid gap-10 md:grid-cols-3 md:gap-6">
          {featuredTeamMembers.map((member) => (
            <article key={member.name}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={member.image}
                  alt={`${member.name}, ${member.role} at Movement Performance and Sports Medicine`}
                  width={900}
                  height={1100}
                  sizes="(min-width: 1360px) 405px, (min-width: 768px) 33vw, 100vw"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="pt-5">
                <p className="kicker">
                  {member.role}
                </p>
                <h2 className="mt-3 text-2xl font-semibold heading">{member.name}</h2>
                <p className="mt-1 text-sm uppercase tracking-[0.16em] text-zinc-400">
                  {member.credentials}
                </p>
                <p className="mt-4 text-sm text-zinc-300 sm:text-base">{member.copy}</p>

                <ul className="service-list mt-5 text-sm">
                  {member.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ConversionBand
        kicker="Ready to work with MMPT?"
        title="Book with the team behind the system."
        copy="Choose sports PT for an injury or an assessment to identify training priorities."
        actions={
          <>
            <TrackedLink
              href={`${bookingUrl}&service=pt`}
              intent="team_pt_booking"
              label="Book PT"
            >
              Book Sports PT
            </TrackedLink>
            <TrackedLink
              href={`${bookingUrl}&service=athlete_assessment`}
              intent="team_assessment_booking"
              label="Book Assessment"
              variant="ghost"
            >
              Book Assessment
            </TrackedLink>
          </>
        }
      />
    </MarketingShell>
  );
}
