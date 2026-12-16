import Link from "next/link";
import BaseballService from "../../../components/marketing/BaseballService";
import VideoModalButton from "../../../components/ui/VideoModalButton";
import { buildPageMetadata } from "../../../lib/seo";

const page = {
  name: "Baseball performance training",
  title: "Baseball performance training in Atlanta",
  description: "Start with a baseball movement assessment in Atlanta. MMPT uses force plates and motion capture to build a strength and power program around your results.",
  path: "/services/baseball-performance",
  image: "/images/mmpt-performance-dashboard-laptop-v2.png",
};
export const metadata = buildPageMetadata(page);

export default function BaseballPerformance() {
  return (
    <BaseballService {...page} service="athlete_assessment" imageAlt="Baseball athlete performance profile on the MMPT dashboard">
      <section>
        <h2 className="heading">What should you train this offseason?</h2>
        <p>
          A pitcher preparing for spring and a position player working on rotational power
          may have different priorities in the weight room. Tell us your position,
          practice schedule and goals so we can put your test results in context.
        </p>
        <p>
          During the <Link href="/services#detail-athlete-performance-assessment">Baseball Movement Assessment</Link>,
          we measure mobility, strength and power. Your MMPT profile shows how your
          results compare with baseball players at your level. We review those numbers
          with you and identify what to work on first.
        </p>
        <div className="assessment-actions"><VideoModalButton /></div>
      </section>
      <section>
        <h2 className="heading">From assessment to the weight room</h2>
        <p>
          The assessment is the first step for our three-month coached strength and
          conditioning program. Train in person once or twice a week, practice the
          movements with a coach and track progress between sessions in the MMPT app.
          See <Link href="/services#detail-instructed-strength-and-conditioning-training">training options and pricing</Link>.
        </p>
      </section>
      <section>
        <h2 className="heading">Throwing and arm care</h2>
        <p>
          For a closer look at shoulder strength and throwing workload, explore
          the <Link href="/services#detail-arm-care-and-throwing-support">arm capacity assessment</Link>.
          If pain or an injury is keeping you off the field, see how
          our <Link href="/services/baseball-injury-rehab">baseball injury rehab</Link> visits work.
        </p>
      </section>
    </BaseballService>
  );
}
