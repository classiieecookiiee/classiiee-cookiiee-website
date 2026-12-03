// Account access uses verified email, random single-use tokens and hashed sessions.
const enc=new TextEncoder(),now=()=>Math.floor(Date.now()/1000);
export async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(v))),b=>b.toString(16).padStart(2,"0")).join("");}
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");}
const cookie=(v,age)=>"__Host-cc_session="+v+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
const rawSession=req=>(req.headers.get("Cookie")||"").split(/;\s*/).find(v=>v.startsWith("__Host-cc_session="))?.slice("__Host-cc_session=".length);
export function authReady(env){return env.AUTH_ENABLED==="true"&&!!env.CUSTOMER_DB&&!!env.EMAIL&&!!env.EMAIL_FROM&&!!env.APP_ORIGIN&&!!env.AUTH_RATE_SECRET&&(env.APP_ENV==="production"||env.APP_ENV==="preview"&&!!env.TEST_EMAIL);}
async function limit(db,key,max){const row=await db.prepare("INSERT INTO auth_limits(key,bucket,count) VALUES(?,?,1) ON CONFLICT(key,bucket) DO UPDATE SET count=count+1 WHERE count<? RETURNING count").bind(key,Math.floor(now()/900),max).first();return !!row;}
export async function customer(req,env){if(!authReady(env))return null;const raw=rawSession(req);if(!raw||!/^[a-f0-9]{64}$/.test(raw))return null;return env.CUSTOMER_DB.prepare("SELECT c.id,c.email,c.display_name FROM customer_sessions s JOIN customers c ON c.id=s.customer_id WHERE s.token_hash=? AND s.expires_at>?").bind(await hash(raw),now()).first();}
export async function startAuth(req,env,json){
 if(!authReady(env))return json({error:"Account sign-in is not connected yet. Join the VIP list for updates."},503);
 const b=await req.json(),email=String(b.email||"").trim().toLowerCase(),name=String(b.name||"").trim();
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||name.length>100)return json({error:"Enter a valid email and name."},400);
 if(env.APP_ENV==="preview"&&email!==env.TEST_EMAIL.toLowerCase())return json({message:"If eligible, a sign-in link will be sent."});
 const db=env.CUSTOMER_DB,ip=req.headers.get("CF-Connecting-IP")||"unknown",secret=env.AUTH_RATE_SECRET;
 if(!await limit(db,await hash(secret+":ip:"+ip),12)||!await limit(db,await hash(secret+":email:"+email),3))return json({error:"Too many requests. Try again later."},429);
 const raw=token(),t=now(),digest=await hash(raw);
 await db.batch([db.prepare("DELETE FROM auth_challenges WHERE expires_at<=? OR email=?").bind(t,email),db.prepare("DELETE FROM auth_limits WHERE bucket<?").bind(Math.floor(t/900)-4),db.prepare("INSERT INTO auth_challenges(token_hash,email,display_name,expires_at) VALUES(?,?,?,?)").bind(digest,email,name,t+900)]);
 const link=new URL("/account.html",env.APP_ORIGIN);link.hash="verify="+raw;
 try{await env.EMAIL.send({from:env.EMAIL_FROM,to:email,subject:"Your Classiiee Cookiiee sign-in link",text:"Welcome to Classiiee Cookiiee. Confirm your private sign-in within 15 minutes. If you did not request this, ignore it.\n"+link.href});}
 catch{await db.prepare("DELETE FROM auth_challenges WHERE token_hash=?").bind(digest).run();return json({error:"Email could not be sent. Try again later."},503);}
 return json({message:"Check your email for your private sign-in link."});
}
export async function finishAuth(req,env,json){
 if(!authReady(env))return json({error:"Account service unavailable."},503);
 const b=await req.json(),raw=String(b.token||"");if(!/^[a-f0-9]{64}$/.test(raw))return json({error:"Invalid or expired link."},400);
 const db=env.CUSTOMER_DB,t=now(),ch=await db.prepare("DELETE FROM auth_challenges WHERE token_hash=? AND expires_at>? RETURNING email,display_name").bind(await hash(raw),t).first();
 if(!ch)return json({error:"Invalid or expired link."},400);
 await db.prepare("INSERT INTO customers(id,auth_subject,email,display_name) VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING").bind(crypto.randomUUID(),"email:"+ch.email,ch.email,ch.display_name||ch.email.split("@")[0]).run();
 const user=await db.prepare("SELECT id,display_name FROM customers WHERE email=?").bind(ch.email).first(),s=token();
 await db.batch([db.prepare("DELETE FROM customer_sessions WHERE expires_at<=?").bind(t),db.prepare("INSERT INTO customer_sessions(token_hash,customer_id,expires_at) VALUES(?,?,?)").bind(await hash(s),user.id,t+604800)]);
 return json({name:user.display_name},200,{"Set-Cookie":cookie(s,604800)});
}
export async function signOut(req,env,json){const raw=rawSession(req);if(raw&&/^[a-f0-9]{64}$/.test(raw)&&env.CUSTOMER_DB)await env.CUSTOMER_DB.prepare("DELETE FROM customer_sessions WHERE token_hash=?").bind(await hash(raw)).run();return json({message:"Signed out."},200,{"Set-Cookie":cookie("",0)});}
