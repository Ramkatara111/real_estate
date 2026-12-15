"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { signInAction, signUpAction, type ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false };

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const action = mode === "sign-in" ? signInAction : signUpAction;
  const [state, formAction] = useActionState(action, initialState);

  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

  return (
    <form action={formAction} className="space-y-4">
      {state.ok === false && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      {mode === "sign-up" ? (
        <>
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-navy">
              Full name
            </label>
            <input id="name" name="name" autoComplete="name" required className={inputClass} />
            {state.fieldErrors?.name ? (
              <p className="mt-1 text-xs text-destructive">{state.fieldErrors.name}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-navy">
              Phone number
            </label>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={inputClass} />
            {state.fieldErrors?.phone ? (
              <p className="mt-1 text-xs text-destructive">{state.fieldErrors.phone}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="role" className="mb-1.5 block text-sm font-medium text-navy">
              I am a
            </label>
            <select id="role" name="role" defaultValue="customer" className={inputClass}>
              <option value="customer">Buyer / tenant</option>
              <option value="owner">Property owner</option>
              <option value="builder">Builder / developer</option>
            </select>
          </div>
        </>
      ) : null}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
          Email
        </label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required className={inputClass} />
        {state.fieldErrors?.email ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-navy">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          required
          className={inputClass}
        />
        {state.fieldErrors?.password ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.password}</p>
        ) : null}
      </div>

      <SubmitButton label={mode === "sign-in" ? "Sign in" : "Create account"} />

      <p className="text-center text-sm text-muted-foreground">
        {mode === "sign-in" ? (
          <>
            New here?{" "}
            <Link href="/signup" className="font-medium text-navy hover:text-gold">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link href="/login" className="font-medium text-navy hover:text-gold">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-70"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {pending ? "Please wait…" : label}
    </button>
  );
}
