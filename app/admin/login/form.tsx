"use client";

import { useActionState } from "react";
import { login, type ActionState } from "../actions";

const inputClass =
  "w-full rounded-lg border border-[#C7CCD6]/30 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-[#C7CCD6]/50 outline-none focus:border-[#C7CCD6]";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    login,
    {},
  );
  return (
    <form action={formAction} className="w-full max-w-sm">
      <p className="text-[11px] font-medium tracking-[0.32em] text-[#C7CCD6] uppercase">
        Trinetra Visuals
      </p>
      <h1 className="mt-2 font-serif text-3xl text-white">Studio Admin</h1>
      <label htmlFor="password" className="mt-8 block text-sm text-[#C7CCD6]">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoFocus
        autoComplete="current-password"
        className={`${inputClass} mt-2`}
      />
      {state.error ? (
        <p className="mt-3 text-sm text-red-400">{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#C7CCD6] text-[12px] font-semibold tracking-[0.14em] text-[#000f23] uppercase transition-colors hover:bg-white disabled:opacity-50"
      >
        {pending ? "Checking…" : "Sign In"}
      </button>
    </form>
  );
}
