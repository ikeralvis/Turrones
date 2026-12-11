import { db, wrap, bad, NEEDED } from "./_db.js";

export default wrap(async () => {
  const n = await db().execute("SELECT COUNT(*) AS n FROM votes2");
  if (Number(n.rows[0].n) < NEEDED) throw bad("Aún faltan votos para revelar");
  await db().execute("UPDATE config SET revealed = 1 WHERE id = 1");
  return { ok: true };
}, "POST");
