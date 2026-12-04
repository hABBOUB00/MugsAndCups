const { sql, ensureSchema } = require("./db");
const { isAdmin } = require("./auth");
module.exports = async function handler(req,res){
 try{
  await ensureSchema();
  if(req.method==="GET"){
   const products=await sql`SELECT id,title,price,category,emoji,tone,image_data,discount_price,discount_reason FROM store_products ORDER BY id DESC`;
   return res.status(200).json({products});
  }
  if(!isAdmin(req))return res.status(401).json({error:"يلزم تسجيل دخول المدير"});
  if(req.method==="POST"||req.method==="PUT"){
   const b=req.body||{},id=Number(b.id||req.query.id);
   const title=typeof b.title==="string"?b.title.trim().slice(0,100):"",price=Number(b.price);
   const category=typeof b.category==="string"?b.category.trim():"",emoji=typeof b.emoji==="string"?b.emoji.slice(0,8):"☕";
   const discountPrice=b.discountPrice===""||b.discountPrice==null?null:Number(b.discountPrice);
   const discountReason=typeof b.discountReason==="string"?b.discountReason.trim().slice(0,160):"";
   const imageData=typeof b.imageData==="string"?b.imageData:"";
   if(!title||!Number.isFinite(price)||price<=0||price>100000||!["أكواب","هدايا","إكسسوارات"].includes(category)||(discountPrice!==null&&(!Number.isFinite(discountPrice)||discountPrice<=0||discountPrice>=price))||(discountPrice!==null&&!discountReason))return res.status(400).json({error:"تحقق من السعر والتصنيف والخصم وسبب الخصم"});
   if(imageData&&(!/^data:image\/(png|jpeg|webp);base64,/.test(imageData)||imageData.length>1700000))return res.status(400).json({error:"الصورة غير صالحة أو حجمها كبير"});
   if(req.method==="POST"){
    const rows=await sql`INSERT INTO store_products(title,price,category,emoji,image_data,discount_price,discount_reason) VALUES(${title},${price},${category},${emoji},${imageData},${discountPrice},${discountReason}) RETURNING id,title,price,category,emoji,tone,image_data,discount_price,discount_reason`;
    return res.status(201).json({product:rows[0]});
   }
   if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:"رقم الصنف غير صحيح"});
   const rows=await sql`UPDATE store_products SET title=${title},price=${price},category=${category},emoji=${emoji},image_data=CASE WHEN ${imageData}='' THEN image_data ELSE ${imageData} END,discount_price=${discountPrice},discount_reason=${discountReason} WHERE id=${id} RETURNING id,title,price,category,emoji,tone,image_data,discount_price,discount_reason`;
   if(!rows.length)return res.status(404).json({error:"الصنف غير موجود"});
   return res.status(200).json({product:rows[0]});
  }
  if(req.method==="DELETE"){
   const id=Number(req.query.id||(req.body&&req.body.id));
   if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:"رقم الصنف غير صحيح"});
   const rows=await sql`DELETE FROM store_products WHERE id=${id} RETURNING id`;
   if(!rows.length)return res.status(404).json({error:"الصنف غير موجود"});
   return res.status(200).json({ok:true,id:rows[0].id});
  }
  return res.status(405).json({error:"Method not allowed"});
 }catch(error){console.error("products_api_error",error);return res.status(500).json({error:"تعذر تحميل أو حفظ المنتجات حالياً"});}
};