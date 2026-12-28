import { testDemo } from "./demo.test.mjs";
import { chromium, webkit } from "playwright-core";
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
const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    });
try {
  await testDemo(browser, server.resolvedUrls.local[0]);
  for (const width of [320, 375, 360, 1280]) {
    const p = await browser.newPage({
      viewport: {
        width,
        height: width === 320 ? 568 : width === 360 ? 800 : 667,
      },
      hasTouch: width < 701,
      isMobile: width < 701,
    });
    p.setDefaultTimeout(10000);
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
    await p.click("article .connection");
    await p.click("#proxy");
    await p.waitForSelector("#relay");
    await p.click("#close");
    await p.click("#login");
    await p.click("#cancel");
    await p.click("#demo");
    await p.click("[data-filter=unread]");
    assert.equal(await p.locator("#list .row:visible").count(), 4);
    await p.click("[data-filter=group]");
    assert.equal(await p.locator("#list .row:visible").count(), 3);
    await p.click("[data-filter=all]");
    await p.click("[data-tab=calls]");
    assert.equal(await p.locator("#recents button").count(), 4);
    await p.click("#missedCalls");
    assert.equal(await p.locator("#recents button").count(), 1);
    await p.click("[data-tab=contacts]");
    assert.equal(await p.locator("#people button").count(), 7);
    await p.fill("#search", "theo");
    assert.equal(await p.locator("#people button").count(), 1);
    await p.click("[data-tab=inbox]");
    await p.fill("#search", "maya");
    assert.equal(await p.locator("#list .row:visible").count(), 1);
    await p.click("#list .row:visible");
    await fits();
    await p.click("#peerName");
    await p.waitForSelector("#card");
    assert.equal(await p.textContent("#cardName"), "Maya Chen");
    assert.match(await p.textContent("#about"), /hikes/);
    await p.click("#cardImage");
    await p.waitForSelector("#viewer");
    await p.click("#dismiss");
    await p.click("#cardClose");
    await p.click("#avatar");
    await p.click("#resume");
    await p.fill("#draft", "<b>Plain text</b>");
    await p.click("#send");
    assert.equal(await p.locator(".bubble").count(), 7);
    assert.equal(await p.locator(".bubble b").count(), 0);
    assert.equal(await p.locator(".typing i").count(), 3);
    await p.click("#back");
    await p.waitForSelector("#list .row:visible b:visible");
    assert.equal(await p.textContent("#list .row:visible b"), "1");
    await p.click("#list .row:visible");
    assert.equal(await p.locator(".bubble").count(), 8);
    assert.match(await p.locator(".bubble").last().innerText(), /coffee/);
    await p.click("#findMessage");
    await p.fill("#query", "Lake");
    assert.equal(await p.textContent("#matchCount"), "2 / 2");
    await p.fill("#query", "not-in-history");
    assert.equal(await p.textContent("#matchCount"), "0 results");
    await p.click("#closeSearch");
    await p.click("#back");
    if (width === 375) {
      await p.click("[data-tab=settings]");
      await p.click("#autoReply");
      await p.click("[data-tab=inbox]");
      await p.click("#list .row:first-child");
      await p.fill("#draft", "سلام");
      await p.press("#draft", "Enter");
      assert.equal(await p.locator(".bubble").count(), 9);
      await p.evaluate(() => {
        for (let i = 0; i < 18; i++) {
          const d = document.querySelector("#draft");
          d.value = "Demo " + i;
          d.dispatchEvent(new Event("input"));
          document.querySelector("#send").click();
        }
      });
      await p.setViewportSize({ width, height: 360 });
      await p.waitForFunction(
        () => document.querySelector("main").clientHeight <= 361,
      );
      const gap = () =>
        p
          .locator("#history")
          .evaluate((h) => h.scrollHeight - h.scrollTop - h.clientHeight);
      assert.ok((await gap()) < 3);
      await p.fill("#draft", "Stay here");
      await p.click("#send");
      assert.equal(await p.evaluate(() => document.activeElement.id), "draft");
      assert.ok((await gap()) < 3);
      await p.setViewportSize({ width, height: 667 });
      await p.click("#smile");
      await p.click("#emojis button:first-child");
      assert.equal(await p.inputValue("#draft"), "😂");
      await p.click("#smile");
      await p.setInputFiles("#picker", "scenery/lake.jpg");
      await p.waitForSelector("#tray");
      await p.click("#remove");
      await p.setInputFiles("#picker", "scenery/coffee.jpg");
      await p.waitForSelector("#tray");
      await p.click("#send");
      await p.waitForSelector("#messages .out .photo img");
      await p.click("#messages .out .photo");
      await p.waitForSelector("#viewer");
      await p.click("#dismiss");
      await p.click("#back");
      await p.click("[data-tab=settings]");
      await p.fill("#intensity", "20");
      await p.click("[data-theme=peach].choice");
      await p.click("#edit");
      await p.fill("#first", "River");
      await p.fill("#bio", "سلام 🌷");
      assert.match(await p.textContent("#remaining"), /70/);
      await p.setInputFiles("#portrait", "scenery/lake.jpg");
      await p.waitForSelector('#editFace img[src^="blob:"]');
      await p.click("#save");
      await p.waitForSelector("#profile", { state: "hidden" });
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.context().setOffline(true);
      await p.reload();
      await p.click("#demo");
      await p.click("#list .row:first-child");
      assert.equal(await p.locator(".bubble").count(), 25);
      assert.ok(
        (await p.locator("#messages").innerText()).includes("Stay here"),
      );
      await p.waitForSelector("#messages .out .photo img");
      await p.click("#back");
      await p.waitForSelector('#myPhoto img[src^="blob:"]');
      assert.equal(await p.locator("#myName").textContent(), "River Parker");
      assert.equal(await p.inputValue("#intensity"), "20");
      await p.click("#myPhoto");
      assert.equal(await p.textContent("#about"), "سلام 🌷");
      await p.click("#resume");
      assert.equal(await p.inputValue("#bio"), "سلام 🌷");
      await p.fill("#bio", "discard me");
      await p.click("#discard");
      assert.equal(await p.textContent("#myBio"), "سلام 🌷");
      await p.context().setOffline(false);
    }
    await p.click("[data-tab=settings]");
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
