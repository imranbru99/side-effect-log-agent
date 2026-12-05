import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { UserCreateForm } from "@/components/forms";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "New account" };

export default async function NewUserPage() {
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <article>
      <Title kicker="People" title="Open an account." lede="Staff may create a member. Choosing another role is refused and the account is not created." />
      <UserCreateForm roles={roles} />
    </article>
  );
}
