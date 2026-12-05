import type { Metadata } from "next";
import Link from "next/link";
import { longDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on bottle spelling, the share sentence, and the one blank line in an Afterword daybook.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article>
      <p className="kicker">Journal</p>
      <h1>Reading beside the daybook.</h1>
      <p className="lede">Essays about how the notes are written. They do not interpret a symptom or recommend a medicine.</p>
      {posts.length === 0 ? <p className="quiet">The journal is empty.</p> : null}
      {posts.map((post) => (
        <section key={post.id} style={{ borderTop: "1px solid var(--line)", padding: "1rem 0" }}>
          <p className="kicker">{longDay(post.publishedAt.toISOString().slice(0, 10))}</p>
          <h2>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p>{post.excerpt}</p>
          <p className="muted">{post.authorName}</p>
        </section>
      ))}
    </article>
  );
}
