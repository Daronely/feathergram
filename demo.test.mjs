import assert from "node:assert/strict";
export async function testDemo(browser, base) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(7500);
  const errors = [],
    requests = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (r) => requests.push(r.url()));
  const click = (selector) => page.locator(selector).first().click();
  const local = (key) => page.evaluate((k) => localStorage.getItem(k), key);
  const maya = () =>
    page
      .getByRole("button", { name: /Maya Chen/ })
      .first()
      .click();
  const settings = () => click("[data-tab=settings]");
  const inbox = () => click("[data-tab=inbox]");
  const type = (message) => page.fill("#draft", message);
  const send = async (text) => {
    await type(text);
    await click("#send");
  };
  const key = "feather-demo-v2";
  try {
    await page.goto(base + "?demo=1");
    await page.waitForSelector("#list .row");

    await page.evaluate(() => navigator.serviceWorker.ready);
    assert(
      !requests.some((r) =>
        /client-|\.wasm|lake-|ride-|coffee-|studio-|sunset-/.test(r),
      ),
    );
    assert.equal(await local("app"), null);
    await maya();
    await page.goBack();
    await page.waitForSelector("#list .row");
    await settings();
    await click("#autoReply");
    await click("#dark");
    await page.fill("#fontSize", "22");
    await inbox();
    await maya();
    await page.locator(".bubble").last().locator(".bodyText").click();
    await click("#reply");
    await send("That works for me!");
    assert.match(await page.textContent(".out .quote"), /lake/);
    await page.locator(".bubble").last().locator(".bodyText").click();
    await click("#react button");
    assert.equal(await page.textContent(".reaction"), "❤️");
    await type("Draft to keep");
    await page.locator(".bubble").last().locator(".bodyText").click();
    await click("#editText");
    await send("Meet you there!");
    assert.equal(await page.inputValue("#draft"), "Draft to keep");
    assert.match(
      await page.locator(".bubble").last().textContent(),
      /Meet you there!.*edited/,
    );
    await click("#back");
    assert.equal(await page.locator(".draftLabel").count(), 1);
    await page.locator("#list .row").nth(2).click();
    assert.equal(await page.inputValue("#draft"), "");
    await click("#peerName");
    await click("#pin");
    await click("#mute");
    await click("#cardClose");
    await click("#back");
    assert.match(await page.locator("#list .row").first().innerText(), /Arman/);
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector("#list .row.pinned.muted");
    assert.equal(await page.isChecked("#dark"), true);
    assert.equal(await page.inputValue("#fontSize"), "22");
    await maya();
    assert.equal(await page.inputValue("#draft"), "Draft to keep");
    assert.equal(await page.textContent(".reaction"), "❤️");
    await click(".reaction");
    assert.equal(await page.locator(".reaction").count(), 0);
    await page.locator(".bubble").last().locator(".bodyText").click();
    page.once("dialog", (d) => d.accept());
    await click("#deleteText");
    assert(!/Meet you there!/.test(await page.innerText("#messages")));
    await type(" ");
    assert(await page.isDisabled("#send"));
    await page.setInputFiles("#picker", {
      name: "fake.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("not an image"),
    });
    await page.getByText(/Could not read this photo/).waitFor();
    assert(await page.isEnabled("#attach"));
    await page.context().setOffline(false);
    await page.evaluate(() => {
      const input = document.querySelector("#draft");
      for (let i = 0; i < 165; i++) {
        input.value = "Test message " + i;
        input.dispatchEvent(new Event("input"));
        document.querySelector("#send").click();
      }
    });
    assert((await page.locator(".bubble").count()) <= 150);
    assert.equal(JSON.parse(await local(key))[1].extra.length, 145);
    await page.reload();
    await maya();
    assert.equal(await page.locator(".bubble").count(), 25);
    await page.locator("#history").evaluate((el) => (el.scrollTop = 0));
    const first = await page
      .locator(".bubble")
      .first()
      .getAttribute("data-message");
    const getY = async () =>
      (await page.locator('[data-message="' + first + '"]').boundingBox()).y;
    const y = await getY();
    await click("#older");
    assert.equal(await page.locator(".bubble").count(), 50);
    assert(
      Math.abs(y - (await getY())) < 3,
      "loading older rows must preserve the viewport",
    );
    await click("#jump");
    await page.waitForFunction(() => document.querySelector("#jump").hidden);
    await page.setViewportSize({ width: 667, height: 375 });
    await page.waitForFunction(
      () => document.querySelector("main").clientHeight <= 376,
    );
    await type("این یک متن فارسی است");
    await click("#send");
    assert.match(await page.locator(".bubble").last().innerText(), /فارسی/);
    assert(
      await page.evaluate(
        () =>
          document.querySelector("#composer").getBoundingClientRect().bottom <=
          innerHeight + 1,
      ),
    );
    await click("#back");
    await settings();
    page.once("dialog", (d) => d.accept());
    await click("#clear");
    await page.waitForSelector("#demo");
    assert.equal(await local(key), null);
    assert.deepEqual(errors, []);
    assert(!requests.some((r) => /client-|\.wasm|^wss:/.test(r)));
    console.log(
      "Demo actions, offline deep link, drafts, reset and 165-message history passed",
    );
  } finally {
    await page.close();
  }
}
