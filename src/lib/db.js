import pg from "pg";

// One shared pool; settings come from environment variables (.env), never from code.
const g = globalThis;
export const pool =
  g.__tvPool ??
  new pg.Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 5,
  });
g.__tvPool = pool;

// Every query uses $1, $2 placeholders: values are never joined into the SQL text (A05).
export const query = (text, params) => pool.query(text, params);
