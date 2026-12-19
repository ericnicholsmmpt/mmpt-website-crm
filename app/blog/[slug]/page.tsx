import { Article, articleMetadata } from "../Article";
import { posts } from "../posts";
import { warmupSlug } from "../publicWarmup";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.filter(p => p.slug !== warmupSlug).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).slug);
}

export default async function BlogPost({ params }: Props) {
  return <Article slug={(await params).slug} />;
}
