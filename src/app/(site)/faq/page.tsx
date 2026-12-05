import type { Metadata } from "next";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about the share sentence, the blank note, the noteEnabled flag, and what Afterword will not say.",
};

const QUESTIONS = [
  ["What does the share sentence mean?", `${SHARE_SENTENCE} It means the same symptom word was written on two different days for that bottle name. Bring the note to a clinician. It is not a finding.`],
  ["Will Afterword tell me to stop a medicine?", "No. It never says to stop, pause, or change a medicine. Dose decisions stay with your clinician."],
  ["Does a repeated word mean the medicine caused it?", "No. Afterword does not decide cause. It only notices that you wrote the same word on two days."],
  ["Why must the name match the bottle?", "People keep more than one product with a similar spoken name. The label spelling is the only identity the job uses."],
  ["What is the blank note for?", "A day you want on the calendar without a name or a word. One blank note is allowed in a daybook. A second one is refused."],
  ["What happens when noteEnabled is off?", "SIDE_NOTE still runs, then records a skip. It does not write the sentence and it does not clear a sentence that was already filed."],
  ["Who can delete my account?", "An admin. Staff see a delete control and are refused by the server action. You also cannot delete the account you are signed in with."],
  ["Is the CSV a medical record?", "It is an export of the notes you typed: day, bottle name, symptom word, share line, and whether the note is blank. It is yours to hand over. Afterword does not file it anywhere else."],
];

export default function FaqPage() {
  return (
    <article>
      <p className="kicker">FAQ</p>
      <h1>Questions the daybook can answer.</h1>
      <div className="faq">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </article>
  );
}
