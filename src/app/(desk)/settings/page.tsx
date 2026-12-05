import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { PreferenceForm } from "@/components/forms";
import { noteEnabled } from "@/lib/settings";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { saved } = await searchParams;
  const enabled = await noteEnabled();
  return (
    <article>
      <Title
        kicker="Preferences"
        title="What you want to hear about."
        lede="The office flag is shown here so you know whether a new note can receive the share sentence. You cannot change that flag from this page."
      />
      {saved ? <p className="ok-note">Preferences saved.</p> : null}
      <p className={enabled ? "ok-note" : "quiet"}>
        {enabled
          ? "noteEnabled is on. When the worker runs, a pair on two different days can receive the share sentence."
          : "noteEnabled is off. When the worker runs, the job records a skip and does not write the share sentence."}
      </p>
      <PreferenceForm notifyOnShare={user.notifyOnShare} />
    </article>
  );
}
