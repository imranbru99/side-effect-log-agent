import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { SettingsForm } from "@/components/forms";
import { getSetting, noteEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const [companyName, supportEmail, enabled] = await Promise.all([
    getSetting("companyName", "Afterword"),
    getSetting("supportEmail", "hello@afterword.test"),
    noteEnabled(),
  ]);
  return (
    <article>
      <Title
        kicker="Settings"
        title="The flag and the name."
        lede="noteEnabled gates SIDE_NOTE. Off: the job records a skip and does not write Share this note with your clinician. On: two different days can file that sentence."
      />
      {saved ? <p className="ok-note">Settings saved.</p> : null}
      <SettingsForm companyName={companyName} supportEmail={supportEmail} enabled={enabled} />
    </article>
  );
}
