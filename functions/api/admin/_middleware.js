// Allows only the GitHub accounts listed in ADMIN_GITHUB.
export async function onRequest({request,env,next}){
  const token=(request.headers.get("authorization")||"").replace(/^Bearer /,"");
  if(!token)return new Response("Sign in",{status:401});
  const r=await fetch("https://api.github.com/user",{headers:{authorization:"Bearer "+token,"user-agent":"damaris-admin",accept:"application/vnd.github+json"}});
  if(!r.ok)return new Response("Wrong token",{status:401});
  const login=String((await r.json()).login).toLowerCase();
  const allowed=String(env.ADMIN_GITHUB||"").toLowerCase().split(",").map(s=>s.trim()).filter(Boolean);
  if(!allowed.includes(login))return new Response("Not allowed",{status:403});
  return next();
}
