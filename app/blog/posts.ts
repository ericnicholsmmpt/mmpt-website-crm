import posts from "../../content/move-med-u/index.json";

export { posts };
export type Post = (typeof posts)[number];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export const displayDate = (date: string) => dateFormat.format(new Date(date));
export const pathFor = (post: Post) => "/blog/" + post.slug;
