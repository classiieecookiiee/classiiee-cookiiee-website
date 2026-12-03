import test from "node:test";
import assert from "node:assert/strict";
import worker,{LAUNCH_AT,launchGate} from "./worker.mjs";
test("launch gate requires date, production, and explicit enablement",()=>{
 const approved={APP_ENV:"production",CHECKOUT_ENABLED:"true"};
 assert.equal(launchGate(approved,LAUNCH_AT-1),false);
 assert.equal(launchGate(approved,LAUNCH_AT),true);
 assert.equal(launchGate({...approved,APP_ENV:"preview"},LAUNCH_AT+1),false);
 assert.equal(launchGate({...approved,CHECKOUT_ENABLED:"false"},LAUNCH_AT+1),false);
 assert.equal(launchGate({},LAUNCH_AT+1),false);
});
test("commerce APIs always fail closed until implemented",async()=>{
 for(const path of ["/api/checkout","/api/orders","/api/download","/api/paypal/capture","/api/account","/api"]){
  for(const method of ["GET","POST"]){
   const r=await worker.fetch(new Request("https://example.test"+path,{method}),{APP_ENV:"production",CHECKOUT_ENABLED:"true"});
   assert.equal(r.status,503);
  }
 }
});
test("public launch metadata never advertises active checkout",async()=>{
 const r=await worker.fetch(new Request("https://example.test/api/launch"),{});
 assert.equal((await r.json()).checkoutAvailable,false);
});
test("static pages served by asset binding; mutation blocked",async()=>{
 const env={ASSETS:{fetch:()=>new Response("catalog")}};
 assert.equal(await (await worker.fetch(new Request("https://example.test/products/index.html"),env)).text(),"catalog");
 assert.equal((await worker.fetch(new Request("https://example.test/products/index.html",{method:"POST"}),env)).status,405);
});
