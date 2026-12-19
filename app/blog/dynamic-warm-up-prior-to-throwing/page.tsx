import { connection } from "next/server";
import { Article, articleMetadata } from "../Article";
import { readWarmup, warmupSlug } from "../publicWarmup";

export const metadata = articleMetadata(warmupSlug);

export default async function ThrowingWarmup() {
  // Preview builds use the reviewed fixture and never contact Production.
  if (process.env.VERCEL_ENV !== "production") return <Article slug={warmupSlug} />;
  await connection();
  return <Article slug={warmupSlug} warmup={await readWarmup()} />;
}
