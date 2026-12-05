import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Afterword is a personal daybook for bottle names and symptom words, kept for a conversation with a clinician.",
};

export default function AboutPage() {
  return (
    <article className="prose">
      <p className="kicker">About</p>
      <h1>A margin for what you already noticed.</h1>
      <p>
        Afterword began as a paper habit: copy the name from the bottle, write one word for the day, and bring the page if the word returns. The software keeps that habit and refuses to grow past it.
      </p>
      <p>
        The daybook belongs to the person who writes it. Staff in the office can read and correct notes when asked. They cannot change roles, and they cannot delete an account. Those two acts stay with an admin, and the server actions refuse them even when the buttons are on the page.
      </p>
      <p>
        There is no checkout. Price figures on the labels page are stored in cents so a practice can talk about a desk without pretending Afterword takes a payment. There is no email sender, no file upload, and no live model writing advice.
      </p>
      <p>
        Nadia Rahman keeps the office. Owen Blake works the desk. Priya Sen keeps the sample daybook, with ibuprofen and headache on two days, vitamin D and nausea on one day, and a single blank note.
      </p>
      <p>
        Software contact for this install is Imran Ahmed, me@imrandev.bd. Product mail for the daybook itself is the support address in settings.
      </p>
    </article>
  );
}
