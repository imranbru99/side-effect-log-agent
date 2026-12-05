import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { TestimonialForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteTestimonial } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const items = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <Title kicker="Quotes" title="Lines on the chapter page." lede="Keep them about the daybook. Do not quote a cure, a dose, or a diagnosis." />
      {saved ? <p className="ok-note">Quote saved.</p> : null}
      {items.map((item) => (
        <section key={item.id} style={{ borderTop: "1px solid var(--line)", paddingTop: "1rem", marginTop: "1rem" }}>
          <TestimonialForm item={item} />
          <form action={deleteTestimonial}>
            <input type="hidden" name="id" value={item.id} />
            <button className="btn btn-ghost" type="submit">
              Remove quote
            </button>
          </form>
        </section>
      ))}
      <h2>Add a quote</h2>
      <TestimonialForm />
    </article>
  );
}
