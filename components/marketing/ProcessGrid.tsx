import { processSteps } from "../../lib/content/site";
import SectionIntro from "../ui/SectionIntro";

type ProcessGridProps = {
  id?: string;
  kicker: string;
  title: string;
  copy: string;
};

export default function ProcessGrid({
  id,
  kicker,
  title,
  copy,
}: ProcessGridProps) {
  return (
    <section id={id} className="section-shell home-process">
      <SectionIntro kicker={kicker} title={title} copy={copy} />
      <ol className="process-steps">
        {processSteps.map((item) => (
          <li key={item.step}>
            <h3 className="heading"><span aria-hidden="true">{item.step}</span>{item.title}</h3>
            <p>{item.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
