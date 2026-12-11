import { createClient } from "@libsql/client";

export const PEOPLE = ["iker", "mikel", "lierni", "maider"];
export const CATS = ["sabor","originalidad","crujintuz","textura","relleno","dulzor","presentacion","vistoso","navidad","repetir"];
export const MAX = 10;
export const NEEDED = PEOPLE.length * (PEOPLE.length - 1);

let client, ready;
export function db() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}

export function init() {
  if (!ready) {
    ready = db().batch([
      `CREATE TABLE IF NOT EXISTS turrones (
         owner TEXT PRIMARY KEY, name TEXT, photo TEXT, updated_at TEXT)`,
      `DROP TABLE IF EXISTS votes`,
      `CREATE TABLE IF NOT EXISTS votes2 (
         voter TEXT NOT NULL, target TEXT NOT NULL, scores TEXT NOT NULL, updated_at TEXT,
         PRIMARY KEY (voter, target))`,
      `CREATE TABLE IF NOT EXISTS config (id INT PRIMARY KEY, revealed INT NOT NULL DEFAULT 0)`,
      `INSERT OR IGNORE INTO config (id, revealed) VALUES (1, 0)`,
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export function wrap(fn, method) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== method) return res.status(405).json({ error: "Método no permitido" });
    try {
      await init();
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const out = await fn(body);
      res.status(200).json(out);
    } catch (e) {
      const code = e.status || 500;
      res.status(code).json({ error: e.status ? e.message : "Error del servidor: " + e.message });
    }
  };
}

export const bad = (m) => Object.assign(new Error(m), { status: 400 });
