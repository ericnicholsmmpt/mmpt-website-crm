import Image from "next/image";
import Link from "next/link";
import { TrackedLink } from "../ui/TrackedLink";
import { bookingUrl, servicePrices } from "../../lib/content/site";

const services = [
  {
    title: "Athlete Assessment",
    price: <span className="text-balance"><strong>{servicePrices.baseballAssessment}</strong> for Baseball Movement Assessment</span>,
    copy: "Measure movement, strength and power to see where to focus your training.",
    image: "/images/athlete-assessment.jpeg",
    service: "athlete_assessment",
    intent: "home_card_assessment",
    label: "Book assessment",
  },
  {
    title: "Sports Physical Therapy",
    price: servicePrices.sportsPhysicalTherapy.map(({ amount, label }) => (
      <span key={label}><strong>{amount}</strong> {label}</span>
    )),
    copy: "Work one-on-one with a physical therapist on your return to practice and competition.",
    image: "/images/sports-pt-current.jpeg",
    service: "pt",
    intent: "home_card_pt",
    label: "Book Sports Physical Therapy",
  },
  {
    title: "Precision Arm Care",
    price: (
      <>
        <span><strong>{servicePrices.armCapacityAssessment}</strong> initial assessment</span>
        <span><strong>{servicePrices.precisionArmCare}</strong> program</span>
      </>
    ),
    copy: "Test shoulder strength and range of motion to guide your throwing program.",
    image: "/images/assessment.jpeg",
    service: "arm_care",
    intent: "home_card_arm_care",
    label: "Book arm capacity assessment",
  },
];

export default function HomeActionGrid() {
  return (
    <section id="services" className="section-shell">
      <div className="service-intro">
        <h2>Our services</h2>
        <Link href="/services">All services <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="home-services">
        {services.map((card) => (
          <article key={card.title}>
            <Image src={card.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" />
            <h3>{card.title}</h3>
            <p>{card.copy}</p>
            <p className="service-price">{card.price}</p>
            <TrackedLink href={card.service === "athlete_assessment" ? "/book-assessment" : `${bookingUrl}&service=${card.service}`} intent={card.intent} label={card.label} variant="ghost">
              {card.label} <span aria-hidden="true">↗</span>
            </TrackedLink>
          </article>
        ))}
      </div>
    </section>
  );
}
