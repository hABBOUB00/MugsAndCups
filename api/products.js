const { sql, ensureSchema } = require("./db");
const { isAdmin } = require("./auth");

module.exports = async function handler(req, res) {
  try {
    await ensureSchema();
    if (req.method === "GET") {
      const products = await sql`SELECT id, title, price, category, emoji, tone, image_data FROM store_products ORDER BY id DESC`;
      return res.status(200).json({ products });
    }
    if (req.method === "POST") {
      if (!isAdmin(req)) return res.status(401).json({ error: "يلزم تسجيل دخول المدير" });
      const body = req.body || {};
      const title = typeof body.title === "string" ? body.title.trim().slice(0,100) : "";
      const price = Number(body.price);
      const category = typeof body.category === "string" ? body.category.trim() : "";
      const emoji = typeof body.emoji === "string" ? body.emoji.slice(0,8) : "☕";
      const imageData = typeof body.imageData === "string" ? body.imageData : "";
      if (!title || !Number.isFinite(price) || price <= 0 || price > 100000 || !["أكواب","هدايا","إكسسوارات"].includes(category)) {
        return res.status(400).json({ error: "بيانات المنتج غير مكتملة أو غير صحيحة" });
      }
      if (imageData && (!/^data:image\/(png|jpeg|webp);base64,/.test(imageData) || imageData.length > 1700000)) {
        return res.status(400).json({ error: "الصورة غير صالحة أو حجمها كبير" });
      }
      const rows = await sql`INSERT INTO store_products (title,price,category,emoji,image_data) VALUES (${title},${price},${category},${emoji},${imageData}) RETURNING id,title,price,category,emoji,tone,image_data`;
      return res.status(201).json({ product: rows[0] });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("products_api_error", error);
    return res.status(500).json({ error: "تعذر تحميل أو حفظ المنتجات حالياً" });
  }
};
