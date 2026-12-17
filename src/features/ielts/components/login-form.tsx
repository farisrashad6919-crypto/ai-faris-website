"use client";

import { useActionState } from "react";
import { signIn } from "../student-actions";

export function LoginForm() {
  const [result, submit, pending] = useActionState(signIn, { message: "" });
  return <form action={submit} className="grid max-w-md gap-4">
    <label className="grid gap-1">Email<input className="premium-input" autoComplete="username" name="email" required type="email" /></label>
    <label className="grid gap-1">Password<input className="premium-input" autoComplete="current-password" name="password" required type="password" /></label>
    <button className="button-primary justify-self-start" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    {result.message && <p role="alert">{result.message}</p>}
  </form>;
}
