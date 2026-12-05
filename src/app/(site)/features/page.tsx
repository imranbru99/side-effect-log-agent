import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description: "Daybook notes, the share line, a calendar, CSV export, office jobs, and the noteEnabled flag.",
};

const FEATURES = [
  ["Exact bottle names", "The string you type is the string that is stored. Afterword does not translate a brand into a generic, and it does not fill in a strength."],
  ["One symptom word", "A word is letters, with a hyphen or apostrophe if you need one. The job compares that word, not a story."],
  ["The share line", "Only the sentence Share this note with your clinician. can be filed, and only after two different days."],
  ["One blank note", "A day with no name and no word can sit in the daybook once. A second blank note is refused."],
  ["Calendar and export", "The month grid shows the words you wrote. CSV download contains your notes, including an empty share line when none was filed."],
  ["The noteEnabled flag", "Settings hold the flag. Off means the worker records a skip and leaves every share line untouched."],
  ["Roles with a hard stop", "Admin, staff, and member live in the database. Staff cannot edit roles or delete users. The refusal happens in the server action."],
  ["An audit you can read", "Sign-ins, note edits, skips, and refused role changes are written to the audit log."],
];

export default function FeaturesPage() {
  return (
    <article>
      <p className="kicker">Features</p>
      <h1>A short list, on purpose.</h1>
      <p className="lede">Afterword is small so the sentence stays trustworthy. These are the pieces that exist.</p>
      <ol className="movements">
        {FEATURES.map(([title, body], index) => (
          <li key={title}>
            <span className="numeral">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
