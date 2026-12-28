const centers = ["pluto", "venus", "aurora", "vesta", "flora"];
export default {
  async fetch(request, env) {
    const { pathname, search } = new URL(request.url);
    const dc = pathname.slice(1);
    if (
      !env.APP_ORIGIN ||
      request.headers.get("Origin") !== env.APP_ORIGIN ||
      !centers.includes(dc) ||
      search ||
      request.method !== "GET" ||
      request.headers.get("Upgrade")?.toLowerCase() !== "websocket" ||
      request.headers.get("Sec-WebSocket-Protocol") !== "binary"
    )
      return new Response("Forbidden", { status: 403 });
    return fetch("https://" + dc + ".web.telegram.org/apiws", {
      headers: { Upgrade: "websocket", "Sec-WebSocket-Protocol": "binary" },
      redirect: "manual",
    });
  },
};
