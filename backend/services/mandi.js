const crypto = require("crypto");
const { all, run } = require("../db");

const BASELINE_MANDI = [
  { crop: "Onion (Nashik Red)", category: "Vegetables", market: "Lasalgaon Mandi, Nashik", state: "Maharashtra", price: 1540, change: -2.3, bestMandi: "Pune Market Yard", bestPrice: 1680, history: [1650, 1620, 1600, 1580, 1560, 1530, 1540] },
  { crop: "Soybean (Yellow)", category: "Pulses", market: "Latur Mandi", state: "Maharashtra", price: 4620, change: 3.4, bestMandi: "Latur Mandi", bestPrice: 4620, history: [4400, 4420, 4480, 4510, 4550, 4590, 4620] },
  { crop: "Tur / Arhar (Red)", category: "Pulses", market: "Solapur APMC", state: "Maharashtra", price: 9850, change: 1.8, bestMandi: "Gulbarga Mandi", bestPrice: 10100, history: [9500, 9550, 9600, 9680, 9720, 9800, 9850] },
  { crop: "Cotton (Medium Staple)", category: "Cash Crops", market: "Jalna Mandi", state: "Maharashtra", price: 7420, change: 0.9, bestMandi: "Jalna Mandi", bestPrice: 7420, history: [7300, 7310, 7340, 7360, 7380, 7400, 7420] },
  { crop: "Wheat (Sharbati)", category: "Grains", market: "Pune APMC (Gultekdi)", state: "Maharashtra", price: 2880, change: 1.2, bestMandi: "Kalyan Mandi", bestPrice: 2950, history: [2800, 2810, 2830, 2840, 2860, 2870, 2880] },
  { crop: "Tomato (Hybrid)", category: "Vegetables", market: "Narayangaon Mandi, Pune", state: "Maharashtra", price: 1250, change: -4.1, bestMandi: "Vashi APMC, Mumbai", bestPrice: 1480, history: [1420, 1380, 1340, 1310, 1290, 1260, 1250] },
  { crop: "Jowar (Maldandi)", category: "Grains", market: "Solapur Mandi", state: "Maharashtra", price: 3850, change: 2.1, bestMandi: "Solapur Mandi", bestPrice: 3850, history: [3700, 3720, 3750, 3790, 3810, 3830, 3850] },
  { crop: "Chana / Chickpea", category: "Pulses", market: "Latur Mandi", state: "Maharashtra", price: 5920, change: 1.5, bestMandi: "Akola APMC", bestPrice: 6050, history: [5780, 5800, 5830, 5860, 5890, 5900, 5920] },
  { crop: "Maize (Feed Quality)", category: "Grains", market: "Nashik Mandi", state: "Maharashtra", price: 2240, change: -0.8, bestMandi: "Baramati APMC", bestPrice: 2310, history: [2280, 2270, 2260, 2250, 2245, 2240, 2240] },
  { crop: "Ginger (Fresh Green)", category: "Vegetables", market: "Satara Mandi", state: "Maharashtra", price: 6800, change: 5.2, bestMandi: "Satara Mandi", bestPrice: 6800, history: [6200, 6300, 6450, 6500, 6650, 6720, 6800] },
  { crop: "Garlic (Local White)", category: "Vegetables", market: "Pune APMC", state: "Maharashtra", price: 11200, change: 2.8, bestMandi: "Indore Mandi", bestPrice: 11800, history: [10500, 10700, 10850, 10950, 11000, 11100, 11200] },
  { crop: "Groundnut (Pod)", category: "Cash Crops", market: "Kolhapur Mandi", state: "Maharashtra", price: 6450, change: 1.1, bestMandi: "Sangli Mandi", bestPrice: 6580, history: [6320, 6350, 6380, 6400, 6420, 6440, 6450] },
  { crop: "Sugarcane (Factory Gate)", category: "Cash Crops", market: "Kolhapur Sugar Belt", state: "Maharashtra", price: 3350, change: 0.5, bestMandi: "Kolhapur Sugar Belt", bestPrice: 3350, history: [3320, 3320, 3330, 3340, 3340, 3350, 3350] },
  { crop: "Green Chilli (G4)", category: "Vegetables", market: "Nashik APMC", state: "Maharashtra", price: 3600, change: -3.5, bestMandi: "Pune Market Yard", bestPrice: 3900, history: [3900, 3850, 3800, 3750, 3700, 3650, 3600] },
  { crop: "Bajra / Pearl Millet", category: "Grains", market: "Dhule APMC", state: "Maharashtra", price: 2450, change: 1.6, bestMandi: "Dhule APMC", bestPrice: 2450, history: [2380, 2390, 2400, 2420, 2430, 2440, 2450] },
];

function inferCategory(commodity) {
  const c = (commodity || "").toLowerCase();
  if (/onion|tomato|potato|brinjal|cabbage|cauliflower|chilli|ginger|garlic|okra|peas|vegetable/.test(c)) return "Vegetables";
  if (/wheat|rice|paddy|maize|jowar|bajra|barley|millet/.test(c)) return "Grains";
  if (/soybean|tur|arhar|chana|moong|urad|gram|lentil|pulses/.test(c)) return "Pulses";
  return "Cash Crops";
}

async function syncFromDataGovIfConfigured() {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey) return false;
  try {
    const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(apiKey)}&format=json&limit=25`;
    const r = await fetch(url);
    if (!r.ok) return false;
    const json = await r.json();
    const records = Array.isArray(json.records) ? json.records : [];
    if (!records.length) return false;

    const now = new Date().toISOString();
    await run("DELETE FROM mandi_prices WHERE source = $1", ["AGMARKNET"]);
    for (const rec of records) {
      const price = Number(rec.modal_price || rec.max_price || rec.min_price || 0);
      if (!price) continue;
      const minP = Number(rec.min_price || price);
      const maxP = Number(rec.max_price || price);
      const change = minP > 0 ? Math.round(((price - minP) / minP) * 1000) / 10 : 0;
      await run(
        `INSERT INTO mandi_prices (id, crop, category, market, state, price_per_quintal, change_percent, is_up, best_mandi, best_price, history_json, source, last_updated, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          crypto.randomUUID(),
          `${rec.commodity}${rec.variety ? ` (${rec.variety})` : ""}`,
          inferCategory(rec.commodity),
          `${rec.market}, ${rec.district}`,
          rec.state || "India",
          price,
          change,
          change >= 0 ? 1 : 0,
          `${rec.market}, ${rec.district}`,
          maxP,
          JSON.stringify([minP, Math.round((minP + price) / 2), price, maxP]),
          "AGMARKNET",
          now,
          now,
        ]
      );
    }
    return true;
  } catch {
    return false;
  }
}

async function getMandiPrices() {
  const existing = await all("SELECT * FROM mandi_prices ORDER BY created_at DESC LIMIT 60");
  if (existing.length === 0) {
    const synced = await syncFromDataGovIfConfigured();
    if (!synced) {
      const now = new Date().toISOString();
      for (const item of BASELINE_MANDI) {
        await run(
          `INSERT INTO mandi_prices (id, crop, category, market, state, price_per_quintal, change_percent, is_up, best_mandi, best_price, history_json, source, last_updated, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            crypto.randomUUID(),
            item.crop,
            item.category,
            item.market,
            item.state,
            item.price,
            item.change,
            item.change >= 0 ? 1 : 0,
            item.bestMandi,
            item.bestPrice,
            JSON.stringify(item.history),
            "APMC Reference",
            now,
            now,
          ]
        );
      }
    }
  }

  const rows = await all("SELECT * FROM mandi_prices ORDER BY created_at DESC LIMIT 60");
  return rows.map((r) => ({
    id: r.id,
    crop: r.crop,
    category: r.category,
    market: r.market,
    state: r.state,
    pricePerQuintal: Number(r.price_per_quintal),
    change: Number(r.change_percent),
    isUp: Boolean(r.is_up),
    bestMandi: r.best_mandi || r.market,
    bestPrice: Number(r.best_price || r.price_per_quintal),
    history7Days: (() => {
      try {
        return JSON.parse(r.history_json || "[]");
      } catch {
        return [Number(r.price_per_quintal)];
      }
    })(),
    source: r.source,
    lastUpdated: r.last_updated,
  }));
}

module.exports = { getMandiPrices, syncFromDataGovIfConfigured };
