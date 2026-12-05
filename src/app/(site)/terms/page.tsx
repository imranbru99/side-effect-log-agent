import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using an Afterword daybook. The app records notes and does not provide medical care.",
};

export default function TermsPage() {
  return (
    <article className="prose">
      <p className="kicker">Terms</p>
      <h1>Use the daybook as a daybook.</h1>
      <p>
        Afterword gives you a place to record a medicine name and a symptom word. That record is not medical care, not a pharmacy service, and not an instruction. You remain responsible for the medicines you take and for the conversations you have with a clinician.
      </p>
      <p>
        You agree to type names you are allowed to record and to keep your password private. Demo accounts on a seeded install are for trying the product. Do not put another person&apos;s private health story into a shared demo.
      </p>
      <p>
        Price labels are not an offer to sell. There is no order button because there is no checkout. Office staff may correct a note you ask them to correct. They may not change your role or delete you.
      </p>
      <p>
        The software is provided as this install. If a job is skipped because noteEnabled is off, the sentence will not appear until a later job runs with the flag on and the two-day condition is still true.
      </p>
    </article>
  );
}
