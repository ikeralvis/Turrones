import { db, wrap, bad, PEOPLE, CATS } from "./_db.js";

export default wrap(async (b) => {
  if (!PEOPLE.includes(b.voter) || !PEOPLE.includes(b.target)) throw bad("Persona no válida");
  if (b.voter === b.target) throw bad("No puedes votar tu propio turrón");
  for (const c of CATS) {
    const n = b[c];
    if (!Number.isInteger(n) || n < 1 || n > 5) throw bad("Puntuación no válida: " + c);
  }
  const cfg = await db().execute("SELECT revealed FROM config WHERE id = 1");
  if (Number(cfg.rows[0].revealed)) throw bad("La votación ya está cerrada");
  const t = await db().execute({ sql: "SELECT 1 FROM turrones WHERE owner = ?", args: [b.target] });
  if (!t.rows.length) throw bad("Ese turrón aún no está subido");
  await db().execute({
    sql: `INSERT INTO votes (voter,target,sabor,originalidad,crujintuz,presentacion,navidad,updated_at)
          VALUES (?,?,?,?,?,?,?,datetime('now'))
          ON CONFLICT(voter,target) DO UPDATE SET sabor=excluded.sabor, originalidad=excluded.originalidad,
            crujintuz=excluded.crujintuz, presentacion=excluded.presentacion, navidad=excluded.navidad,
            updated_at=excluded.updated_at`,
    args: [b.voter, b.target, ...CATS.map((c) => b[c])],
  });
  return { ok: true };
}, "POST");
