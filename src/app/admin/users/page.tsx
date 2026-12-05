import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "People" };

export default async function UsersPage() {
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <article>
      <Title kicker="People" title="Accounts on this install." lede="Staff can update contact details for a member. They cannot change a role, delete a person, or edit an admin." />
      <p>
        <Link className="btn btn-amber" href="/admin/users/new">
          New account
        </Link>
      </p>
      <table className="ledger">
        <caption>Accounts</caption>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
              </td>
              <td>{user.email}</td>
              <td>{user.role.name}</td>
              <td>{user.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
