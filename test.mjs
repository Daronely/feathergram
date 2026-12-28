import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import worker from "./worker.js";
const env = { APP_ORIGIN: "https://example.org" };
for (const path of ["/unknown", "/venus?x=1", "/venus"]) {
  const r = await worker.fetch(
    new Request("https://test.invalid" + path, {
      headers: {
        Origin: path === "/venus" ? "https://evil.invalid" : env.APP_ORIGIN,
        Upgrade: "websocket",
        "Sec-WebSocket-Protocol": "binary",
      },
    }),
    env,
  );
  assert.equal(r.status, 403);
}
const server = await preview({ preview: { host: "127.0.0.1", port: 4291 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
try {
  for (const width of [320, 375, 1280]) {
    const p = await browser.newPage({ viewport: { width, height: 667 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(server.resolvedUrls.local[0]);
    const fits = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await fits();
    await p.click("#demo");
    await p.fill("#search", "maya");
    assert.equal(await p.locator(".row:visible").count(), 1);
    await p.click(".row:visible");
    await fits();
    await p.fill("#draft", "<b>Plain text</b>");
    await p.click("#composer button");
    assert.equal(await p.locator(".bubble").count(), 4);
    assert.equal(await p.locator(".bubble b").count(), 0);
    await p.click("#back");
    await p.click(".row:visible");
    assert.equal(await p.locator(".bubble").count(), 4);
    await p.click("#back");
    await p.click("#logout");
    await p.waitForSelector("#login");
    if (width === 375) {
      await p.evaluate(() => {
        delete AbortSignal.any;
        delete AbortSignal.prototype.throwIfAborted;
        window.WebSocket = class extends WebSocket {
          constructor(url) {
            window.attempt = url;
            throw Error("Offline test");
          }
        };
      });
      await p.click("#login");
      await p.fill('[aria-label="API ID"]', "12345");
      await p.fill('[aria-label="API hash"]', "a".repeat(32));
      await p.click("#setup button");
      await p.waitForFunction(() => window.attempt);
      assert.match(await p.evaluate(() => window.attempt), /^wss:\/\//);
    }
    assert.deepEqual(errors, []);
    await p.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
