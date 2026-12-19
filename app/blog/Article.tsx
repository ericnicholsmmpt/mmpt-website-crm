import { createElement, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import MarketingShell from "../../components/marketing/MarketingShell";
import JsonLd from "../../components/seo/JsonLd";
import { absoluteUrl, buildBreadcrumbJsonLd, buildPageMetadata, defaultOgImage, siteUrl } from "../../lib/seo";
import { displayDate, pathFor, posts } from "./posts";
import { ArticleChart, type Chart } from "./ArticleChart";
import { ArmCareRoutines, type RoutineBlock } from "./ArmCareRoutines";
import type { Exercise } from "./publicWarmup";
import "./style.css";

function getPost(slug: string) {
  return posts.find(post => post.slug === slug) ?? notFound();
}

export function articleMetadata(slug: string) {
  const post = getPost(slug);
  return buildPageMetadata({
    title: post.title, description: post.description, path: pathFor(post), type: "article",
  });
}

type Block = string | Chart | RoutineBlock | { t: "img" | "p" | "br" | "em" | "strong" | "span" | "ul" | "ol" | "li" | "h2" | "h3" | "figure"; c?: Block[]; src?: string; alt?: string };
const tags = new Set(["p","br","em","strong","span","ul","ol","li","h2","h3","figure"]);

// Durable also stored headings as standalone bold lines inside paragraphs.
function articleBlocks(blocks: Block[]): Block[] {
  return blocks.flatMap((block): Block[] => {
    if (typeof block === "string" || block.t !== "p" || !block.c) return [block];
    const result: Block[] = [];
    let body: Block[] = [];
    const flush = () => {
      if (body.length) result.push({ t: "p", c: body });
      body = [];
    };
    const parts = block.c;
    const isBreak = (item?: Block) => !item || (typeof item !== "string" && item.t === "br");
    parts.forEach((item, i) => {
      if (typeof item !== "string" && item.t === "strong" && isBreak(parts[i-1]) && isBreak(parts[i+1])) {
        if (isBreak(body.at(-1))) body.pop();
        flush();
        result.push({ t: "h3", c: item.c });
      } else if (body.length || !isBreak(item)) {
        body.push(item);
      }
    });
    if (!result.length) return [block];
    flush();
    return result;
  });
}

function render(block: Block, key: number): ReactNode {
  if (typeof block === "string") return block;
  if (block.t === "routines") return <ArmCareRoutines key={key} {...block} />;
  if (block.t === "chart") return <ArticleChart key={key} chart={block} />;
  if (block.t === "img" && block.src?.startsWith("/images/move-med-u/")) {
    return <Image key={key} src={block.src} alt={block.alt ?? ""} unoptimized
      width={960} height={540} style={{ width: "auto", height: "auto", maxWidth: "100%" }} />;
  }
  if (block.t === "br") return <br key={key} />;
  if (!tags.has(block.t)) return null;
  return createElement(block.t, { key }, block.c?.map(render));
}

export async function Article({ slug, warmup }: { slug: string; warmup?: Exercise[] | null }) {
  const post = getPost(slug);
  const blocks: Block[] = (await import(`../../content/move-med-u/${post.slug}.json`)).default;
  const url = absoluteUrl(pathFor(post));
  const related = posts.filter(p => p.slug !== post.slug && p.topic === post.topic).slice(0,3);
  return (
    <MarketingShell>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting",
        headline: post.title, description: post.description, articleSection: post.topic,
        url, mainEntityOfPage: url, datePublished: post.date,
        author: { "@type": "Person", name: post.author, url: absoluteUrl("/team") },
        publisher: { "@id": siteUrl + "#organization" }, image: absoluteUrl(defaultOgImage),
      }} />
      <JsonLd data={buildBreadcrumbJsonLd([
        { name: "Home", path: "/" }, { name: "Move Med U", path: "/blog" },
        { name: post.title, path: pathFor(post) },
      ])} />
      <article className="mu-reader">
        <Link href="/blog" className="mu-back">← Move Med U</Link>
        <div className="mu-kicker">{post.topic} &nbsp; / &nbsp; {post.minutes} min read</div>
        <h1>{post.title}</h1>
        <div className="mu-by"><Link href="/team">{post.author}</Link> · <time dateTime={post.date}>{displayDate(post.date)}</time></div>
        <div className="mu-copy">{articleBlocks(blocks).map((block, key) => {
          if (warmup === undefined || typeof block === "string" || block.t !== "routines") return render(block, key);
          if (!warmup) return <p key={key} id="warm-up-activation">The warm-up is temporarily unavailable. Reload this page to try again.</p>;
          if (!warmup.length) return null;
          const session = block.sessions[0];
          return <ArmCareRoutines key={key} t="routines" sessions={[{
            ...session, groups: [{ ...session.groups[0], exercises: warmup }],
          }]} />;
        })}</div>
        <aside>For general education. Discuss injuries and return-to-play decisions with your treating clinician. <Link className="mu-link" href="/contact">Contact MMPT</Link></aside>
        <nav aria-label="Related articles">
          <h2>More in {post.topic.toLowerCase()}</h2>
          {related.map(p => <Link key={p.slug} href={pathFor(p)} prefetch={false}>{p.title} ↗</Link>)}
          <Link className="mu-link" href="/blog">Browse all articles →</Link>
        </nav>
      </article>
    </MarketingShell>
  );
}
