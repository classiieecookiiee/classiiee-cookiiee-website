// Commerce remains fail-closed. Never treat the browser clock or UI as authorization.
export const LAUNCH_AT = Date.parse("2027-01-29T00:00:00-07:00");
export function launchGate(env, now = Date.now()) {
  return env.APP_ENV === "production" && env.CHECKOUT_ENABLED === "true" &&
    Number.isFinite(now) && now >= LAUNCH_AT;
}
const headers = {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-robots-tag":"noindex, nofollow"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==="/api/health" && request.method==="GET"){
      return json({status:"prelaunch",commerce:"disabled"});
    }
    if(url.pathname==="/api/launch" && request.method==="GET"){
      return json({launchAt:new Date(LAUNCH_AT).toISOString(),launchGate:launchGate(env),checkoutAvailable:false});
    }
    // Even after the date and approval flag, commerce remains unavailable until
    // authenticated, payment-verified handlers are installed and tested.
    if(url.pathname==="/api" || url.pathname.startsWith("/api/")){
      return json({error:"Commerce is not yet available."},503);
    }
    if(!["GET","HEAD"].includes(request.method))return json({error:"Method not allowed"},405);
    return env.ASSETS.fetch(request);
  }
};
