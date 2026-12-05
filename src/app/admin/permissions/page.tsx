import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <article>
      <Title
        kicker="Permissions"
        title="What each key allows."
        lede="This page is a reading list. Staff are also refused in code when the action is role editing or account deletion, even if a key were granted later."
      />
      <table className="ledger">
        <caption>Permission catalog</caption>
        <thead>
          <tr>
            <th>Key</th>
            <th>Meaning</th>
            <th>Roles</th>
          </tr>
        </thead>
        <tbody>
          {permissions.map((permission) => (
            <tr key={permission.id}>
              <td>{permission.key}</td>
              <td>
                <strong>{permission.name}</strong>
                <div className="muted">{permission.description}</div>
              </td>
              <td>{permission.roles.map((row) => row.role.name).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
