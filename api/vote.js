import { db, wrap, bad, PEOPLE, CATS, MAX } from "./_db.js";

export default wrap(async (b) => {
  if (!PEOPLE.includes(b.voter) || !PEOPLE.includes(b.target)) throw bad("Persona no válida");
  if (b.voter === b.target) throw bad("No puedes votar tu propio turrón");
  const sc = {};
  for (const c of CATS) {
    const n = b.scores && b.scores[c];
    if (!Number.isInteger(n) || n < 1 || n > MAX) throw bad("Puntuación no válida: " + c);
    sc[c] = n;
  }
  const cfg = await db().execute("SELECT revealed FROM config WHERE id = 1");
  if (Number(cfg.rows[0].revealed)) throw bad("La votación ya está cerrada");
  const t = await db().execute({ sql: "SELECT 1 FROM turrones WHERE owner = ?", args: [b.target] });
  if (!t.rows.length) throw bad("Ese turrón aún no está subido");
  await db().execute({
    sql: `INSERT INTO votes2 (voter,target,scores,updated_at) VALUES (?,?,?,datetime('now'))
          ON CONFLICT(voter,target) DO UPDATE SET scores=excluded.scores, updated_at=excluded.updated_at`,
    args: [b.voter, b.target, JSON.stringify(sc)],
  });
  return { ok: true };
}, "POST");
