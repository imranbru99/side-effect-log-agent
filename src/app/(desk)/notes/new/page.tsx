import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { NoteForm } from "@/components/forms";

export const metadata: Metadata = { title: "New note" };

export default function NewNotePage() {
  return (
    <article>
      <Title
        kicker="New note"
        title="Copy the bottle. Add one word."
        lede="The share sentence is not typed here. SIDE_NOTE files it later, and only when the same word is on two different days."
      />
      <NoteForm people={null} />
    </article>
  );
}
