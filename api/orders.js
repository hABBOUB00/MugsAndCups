const { sql, ensureSchema } = require("./db");
const { isAdmin } = require("./auth");
module.exports = async function handler(req, res) {
 try {
  await ensureSchema();
  if(req.method==="POST"){
   const b=req.body||{}, {name,phone,area,address,payment,items}=b;
   if(![name,phone,area,address,payment].every(v=>typeof v==="string"&&v.trim())||!Array.isArray(items)||items.length<1||items.length>30)return res.status(400).json({error:"تفاصيل الطلب غير مكتملة"});
   const clean=items.map(i=>({title:String(i.title||"").slice(0,100),qty:Math.max(1,Math.min(50,Number(i.qty)||1)),price:Math.max(0,Math.min(100000,Number(i.price)||0))}));
   const total=clean.reduce((s,i)=>s+i.qty*i.price,0);
   const rows=await sql`INSERT INTO demo_orders(customer_name,phone,area,address,payment,items,total) VALUES(${name.trim().slice(0,120)},${phone.trim().slice(0,40)},${area.trim().slice(0,100)},${address.trim().slice(0,500)},${payment.trim().slice(0,100)},${JSON.stringify(clean)}::jsonb,${total}) RETURNING id,created_at,status`;
   return res.status(201).json({ok:true,demo:true,order:rows[0]});
  }
  if(req.method==="GET"){
   if(!isAdmin(req))return res.status(401).json({error:"يلزم تسجيل دخول المدير"});
   const rows=await sql`SELECT id,customer_name AS name,phone,area,address,payment,items,total,status,created_at,completed_at FROM demo_orders ORDER BY created_at DESC LIMIT 100`;
   return res.status(200).json({orders:rows,demo:true});
  }
  if(req.method==="PATCH"){
   if(!isAdmin(req))return res.status(401).json({error:"يلزم تسجيل دخول المدير"});
   const id=Number(req.query.id||(req.body&&req.body.id));
   if(!Number.isSafeInteger(id)||id<1||(req.body||{}).status!=="completed")return res.status(400).json({error:"بيانات إتمام الطلب غير صحيحة"});
   const rows=await sql`UPDATE demo_orders SET status='completed',completed_at=NOW() WHERE id=${id} RETURNING id,status,completed_at`;
   if(!rows.length)return res.status(404).json({error:"الطلب غير موجود"});
   return res.status(200).json({ok:true,order:rows[0]});
  }
  return res.status(405).json({error:"Method not allowed"});
 }catch(error){console.error("orders_api_error",error);return res.status(500).json({error:"تعذر إتمام العملية حالياً"});}
};