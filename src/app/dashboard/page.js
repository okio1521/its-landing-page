import { requireUser } from "@/lib/session";
import { query } from "@/lib/db";
import { addTask, setStatus, deleteTask, logout } from "@/app/actions";

export const metadata = { title: "Dashboard – TaskVault" };

export default async function Dashboard() {
  const user = await requireUser(); // A01: redirects to /login before anything is rendered
  const { rows: tasks } = await query(
    "SELECT id, title, description, status FROM tasks WHERE user_id = $1 ORDER BY created_at DESC",
    [user.id]
  );
  // A05 (XSS): values are rendered as React text, which is HTML-encoded. Never use dangerouslySetInnerHTML.
  return (
    <main>
      <header className="bar">
        <div>
          <h1>Welcome, {user.username}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <form action={logout}><button className="ghost">Log out</button></form>
      </header>

      <form action={addTask} className="card">
        <label>Task title<input name="title" maxLength={150} required /></label>
        <label>Details (optional)<textarea name="description" maxLength={1000} rows={2} /></label>
        <button>Add task</button>
      </form>

      {tasks.length === 0 ? (
        <p className="muted">No tasks yet. Add your first task above.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((t) => (
            <li key={t.id}>
              <div>
                <strong>{t.title}</strong>
                {t.description && <p>{t.description}</p>}
              </div>
              <form action={setStatus}>
                <input type="hidden" name="id" value={t.id} />
                <select name="status" defaultValue={t.status} aria-label="Status">
                  <option value="pending">Pending</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
                <button className="ghost">Save</button>
              </form>
              <form action={deleteTask}>
                <input type="hidden" name="id" value={t.id} />
                <button className="ghost danger">Delete</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
