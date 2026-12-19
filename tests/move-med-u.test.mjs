import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const index = JSON.parse(read("content/move-med-u/index.json"));

test("published article metadata and assets are complete and unique", () => {
  const slugs = new Set();
  for (const article of index) {
    const { slug, title, topic, date, author, description } = article;
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(!slugs.has(slug), slug);
    slugs.add(slug);
    assert.ok(title && author && topic && description);
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
    const raw = read("content/move-med-u/" + slug + ".json");
    assert.doesNotMatch(raw, /youtu(?:be|\.be)|iframe|cdn\.durable|\[MaxDepth\]/i);
    const blocks = JSON.parse(raw);
    assert.ok(blocks.length);
    function verify(block) {
      if (typeof block === "string") return;
      if (block.t === "chart") {
        assert.ok(block.title && block.columns.every(Boolean));
        assert.ok(block.rows.length);
        for (const row of block.rows) assert.equal(row.length, block.columns.length);
      } else if (block.t === "img") {
        assert.match(block.src, /^\/images\/move-med-u\/[a-z0-9-]+\.(png|jpg|webp)$/);
        assert.ok(existsSync(new URL("public" + block.src, root)), block.src);
        assert.ok(block.alt);
      } else {
        assert.ok(["p","br","em","strong","span","ul","ol","li","h2","h3","figure","table","tbody","tr","td"].includes(block.t));
        block.c.forEach(verify);
      }
    }
    blocks.forEach(verify);
  }
});

test("the built index, sitemap, canonical and posting data agree", () => {
  const base = "https://www.mmptperformance.com/blog/";
  const folder = ".next/server/app/";
  const indexHtml = read(folder + "blog.html");
  const sitemap = read(folder + "sitemap.xml.body");
  const counts = [...indexHtml.matchAll(/<small aria-hidden="true">(\d+)<\/small>/g)].map(m => m[1]);
  const topics = [...new Set(index.map(p => p.topic))];
  assert.deepEqual(counts, [index.length, ...topics.map(t => index.filter(p => p.topic === t).length)].map(String));
  for (const {slug} of index) {
    const html = read(folder + "blog/" + slug + ".html");
    assert.ok(indexHtml.includes('href="/blog/' + slug + '"'));
    assert.ok(sitemap.includes("<loc>" + base + slug + "</loc>"));
    assert.ok(html.includes('rel="canonical" href="' + base + slug + '"'));
    assert.ok(html.includes('"@type":"BlogPosting"'));
    assert.doesNotMatch(html, /youtu(?:be|\.be)|<iframe|cdn\.durable/i);
  }
});
