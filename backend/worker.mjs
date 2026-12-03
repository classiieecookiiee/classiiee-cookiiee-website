// Prelaunch Worker: fail closed until real authorization and payment verification exist.
const headers = {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-robots-tag":"noindex, nofollow"};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers});}
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==="/api/health" && request.method==="GET"){
      return json({status:"prelaunch",commerce:"disabled"});
    }
    if(url.pathname==="/api" || url.pathname.startsWith("/api/")){
      // No customer data, payment operations, or R2 objects may be returned yet.
      return json({error:"Commerce is not available during prelaunch."},503);
    }
    if(!["GET","HEAD"].includes(request.method)) return json({error:"Method not allowed"},405);
    return env.ASSETS.fetch(request);
  }
};
