import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import MarketingShell from "../../components/marketing/MarketingShell";
import PageHero from "../../components/marketing/PageHero";
import ConversionBand from "../../components/marketing/ConversionBand";
import JsonLd from "../../components/seo/JsonLd";
import SectionIntro from "../../components/ui/SectionIntro";
import { TrackedLink } from "../../components/ui/TrackedLink";
import {
  aboutPillars,
  bookingUrl,
  contactLocationPoints,
  whoWeServe,
} from "../../lib/content/site";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Our Atlanta Sports Medicine Practice",
  description:
    "Learn how Movement Medicine combines sports injury rehab, athlete assessment, baseball care, and platform-guided programming into one performance-minded system in Atlanta.",
  path: "/about",
  keywords: [
    "sports physical therapy atlanta",
    "athlete assessment atlanta",
    "baseball rehab atlanta",
    "movement medicine atlanta",
  ],
});

export default function AboutPage() {
  const facilityHighlights = [
    {
      title: "Performance lab testing",
      copy: "Force plate, motion capture, and athlete assessment tools create clearer decisions for rehab, performance, and return to sport.",
    },
    {
      title: "Sports PT + return to sport",
      copy: "Hands-on sports medicine care, rehab progression, and return-to-sport planning all live inside the same system.",
    },
    {
      title: "Premium facility standard",
      copy: "A clean, advanced environment with premium equipment helps athletes and families feel the standard immediately.",
    },
  ];

  return (
    <MarketingShell>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <PageHero
        kicker="About MMPT"
        title={<>Built by athletes for athletes who want <span>a better standard of care.</span></>}
        image="/images/brand-hero.jpg"
        imageAlt="The red MM logo above a barbell and force plates"
        color
        copy="Our work with more than 500 athletes shapes how we test movement, plan sports injury rehab and build performance training programs in Atlanta."
        actions={
          <>
            <TrackedLink
              href={`${bookingUrl}&service=athlete_assessment`}
              intent="about_assessment_booking"
              label="Book Assessment From About"
            >
              Book Assessment
            </TrackedLink>
            <Link
              href="/services"
              className="pill focus-outline"
            >
              View Services
            </Link>
          </>
        }
      />

      <section className="section-shell">
        <SectionIntro
          kicker="What defines MMPT"
          title="How we connect rehab and training"
          copy="The same assessment guides your physical therapy, training program and progress checks."
        />
        <div className="mt-7 grid gap-8 md:grid-cols-3">
          {aboutPillars.map((pillar) => (
            <article
              key={pillar.title}
            >
              <p className="kicker">
                {pillar.title}
              </p>
              <p className="mt-4 text-sm text-zinc-300 sm:text-base">
                {pillar.copy}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell">
        <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div>
            <p className="kicker">Who we serve</p>
            <h2 className="mt-2 max-w-3xl text-2xl font-semibold heading sm:text-4xl">
              Athletes returning to play and preparing to compete
            </h2>
            <p className="mt-4 max-w-2xl text-sm text-zinc-300 sm:text-base">
              We work with competitive athletes, return-to-sport cases, baseball and
              overhead athletes, and clients who want objective movement data to
              guide the next step.
            </p>
          </div>

          <ul className="service-list">
            {whoWeServe.map((group) => <li key={group}>{group}</li>)}
          </ul>
        </div>
      </section>

      <section className="section-shell">
        <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="grid gap-4">
            <div>
              <p className="kicker">Facility</p>
              <h2 className="mt-2 max-w-3xl text-2xl font-semibold heading sm:text-4xl">
                Inside our Atlanta performance lab
              </h2>
              <p className="mt-4 max-w-2xl text-sm text-zinc-300 sm:text-base">
                MMPT is built to support sports medicine rehab, athlete assessment,
                arm care, and performance follow-through inside one premium
                environment designed for serious athletes.
              </p>
            </div>

            <div className="grid gap-6">
              {facilityHighlights.map((item) => (
                <article
                  key={item.title}
                >
                  <p className="kicker">
                    {item.title}
                  </p>
                  <p className="mt-3 text-sm text-zinc-300 sm:text-base">{item.copy}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="relative min-h-[15rem] overflow-hidden sm:min-h-[18rem] lg:min-h-[16rem]">
              <Image
                src="/images/facility-a.jpeg"
                alt="Movement Medicine performance and rehab facility"
                fill
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover grayscale"
              />
            </div>

            <div className="relative min-h-[15rem] overflow-hidden sm:min-h-[18rem] lg:min-h-[16rem]">
              <Image
                src="/images/facility-b.jpeg"
                alt="Movement Medicine athlete training and treatment space"
                fill
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover grayscale"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="kicker">Location</p>
            <h2 className="mt-2 max-w-3xl text-2xl font-semibold heading sm:text-4xl">
              In Atlanta and online
            </h2>
            <p className="mt-4 max-w-2xl text-sm text-zinc-300 sm:text-base">
              Athletes can train, test, and receive care in person at our Atlanta
              partner facilities, then continue through virtual and hybrid support
              on the MMPT performance platform.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact#locations"
                className="brand-button brand-button-primary focus-outline"
              >
                View Locations
              </Link>
              <TrackedLink
                href={bookingUrl}
                intent="about_location_booking"
                label="Book From Location Section"
                variant="ghost"
              >
                Book Appointment
              </TrackedLink>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {contactLocationPoints.map((item) => (
              <article
                key={item.label}
              >
                <p className="kicker">
                  {item.label}
                </p>
                <p className="mt-3 whitespace-pre-line text-sm text-zinc-200 sm:text-base">
                  {item.value}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ConversionBand
        kicker="Ready for the next step?"
        title="Book the right path and move with confidence."
        copy="Choose Sports PT, Athlete Assessment, or start with a conversation if you want help choosing the best fit."
        actions={
          <>
            <TrackedLink
              href={`${bookingUrl}&service=athlete_assessment`}
              intent="about_assessment_booking"
              label="Book Assessment"
            >
              Book Assessment
            </TrackedLink>
            <Link
              href="/contact"
              className="pill focus-outline"
            >
              Talk With Our Team
            </Link>
          </>
        }
      />
    </MarketingShell>
  );
}
