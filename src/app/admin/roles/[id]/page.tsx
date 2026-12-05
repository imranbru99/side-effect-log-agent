import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { RoleForm } from "@/components/forms";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Edit role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  return (
    <article>
      <Title kicker="Role" title={role.name} lede="The save button is shown to staff and to admins. Only an admin succeeds." />
      {saved ? <p className="ok-note">Role saved.</p> : null}
      <RoleForm
        role={{ id: role.id, name: role.name, description: role.description }}
        permissions={permissions}
        selected={role.permissions.map((row) => row.permissionId)}
      />
    </article>
  );
}
