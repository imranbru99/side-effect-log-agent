import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { longDay, paragraphs } from "@/lib/format";
import { prisma } from "@/lib/db";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <article className="prose">
      <p className="kicker">{longDay(post.publishedAt.toISOString().slice(0, 10))}</p>
      <h1>{post.title}</h1>
      <p className="muted">{post.authorName}</p>
      {paragraphs(post.content).map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
      <p>
        <Link href="/blog">Back to the journal</Link>
      </p>
    </article>
  );
}
