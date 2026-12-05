import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <article>
      <Title kicker="Journal" title={post.title} />
      {saved ? <p className="ok-note">Post saved.</p> : null}
      <PostForm post={post} />
      <form action={deletePost} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="postId" value={post.id} />
        <button className="btn btn-ghost" type="submit">
          Delete post
        </button>
      </form>
    </article>
  );
}
