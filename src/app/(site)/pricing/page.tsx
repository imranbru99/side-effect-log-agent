import type { Metadata } from "next";
import { centsLabel } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Price labels",
  description: "Afterword shows price labels in cents. There is no checkout and no charge.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <p className="kicker">Labels</p>
      <h1>Figures in cents. Not a checkout.</h1>
      <p className="lede">
        These numbers are labels a practice can point at. Afterword does not take a card, send an invoice, or start a subscription. The amount is stored as whole cents.
      </p>
      <div className="plans">
        {plans.map((plan) => (
          <section className={plan.highlighted ? "plan marked" : "plan"} key={plan.id}>
            <p className="kicker">{plan.period}</p>
            <h2>{plan.name}</h2>
            <p className="sentence">{centsLabel(plan.priceCents)}</p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
