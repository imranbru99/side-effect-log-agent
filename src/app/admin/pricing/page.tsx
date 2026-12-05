import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { PlanForm } from "@/components/forms";
import { centsLabel } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deletePlan } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Price labels" };

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <Title kicker="Prices" title="Labels in cents." lede="These figures are displayed. They are not charged. There is no checkout on the public page." />
      {saved ? <p className="ok-note">Price label saved.</p> : null}
      {plans.map((plan) => (
        <section key={plan.id} style={{ borderTop: "1px solid var(--line)", paddingTop: "1rem", marginTop: "1rem" }}>
          <p className="muted">Currently {centsLabel(plan.priceCents)} per {plan.period}.</p>
          <PlanForm plan={plan} />
          <form action={deletePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <button className="btn btn-ghost" type="submit">
              Remove label
            </button>
          </form>
        </section>
      ))}
      <h2>Add a label</h2>
      <PlanForm />
    </article>
  );
}
