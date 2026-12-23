// Rejects any request without a valid Cloudflare Access token.
const dec=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(dec(s)));
export async function onRequest({request,env,next}){
  try{
    const [h,p,sig]=request.headers.get("cf-access-jwt-assertion").split(".");
    const head=json(h),body=json(p);
    const {keys}=await (await fetch(env.TEAM_DOMAIN+"/cdn-cgi/access/certs")).json();
    const alg={name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"};
    const key=await crypto.subtle.importKey("jwk",keys.find(k=>k.kid===head.kid),alg,false,["verify"]);
    const ok=await crypto.subtle.verify(alg,key,dec(sig),new TextEncoder().encode(h+"."+p));
    if(!ok||body.iss!==env.TEAM_DOMAIN||![].concat(body.aud).includes(env.POLICY_AUD)||body.exp<Date.now()/1000)throw 0;
    const origin=request.headers.get("origin");
    if(request.method!=="GET"&&origin!==new URL(request.url).origin)throw 0;
  }catch{return new Response("Not allowed",{status:403})}
  return next();
}
