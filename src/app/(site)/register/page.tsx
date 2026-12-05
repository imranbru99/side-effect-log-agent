import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Register",
  description: "Open a personal Afterword daybook. New accounts are members.",
};

export default function RegisterPage() {
  return (
    <article>
      <p className="kicker">Register</p>
      <h1>Start with an empty page.</h1>
      <p className="lede">
        A new account is a member. You can write notes in your own daybook. You do not receive office tools, and you cannot edit roles.
      </p>
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in</Link>.
      </p>
    </article>
  );
}
