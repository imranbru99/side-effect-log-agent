import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = {
  title: "A daybook for the bottle name",
  description:
    "Type the medicine name exactly as the bottle prints it, and one symptom word from the day. Afterword files a share sentence only when that word appears on two different days.",
};

export default async function HomePage() {
  const quotes = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <article>
      <p className="kicker">Chapter one</p>
      <h1>Write the name. Write the word. Stop there.</h1>
      <p className="lede">
        Afterword is a daybook for a medicine name copied from the bottle and a single symptom word you noticed that day.
        A background job called SIDE_NOTE reads that pair. When the same word sits on two different days, it files one sentence and nothing else.
      </p>
      <blockquote className="sentence">{SHARE_SENTENCE}</blockquote>
      <ol className="movements">
        <li>
          <span className="numeral">01</span>
          <div>
            <h2>The bottle spelling</h2>
            <p>Type the medicine name exactly as it appears on the label. Ibuprofen stays ibuprofen. A capital letter is a different string. Afterword does not correct, rename, or suggest a product.</p>
          </div>
        </li>
        <li>
          <span className="numeral">02</span>
          <div>
            <h2>One word for the day</h2>
            <p>Add the symptom word you noticed. Headache is a word. A paragraph is not. The job never decides that the medicine caused the word.</p>
          </div>
        </li>
        <li>
          <span className="numeral">03</span>
          <div>
            <h2>Two days, then the sentence</h2>
            <p>If that same word is written on two different days for that same bottle name, every matching note receives the share sentence. One day stays quiet. A blank note is allowed once, and it is never reviewed.</p>
          </div>
        </li>
      </ol>
      <table className="ledger">
        <caption>How the seed daybook reads</caption>
        <thead>
          <tr>
            <th>Bottle name</th>
            <th>Word</th>
            <th>Days</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ibuprofen</td>
            <td>headache</td>
            <td>Two</td>
            <td>{SHARE_SENTENCE}</td>
          </tr>
          <tr>
            <td>vitamin D</td>
            <td>nausea</td>
            <td>One</td>
            <td>No share line</td>
          </tr>
          <tr>
            <td>Blank note</td>
            <td>—</td>
            <td>One allowed</td>
            <td>Not reviewed</td>
          </tr>
        </tbody>
      </table>
      <p>
        The office can turn the flag <strong>noteEnabled</strong> off. The job then records a skip and does not write the sentence.
      </p>
      <div className="stack">
        <Link className="btn btn-amber" href="/register">
          Open a daybook
        </Link>
        <Link className="btn btn-ghost" href="/how-it-works">
          Read the method
        </Link>
      </div>
      <h2>From the margin</h2>
      {quotes.map((quote) => (
        <blockquote className="quote-block" key={quote.id}>
          <p>{quote.quote}</p>
          <p className="muted">
            {quote.name}, {quote.role}
          </p>
        </blockquote>
      ))}
    </article>
  );
}
