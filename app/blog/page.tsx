import Link from "next/link";
import MarketingShell from "../../components/marketing/MarketingShell";
import JsonLd from "../../components/seo/JsonLd";
import { absoluteUrl, buildPageMetadata } from "../../lib/seo";
import { Library } from "./Library";
import { pathFor, posts } from "./posts";
import "./style.css";

export const metadata = buildPageMetadata({
  title: "Move Med U | Sports Medicine & Performance Blog",
  description: "Explore MMPT articles on baseball arm care, injury recovery, strength training and sports performance for athletes, coaches and families.",
  path: "/blog",
});

export default function Blog() {
  const feature = posts.find(p => p.slug === "return-to-throwing-checklist") ?? posts[0];
  return (
    <MarketingShell>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Blog", name: "Move Med U",
        url: absoluteUrl("/blog"),
        blogPost: posts.map(p => ({ "@type": "BlogPosting", headline: p.title, url: absoluteUrl(pathFor(p)) })),
      }} />
      <div className="mu-hero">
        <div>
          <div className="mu-kicker">Athlete resources</div>
          <h1>Move Med <span>U</span></h1>
          <p>Sports medicine and training advice for athletes, parents and coaches.</p>
          <Link href={pathFor(feature)} className="mu-feature">{feature.title} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <Library />
    </MarketingShell>
  );
}
