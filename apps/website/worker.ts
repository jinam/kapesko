type VisitorRequest = Request & { cf?: { country?: string | null } };
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

export default {
  async fetch(request: VisitorRequest, env: Env) {
    const url = new URL(request.url);
    if (url.pathname === "/_czk" || url.pathname.startsWith("/_czk/")) {
      return new Response(null, { status: 404 });
    }

    const page = url.pathname.replace(/index\.html$/, "").replace(/^\/cz$/, "/cz/");
    if (page !== "/" && page !== "/cz/") return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (page !== url.pathname) {
      url.pathname = page;
      return Response.redirect(url, 308);
    }

    // Only trust Cloudflare's request metadata. Each price has a distinct asset URL.
    url.pathname = request.cf?.country === "CZ" ? `/_czk${page}` : page;
    url.search = "";
    const asset = await env.ASSETS.fetch(new Request(url, { method: request.method }));
    const response = new Response(asset.body, asset);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  },
};
