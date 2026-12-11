const { sql, isPostgres } = require("./db");

(async () => {
  try {
    if (isPostgres) {
      const result = await sql`SELECT version() AS v, current_database() AS db`;
      console.log("Neon Postgres connected:", result[0].db, "|", result[0].v);
    } else {
      const result = await sql`SELECT sqlite_version() AS v`;
      console.log("SQLite dev mode connected:", result[0].v);
    }
    process.exit(0);
  } catch (e) {
    console.error("DB ERROR:", e.message);
    process.exit(1);
  }
})();
