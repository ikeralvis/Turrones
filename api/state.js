import { db, wrap } from "./_db.js";

export default wrap(async () => {
  const [t, v, c] = await db().batch([
    "SELECT owner, name, photo, updated_at FROM turrones",
    "SELECT voter, target, scores FROM votes2",
    "SELECT revealed FROM config WHERE id = 1",
  ]);
  return {
    turrones: t.rows.map((r) => ({ ...r })),
    votes: v.rows.map((r) => ({ voter: r.voter, target: r.target, scores: JSON.parse(r.scores) })),
    revealed: !!(c.rows[0] && Number(c.rows[0].revealed)),
  };
}, "GET");
