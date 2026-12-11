import { db, wrap } from "./_db.js";

export default wrap(async () => {
  const [t, v, c] = await db().batch([
    "SELECT owner, name, photo, updated_at FROM turrones",
    "SELECT * FROM votes",
    "SELECT revealed FROM config WHERE id = 1",
  ]);
  return {
    turrones: t.rows.map((r) => ({ ...r })),
    votes: v.rows.map((r) => ({ ...r })),
    revealed: !!(c.rows[0] && Number(c.rows[0].revealed)),
  };
}, "GET");
