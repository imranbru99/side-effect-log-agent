import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to an Afterword daybook.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next || "/dashboard");
  return (
    <article className="split">
      <div>
        <p className="kicker">Sign in</p>
        <h1>Open the daybook.</h1>
        <LoginForm next={next} />
        <p>
          New here? <Link href="/register">Register a member daybook</Link>.
        </p>
      </div>
      <aside className="quiet">
        <p>Demo accounts on this install:</p>
        <p>admin@afterword.test / Admin12345!</p>
        <p>staff@afterword.test / Staff12345!</p>
        <p>user@afterword.test / User12345!</p>
        <p>Priya Sen, the member, already has ibuprofen with headache on two days.</p>
      </aside>
    </article>
  );
}
