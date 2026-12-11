import { db, wrap, bad } from "./_db.js";

export default wrap(async (b) => {
  if (b.confirm !== "REINICIAR") throw bad("Confirmación incorrecta");
  await db().batch([
    "DELETE FROM votes2",
    "DELETE FROM turrones",
    "UPDATE config SET revealed = 0 WHERE id = 1",
  ]);
  return { ok: true };
}, "POST");
