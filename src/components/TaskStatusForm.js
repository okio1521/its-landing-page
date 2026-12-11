"use client";
import { useActionState, useEffect, useState } from "react";

export default function TaskStatusForm({ id, initialStatus, action }) {
  const [status, setStatus] = useState(initialStatus);
  const [state, formAction, pending] = useActionState(action, null);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    if (state?.saved) {
      setStatus(state.saved);
      setShowSaved(true);
      const timer = setTimeout(() => setShowSaved(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setShowSaved(false);
        }}
        aria-label="Status"
      >
        <option value="pending">Pending</option>
        <option value="in_progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <button type="submit" className="ghost" disabled={pending}>
        {pending ? "Saving..." : "Save"}
      </button>
      {showSaved && <span className="saved-msg" role="status">Saved</span>}
      {state?.error && <span className="error" role="alert">{state.error}</span>}
    </form>
  );
}
