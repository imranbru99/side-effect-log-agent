import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Journal office" };

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <article>
      <Title kicker="Journal" title="Posts on the public site." lede="Unpublished posts stay off the journal and out of the sitemap." />
      <p>
        <Link className="btn btn-amber" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <table className="ledger">
        <caption>Posts</caption>
        <thead>
          <tr>
            <th>Title</th>
            <th>Slug</th>
            <th>State</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
              </td>
              <td>{post.slug}</td>
              <td>{post.published ? "Published" : "Draft"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
