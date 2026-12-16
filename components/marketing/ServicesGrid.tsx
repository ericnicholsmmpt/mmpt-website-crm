import Image from "next/image";
import Link from "next/link";
import { bookingUrl, services } from "../../lib/content/site";
import { TrackedLink } from "../ui/TrackedLink";

export default function ServicesGrid() {
  return (
    <section className="section-shell">
      <p className="kicker">Choose your service</p>
      <h2 className="heading mt-2">Services and pricing</h2>
      <div className="mt-7 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <article key={service.slug} className="flex flex-col">
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(min-width: 1360px) 405px, (min-width: 1024px) 31vw, (min-width: 640px) 45vw, 100vw"
                className={service.mediaPhones ? "object-contain" : "object-cover saturate-50"}
              />
            </div>
            <h3 className="heading mt-5 text-xl">{service.shortTitle}</h3>
            <div className="mt-2 text-zinc-200">
              {service.priceLines.map((price) => <p key={price}>{price}</p>)}
            </div>
            {service.serviceNote && <p className="mt-2 text-sm text-zinc-400">{service.serviceNote}</p>}
            <div className="service-links mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-5">
              <TrackedLink
                href={service.ctaHref ?? `${bookingUrl}&service=${service.intent}`}
                intent={service.intent}
                label={service.cta}
              >
                {service.cta} <span aria-hidden="true">↗</span>
              </TrackedLink>
              <Link href={`/services#detail-${service.slug}`} aria-label={`Details for ${service.title}`}>
                Details <span aria-hidden="true">↓</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
