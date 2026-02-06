import http from "http";
import https from "https";
import { URL } from "url";

http.createServer((req, res) => {
  const target = req.url.slice(1); // /http://...
  if (!target.startsWith("http")) {
    res.writeHead(400);
    return res.end("Invalid URL");
  }

  const url = new URL(target);
  const lib = url.protocol === "https:" ? https : http;

  const proxyReq = lib.request(url, {
    headers: {
      "User-Agent": req.headers["user-agent"] || "Mozilla/5.0",
      "Connection": "keep-alive",
    }
  }, proxyRes => {
    res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on("error", () => {
    res.writeHead(502);
    res.end("Proxy error");
  });

  proxyReq.end();
}).listen(3000, () => {
  console.log("IPTV proxy running on :3000");
});
