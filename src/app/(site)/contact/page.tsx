import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { getSessionUser } from "@/lib/session";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message to the Afterword desk. It is stored in this install and is not emailed.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  return (
    <article>
      <p className="kicker">Contact</p>
      <h1>Write to the desk.</h1>
      <p className="lede">
        Messages are stored in this install for the office to read. Afterword does not send email. Product mail on the page is {brand.supportEmail}. Software contact is Imran Ahmed at me@imrandev.bd.
      </p>
      {sent ? <p className="ok-note">The desk has your message.</p> : null}
      <ContactForm name={user?.name ?? ""} email={user?.email ?? ""} />
    </article>
  );
}
