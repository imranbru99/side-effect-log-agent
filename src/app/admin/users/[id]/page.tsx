import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { DeleteUserForm, UserEditForm } from "@/components/forms";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { notes: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!user) notFound();
  return (
    <article>
      <Title
        kicker={user.role.name}
        title={user.name}
        lede={`${user.email} · ${user._count.notes} notes. The delete control stays visible. Staff who use it are refused.`}
      />
      {saved ? <p className="ok-note">Account saved.</p> : null}
      <UserEditForm
        user={{ id: user.id, name: user.name, phone: user.phone, address: user.address, active: user.active, roleId: user.roleId }}
        roles={roles}
      />
      <h2>Delete</h2>
      <DeleteUserForm userId={user.id} />
    </article>
  );
}
