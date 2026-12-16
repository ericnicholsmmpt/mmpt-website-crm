import type { ServiceFaq } from "../../lib/content/site";
import SectionIntro from "../ui/SectionIntro";

type FaqSectionProps = {
  kicker: string;
  title: string;
  copy: string;
  items: ServiceFaq[];
};

export default function FaqSection({
  kicker,
  title,
  copy,
  items,
}: FaqSectionProps) {
  return (
    <section className="section-shell home-faq">
      <SectionIntro kicker={kicker} title={title} copy={copy} />

      <div className="questions">
        {items.map((item) => (
          <details
            key={item.question}
            className="group"
          >
            <summary className="cursor-pointer list-none heading">
              {item.question}
            </summary>
            <p className="text-zinc-300">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
