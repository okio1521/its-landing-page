"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { createSession, destroySession, requireUser } from "@/lib/session";
import { validateRegister } from "@/lib/validate";

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);
const STATUSES = ["pending", "in_progress", "done"];
const text = (fd, k) => String(fd.get(k) ?? "");

export async function register(_prev, fd) {
  const username = text(fd, "username").trim();
  const email = text(fd, "email").trim().toLowerCase();
  const password = text(fd, "password");
  const error = validateRegister({ username, email, password });
  if (error) return { error };
  const hash = await bcrypt.hash(password, 12); // A04: salted bcrypt, cost 12
  try {
    await query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)",
      [username, email, hash]
    );
  } catch (e) {
    if (e.code === "23505") return { error: "That username or email is already registered." };
    throw e;
  }
  redirect("/login?registered=1");
}

export async function login(_prev, fd) {
  const username = text(fd, "username").trim();
  const password = text(fd, "password");
  const { rows } = await query("SELECT id, password_hash FROM users WHERE username = $1", [username]);
  const user = rows[0];
  // Always run one bcrypt compare so a wrong user and a wrong password look the same.
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) return { error: "Invalid username or password." };
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

// Every task action re-checks the session and filters by the logged-in user's id (A01).
export async function addTask(fd) {
  const user = await requireUser();
  const title = text(fd, "title").trim().slice(0, 150);
  const description = text(fd, "description").trim().slice(0, 1000);
  if (title)
    await query("INSERT INTO tasks (user_id, title, description) VALUES ($1, $2, $3)", [
      user.id, title, description || null,
    ]);
  revalidatePath("/dashboard");
}

export async function setStatus(_prev, fd) {
  const user = await requireUser();
  const status = text(fd, "status");
  const id = Number.parseInt(text(fd, "id"), 10);
  if (!STATUSES.includes(status) || !Number.isInteger(id)) {
    return { error: "Invalid status." };
  }
  await query("UPDATE tasks SET status = $1 WHERE id = $2 AND user_id = $3", [status, id, user.id]);
  revalidatePath("/dashboard");
  return { saved: status, ts: Date.now() };
}

export async function deleteTask(fd) {
  const user = await requireUser();
  const id = Number.parseInt(text(fd, "id"), 10);
  if (Number.isInteger(id)) await query("DELETE FROM tasks WHERE id = $1 AND user_id = $2", [id, user.id]);
  revalidatePath("/dashboard");
}
