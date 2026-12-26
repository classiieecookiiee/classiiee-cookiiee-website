import {products} from "./catalog.mjs";
// No signed public links or user-supplied R2 keys. Check purchase on every request.
export function deliveryMode(env,now=Date.now()){
 if(env.APP_ENV==="production"&&env.CHECKOUT_ENABLED==="true"&&env.DOWNLOADS_ENABLED==="true"&&now>=Date.parse("2027-01-28T00:00:00-07:00")&&env.DIGITAL_PRODUCTS&&env.CUSTOMER_DB)return "production";
 if(env.APP_ENV==="preview"&&env.CHECKOUT_ENABLED==="false"&&env.TEST_DOWNLOADS_ENABLED==="true"&&env.SANDBOX_CHECKOUT_ENABLED==="true"&&env.TEST_FILES&&env.CUSTOMER_DB)return "fixture";
 return null;
}
export function downloadList(id,mode){
 const p=products.find(x=>x.id===id&&x.ready);
 if(!p||!mode)return [];
 return p.files.map((key,i)=>({label:p.category==="education"&&p.files.length===2&&i===1?p.title+" — Companion Workbook":key.split("/").pop().replace(/\.(pdf|zip)$/i,"").replace(/_/g," "),url:"/api/download/"+p.id+"/"+i}));
}
export async function deliver({env,user,id,index,mode,json}){
 if(!mode)return json({error:"Downloads are locked."},503);
 if(!user)return json({error:"Sign in to your account."},401);
 const p=products.find(x=>x.id===id&&x.ready);
 if(!p||!/^(0|[1-9][0-9]?)$/.test(index)||!p.files[Number(index)])return json({error:"Resource not found."},404);
 // Match authenticated owner, paid order, verified capture ID and unrevoked entitlement.
 const entitlement=await env.CUSTOMER_DB.prepare("SELECT e.product_id FROM entitlements e JOIN orders o ON o.id=e.order_id WHERE e.product_id=? AND o.customer_id=? AND o.status='paid' AND o.paypal_capture_id IS NOT NULL AND length(o.paypal_capture_id)>0 AND e.revoked_at IS NULL LIMIT 1").bind(id,user.id).first();
 if(!entitlement)return json({error:"Resource not found."},404);
 const bucket=mode==="fixture"?env.TEST_FILES:env.DIGITAL_PRODUCTS;
 // Preview reads a dummy file only, even when entitled to a real catalog item.
 const object=await bucket.get(mode==="fixture"?"fixtures/sample.pdf":p.files[Number(index)]);
 if(!object||!object.body)return json({error:"Resource temporarily unavailable."},503);
 const filename=mode==="fixture"?"sandbox-test-only.pdf":p.files[Number(index)].split("/").pop().replace(/[^a-zA-Z0-9._ -]/g,"_");
 return new Response(object.body,{status:200,headers:{"Content-Type":mode==="fixture"?"application/pdf":filename.toLowerCase().endsWith(".zip")?"application/zip":"application/pdf","Content-Disposition":'attachment; filename="'+filename+'"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; sandbox","Cross-Origin-Resource-Policy":"same-origin"}});
}
