import {onRequest as guard} from "./functions/api/admin/_middleware.js";
import {onRequestGet as data} from "./functions/data.js.js";
import {onRequestPost as order} from "./functions/api/order.js";
import {onRequestGet as photo} from "./functions/api/photo/[id].js";
import {onRequestPut as save, onRequestGet as full} from "./functions/api/admin/site.js";
import {onRequestGet as list, onRequestPost as update} from "./functions/api/admin/orders.js";

export default {
  async fetch(request, env) {
    let path;
    try { path = decodeURIComponent(new URL(request.url).pathname); }
    catch { return new Response("Bad request", {status: 400}); }
    path = path.replace(/\\/g, "/").replace(/\/+/g, "/").toLowerCase();
    const ctx = {request, env, params: {id: path.split("/").pop()}};
    const m = request.method;
    const route = () => {
      if (path === "/data.js" && m === "GET") return data(ctx);
      if (path === "/api/order" && m === "POST") return order(ctx);
      if (path.startsWith("/api/photo/") && m === "GET") return photo(ctx);
      if (path === "/api/admin/site" && m === "GET") return full(ctx);
      if (path === "/api/admin/site" && m === "PUT") return save(ctx);
      if (path === "/api/admin/orders" && m === "GET") return list(ctx);
      if (path === "/api/admin/orders" && m === "POST") return update(ctx);
      if (path.startsWith("/api/")) return new Response("Not found", {status: 404});
      if (/^\/(jewelry|accessories|clothing|matching-sets|about|terms|product)\/?$/.test(path))
        return env.ASSETS.fetch(new Request(new URL("/", request.url), request));
      return env.ASSETS.fetch(request);
    };
    const isPrivate = path.startsWith("/api/admin");
    return isPrivate ? guard({...ctx, next: route}) : route();
  }
};
