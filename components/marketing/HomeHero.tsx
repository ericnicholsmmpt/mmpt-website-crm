import Image from "next/image";
import { bookingUrl } from "../../lib/content/site";
import { TrackedLink } from "../ui/TrackedLink";
import VideoModalButton from "../ui/VideoModalButton";

export default function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="hero-photo">
        <Image
          src="/images/strength-development.jpeg"
          alt="Baseball athlete rotating into a medicine ball throw at MMPT"
          fill priority sizes="(max-width: 760px) 100vw, 60vw"
        />
      </div>
      <div className="home-hero-content">
        <p className="kicker">Atlanta, GA</p>
        <h1 id="home-heading">
          Baseball Performance <span>&amp; Sports Physical Therapy</span>
        </h1>
        <p className="hero-lede">
          Recover from injury, improve throwing performance, and train with confidence through individualized testing and expert sports physical therapy.
        </p>
        <div className="hero-actions">
          <TrackedLink href="/book-assessment" intent="hero_assessment" label="Book Athlete Assessment">
            Book Athlete Assessment <span aria-hidden="true">↗</span>
          </TrackedLink>
          <TrackedLink href={`${bookingUrl}&service=pt`} intent="hero_sports_pt" label="Book Sports Physical Therapy" variant="ghost">
            Book Sports Physical Therapy <span aria-hidden="true">↗</span>
          </TrackedLink>
        </div>
        <VideoModalButton hero />
      </div>
    </section>
  );
}
