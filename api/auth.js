const crypto = require("node:crypto");

function sign(value) {
  return crypto.createHmac("sha256", process.env.SESSION_SECRET).update(value).digest("base64url");
}
function tokenFor(email, expires) {
  const payload = `${email}.${expires}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}
function isAdmin(req) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|; )mc_admin=([^;]+)/);
  if (!match || !process.env.SESSION_SECRET) return false;
  try {
    const [encoded, signature] = match[1].split(".");
    const payload = Buffer.from(encoded, "base64url").toString();
    const expected = sign(payload);
    const a = Buffer.from(signature || "");
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    const separator = payload.lastIndexOf(".");
    if (separator < 1) return false;
    const email = payload.slice(0, separator);
    const expires = payload.slice(separator + 1);
    return email === process.env.ADMIN_EMAIL && Number(expires) > Date.now();
  } catch { return false; }
}
module.exports = { tokenFor, isAdmin };
