import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Afterword stores about a daybook, who can read it, and what leaves the install.",
};

export default function PrivacyPage() {
  return (
    <article className="prose">
      <p className="kicker">Privacy</p>
      <h1>The notes stay on this install.</h1>
      <p>
        Afterword stores your name, email, a password hash, optional phone and address, and the notes you type: bottle name, symptom word, day, and the share sentence if the job files it. Contact messages you send are stored too.
      </p>
      <p>
        A signed-in member reads their own daybook. Staff and admins can open every daybook from the office because the work of this desk includes helping a person find a note. Staff cannot delete an account. An admin can.
      </p>
      <p>
        The session is an httpOnly cookie signed with HS256. It is not readable by page scripts. Passwords are hashed with bcrypt before they are stored. Afterword does not send email, does not call a paid API, and does not upload files.
      </p>
      <p>
        CSV export downloads to your own browser. It is not sent to another service. If you hand that file to a clinician, that sharing is yours.
      </p>
      <p>
        To close an account, ask an admin. Deactivating an account blocks sign-in and leaves the notes until an admin deletes the person. Deletion removes the daybook through the database relation.
      </p>
    </article>
  );
}
