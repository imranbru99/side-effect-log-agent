import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { PostForm } from "@/components/forms";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <article>
      <Title kicker="Journal" title="Write a post." lede="Separate paragraphs with a blank line. The public page prints them as text, not as HTML." />
      <PostForm />
    </article>
  );
}
