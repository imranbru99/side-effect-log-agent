import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "How Afterword handles keyboard use, contrast, labels, and the light and dark paper toggle.",
};

export default function AccessibilityPage() {
  return (
    <article className="prose">
      <p className="kicker">Access</p>
      <h1>A page you can read aloud.</h1>
      <p>
        Afterword uses a slate ground and amber marks so the share sentence stays visible in both light paper and dark paper. The toggle is a button labeled Light paper or Dark paper, and the choice is kept in this browser.
      </p>
      <p>
        Pages use one main region, real headings, and a skip link. Forms have visible labels. The office contents and the daybook tabs are navigation lists, and the current tab is marked. Tables have captions. The calendar is a grid of links, and the same notes also appear in the list.
      </p>
      <p>
        Focus is drawn with an amber outline. Motion is limited to a smooth scroll, and that scroll is turned off when the browser asks for reduced motion. The journal is text, not images of text.
      </p>
      <p>
        If a page blocks you, write through the contact form. Include the page address and what you were trying to do. The desk stores the message for a person to read.
      </p>
    </article>
  );
}
