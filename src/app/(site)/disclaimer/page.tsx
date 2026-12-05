import type { Metadata } from "next";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Afterword does not diagnose, change a dose, or tell you to stop a medicine.",
};

export default function DisclaimerPage() {
  return (
    <article className="prose">
      <p className="kicker">Disclaimer</p>
      <h1>A note is not a diagnosis.</h1>
      <p>
        Afterword records words you type. The only sentence it can add is: {SHARE_SENTENCE} That sentence means the same symptom word was written on two different days for the same bottle name. It does not mean the medicine caused the word. It does not name a condition. It does not rank urgency.
      </p>
      <p>
        Afterword never changes a dose. Afterword never tells you to stop a medicine, skip a dose, or start a different one. If you are worried about a medicine or a symptom, contact a clinician, a pharmacist, or local emergency services. Do not wait for a share line.
      </p>
      <p>
        The blank note is an empty line in a daybook. It is not a statement that nothing happened, and it is not medical advice.
      </p>
    </article>
  );
}
