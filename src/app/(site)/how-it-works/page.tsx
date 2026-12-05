import type { Metadata } from "next";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = {
  title: "How it works",
  description: "How a bottle name and a symptom word become the share sentence, and when the SIDE_NOTE job records a skip instead.",
};

export default function HowPage() {
  return (
    <article className="prose">
      <p className="kicker">Method</p>
      <h1>From a bottle label to one sentence.</h1>
      <h2>1. You write</h2>
      <p>
        On a new note you type the medicine name exactly as it appears on the bottle, one symptom word, and the day. Matching is exact, including capitals. “vitamin D” and “Vitamin D” are two different names because the bottle you copied decides the spelling.
      </p>
      <h2>2. A job waits</h2>
      <p>
        Saving a real note places a SIDE_NOTE job on the queue. The payload carries your account, the bottle name, and the word. A blank note does not enter the queue. The queue is a table in this app. <code>npm run jobs</code> works through pending rows, and an admin can press the same worker in the office.
      </p>
      <h2>3. The flag is checked</h2>
      <p>
        The worker reads the setting noteEnabled. When the flag is off, the job status becomes skipped, the result explains why, and no note is changed. When the flag is on, the worker looks only at that bottle name and that word in your daybook.
      </p>
      <h2>4. Two different days</h2>
      <p>
        If the word appears on two different calendar days, every matching note receives this sentence and no other text: {SHARE_SENTENCE} One day, or two notes on the same day, leaves the share line empty. Editing the name or the word clears the sentence on that note until a later job looks again.
      </p>
      <h2>5. What never happens</h2>
      <p>
        The worker does not change a dose. It does not tell you to stop a medicine. It does not say the medicine caused the word. It does not diagnose. The sentence is a reminder to take the note to a clinician, who can read it in context.
      </p>
    </article>
  );
}
