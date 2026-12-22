import PageHero from "./PageHero";
import Link from "next/link";
import type { ReactNode } from "react";
import MarketingShell from "./MarketingShell";
import JsonLd from "../seo/JsonLd";
import { TrackedLink } from "../ui/TrackedLink";
import { bookingUrl } from "../../lib/content/site";
import { buildBreadcrumbJsonLd, buildServiceJsonLd, displayPhone, phoneNumber } from "../../lib/seo";

type Props = {
  path: string;
  name: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  service: "athlete_assessment" | "pt";
  children: ReactNode;
};

export default function BaseballService({
  path, name, title, description, image, imageAlt, service, children,
}: Props) {
  const label = service === "pt" ? "Book sports PT" : "Book an assessment";
  return (
    <MarketingShell>
      <JsonLd data={buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name, path },
      ])} />
      <JsonLd data={buildServiceJsonLd({
        name, path, description, serviceType: name, audience: ["Baseball players", "Pitchers"],
      })} />
      <PageHero
        kicker={
          <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-2">
            <Link href="/">Home</Link> / <Link href="/services">Services</Link> / <span>{name}</span>
          </nav>
        }
        title={title}
        image={image}
        imageAlt={imageAlt}
        color={service === "athlete_assessment"}
        copy={description}
        actions={
          <>
            <TrackedLink href={service === "athlete_assessment" ? "/book-assessment" : `${bookingUrl}&service=${service}`} intent={`baseball_${service}`} label={label}>
              {label}
            </TrackedLink>
            <a className="inline-flex items-center text-sm" href={`tel:${phoneNumber}`}>Call {displayPhone}</a>
          </>
        }
      />
      <div className="baseball-story">
        {children}
        <section>
          <h2 className="heading">Plan your Atlanta visit</h2>
          <p>
            MMPT works with athletes at Maven Baseball Lab and The Hill.
            Check <Link href="/contact#locations">locations and directions</Link> or
            call <a href={`tel:${phoneNumber}`}>{displayPhone}</a> to confirm where to meet your therapist.
          </p>
        </section>
      </div>
    </MarketingShell>
  );
}
