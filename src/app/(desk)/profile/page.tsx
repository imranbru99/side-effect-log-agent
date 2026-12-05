import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { saved } = await searchParams;
  return (
    <article>
      <Title kicker="Profile" title={user.name} lede={`${user.email} · ${user.role}. Email stays with the account. Ask an admin if it needs to change.`} />
      {saved ? <p className="ok-note">Profile saved.</p> : null}
      <ProfileForm name={user.name} phone={user.phone} address={user.address} />
    </article>
  );
}
