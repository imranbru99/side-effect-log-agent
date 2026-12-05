import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <Title
        kicker="Guide"
        title="How to keep the page honest."
        lede="Five habits. None of them change a dose."
      />
      <h2>Copy, do not paraphrase</h2>
      <p>
        Hold the bottle where you can read it. Type the name as printed. If the label says vitamin D, write vitamin D, including the space and the capital. The job treats a different spelling as a different medicine.
      </p>
      <h2>One word</h2>
      <p>
        Write the symptom word you noticed that day. Headache, nausea, rash. If you need a hyphen, restless-legs is still one word. A sentence will be refused.
      </p>
      <h2>Wait for two days</h2>
      <p>
        The first day never receives {SHARE_SENTENCE} A second different day for the same name and the same word does. Saving the note only queues SIDE_NOTE. An admin runs the worker, or someone runs npm run jobs.
      </p>
      <h2>The blank line</h2>
      <p>
        Leave both fields empty to keep one blank note. Use it for a day you want on the calendar without a word. A second blank note is refused.
      </p>
      <h2>If the flag is off</h2>
      <p>
        Preferences show whether noteEnabled is on. When it is off, the job records a skip and does not write the sentence. Your earlier sentences, if any, stay until a later job with the flag on looks at that pair again.
      </p>
    </article>
  );
}
