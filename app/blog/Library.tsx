"use client";

import { useState } from "react";
import Link from "next/link";
import { displayDate, pathFor, posts } from "./posts";

const topics = ["All", ...new Set(posts.map(post => post.topic))];
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function Library() {
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All");
  const words = normalize(search).split(" ");
  const results = posts.filter(post => {
    const text = normalize([post.title, post.topic, post.description].join(" "));
    return words.every(word => text.includes(word));
  });
  const matches = results.filter(post => topic === "All" || topic === post.topic);
  return (
    <section className="mu-library" aria-labelledby="library-heading">
      <div className="mu-tools">
        <h2 id="library-heading">Article library</h2>
        <input type="search" placeholder="Search articles" aria-label="Search articles"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="mu-filters" data-look="line" role="group" aria-label="Topics">
        {topics.map(item => <button key={item} type="button" aria-pressed={topic === item}
          onClick={() => setTopic(item)}>{item}
            <small aria-hidden="true">{item === "All" ? results.length : results.filter(p => p.topic === item).length}</small>
          </button>)}
        <span role="status">{matches.length} {matches.length === 1 ? "article" : "articles"}</span>
      </div>
      <div className="mu-grid">
        {matches.map(post => (
          <Link className="mu-card" prefetch={false} href={pathFor(post)} key={post.slug}>
            <div className="mu-meta"><strong>{post.topic}</strong> {post.minutes} min read</div>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <footer><time dateTime={post.date}>{displayDate(post.date)}</time><span aria-hidden="true">↗</span></footer>
          </Link>
        ))}
      </div>
      {!matches.length && <p>No articles matched. <button className="mu-link" type="button"
        onClick={() => {setSearch(""); setTopic("All");}}>Clear filters</button></p>}
    </section>
  );
}
