import Image from "next/image";
import { TrackedLink } from "../ui/TrackedLink";
import VideoModalButton from "../ui/VideoModalButton";
import { bookingUrl } from "../../lib/content/site";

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
        <p className="kicker">Atlanta, GA &nbsp; / &nbsp; Baseball performance &amp; sports PT</p>
        <h1 id="home-heading">Know your <span>numbers.</span></h1>
        <p className="hero-lede">
          Our Atlanta sports physical therapists test your mobility, strength and power to build a baseball training or injury rehab plan around you.
        </p>
        <div className="hero-actions">
          <TrackedLink href={`${bookingUrl}&service=athlete_assessment`} intent="hero_assessment" label="Book Your Assessment">
            Book an assessment <span aria-hidden="true">↗</span>
          </TrackedLink>
          <VideoModalButton hero />
        </div>
      </div>
    </section>
  );
}
