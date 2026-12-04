const { neon } = require("@neondatabase/serverless");

const sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);

async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS demo_orders (
      id BIGSERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      payment TEXT NOT NULL,
      items JSONB NOT NULL,
      total NUMERIC(10,2) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS store_products (
      id BIGSERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      price NUMERIC(10,2) NOT NULL,
      category TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '☕',
      tone TEXT NOT NULL DEFAULT '#eee8de',
      image_data TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  const existing = await sql`SELECT COUNT(*)::int AS count FROM store_products`;
  if (Number(existing[0].count) === 0) {
    const starter = [
      ["كوب صباح الخير",45,"أكواب","☕","#eee1d2"],
      ["كوب القلب الدافي",55,"أكواب","🤎","#eadbd3"],
      ["هدية لحظات حلوة",85,"هدايا","🎁","#e6e8dc"],
      ["كوب الورد",50,"أكواب","🌷","#f0e0df"],
      ["طقم قهوة صغير",95,"هدايا","🫖","#e7e2d4"],
      ["ملعقة قهوة",18,"إكسسوارات","🥄","#e8e5dc"],
      ["كوب اللمة",48,"أكواب","🍵","#dfe7dc"],
      ["كرت إهداء",12,"إكسسوارات","💌","#f1e2d8"]
    ];
    for (const p of starter) {
      await sql`INSERT INTO store_products (title,price,category,emoji,tone) VALUES (${p[0]},${p[1]},${p[2]},${p[3]},${p[4]})`;
    }
  }
}

module.exports = { sql, ensureSchema };
