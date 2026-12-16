import Image from "next/image";
import type { ReactNode } from "react";

type PageHeroProps = {
  kicker: ReactNode;
  title: ReactNode;
  copy: ReactNode;
  actions?: ReactNode;
  image: string;
  imageAlt: string;
  color?: boolean;
};

export default function PageHero({
  kicker, title, copy, actions, image, imageAlt, color,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-photo">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="(max-width: 800px) 100vw, 52vw"
          className={color ? "object-cover" : "object-cover grayscale"}
        />
      </div>
      <div className="page-intro">
        <div className="kicker">{kicker}</div>
        <h1 className="heading">{title}</h1>
        <p>{copy}</p>
        {actions && <div className="assessment-actions">{actions}</div>}
      </div>
    </section>
  );
}
