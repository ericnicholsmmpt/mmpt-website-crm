import Link from "next/link";
import { bookingUrl, services } from "../../lib/content/site";
import { TrackedLink } from "../ui/TrackedLink";

export default function ServiceDetailSections() {
  return services.map((service) => (
    <article key={service.slug} id={`detail-${service.slug}`} className="section-shell service-detail">
      <div>
        <p className="kicker">{service.tag}</p>
        <h2 className="heading mt-2">{service.title}</h2>
        <p className="mt-4 text-zinc-300">{service.summary}</p>
        <ul className="service-list mt-4 text-sm">
          {service.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
        </ul>
        <div className="assessment-actions">
          <TrackedLink
            href={service.ctaHref ?? `${bookingUrl}&service=${service.intent}`}
            intent={`${service.intent}_detail`}
            label={service.cta}
          >
            {service.cta}
          </TrackedLink>
          {service.secondaryCtaHref ? (
            <TrackedLink
              href={service.secondaryCtaHref}
              intent={service.secondaryCtaIntent ?? `${service.intent}_secondary`}
              label={service.secondaryCtaLabel ?? "Talk With Our Team"}
              variant="ghost"
            >
              {service.secondaryCtaLabel ?? "Talk With Our Team"}
            </TrackedLink>
          ) : (
            <Link href="/contact" className="pill focus-outline">Talk With Our Team</Link>
          )}
        </div>
      </div>
      <div className="questions">
        {[
          { title: "Who is this for?", items: service.audience },
          { title: "What’s included?", items: service.includes },
          { title: "Why MMPT?", items: service.differentiators },
        ].map(({ title, items }) => (
          <details key={title}>
            <summary>{title}</summary>
            <ul className="service-list pb-4">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </details>
        ))}
        {service.faqs.map((faq) => (
          <details key={faq.question}>
            <summary>{faq.question}</summary>
            <p className="text-zinc-300">{faq.answer}</p>
          </details>
        ))}
      </div>
    </article>
  ));
}
