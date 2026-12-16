import Link from "next/link";
import BaseballService from "../../../components/marketing/BaseballService";
import { buildPageMetadata } from "../../../lib/seo";

const page = {
  name: "Baseball injury rehabilitation",
  title: "Baseball injury rehab in Atlanta",
  description: "Meet with an MMPT sports physical therapist in Atlanta for baseball injury rehab, post-operative care and a plan for returning to throwing and competition.",
  path: "/services/baseball-injury-rehab",
  image: "/images/return-to-sport.jpeg",
};
export const metadata = buildPageMetadata(page);

export default function BaseballInjuryRehab() {
  return (
    <BaseballService {...page} service="pt" imageAlt="A physical therapist examining an athlete’s elbow">
      <section>
        <h2 className="heading">What happens at your first sports PT visit?</h2>
        <p>
          Start with the part of your game that has changed. Does your shoulder
          hurt during warmups? Are you coming back from surgery and wondering
          how to fit rehab around practice? Your therapist will ask about your
          injury, position, throwing schedule and current training.
        </p>
        <p>
          Bring any relevant medical reports and wear clothes you can move in.
          Your therapist will assess movement and strength, discuss the findings
          with you and plan what to work on during and between visits.
          View <Link href="/services#detail-sports-medicine-physical-therapy">sports physical therapy services and pricing</Link>.
        </p>
      </section>
      <section>
        <h2 className="heading">Planning a return to throwing</h2>
        <p>
          Throwing across the infield and pitching through a game place different demands
          on a player. Your therapist considers your role, recent workload and test
          results when planning the progression back to practice. Follow-up visits
          give you a chance to discuss how throwing feels and repeat relevant tests.
        </p>
        <p>
          <Link href="/team">Meet our sports medicine team</Link>, including former Atlanta Braves
          physical therapist Lloyd Van Pamelen and Dr. Trent Maddox, who played
          college baseball at Augusta University.
        </p>
      </section>
      <section>
        <h2 className="heading">Rehab or performance testing?</h2>
        <p>
          Sports PT visits focus on injury evaluation and recovery. If your main
          goal is to set training priorities for the season, explore
          our <Link href="/services/baseball-performance">baseball performance assessment and training</Link>.
        </p>
      </section>
    </BaseballService>
  );
}
