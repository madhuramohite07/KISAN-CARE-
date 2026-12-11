const { exec, all, isPostgres } = require("./db");

/* Older local SQLite databases predate several columns. Add only what is
   missing so an existing DB upgrades in place without losing farmer data. */
async function repairSqliteColumns() {
  if (isPostgres) return;
  const required = {
    users: {
      email: "TEXT",
      password_hash: "TEXT NOT NULL DEFAULT ''",
      role: "TEXT NOT NULL DEFAULT 'farmer'",
      village: "TEXT NOT NULL DEFAULT ''",
      state: "TEXT NOT NULL DEFAULT ''",
      location: "TEXT NOT NULL DEFAULT 'nashik'",
      language: "TEXT NOT NULL DEFAULT 'en'",
      settings_json: "TEXT NOT NULL DEFAULT '{}'",
      created_at: "TEXT NOT NULL DEFAULT (datetime('now'))",
      legal_notice_version: "TEXT",
      legal_notice_accepted_at: "TEXT",
      adult_confirmation_at: "TEXT",
      token_version: "INTEGER NOT NULL DEFAULT 1",
    },
    scan_history: {
      crop: "TEXT NOT NULL DEFAULT ''",
      scientific: "TEXT NOT NULL DEFAULT ''",
      severity: "TEXT NOT NULL DEFAULT 'medium'",
      diagnosis_json: "TEXT NOT NULL DEFAULT '{}'",
    },
    community_posts: {
      public_post_acknowledged_at: "TEXT",
    },
    crops: {
      variety: "TEXT NOT NULL DEFAULT ''",
      field_name: "TEXT NOT NULL DEFAULT 'Main Field'",
      area_unit: "TEXT NOT NULL DEFAULT 'acre'",
      sowing_date: "TEXT NOT NULL DEFAULT (date('now'))",
      expected_harvest_date: "TEXT",
      irrigation_type: "TEXT NOT NULL DEFAULT 'Drip'",
      stage: "TEXT NOT NULL DEFAULT 'Seedling'",
      health_score: "INTEGER NOT NULL DEFAULT 88",
      status: "TEXT NOT NULL DEFAULT 'Healthy'",
      notes: "TEXT NOT NULL DEFAULT ''",
      updated_at: "TEXT NOT NULL DEFAULT (datetime('now'))",
    },
    crop_tasks: {
      crop_id: "TEXT",
      crop_name: "TEXT NOT NULL DEFAULT 'General'",
      task_type: "TEXT NOT NULL DEFAULT 'Watering'",
      due_date: "TEXT NOT NULL DEFAULT (date('now'))",
      priority: "TEXT NOT NULL DEFAULT 'Medium'",
      repeat_freq: "TEXT NOT NULL DEFAULT 'One-time'",
      done: "INTEGER NOT NULL DEFAULT 0",
    },
    expenses: {
      crop_id: "TEXT",
      crop_name: "TEXT NOT NULL DEFAULT ''",
      category: "TEXT NOT NULL DEFAULT 'Seeds'",
      item_name: "TEXT NOT NULL DEFAULT ''",
      quantity: "TEXT NOT NULL DEFAULT ''",
      amount: "REAL NOT NULL DEFAULT 0",
      vendor: "TEXT NOT NULL DEFAULT ''",
      expense_date: "TEXT NOT NULL DEFAULT (date('now'))",
      notes: "TEXT NOT NULL DEFAULT ''",
    },
    notifications: {
      category: "TEXT NOT NULL DEFAULT 'system'",
      severity: "TEXT NOT NULL DEFAULT 'info'",
      title_en: "TEXT NOT NULL DEFAULT ''",
      title_hi: "TEXT NOT NULL DEFAULT ''",
      body_en: "TEXT NOT NULL DEFAULT ''",
      body_hi: "TEXT NOT NULL DEFAULT ''",
      time_en: "TEXT NOT NULL DEFAULT 'Just now'",
      time_hi: "TEXT NOT NULL DEFAULT 'अभी'",
      group_tag: "TEXT NOT NULL DEFAULT 'today'",
      action_label_en: "TEXT",
      action_label_hi: "TEXT",
      action_to: "TEXT",
      read: "INTEGER NOT NULL DEFAULT 0",
      removed: "INTEGER NOT NULL DEFAULT 0",
    },
    mandi_prices: {
      crop: "TEXT NOT NULL DEFAULT ''",
      category: "TEXT NOT NULL DEFAULT 'Vegetables'",
      market: "TEXT NOT NULL DEFAULT ''",
      state: "TEXT NOT NULL DEFAULT 'Maharashtra'",
      price_per_quintal: "REAL NOT NULL DEFAULT 0",
      change_percent: "REAL NOT NULL DEFAULT 0",
      is_up: "INTEGER NOT NULL DEFAULT 1",
      best_mandi: "TEXT NOT NULL DEFAULT ''",
      best_price: "REAL NOT NULL DEFAULT 0",
      history_json: "TEXT NOT NULL DEFAULT '[]'",
      source: "TEXT NOT NULL DEFAULT 'APMC'",
      last_updated: "TEXT NOT NULL DEFAULT (datetime('now'))",
    },
  };

  for (const [table, columns] of Object.entries(required)) {
    let existing = [];
    try {
      existing = (await all(`PRAGMA table_info(${table})`)).map((r) => r.name);
    } catch {
      continue; // table will be created below
    }
    for (const [name, definition] of Object.entries(columns)) {
      if (!existing.includes(name)) {
        try {
          await exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
        } catch {
          /* ignore unsupported duplicates */
        }
      }
    }
  }
}

async function initSchema() {
  await exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'farmer',
      village TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT 'nashik',
      language TEXT NOT NULL DEFAULT 'en',
      settings_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      legal_notice_version TEXT,
      legal_notice_accepted_at TEXT,
      adult_confirmation_at TEXT,
      token_version INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS crops (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      variety TEXT NOT NULL DEFAULT '',
      field_name TEXT NOT NULL DEFAULT 'Main Field',
      area REAL NOT NULL DEFAULT 1,
      area_unit TEXT NOT NULL DEFAULT 'acre',
      sowing_date TEXT NOT NULL,
      expected_harvest_date TEXT,
      irrigation_type TEXT NOT NULL DEFAULT 'Drip',
      stage TEXT NOT NULL DEFAULT 'Vegetative',
      health_score INTEGER NOT NULL DEFAULT 85,
      status TEXT NOT NULL DEFAULT 'Healthy',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crop_tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      crop_id TEXT,
      crop_name TEXT NOT NULL,
      title TEXT NOT NULL,
      task_type TEXT NOT NULL DEFAULT 'Watering',
      due_date TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      repeat_freq TEXT NOT NULL DEFAULT 'One-time',
      done INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      crop_id TEXT,
      crop_name TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      quantity TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL,
      vendor TEXT NOT NULL DEFAULT '',
      expense_date TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_hi TEXT NOT NULL,
      body_en TEXT NOT NULL,
      body_hi TEXT NOT NULL,
      time_en TEXT NOT NULL,
      time_hi TEXT NOT NULL,
      group_tag TEXT NOT NULL DEFAULT 'today',
      action_label_en TEXT,
      action_label_hi TEXT,
      action_to TEXT,
      read INTEGER NOT NULL DEFAULT 0,
      removed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scan_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      crop TEXT NOT NULL,
      disease_en TEXT NOT NULL,
      disease_hi TEXT NOT NULL,
      scientific TEXT NOT NULL DEFAULT '',
      severity TEXT NOT NULL DEFAULT 'medium',
      confidence INTEGER NOT NULL DEFAULT 0,
      diagnosis_json TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS soil_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plot_name TEXT NOT NULL,
      ph REAL NOT NULL,
      nitrogen REAL NOT NULL,
      phosphorus REAL NOT NULL,
      potassium REAL NOT NULL,
      moisture REAL NOT NULL DEFAULT 40,
      health_score INTEGER NOT NULL DEFAULT 75,
      status TEXT NOT NULL,
      verdict TEXT NOT NULL,
      recommendations_json TEXT NOT NULL,
      report_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS soil_bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      farmer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      village TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      lab_type TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Requested',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_location TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      likes_count INTEGER NOT NULL DEFAULT 0,
      comments_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      public_post_acknowledged_at TEXT
    );

    CREATE TABLE IF NOT EXISTS community_likes (
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS community_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mandi_prices (
      id TEXT PRIMARY KEY,
      crop TEXT NOT NULL,
      category TEXT NOT NULL,
      market TEXT NOT NULL,
      state TEXT NOT NULL,
      price_per_quintal REAL NOT NULL,
      change_percent REAL NOT NULL,
      is_up INTEGER NOT NULL DEFAULT 1,
      best_mandi TEXT,
      best_price REAL,
      history_json TEXT NOT NULL DEFAULT '[]',
      source TEXT NOT NULL DEFAULT 'APMC',
      last_updated TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weather_cache (
      cache_key TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      fetched_at BIGINT NOT NULL
    );
  `);
  if (isPostgres) {
    await exec(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS legal_notice_version TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS legal_notice_accepted_at TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS adult_confirmation_at TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1;
      ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS public_post_acknowledged_at TEXT;
    `);
  }
  await repairSqliteColumns();
}

module.exports = { initSchema };
