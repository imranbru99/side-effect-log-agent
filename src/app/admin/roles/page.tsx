import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { users: true, permissions: true } } },
  });
  return (
    <article>
      <Title kicker="Roles" title="ADMIN, STAFF, and USER." lede="Names stay fixed. An admin can edit the description and the permission set. Staff who save a role are refused." />
      <table className="ledger">
        <caption>Roles</caption>
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                <div className="muted">{role.description}</div>
              </td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
