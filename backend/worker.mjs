import {publicCatalog,products} from "./catalog.mjs";
import {authReady,customer,startAuth,finishAuth,signOut} from "./auth.mjs";
import {sandboxReady,createOrder,captureOrder} from "./payments.mjs";
import {deliveryMode,downloadList,deliver} from "./downloads.mjs";
export const LAUNCH_AT=Date.parse("2027-01-29T00:00:00-07:00");
export function launchGate(env,now=Date.now()){return env.APP_ENV==="production"&&env.CHECKOUT_ENABLED==="true"&&Number.isFinite(now)&&now>=LAUNCH_AT;}
const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-robots-tag":"noindex, nofollow","referrer-policy":"no-referrer"};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,method=req.method;
 try{
 if(path==="/api/health"&&method==="GET")return json({status:"prelaunch",commerce:"disabled"});
 if(path==="/api/launch"&&method==="GET")return json({launchAt:new Date(LAUNCH_AT).toISOString(),launchGate:launchGate(env),checkoutAvailable:false,accountAvailable:authReady(env),sandboxAvailable:sandboxReady(env)&&authReady(env)});
 if(path==="/api/catalog"&&method==="GET")return json(publicCatalog);
 if(path==="/api/dev/paypal-health"&&method==="GET"){
  if(url.hostname!=="classiiee-cookiiee-dev-api.classiieecookiiee.workers.dev"||env.APP_ENV!=="preview"||env.CHECKOUT_ENABLED!=="false"||env.SANDBOX_CHECKOUT_ENABLED!=="false"||!req.headers.get("Cf-Access-Jwt-Assertion"))return json({error:"Unavailable."},404);
  const diagnostic=(stage,status=503,detail={})=>{console.warn(JSON.stringify({event:"sandbox-health",stage,...detail}));return json({sandbox:stage,commerce:"disabled"},status);};
  if(!env.PAYPAL_SANDBOX_CLIENT_ID||!env.PAYPAL_SANDBOX_SECRET||!env.PAYPAL_SANDBOX_MERCHANT_ID||!env.CUSTOMER_DB)return diagnostic("configuration incomplete");
  const bucket=Math.floor(Date.now()/60000);
  let limit;
  try{limit=await env.CUSTOMER_DB.prepare("INSERT INTO auth_limits(key,bucket,count) VALUES(?,?,1) ON CONFLICT(key,bucket) DO UPDATE SET count=count+1 RETURNING count").bind("dev-paypal-health",bucket).first();}
  catch{return diagnostic("database rate limiter failed");}
  if(!limit||limit.count>3)return diagnostic("rate limited",429);
  let authorization;
  try{
   const id=env.PAYPAL_SANDBOX_CLIENT_ID,secret=env.PAYPAL_SANDBOX_SECRET;
   if(typeof id!=="string"||typeof secret!=="string"||!/^[!-~]+$/.test(id)||!/^[!-~]+$/.test(secret)||id.includes(":"))return diagnostic("sandbox credential format invalid");
   authorization="Basic "+btoa(id+":"+secret);
  }catch{return diagnostic("sandbox credential encoding failed");}
  let response;
  try{response=await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token",{method:"POST",redirect:"manual",headers:{Authorization:authorization,"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json"},body:"grant_type=client_credentials",signal:AbortSignal.timeout(15000)});}
  catch(e){
   const name=e?.name;
   const category=name==="TimeoutError"||name==="AbortError"?"timeout":name==="TypeError"?"request or network error":"unexpected runtime error";
   return diagnostic("sandbox transport failed: "+category);
  }
  if(response.status>=300&&response.status<400)return diagnostic("sandbox unexpected redirect",503,{upstreamStatus:response.status});
  if(!response.ok)return diagnostic(response.status===401||response.status===403?"sandbox authentication rejected":response.status===429?"sandbox upstream rate limited":"sandbox upstream HTTP error",503,{upstreamStatus:response.status});
  let token;
  try{token=await response.json();}catch{return diagnostic("sandbox response invalid");}
  if(!token.access_token)return diagnostic("sandbox token missing");
  console.info(JSON.stringify({event:"sandbox-health",stage:"authenticated"}));
  return json({sandbox:"authenticated",commerce:"disabled",ordersCreated:0});
 }
 if(path.startsWith("/api/")&&method==="POST"){
  if(req.headers.get("Origin")!==url.origin)return json({error:"Invalid origin."},403);
  if(!req.headers.get("Content-Type")?.startsWith("application/json"))return json({error:"JSON required."},415);
  if(Number(req.headers.get("Content-Length")||0)>8192)return json({error:"Request too large."},413);
  const raw=await req.text();if(raw.length>8192)return json({error:"Request too large."},413);
  try{JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
  req=new Request(req.url,{method,headers:req.headers,body:raw});
  if(path==="/api/auth/start")return await startAuth(req,env,json);
  if(path==="/api/auth/finish")return await finishAuth(req,env,json);
  if(path==="/api/auth/logout")return await signOut(req,env,json);
  if(path==="/api/sandbox/create"||path==="/api/sandbox/capture"){
    if(!sandboxReady(env))return json({error:"Sandbox checkout locked."},503);
    const u=await customer(req,env);if(!u)return json({error:"Sign in first."},401);
    return path.endsWith("/create")?await createOrder(req,env,u,json):await captureOrder(req,env,u,json);
  }
 }
 if(path==="/api/account"&&method==="GET"){const u=await customer(req,env);return u?json({name:u.display_name,email:u.email}):json({error:"Sign in to your account."},401);}
 if(path==="/api/library"&&method==="GET"){
  const u=await customer(req,env);if(!u)return json({error:"Sign in to your account."},401);
  const {results}=await env.CUSTOMER_DB.prepare("SELECT DISTINCT p.id,p.title FROM entitlements e JOIN orders o ON o.id=e.order_id JOIN products p ON p.id=e.product_id WHERE o.customer_id=? AND o.status='paid' AND e.revoked_at IS NULL").bind(u.id).all();
  const mode=deliveryMode(env);
  return json({items:results.map(p=>({id:p.id,title:p.title,downloadAvailable:!!mode&&downloadList(p.id,mode).length>0,files:downloadList(p.id,mode)})),sandbox:env.APP_ENV==="preview"});
 }
 if(path.startsWith("/api/download/")&&method==="GET"){
  const mode=deliveryMode(env);
  if(!mode)return json({error:"Downloads are locked."},503);
  const match=/^\/api\/download\/([a-z0-9-]+)\/(0|[1-9][0-9]?)$/.exec(path);
  if(!match)return json({error:"Resource not found."},404);
  return await deliver({env,user:await customer(req,env),id:match[1],index:match[2],mode,json});
 }
 // Live payment endpoints remain disabled.
 if(path==="/api"||path.startsWith("/api/"))return json({error:"Commerce is locked."},503);
 if(!["GET","HEAD"].includes(method))return json({error:"Method not allowed."},405);
 const r=await env.ASSETS.fetch(req),out=new Response(r.body,r);out.headers.set("X-Content-Type-Options","nosniff");out.headers.set("Referrer-Policy","no-referrer");out.headers.set("X-Frame-Options","DENY");return out;
 }catch{return json({error:"Service temporarily unavailable."},503);}
}};
