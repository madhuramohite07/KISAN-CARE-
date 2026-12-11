const { initSchema } = require("./schema");
const { ping } = require("./db");

(async () => {
  try {
    const status = await ping();
    console.log("Database connected:", status.client);
    await initSchema();
    console.log("All Kisan Care tables are ready in", status.client);
    process.exit(0);
  } catch (e) {
    console.error("SETUP ERROR:", e.message);
    process.exit(1);
  }
})();
