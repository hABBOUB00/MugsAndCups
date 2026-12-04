const starterProducts=[
 {id:1,title:"كوب صباح الخير",price:45,category:"أكواب",emoji:"☕",tone:"#eee1d2"},
 {id:2,title:"كوب القلب الدافي",price:55,category:"أكواب",emoji:"🤎",tone:"#eadbd3"},
 {id:3,title:"هدية لحظات حلوة",price:85,category:"هدايا",emoji:"🎁",tone:"#e6e8dc"},
 {id:4,title:"كوب الورد",price:50,category:"أكواب",emoji:"🌷",tone:"#f0e0df"},
 {id:5,title:"طقم قهوة صغير",price:95,category:"هدايا",emoji:"🫖",tone:"#e7e2d4"},
 {id:6,title:"ملعقة قهوة",price:18,category:"إكسسوارات",emoji:"🥄",tone:"#e8e5dc"},
 {id:7,title:"كوب اللمة",price:48,category:"أكواب",emoji:"🍵",tone:"#dfe7dc"},
 {id:8,title:"كرت إهداء",price:12,category:"إكسسوارات",emoji:"💌",tone:"#f1e2d8"}
];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let products=read("mc-products",starterProducts),cart=read("mc-cart",[]),orders=read("mc-orders",[]);
const $=s=>document.querySelector(s),money=n=>"₪"+Number(n).toFixed(0);
const save=()=>{localStorage.setItem("mc-products",JSON.stringify(products));localStorage.setItem("mc-cart",JSON.stringify(cart));localStorage.setItem("mc-orders",JSON.stringify(orders))};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function renderProducts(category="الكل"){const list=category==="الكل"?products:products.filter(p=>p.category===category);$("#product-grid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-art" style="background:${p.tone||"#eee8de"}"><span class="emoji">${p.emoji||"☕"}</span></div><div class="product-info"><small>${p.category}</small><h3>${escapeHTML(p.title)}</h3><div class="product-bottom"><strong>${money(p.price)}</strong><button class="add-button" data-add="${p.id}" aria-label="أضف ${escapeHTML(p.title)} إلى السلة">+</button></div></div></article>`).join(""):'<div class="empty-state">ما في منتجات بهالتصنيف حالياً 🌿</div>'}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderCart(){const count=cart.reduce((s,i)=>s+i.qty,0);$("#cart-count").textContent=count;$("#cart-total").textContent=money(cart.reduce((s,i)=>s+i.price*i.qty,0));$("#cart-items").innerHTML=cart.length?cart.map(i=>`<div class="cart-line"><span class="emoji">${i.emoji}</span><div><strong>${escapeHTML(i.title)}</strong><small>${money(i.price)} × ${i.qty}</small></div><div class="qty-controls"><button data-qty="${i.id}" data-delta="-1">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-delta="1">+</button></div></div>`).join(""):'<div class="empty-state">سلّتك لسه فاضية… اختار كوبك المفضّل ☕</div>'}
function showOverlay(id){$("#"+id+"-overlay").classList.add("open");$("#"+id+"-overlay").setAttribute("aria-hidden","false")}
function closeOverlay(id){$("#"+id+"-overlay").classList.remove("open");$("#"+id+"-overlay").setAttribute("aria-hidden","true")}
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");if(add){const p=products.find(x=>x.id===Number(add.dataset.add));if(p){const found=cart.find(x=>x.id===p.id);found?found.qty++:cart.push({...p,qty:1});save();renderCart();toast("انضاف على سلّتك 🤎")}}
 const qty=e.target.closest("[data-qty]");if(qty){const item=cart.find(x=>x.id===Number(qty.dataset.qty));if(item){item.qty+=Number(qty.dataset.delta);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);save();renderCart()}}
 const cat=e.target.closest("[data-category]");if(cat){document.querySelectorAll(".category").forEach(x=>x.classList.remove("active"));cat.classList.add("active");renderProducts(cat.dataset.category)}
 const close=e.target.closest("[data-close]");if(close)closeOverlay(close.dataset.close);
 if(e.target.classList.contains("overlay")){["cart","checkout","admin"].forEach(closeOverlay)}
});
$("#cart-open").addEventListener("click",()=>{renderCart();showOverlay("cart")});
$("#admin-open").addEventListener("click",()=>{showOverlay("admin")});
$("#checkout-open").addEventListener("click",()=>{if(!cart.length){toast("سلّتك فاضية حالياً");return}closeOverlay("cart");showOverlay("checkout")});
$("#checkout-form").addEventListener("submit",async e=>{e.preventDefault();if(!cart.length)return;const data=Object.fromEntries(new FormData(e.currentTarget));const payload={...data,items:cart.map(i=>({title:i.title,qty:i.qty,price:i.price}))};try{const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok)throw new Error(result.error||"تعذر حفظ الطلب");orders.unshift({id:result.order.id,...data,items:payload.items,total:cart.reduce((s,i)=>s+i.price*i.qty,0),created:new Date().toLocaleString("ar-PS")});cart=[];save();renderCart();e.currentTarget.reset();closeOverlay("checkout");toast("وصل طلبك التجريبي بنجاح 🌷")}catch(err){toast(err.message||"تعذر الاتصال. جرّب مرة ثانية")}});
$("#product-form").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));products.unshift({id:Date.now(),title:data.title,price:Number(data.price),category:data.category,emoji:data.emoji||"☕",tone:"#eee8de"});save();renderProducts(document.querySelector(".category.active")?.dataset.category||"الكل");e.currentTarget.reset();toast("انضاف المنتج على العرض المحلي")});
async function renderOrders(){const target=$("#admin-orders");target.innerHTML='<p class="form-note">جاري تحميل الطلبات…</p>';try{const response=await fetch("/api/orders");if(response.status===401){target.innerHTML='<p class="form-note">سجّل دخول المدير لعرض الطلبات.</p>';return}const data=await response.json();target.innerHTML=data.orders?.length?data.orders.map(o=>`<div class="order-entry"><strong>طلب #${o.id}</strong> — ${escapeHTML(o.name)}<br>${escapeHTML(o.phone)} · ${money(o.total)}<br><small>${escapeHTML(o.created_at)} · ${escapeHTML(o.payment)}</small></div>`).join(""):'<p class="form-note">ما في طلبات لسه.</p>'}catch{target.innerHTML='<p class="form-note">تعذر تحميل الطلبات.</p>'}} 
$("#admin-login-form").addEventListener("submit",async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));try{const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw new Error(result.error);$("#admin-login-form").hidden=true;$("#admin-panel").hidden=false;await renderOrders();toast("أهلاً في لوحة الإدارة 🔐")}catch(err){toast(err.message||"تعذر تسجيل الدخول")}});
$("#year").textContent=new Date().getFullYear();renderProducts();renderCart();