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
      if (block.t === "routines") {
        const warmup = slug === "dynamic-warm-up-prior-to-throwing";
        assert.deepEqual(block.sessions.map(s => s.name), warmup ? ["Warm-up/Activation"] : ["Routine 1", "Routine 2"]);
        for (const {groups} of block.sessions) {
          assert.deepEqual(groups.map(g => g.label), warmup ? ["Before You Train"] : ["Mobility", "Circuit A"]);
          assert.deepEqual(groups.map(g => g.exercises.length), warmup ? [11] : [3,5]);
          for (const {exercises} of groups) {
            assert.equal(new Set(exercises.map(e => e.name)).size, exercises.length);
            assert.ok(exercises.every(e => e.name && e.sets > 0 && e.reps));
          }
        }
        const videos = block.sessions.flatMap(s => s.groups.flatMap(g => g.exercises.map(e => e.video)));
        assert.equal(new Set(videos).size, warmup ? 11 : 16);
        assert.ok(videos.every(file => /^[a-z0-9_]+\.mp4$/.test(file)));
        if (warmup) {
          const exercises = block.sessions[0].groups[0].exercises;
          for (const [i,exercise] of exercises.entries()) {
            assert.equal(exercise.sets, 1);
            assert.equal(exercise.reps, i < 4 ? "10–15" : "6–8 each side");
          }
          return;
        }
        assert.equal(block.sessions[1].groups[1].exercises[3].video, "snow_angel_0_90_v2.mp4");
        assert.deepEqual(block.sessions[1].groups[1].exercises.slice(0,2).map(e => e.name), ["D1 Flexion", "D2 Flexion"]);
      } else if (block.t === "chart") {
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

test("the arm care article includes both routines in the static page", () => {
  const slug = index.find(post => post.slug.startsWith("in-season-arm-care")).slug;
  const html = read(".next/server/app/blog/" + slug + ".html");
  assert.equal((html.match(/class="mu-session"/g) ?? []).length, 2);
  assert.equal((html.match(/type="radio"/g) ?? []).length, 2);
  assert.match(html, /<h3>Warm-Up<\/h3>/);
  assert.equal((html.match(/class="mu-exercise"/g) ?? []).length, 16);
  assert.equal((html.match(/<span>Sets 3 • Reps 10–15<\/span>/g) ?? []).length, 10);
  assert.doesNotMatch(html, /<video[ >]/);
  assert.match(html, /<strong>D1 Flexion<\/strong>.*<strong>D2 Flexion<\/strong>/s);
});

test("the throwing warm-up has one visible session with on-demand videos", () => {
  const html = read(".next/server/app/blog/dynamic-warm-up-prior-to-throwing.html");
  assert.match(html, /<h2>Warm-up\/Activation<\/h2>/);
  assert.match(html, /<h3>Before You Train<\/h3>/);
  assert.equal((html.match(/class="mu-exercise"/g) ?? []).length, 11);
  assert.equal((html.match(/<span>Sets 1 • Reps 10–15/g) ?? []).length, 4);
  assert.equal((html.match(/<span>Sets 1 • Reps 6–8 each side/g) ?? []).length, 7);
  assert.match(html, /<strong>Dynamic Pec<\/strong>.*<strong>Two Step Skater Jump<\/strong>/s);
  assert.doesNotMatch(html, /type="radio"|<video[ >]|\*\*|Instagram/);
});
