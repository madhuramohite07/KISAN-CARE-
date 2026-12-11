const path = require("path");
const dns = require("dns").promises;
const { Pool } = require("pg");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const DB_MODE = (process.env.DB_MODE || "postgres").toLowerCase();
const isSqliteDev = DB_MODE === "sqlite";

let pool = null;
let poolReady = null;
let sqliteDb = null;

function openSqliteDatabase(dbPath) {
  try {
    const Database = require("better-sqlite3");
    const db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    return db;
  } catch {
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL;");
    return db;
  }
}

function toSqliteParams(params) {
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === "boolean") return p ? 1 : 0;
    return p;
  });
}

if (isSqliteDev) {
  const dbPath = process.env.SQLITE_PATH || path.join(__dirname, "kisan_care.db");
  sqliteDb = openSqliteDatabase(dbPath);
} else {
  const connectionString = process.env.DATABASE_URL || process.env.NEON_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error("DATABASE_URL (or NEON_CONNECTION_STRING) is required for Neon Postgres connection");
  }

  /* Some sandboxed/corporate DNS servers cannot resolve Neon's compute
     endpoints. If the system resolver fails, ask public DNS servers and
     connect by IP while keeping TLS SNI on the original hostname. */
  async function resolveNeonHost(host) {
    try {
      await dns.lookup(host);
      return host; // system DNS works — use hostname normally
    } catch {
      /* try public resolvers */
    }
    for (const server of ["8.8.8.8", "1.1.1.1", "4.4.4.4"]) {
      try {
        dns.setServers([server]);
        const addresses = await dns.resolve4(host);
        if (addresses && addresses.length) return addresses[0];
      } catch {
        /* next resolver */
      }
    }
    return host; // let pg surface the original error
  }

  poolReady = (async () => {
    const parsed = new URL(connectionString);
    const host = parsed.hostname;
    const resolved = await resolveNeonHost(host);

    /* Build an explicit config so pg does not override our TLS servername
       with the sslmode from the connection string. */
    pool = new Pool({
      host: resolved,
      port: Number(parsed.port) || 5432,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
      ssl: { rejectUnauthorized: true, servername: host },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
    return pool;
  })();
}

function toSqliteSql(text) {
  return text.replace(/\$\d+/g, "?");
}

async function getPool() {
  if (pool) return pool;
  if (poolReady) return poolReady;
  throw new Error("Database is not configured");
}

async function all(text, params = []) {
  if (isSqliteDev) {
    return sqliteDb.prepare(toSqliteSql(text)).all(...toSqliteParams(params));
  }
  const activePool = await getPool();
  const res = await activePool.query(text, params);
  return res.rows;
}

async function one(text, params = []) {
  const rows = await all(text, params);
  return rows[0] || null;
}

async function run(text, params = []) {
  if (isSqliteDev) {
    return sqliteDb.prepare(toSqliteSql(text)).run(...toSqliteParams(params));
  }
  const activePool = await getPool();
  return activePool.query(text, params);
}

async function exec(ddl) {
  if (isSqliteDev) {
    return sqliteDb.exec(ddl);
  }
  const activePool = await getPool();
  return activePool.query(ddl);
}

/**
 * Tagged-template helper compatible with `sql\`SELECT ...\`` (used by test-db.js).
 */
async function sql(strings, ...values) {
  let text = "";
  for (let i = 0; i < strings.length; i++) {
    text += strings[i];
    if (i < values.length) text += `$${i + 1}`;
  }
  return all(text, values);
}

async function ping() {
  if (isSqliteDev) {
    return { ok: true, client: "sqlite" };
  }
  const activePool = await getPool();
  const r = await activePool.query("SELECT 1 AS ok");
  return { ok: r.rows[0]?.ok === 1, client: "postgres" };
}

module.exports = {
  isPostgres: !isSqliteDev,
  get pool() {
    return pool;
  },
  all,
  one,
  run,
  exec,
  sql,
  ping,
};
