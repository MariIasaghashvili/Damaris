export async function db(env){
  await env.DB.batch([
    "CREATE TABLE IF NOT EXISTS site(id INTEGER PRIMARY KEY, json TEXT)",
    "CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY, data TEXT)",
    "CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, at TEXT, name TEXT, phone TEXT, items TEXT, total REAL, status TEXT)"
  ].map(q=>env.DB.prepare(q)));
  return env.DB;
}
export async function site(env){
  const r=await (await db(env)).prepare("SELECT json FROM site WHERE id=1").first();
  return r&&JSON.parse(r.json);
}
