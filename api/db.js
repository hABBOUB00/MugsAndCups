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
}

module.exports = { sql, ensureSchema };
