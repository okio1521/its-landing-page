"use client";
import { useActionState } from "react";

export default function AuthForm({ action, fields, submit }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="card">
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input name={f.name} type={f.type} autoComplete={f.auto} required />
        </label>
      ))}
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? "Please wait" : submit}</button>
    </form>
  );
}
