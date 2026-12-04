const crypto = require("node:crypto");
const { tokenFor } = require("./auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { email, password } = req.body || {};
  const expectedEmail = process.env.ADMIN_EMAIL || "";
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  const emailOk = typeof email === "string" && email.toLowerCase() === expectedEmail.toLowerCase();
  const supplied = Buffer.from(typeof password === "string" ? password : "");
  const expected = Buffer.from(expectedPassword);
  const passwordOk = supplied.length === expected.length && expected.length > 0 && crypto.timingSafeEqual(supplied, expected);
  if (!emailOk || !passwordOk) return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  const token = tokenFor(expectedEmail, expires);
  res.setHeader("Set-Cookie", `mc_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`);
  return res.status(200).json({ ok: true, email: expectedEmail });
};
