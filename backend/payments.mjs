import {quote,products} from "./catalog.mjs";
// Sandbox only. This module has no live PayPal endpoint.
export function sandboxReady(env){return env.APP_ENV==="preview"&&env.SANDBOX_CHECKOUT_ENABLED==="true"&&!!env.CUSTOMER_DB&&!!env.PAYPAL_SANDBOX_CLIENT_ID&&!!env.PAYPAL_SANDBOX_SECRET&&!!env.PAYPAL_SANDBOX_MERCHANT_ID&&!!env.APP_ORIGIN;}
const base="https://api-m.sandbox.paypal.com",money=n=>(n/100).toFixed(2);
async function call(env,path,body,id){
 const r=await fetch(base+"/v1/oauth2/token",{method:"POST",headers:{"Authorization":"Basic "+btoa(env.PAYPAL_SANDBOX_CLIENT_ID+":"+env.PAYPAL_SANDBOX_SECRET),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
 if(!r.ok)throw Error("Sandbox authorization failed.");const {access_token}=await r.json();
 const headers={"Authorization":"Bearer "+access_token,"Content-Type":"application/json","Prefer":"return=representation"};if(id)headers["PayPal-Request-Id"]=id;
 const res=await fetch(base+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body)});if(!res.ok)throw Error("Sandbox request failed.");return res.json();
}
export async function createOrder(req,env,user,json){
 if(!sandboxReady(env))return json({error:"Sandbox checkout locked."},503);
 const {ids}=await req.json(),db=env.CUSTOMER_DB;let q;
 try{const r=await db.prepare("SELECT id FROM referrals WHERE referred_id=? AND verified_at IS NOT NULL").bind(user.id).first();q=quote(ids,!!r);}catch(e){return json({error:"Choose available products without duplicate included workbooks."},400);}
 const owned=await db.prepare("SELECT DISTINCT e.product_id FROM entitlements e JOIN orders o ON o.id=e.order_id WHERE o.customer_id=? AND o.status='paid' AND e.revoked_at IS NULL").bind(user.id).all();
 const files=new Set(owned.results.flatMap(x=>products.find(p=>p.id===x.product_id)?.files||[]));
 if(q.ids.some(id=>products.find(p=>p.id===id).files.some(key=>files.has(key))))return json({error:"A selected resource is already in your library."},409);
 const id=crypto.randomUUID(),writes=[db.prepare("INSERT INTO orders(id,customer_id,subtotal_cents,discount_cents,total_cents) VALUES(?,?,?,?,?)").bind(id,user.id,q.subtotal,q.discount,q.total)];
 for(const pid of q.ids){const p=products.find(x=>x.id===pid);writes.push(db.prepare("INSERT INTO products(id,title,price_cents,active) VALUES(?,?,?,0) ON CONFLICT(id) DO NOTHING").bind(pid,p.title,p.priceCents),db.prepare("INSERT INTO order_items(order_id,product_id,unit_price_cents) VALUES(?,?,?)").bind(id,pid,p.priceCents));}
 await db.batch(writes);
 const result=await call(env,"/v2/checkout/orders",{intent:"CAPTURE",purchase_units:[{reference_id:id,amount:{currency_code:"USD",value:money(q.total)}}],payment_source:{paypal:{experience_context:{shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",return_url:new URL("/bag.html",env.APP_ORIGIN).href,cancel_url:new URL("/bag.html",env.APP_ORIGIN).href}}}},id);
 if(!/^[A-Z0-9-]{5,40}$/.test(result.id||""))throw Error("Invalid order.");
 const u=new URL(result.links?.find(l=>l.rel==="payer-action"||l.rel==="approve")?.href);if(u.protocol!=="https:"||u.hostname!=="www.sandbox.paypal.com")throw Error("Unexpected approval URL.");
 await db.prepare("UPDATE orders SET paypal_order_id=? WHERE id=? AND customer_id=?").bind(result.id,id,user.id).run();return json({approvalUrl:u.href,sandbox:true});
}
export async function captureOrder(req,env,user,json){
 if(!sandboxReady(env))return json({error:"Sandbox checkout locked."},503);
 const {paypalOrderId}=await req.json();if(typeof paypalOrderId!=="string"||!/^[A-Z0-9-]{5,40}$/.test(paypalOrderId))return json({error:"Invalid order."},400);
 const db=env.CUSTOMER_DB,order=await db.prepare("SELECT * FROM orders WHERE paypal_order_id=? AND customer_id=?").bind(paypalOrderId,user.id).first();if(!order)return json({error:"Order not found."},404);
 if(order.status==="paid")return json({message:"Sandbox payment already confirmed."});if(order.status!=="pending")return json({error:"Order cannot be captured."},409);
 const path="/v2/checkout/orders/"+paypalOrderId,approved=await call(env,path),pu=approved.purchase_units?.[0];
 if(approved.purchase_units?.length!==1||pu.reference_id!==order.id||pu.payee?.merchant_id!==env.PAYPAL_SANDBOX_MERCHANT_ID||pu.amount?.currency_code!=="USD"||pu.amount?.value!==money(order.total_cents)||!["APPROVED","COMPLETED"].includes(approved.status))return json({error:"Sandbox order verification failed."},409);
 const captured=approved.status==="COMPLETED"?approved:await call(env,path+"/capture",{},order.id),unit=captured.purchase_units?.[0],caps=unit?.payments?.captures,cap=caps?.[0];
 if(captured.status!=="COMPLETED"||captured.purchase_units?.length!==1||unit.reference_id!==order.id||caps?.length!==1||cap.status!=="COMPLETED"||cap.amount?.currency_code!=="USD"||cap.amount?.value!==money(order.total_cents)||!cap.id)return json({error:"Sandbox capture could not be verified."},409);
 await db.batch([db.prepare("UPDATE orders SET status='paid',paypal_capture_id=? WHERE id=? AND customer_id=? AND status='pending'").bind(cap.id,order.id,user.id),db.prepare("INSERT OR IGNORE INTO entitlements(order_id,product_id) SELECT oi.order_id,oi.product_id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.id=? AND o.status='paid'").bind(order.id)]);
 return json({message:"Sandbox payment verified. Test library updated. No real money or paid files delivered."});
}
