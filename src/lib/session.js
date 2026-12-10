import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, createHash } from "node:crypto";
import { query } from "./db";

const COOKIE = "tv_session";
const TTL_MS = 2 * 60 * 60 * 1000; // sessions last 2 hours
// Only a SHA-256 of the token is stored, so a leaked database cannot be used to hijack sessions.
const sha = (t) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId) {
  const token = randomBytes(32).toString("hex"); // new random token on every login (A07)
  const expires = new Date(Date.now() + TTL_MS);
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query(
    "INSERT INTO sessions (session_id, user_id, expires_at) VALUES ($1, $2, $3)",
    [sha(token), userId, expires]
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires,
  });
}

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const { rows } = await query(
    `SELECT u.id, u.username, u.email FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.session_id = $1 AND s.expires_at > now()`,
    [sha(token)]
  );
  return rows[0] ?? null;
}

// A01: reusable check. Call it first in any protected page or action, before any output.
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

// A07: logout deletes the server-side session row and clears the cookie.
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE session_id = $1", [sha(token)]);
  jar.delete(COOKIE);
}
