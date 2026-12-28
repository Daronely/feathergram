import { chromium, webkit } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { join } from "node:path";
const server = await preview({ preview: { host: "127.0.0.1", port: 4292 } });
const sizes = process.argv.slice(2);
try {
  for (const target of sizes.length
    ? sizes
    : ["375-667-wk", "360-800-chr", "1280-800-chr"]) {
    const [w, h, kind] = target.split("-");
    const width = +w,
      height = +h;
    const browser =
      kind === "wk"
        ? await webkit.launch({ executablePath: webkit.executablePath() })
        : await chromium.launch({
            executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
          });
    try {
      const p = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: width === 375 ? 2 : 1,
        hasTouch: width < 700,
        isMobile: width < 700,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(server.resolvedUrls.local[0]);
      await p.waitForSelector("#demo");
      async function shot(name) {
        await p.evaluate(() =>
          Promise.all(
            [...document.images]
              .filter((el) => el.offsetWidth)
              .map((im) => im.decode().catch(() => {})),
          ),
        );
        const bad = await p.evaluate(() =>
          [...document.querySelectorAll("body *")]
            .filter(
              (el) =>
                el.clientWidth > 0 &&
                el.scrollWidth > el.clientWidth + 3 &&
                getComputedStyle(el).overflowX === "visible",
            )
            .map((el) => [
              el.id || el.className,
              el.clientWidth,
              el.scrollWidth,
            ])
            .slice(0, 6),
        );
        if (bad.length) console.log(target, name, bad);
        await p.screenshot({
          path: join(
            process.env.CAPTURES || "screenshots",
            target,
            name + ".png",
          ),
        });
      }
      await shot("01-home");
      const steps = [
        ["#demo", "02-chats"],
        ["#list .row", "03-thread"],
        ["#peerName", "04-profile"],
        ["#cardClose"],
        [".bubble .bodyText", "05-actions"],
        ["#reply", "06-reply"],
        ["#cancelQuote"],
        ["#smile", "07-emoji"],
        ["#smile"],
        ["#findMessage"],
        ["#query", "08-search", "lake"],
        ["#closeSearch"],
        ["#back"],
        ["[data-tab=contacts]", "09-contacts"],
        ["[data-tab=calls]", "10-calls"],
        ["[data-tab=settings]", "11-settings"],
        ["#edit", "12-edit"],
        ["#discard"],
        ["#settings .connection", "13-connection"],
        ["#close"],
        ["#dark"],
        ["[data-tab=inbox]", "14-night"],
        ["#list .row", "15-night-chat"],
      ];
      for (const [key, name, value] of steps) {
        const control = p.locator(key).first();
        if (value) await control.fill(value);
        else await control.click();
        if (name === "03-thread" || name === "15-night-chat")
          await p.waitForSelector(".photo img");
        if (name) await shot(name);
      }
      assert.deepEqual(errors, []);
      console.log(target, "captured");
    } finally {
      await browser.close();
    }
  }
} finally {
  server.httpServer.close();
}
