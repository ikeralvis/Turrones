import { db, wrap, bad, PEOPLE } from "./_db.js";

export default wrap(async (b) => {
  if (!PEOPLE.includes(b.owner)) throw bad("Persona no válida");
  if (typeof b.photo !== "string" || !b.photo.startsWith("data:image/")) throw bad("Falta la foto");
  if (b.photo.length > 700_000) throw bad("Foto demasiado grande");
  const name = String(b.name || "").slice(0, 40);
  await db().execute({
    sql: `INSERT INTO turrones (owner, name, photo, updated_at) VALUES (?,?,?,datetime('now'))
          ON CONFLICT(owner) DO UPDATE SET name=excluded.name, photo=excluded.photo, updated_at=excluded.updated_at`,
    args: [b.owner, name, b.photo],
  });
  return { ok: true };
}, "POST");
