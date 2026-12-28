import { createStore, get, set, del, clear } from "idb-keyval";
import { prepare, asFile } from "./images.js";
const store = createStore("feather-demo-images", "photos");
const scenery = import.meta.glob("./scenery/*.jpg", {
  eager: true,
  import: "default",
});
const sample = (name) => scenery["./scenery/" + name + ".jpg"];
let me;
import { initialize } from "@ionic/core/components";
import { defineCustomElement } from "@ionic/core/components/ion-toggle";
import {
  createElement,
  ArrowRight,
  ArrowUpRight,
  MessagesSquare,
  RotateCcw,
  SlidersHorizontal,
  SquarePen,
  ImagePlus,
  Smile,
  ChevronRight,
  Search,
  ContactRound,
  Phone,
  Settings,
  ChevronLeft,
  ArrowDown,
  ArrowUp,
  X,
} from "lucide";
initialize({ mode: "ios", inputShims: false, scrollAssist: false });
defineCustomElement();
const icons = {
  ArrowRight,
  ArrowUpRight,
  MessagesSquare,
  RotateCcw,
  SlidersHorizontal,
  SquarePen,
  ImagePlus,
  Smile,
  ChevronRight,
  Search,
  ContactRound,
  Phone,
  Settings,
  ChevronLeft,
  ArrowDown,
  ArrowUp,
  X,
};
for (const el of document.querySelectorAll("[data-icon]"))
  el.replaceWith(createElement(icons[el.dataset.icon]));
const photos = import.meta.glob("./faces/*.jpg", {
  eager: true,
  import: "default",
});
const $ = (s) => document.querySelector(s);
const ui = Object.fromEntries(
  [...document.querySelectorAll("[id]")].map((e) => [e.id, e]),
);
const main = $("main"),
  head = $("#thread header");
const node = (tag, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  return e;
};
let client, iterator, current, timer;
const dialogs = new Map();
const clock = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
});
function warn(s) {
  clearTimeout(timer);
  ui.notice.hidden = false;
  ui.notice.textContent = s;
  timer = setTimeout(() => (ui.notice.hidden = true), 4500);
}
function ask(label, type, autocomplete) {
  ui.status.textContent = "";
  ui.auth.hidden = false;
  ui.prompt.textContent = label;
  ui.prompt.htmlFor = "value";
  ui.value.type = type;
  ui.value.autocomplete = autocomplete;
  ui.value.inputMode = type === "text" ? "numeric" : type;
  ui.value.focus();
  return new Promise((resolve) => {
    ui.auth.onsubmit = (e) => {
      e.preventDefault();
      const v = ui.value.value;
      ui.value.value = "";
      ui.auth.hidden = true;
      ui.status.textContent = "Connecting…";
      resolve(v);
    };
  });
}
ui.cancel.onclick = () => {
  localStorage.removeItem("app");
  location.reload();
};
ui.login.onclick = () => {
  ui.welcome.classList.add("signing");
  ui.actions.hidden = true;
  ui.setup.hidden = ui.cancel.hidden = false;
};
ui.setup.onsubmit = (e) => {
  e.preventDefault();
  const config = [Number(ui.setup[0].value), ui.setup[1].value];
  ui.setup.reset();
  localStorage.setItem("app", JSON.stringify(config));
  connect(config);
};
async function connect(config) {
  ui.welcome.classList.add("signing");
  ui.actions.hidden = ui.setup.hidden = true;
  ui.cancel.hidden = false;
  ui.status.textContent = "Connecting…";
  try {
    const { create } = await import("./client.js");
    client = create(...config);
    me = await client.start({
      phone: () => ask("Phone number with country code", "tel", "tel"),
      code: () =>
        ask("Enter your Telegram login code", "text", "one-time-code"),
      password: () =>
        ask("Two-step verification password", "password", "current-password"),
      invalidCodeCallback: () => warn("Incorrect code or password. Try again."),
    });
    client.onNewMessage.add(receive);
    client.onUserTyping.add((update) => {
      if (update.userId !== me.id) showTyping(update.chatId, update.status);
    });
    iterator = client.iterDialogs({ chunkSize: 20 });
    enter();
  } catch {
    ui.status.textContent =
      "Connection or sign-in failed. Check your app credentials and network, then try again.";
  }
}

const samples = [
  [
    "Maya Chen",
    "Are you free this weekend?",
    "Saturday morning works for me ☀️",
    "Perfect! Let’s meet by the lake 🌿",
  ],
  [
    "Weekend rides",
    "New route along the river?",
    "I’ll bring the coffee",
    "Sam: Can we start at nine?",
    "🚲",
  ],
  ["Arman", "فردا وقت داری؟", "آره، صبح چطوره؟", "عالیه، پس می‌بینمت 🙌"],
  [
    "Design studio",
    "Just pushed a new build",
    "The spacing looks better now",
    "Lily: The new icons look great!",
    "🎨",
  ],
  [
    "Lily Park",
    "Could you share your notes?",
    "Just sent them to you",
    "Thank you so much 💛",
  ],
  [
    "Theo Reed",
    "See you downstairs",
    "I’m next to the bookstore",
    "On my way!",
  ],
  [
    "Nora Kim",
    "What a sunset!",
    "We should go there again",
    "Let’s meet tomorrow",
  ],
  [
    "Coffee club",
    "The new café is open",
    "I hear the espresso is great",
    "Nora: Who’s in for Saturday?",
    "☕",
  ],
  ["Alex Hill", "Just got home", "That was fun!", "Thanks for coming over"],
  [
    "Zoe Miller",
    "Did you see the new photos?",
    "Yes, beautiful colors",
    "I’ll send you the rest later",
  ],
];
const storageKey = "feather-demo-v2";
const state = JSON.parse(localStorage.getItem(storageKey) || "{}");
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    warn("Demo storage is full.");
  }
}
function* demo() {
  const data = samples.map(([displayName, a, b, c, emoji], i) => {
    const peer = {
      id: i + 1,
      displayName,
      emoji,
      type: emoji ? "group" : "user",
    };
    const saved = (state[peer.id] ??= {
      created: Date.now() - (i * 22 + 1) * 60000,
      extra: [],
    });
    const log = [a, b, c].map((text, j) => ({
      id: j + 1,
      chat: peer,
      date: new Date(saved.created - (2 - j) * 60000),
      text,
      isOutgoing: j === 1,
      sample:
        j === 2
          ? ["lake", "ride", null, "studio", null, null, "sunset", "coffee"][i]
          : null,
    }));
    for (const m of saved.extra)
      log.push({ ...m, date: new Date(m.date), isOutgoing: true, chat: peer });
    return {
      peer,
      log,
      lastMessage: log[log.length - 1],
      unreadCount: !saved.read && i % 3 === 0 ? 2 : 0,
    };
  });
  persist();
  yield* data.sort((a, b) => b.lastMessage.date - a.lastMessage.date);
}
ui.demo.onclick = () => {
  iterator = demo();
  ui.mode.hidden = false;
  ui.logout.textContent = "Exit demo";
  ui.storage.textContent =
    "Demo messages are saved only in this browser. You can clear them at any time.";
  ui.clear.hidden = false;
  enter();
};
ui.clear.onclick = async () => {
  if (confirm("Clear your demo messages on this device?")) {
    await clear(store).catch(() => warn("Could not clear photos"));
    localStorage.removeItem(storageKey);
    location.reload();
  }
};
function enter() {
  ui.welcome.hidden = true;
  main.hidden = false;
  loadProfile();
  more();
}
ui.logout.onclick = async () => {
  if (client) {
    ui.logout.disabled = true;
    try {
      await client.logOut();
      await client.destroy();
      localStorage.removeItem("app");
    } catch {
      warn("Sign out failed. Check Telegram → Devices.");
      ui.logout.disabled = false;
      return;
    }
  }
  location.reload();
};
function add(d) {
  const id = d.peer.id;
  if (dialogs.has(id)) return;
  const row = node("button", "", "row"),
    name = d.peer.displayName || "Unknown",
    avatar = node(
      "span",
      d.peer.emoji ||
        name
          .split(" ")
          .slice(0, 2)
          .map((w) => Array.from(w)[0])
          .join("")
          .toUpperCase(),
      "face",
    );
  avatar.style.setProperty(
    "--h",
    [215, 164, 258, 23, 330, 200][Math.abs(id) % 6],
  );
  const photo =
    !client &&
    (photos["./faces/" + id + ".jpg"] ||
      sample({ 2: "ride", 4: "studio", 8: "coffee" }[id]));
  if (client && d.peer.photo?.thumb)
    avatar.replaceChildren(picture(toURL(d.peer.photo.thumb)));
  if (photo) {
    const img = new Image();
    img.alt = "";
    img.src = photo;
    avatar.replaceChildren(img);
    if ([1, 5, 7].includes(id)) avatar.classList.add("online");
  }
  const summary = node("span", "", "summary"),
    preview = node("em"),
    meta = node("span"),
    time = node("time"),
    count = node("b");
  const lower = node("span");
  meta.append(node("strong", name), time);
  preview.dir = "auto";
  lower.append(preview, count);
  summary.append(meta, lower);
  row.append(avatar, summary);
  const entry = { d, row, name, preview, time, count, draft: "", last: null };
  dialogs.set(id, entry);
  update(entry, d.lastMessage, d.unreadCount);
  row.onclick = () => openChat(entry);
  ui.list.append(row);
}
function update(e, m, n) {
  e.last = m;
  e.preview.textContent = m
    ? hasPhoto(m)
      ? "📷 " + (m.text || "Photo")
      : m.text || "Media or service message"
    : "No messages";
  e.time.textContent = m ? clock.format(m.date) : "";
  e.count.textContent = n || "";
  e.count.hidden = !n;
  const total = [...dialogs.values()].reduce(
    (sum, x) => sum + Number(x.count.textContent),
    0,
  );
  ui.badge.hidden = !total;
  ui.badge.textContent = total > 99 ? "99+" : total;
}
async function more() {
  ui.more.disabled = true;
  try {
    for (let i = 0; i < 20; i++) {
      const next = await iterator.next();
      if (next.done) {
        ui.more.hidden = true;
        break;
      }
      add(next.value);
    }
  } catch {
    warn("Could not load chats. Reload to retry.");
  } finally {
    ui.search.oninput();
    ui.more.disabled = false;
    renderPeople();
  }
}
ui.more.onclick = more;

ui.search.oninput = () => {
  let found = 0;
  for (const e of dialogs.values()) {
    e.row.hidden = !e.name
      .toLowerCase()
      .includes(ui.search.value.trim().toLowerCase());
    if (!e.row.hidden) found++;
  }
  ui.empty.hidden = !!found;
};
function renderPeople() {
  ui.people.replaceChildren();
  ui.recents.replaceChildren();
  function item(e, note) {
    const row = e.row.cloneNode(true);
    row.hidden = false;
    row.classList.remove("selected");
    row.querySelector("time").remove();
    row.querySelector("b").remove();
    row.querySelector("em").textContent = note;
    row.onclick = () => openChat(e);
    return row;
  }
  for (const e of [...dialogs.values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (e.d.peer.type === "user") ui.people.append(item(e, "Message"));
  }
  if (client) {
    ui.callNote.textContent = "Call history is only available in the demo.";
    return;
  }
  for (const [id, note] of [
    [1, "↙  Incoming · Today"],
    [6, "↗  Outgoing · Yesterday"],
    [5, "Missed · Yesterday"],
    [3, "↙  Incoming · Monday"],
  ]) {
    const e = dialogs.get(id);
    if (!e) continue;
    const row = item(e, note);
    if (id === 5) row.querySelector("strong").style.color = "#e53b46";
    ui.recents.append(row);
  }
}
const tabs = [...document.querySelectorAll("[data-tab]")];
function tab(key) {
  for (const btn of tabs) {
    const active = btn.dataset.tab === key;
    ui[btn.dataset.tab].hidden = !active;
    if (active) {
      btn.setAttribute("aria-current", "page");
      ui.title.textContent =
        key === "inbox" ? "Feathergram" : btn.textContent.trim();
    } else btn.removeAttribute("aria-current");
  }
  ui.new.hidden = ui.find.hidden = key !== "inbox";
  if (key === "contacts") renderPeople();
}
tabs.forEach((btn) => (btn.onclick = () => tab(btn.dataset.tab)));
ui.new.onclick = () => tab("contacts");
function leave() {
  if (current) {
    clearTyping();
    current.entry.draft = ui.draft.value;
    current.entry.distance = distance();
    ui.draft.blur();
    current.entry.row.classList.remove("selected");
  }
  current = null;
  ui.emojis.hidden = true;
  ui.tray.hidden = true;
  releaseImages();
  main.classList.remove("open");
  $("h3").hidden = false;
  head.hidden = ui.history.hidden = ui.composer.hidden = true;
  ui.messages.replaceChildren();
  ui.jump.hidden = true;
}
ui.back.onclick = leave;
function openChat(entry) {
  if (current?.entry === entry) return;
  leave();
  if (!client) {
    state[entry.d.peer.id].read = true;
    persist();
    update(entry, entry.last, 0);
  }
  ui.avatar.replaceChildren(entry.row.firstChild.cloneNode(true));
  ui.presence.textContent = client
    ? statusLabel(entry.d.peer)
    : entry.d.peer.emoji
      ? "Group · Demo"
      : entry.row.firstChild.classList.contains("online")
        ? "online"
        : "Demo conversation";
  current = { entry, seen: new Set(), status: ui.presence.textContent };
  entry.row.classList.add("selected");
  ui.name.textContent = entry.name;
  ui.draft.value = entry.draft;
  main.classList.add("open");
  $("h3").hidden = true;
  head.hidden = ui.history.hidden = ui.composer.hidden = false;
  ui.older.hidden = !client;
  showTray();
  fitDraft();
  older();
}
function bubble(m) {
  const b = node(
    "div",
    m.text || (hasPhoto(m) ? "" : "Media or service message"),
    "bubble" + (m.isOutgoing ? " out" : ""),
  );
  b.dir = "auto";
  if (hasPhoto(m)) addImage(b, m);
  if (
    !hasPhoto(m) &&
    m.text &&
    /^(?:\p{Extended_Pictographic}|[\uFE0F\u200D]){1,6}$/u.test(m.text)
  )
    b.classList.add("bigEmoji");
  if (!m.isOutgoing && m.chat.type !== "user" && m.sender)
    b.prepend(node("strong", m.sender.displayName));
  b.append(node("time", clock.format(m.date)));
  return b;
}
async function older() {
  const s = current,
    h = ui.history,
    d = s.entry.d;
  ui.older.disabled = true;
  try {
    const page = client
      ? await client.getHistory(d.peer.inputPeer, {
          limit: 25,
          offset: s.offset,
        })
      : [...d.log].reverse();
    if (current !== s) return;
    const prev = h.scrollHeight;
    for (const m of page)
      if (!s.seen.has(m.id)) {
        ui.messages.prepend(bubble(m));
        s.seen.add(m.id);
      }
    ui.older.hidden = !page.next || page.length < 25 || s.seen.size >= 150;
    if (!s.offset && page.length) {
      const date = page[0].date;
      const label =
        date.toDateString() === new Date().toDateString()
          ? "Today"
          : date.toLocaleDateString("en", { month: "short", day: "numeric" });
      ui.messages.prepend(node("span", label, "day"));
    }
    h.scrollTop = s.offset
      ? h.scrollTop + h.scrollHeight - prev
      : h.scrollHeight - (s.entry.distance || 0);
    s.offset = page.next;
  } catch {
    warn("History unavailable. Tap Earlier messages to retry.");
  } finally {
    if (current === s) ui.older.disabled = false;
  }
}
ui.older.onclick = older;
function receive(m) {
  if (!dialogs.has(m.chat.id)) add({ peer: m.chat });
  const e = dialogs.get(m.chat.id);
  if (e.last?.id !== m.id) {
    update(
      e,
      m,
      Number(e.count.textContent) +
        Number(!m.isOutgoing && current?.entry !== e),
    );
    ui.list.prepend(e.row);
    ui.search.oninput();
  }
  if (current?.entry !== e || current.seen.has(m.id)) return;
  const h = ui.history,
    follow = m.isOutgoing || h.scrollHeight - h.scrollTop - h.clientHeight < 70;
  if (!m.isOutgoing) clearTyping();
  const fresh = bubble(m);
  fresh.classList.add("fresh");
  ui.messages.append(fresh);
  current.seen.add(m.id);
  if (ui.messages.childElementCount > 150) {
    const src = ui.messages.firstElementChild.querySelector("img")?.src;
    if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
    ui.messages.firstChild.remove();
    ui.older.hidden = true;
  }
  if (follow) h.scrollTop = h.scrollHeight;
}
ui.composer.onsubmit = async (ev) => {
  ev.preventDefault();
  const s = current,
    d = s.entry.d,
    text = ui.draft.value.trim();
  const image = s.entry.image;
  if ((!text && !image) || s.entry.sending) return;
  if (image && text.length > 1024)
    return warn("Shorten the caption to 1,024 characters.");
  if (image) {
    ui.send.disabled = true;
    ui.attach.disabled = true;
    ui.remove.disabled = true;
  }
  s.entry.sending = true;
  try {
    const m = client
      ? image
        ? await client.sendMedia(
            d.peer.inputPeer,
            { type: "photo", file: asFile(image) },
            { caption: text },
          )
        : await client.sendText(d.peer.inputPeer, text)
      : {
          id: d.lastMessage.id + 1,
          chat: d.peer,
          text,
          date: new Date(),
          isOutgoing: true,
        };
    if (!client) {
      if (image) {
        sentPhoto.set(m, image);
        m.imageKey = d.peer.id + "-" + m.id;
        await set(m.imageKey, await image.arrayBuffer(), store);
      }
      d.log.push(m);
      d.lastMessage = m;
      const extra = state[d.peer.id].extra;
      extra.push({ text, id: m.id, date: m.date, imageKey: m.imageKey });
      if (extra.length > 145) {
        const old = extra.shift();
        if (old.imageKey) del(old.imageKey, store);
        d.log.splice(3, 1);
      }
      persist();
    }
    if (image) {
      if (client) sentPhoto.set(m, image);
      s.entry.image = null;
      if (current?.entry === s.entry) showTray();
    }
    ui.emojis.hidden = true;
    if (current?.entry === s.entry && ui.draft.value.trim() === text)
      ui.draft.value = "";
    if (s.entry.draft.trim() === text) s.entry.draft = "";
    if (current?.entry === s.entry) fitDraft();
    receive(m);
    if (!client && current === s) showTyping(d.peer.id, "typing", 2600);
  } catch {
    warn("Could not send. Your draft is saved in this tab.");
  } finally {
    s.entry.sending = false;
    if (current?.entry === s.entry) showTray();
  }
};
window.addEventListener("offline", () => warn("You’re offline."));
const distance = () =>
  Math.max(
    0,
    ui.history.scrollHeight - ui.history.scrollTop - ui.history.clientHeight,
  );
function bottom() {
  ui.history.scrollTop = ui.history.scrollHeight;
}
ui.history.onscroll = () => (ui.jump.hidden = !current || distance() < 100);
ui.jump.onclick = bottom;
function fitDraft() {
  const follow = distance() < 55;
  ui.draft.style.height = "auto";
  ui.draft.style.height = Math.min(98, ui.draft.scrollHeight + 2) + "px";
  ui.send.disabled =
    !!current?.entry.sending ||
    (!current?.entry.image && !ui.draft.value.trim());
  if (follow) bottom();
}
ui.draft.oninput = fitDraft;
ui.send.onpointerdown = (e) => {
  if (document.activeElement === ui.draft) e.preventDefault();
};
ui.draft.onkeydown = (e) => {
  if (
    e.key === "Enter" &&
    !e.isComposing &&
    !e.shiftKey &&
    ui.enterKey.checked
  ) {
    e.preventDefault();
    ui.send.click();
  }
};
function resize() {
  const viewport = window.visualViewport;
  const h = viewport?.height || innerHeight;
  const follow = distance() < 65;
  main.style.height = h + "px";
  main.style.top = (viewport?.offsetTop || 0) + "px";
  if (follow && current) bottom();
}
window.visualViewport?.addEventListener("resize", resize);
window.visualViewport?.addEventListener("scroll", resize);
window.addEventListener("resize", resize);
resize();
function toggleEnter() {
  localStorage.setItem("enterKey", ui.enterKey.checked);
  ui.draft.setAttribute("enterkeyhint", ui.enterKey.checked ? "send" : "enter");
}
ui.enterKey.checked = localStorage.getItem("enterKey") !== "false";
ui.enterKey.addEventListener("ionChange", toggleEnter);
toggleEnter();
let previous;
function showProxy() {
  ui.result.textContent = "";
  ui.relay.hidden = ui.relay.disabled = !ui.proxy.checked;
  ui.relay.required = ui.proxy.checked;
  ui.explain.textContent = ui.proxy.checked
    ? "Enter a trusted WSS relay host using the Feathergram Worker protocol. SOCKS5 and MTProxy are not supported."
    : "Connect directly to Telegram from this device.";
}
ui.proxy.addEventListener("ionChange", showProxy);
for (const button of document.querySelectorAll(".connection"))
  button.onclick = () => {
    previous = button;
    ui.relay.value = (localStorage.getItem("relay") || "").replace(
      "wss://",
      "",
    );
    ui.proxy.checked = !!ui.relay.value;
    showProxy();
    ui.shade.hidden = false;
    ui.close.focus({ preventScroll: true });
  };
ui.close.onclick = () => {
  ui.shade.hidden = true;
  previous.focus({ preventScroll: true });
};
ui.shade.onclick = (e) => {
  if (e.target === ui.shade) ui.close.click();
};
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    if (!ui.viewer.hidden) ui.dismiss.click();
    else if (!ui.profile.hidden) ui.discard.click();
    else if (!ui.details.hidden) ui.cardClose.click();
    else if (!ui.emojis.hidden) ui.smile.click();
    else if (!ui.shade.hidden) ui.close.click();
    else if (current) leave();
  }
};
ui.network.onsubmit = (e) => {
  e.preventDefault();
  const host = proxyHost();
  if (!host) return;
  if (ui.proxy.checked) localStorage.setItem("relay", "wss://" + host);
  else localStorage.removeItem("relay");
  ui.close.click();
  warn(client ? "Saved. Reload to reconnect." : "Connection saved");
};
const sentPhoto = new WeakMap();
const toURL = (bytes) =>
  URL.createObjectURL(
    bytes instanceof Blob ? bytes : new Blob([bytes], { type: "image/jpeg" }),
  );
function picture(url, alt = "") {
  const img = new Image();
  img.alt = alt;
  img.src = url;
  return img;
}
function releaseImages() {
  for (const img of ui.messages.querySelectorAll("img"))
    if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
  clearPreview();
}
function clearPreview() {
  if (ui.thumb.src.startsWith("blob:")) URL.revokeObjectURL(ui.thumb.src);
  ui.thumb.removeAttribute("src");
}
function hasPhoto(m) {
  return !!(
    m.sample ||
    m.imageKey ||
    (m.media?.type === "photo" && !m.media.ttlSeconds)
  );
}
function view(src) {
  ui.full.src = src;
  ui.viewer.hidden = false;
  ui.dismiss.focus({ preventScroll: true });
}
ui.viewer.onclick = () => {
  ui.viewer.hidden = true;
  ui.full.removeAttribute("src");
};
const profiles = [
  ["maya.chen", "Weekend hikes, little cafés & 35mm film. 🌿"],
  [
    "",
    "Sunday mornings on two wheels. Bring water and a helmet!",
    "12 members",
  ],
  ["arman", "برنامه‌نویس و عاشق سفر 🌍"],
  ["", "Our space for sketches, feedback and new ideas.", "8 members"],
  ["lilypark", "Flowers, music and good company 🌷"],
  ["theo.reed", "Always on the move."],
  ["norakim", "Sunsets are my favorite color. 🌅"],
  ["", "Coffee walks and local roasters ☕", "24 members"],
  ["alexhill", "Running my first marathon."],
  ["zoemiller", "Photographer • Available for portraits"],
];
function statusLabel(peer) {
  if (peer.type !== "user")
    return peer.membersCount
      ? peer.membersCount + " members"
      : peer.type === "channel"
        ? "Channel"
        : "Group";
  return (
    {
      online: "online",
      offline: "offline",
      recently: "last seen recently",
      within_week: "last seen this week",
      within_month: "last seen this month",
      long_time_ago: "last seen a long time ago",
      bot: "bot",
    }[peer.status] || "Telegram"
  );
}
function clearTyping() {
  if (!current) return;
  clearTimeout(current.typingTimer);
  ui.presence.classList.remove("typing");
  ui.presence.textContent = current.status;
}
function showTyping(id, status, ms = 6000) {
  if (current?.entry.d.peer.id !== id) return;
  clearTyping();
  const label = {
    typing: "typing",
    record_voice: "recording voice",
    upload_photo: "sending a photo",
    upload_video: "sending a video",
  }[status];
  if (!label) return;
  ui.presence.textContent = label;
  ui.presence.classList.add("typing");
  for (let i = 0; i < 3; i++) ui.presence.append(node("i"));
  current.typingTimer = setTimeout(clearTyping, ms);
}
let cardId = 0,
  largePhoto;
function closeCard() {
  cardId++;
  ui.details.hidden = true;
  ui.tiles.replaceChildren();
  ui.cardImage.replaceChildren();
  if (largePhoto) URL.revokeObjectURL(largePhoto);
  largePhoto = null;
}
ui.cardClose.onclick = closeCard;
ui.details.onclick = (e) => {
  if (e.target === ui.details) closeCard();
};
ui.cardImage.onclick = () => {
  const img = ui.cardImage.querySelector("img");
  if (img) view(img.src);
};
function cardPicture(src, name) {
  ui.cardImage.disabled = !src;
  ui.cardImage.replaceChildren(
    src ? picture(src) : node("span", Array.from(name)[0] || "?"),
  );
}
function openCard(self) {
  const id = ++cardId;
  const entry = current?.entry;
  const peer = self ? me : entry.d.peer;
  const group = !self && peer.type !== "user";
  const demo = !client && !self ? profiles[peer.id - 1] : null;
  const name = self ? ui.myName.textContent : entry.name;
  const username = client ? peer.username : self ? "jamieparker" : demo[0];
  ui.cardKind.textContent = self
    ? "My profile"
    : group
      ? "Chat info"
      : "Profile";
  ui.cardName.textContent = name;
  ui.cardStatus.textContent = self
    ? client
      ? "Your account"
      : "Demo account"
    : demo?.[2] || current.status;
  ui.handleRow.hidden = !username;
  ui.handle.textContent = username ? "@" + username : "";
  ui.aboutLabel.textContent = group ? "Description" : "Bio";
  ui.about.textContent = self
    ? profile.bio || "No bio yet"
    : demo
      ? demo[1]
      : "Loading…";
  ui.resume.textContent = self ? "Edit profile" : "Message";
  ui.resume.onclick = () => {
    closeCard();
    if (self) ui.edit.click();
    else ui.draft.focus({ preventScroll: true });
  };
  cardPicture(self ? profileURL : ui.avatar.querySelector("img")?.src, name);
  ui.tiles.replaceChildren();
  if (!self) {
    for (const img of [...ui.messages.querySelectorAll(".photo img")]
      .reverse()
      .slice(0, 12)) {
      const button = node("button");
      button.append(picture(img.src, "Shared photo"));
      button.onclick = () => view(img.src);
      ui.tiles.append(button);
    }
  }
  ui.gallery.hidden = !ui.tiles.childElementCount;
  ui.details.hidden = false;
  ui.card.scrollTop = 0;
  ui.cardClose.focus({ preventScroll: true });
  if (!client) return;
  const full = group
    ? client.getFullChat(peer.inputPeer)
    : client.getFullUser(peer.inputPeer);
  full
    .then((info) => {
      if (id !== cardId) return;
      ui.about.textContent =
        info.bio || (group ? "No description" : "No public bio");
      if (group && info.membersCount)
        ui.cardStatus.textContent = info.membersCount + " members";
    })
    .catch(() => {
      if (id === cardId) ui.about.textContent = "Details unavailable";
    });
  if (!self && peer.photo)
    client
      .downloadAsBuffer(peer.photo.big)
      .then((data) => {
        if (id !== cardId) return;
        largePhoto = toURL(data);
        cardPicture(largePhoto, name);
      })
      .catch(() => {});
}
ui.myPhoto.onclick = () => openCard(true);
ui.peerName.onclick = ui.avatar.onclick = () => openCard(false);
function addImage(b, m) {
  const button = node("button", "View photo", "photo");
  button.setAttribute("aria-label", "View photo");
  b.prepend(button);
  function display(src) {
    const img = picture(src, "Photo");
    img.loading = "lazy";
    button.classList.add("loaded");
    button.replaceChildren(img);
    button.onclick = () => view(src);
  }
  async function load() {
    button.disabled = true;
    button.textContent = "Loading…";
    try {
      const data = m.imageKey
        ? await get(m.imageKey, store)
        : await client.downloadAsBuffer(m.media);
      if (!data) throw Error();
      if (button.isConnected) display(toURL(data));
    } catch {
      button.textContent = "Tap to retry";
      warn("Could not open photo.");
    } finally {
      button.disabled = false;
    }
  }
  if (m.sample) display(sample(m.sample));
  else if (sentPhoto.has(m)) display(toURL(sentPhoto.get(m)));
  else if (m.imageKey) load();
  else {
    button.textContent = m.media.hasSpoiler ? "Reveal photo" : "Download photo";
    button.onclick = load;
  }
}
function showTray() {
  const follow = distance() < 65;
  const entry = current.entry;
  ui.tray.hidden = !entry.image;
  ui.attach.disabled = ui.remove.disabled = !!entry.sending;
  if (!entry.image) clearPreview();
  else if (!ui.thumb.hasAttribute("src")) ui.thumb.src = toURL(entry.image);
  ui.draft.placeholder = entry.image ? "Add a caption" : "Message";
  fitDraft();
  if (follow) bottom();
}
ui.remove.onclick = () => {
  current.entry.image = null;
  showTray();
};
ui.attach.onclick = () => ui.picker.click();
ui.picker.onchange = async () => {
  const file = ui.picker.files[0],
    chat = current;
  if (!file || !chat) return;
  ui.picker.value = "";
  ui.attach.disabled = true;
  try {
    const blob = await prepare(file);
    if (chat !== current) return;
    clearPreview();
    chat.entry.image = blob;
  } catch (e) {
    warn(e.message);
  } finally {
    if (chat === current) showTray();
  }
};
for (const emoji of "😂 🥹 😍 🥰 😎 🤩 😅 😭 😘 🤍 ❤️ 🔥 👍 👏 🙌 🤝 🫶 ✨ 💫 🌈 🦋 🌷 🍓 ☕️ 🎉 💌 🧸 🪐".split(
  " ",
)) {
  const btn = node("button", emoji);
  btn.onclick = () => {
    const el = ui.draft;
    if (el.value.length + emoji.length > 4096) return;
    el.setRangeText(emoji, el.selectionStart, el.selectionEnd, "end");
    fitDraft();
  };
  ui.emojis.append(btn);
}
ui.smile.onclick = () => {
  const follow = distance() < 65;
  ui.emojis.hidden = !ui.emojis.hidden;
  if (follow) bottom();
};
ui.draft.onfocus = () => (ui.emojis.hidden = true);
ui.relay.oninput = () => (ui.result.textContent = "");

let profile, profileURL, chosen, chosenURL;
function paint(el, url) {
  el.replaceChildren();
  if (url) el.append(picture(url));
  else el.textContent = profile.first.slice(0, 1).toUpperCase();
}
function drawProfile(blob) {
  if (profileURL?.startsWith("blob:")) URL.revokeObjectURL(profileURL);
  profileURL = blob ? toURL(blob) : client ? null : photos["./faces/me.jpg"];
  ui.myName.textContent = [profile.first, profile.last]
    .filter(Boolean)
    .join(" ");
  ui.myBio.textContent = profile.bio || "Add a bio";
  paint(ui.profileFace, profileURL);
  paint(ui.myPhoto, profileURL);
}
async function loadProfile() {
  profile = client
    ? { first: me.firstName, last: me.lastName || "" }
    : {
        first: "Jamie",
        last: "Parker",
        bio: "Weekend walks and good coffee 🌿",
        ...state.profile,
      };
  if (client) fetchMyBio(profile);
  drawProfile();
  const original = profile;
  try {
    const blob = client
      ? me.photo && (await client.downloadAsBuffer(me.photo.small))
      : await get("profile", store);
    if (original === profile && blob) drawProfile(blob);
  } catch {}
}
function resetChoice() {
  if (chosenURL) URL.revokeObjectURL(chosenURL);
  chosen = chosenURL = null;
}
function bioCount() {
  ui.remaining.textContent = ui.bio.value.length + " / " + ui.bio.maxLength;
}
ui.bio.oninput = bioCount;
function bindBio() {
  ui.bio.disabled = profile.bio === undefined;
  ui.bio.placeholder = ui.bio.disabled
    ? "Bio unavailable"
    : "A little about you";
  ui.bio.value = profile.bio || "";
  ui.bio.maxLength = Math.max(70, ui.bio.value.length);
  bioCount();
}
async function fetchMyBio(original) {
  try {
    const full = await client.getFullUser("me");
    if (profile !== original) return;
    profile.bio = full.bio || "";
    ui.myBio.textContent = profile.bio || "Add a bio";
    if (!ui.profile.hidden && ui.bio.disabled) bindBio();
  } catch {
    if (profile === original) ui.myBio.textContent = "Bio unavailable";
  }
}
ui.edit.onclick = () => {
  bindBio();
  if (client && profile.bio === undefined) fetchMyBio(profile);
  resetChoice();
  ui.first.value = profile.first;
  ui.last.value = profile.last;
  paint(ui.editFace, profileURL);
  ui.scope.textContent = client
    ? "Saving updates your Telegram account."
    : "Demo profile · Saved only on this device";
  ui.profile.hidden = false;
  ui.editor.scrollTop = 0;
};
ui.change.onclick = () => ui.portrait.click();
ui.portrait.onchange = async () => {
  const file = ui.portrait.files[0];
  if (!file) return;
  ui.portrait.value = "";
  ui.save.disabled = ui.change.disabled = ui.discard.disabled = true;
  try {
    const blob = await prepare(file, true);
    resetChoice();
    chosen = blob;
    chosenURL = toURL(chosen);
    paint(ui.editFace, chosenURL);
  } catch (e) {
    warn(e.message);
  } finally {
    ui.save.disabled = ui.change.disabled = ui.discard.disabled = false;
  }
};
ui.discard.onclick = () => {
  resetChoice();
  ui.profile.hidden = true;
};
ui.editor.onsubmit = async (e) => {
  e.preventDefault();
  if (ui.save.disabled) return;
  const first = ui.first.value.trim(),
    last = ui.last.value.trim();
  const bio = ui.bio.disabled ? profile.bio : ui.bio.value.trim();
  if (!first) return warn("Enter a first name.");
  ui.save.disabled = ui.change.disabled = ui.discard.disabled = true;
  let nameUpdated = false;
  try {
    if (client) {
      if (
        first !== profile.first ||
        last !== profile.last ||
        bio !== profile.bio
      ) {
        me = await client.updateProfile({
          firstName: first,
          lastName: last,
          ...(bio !== undefined && bio !== profile.bio ? { bio } : {}),
        });
        nameUpdated = true;
        profile = { first, last, bio };
        ui.myName.textContent = me.displayName;
        ui.myBio.textContent = bio || "Add a bio";
      }
      if (chosen)
        await client.setMyProfilePhoto({
          type: "photo",
          media: asFile(chosen),
        });
    } else {
      if (chosen) await set("profile", await chosen.arrayBuffer(), store);
      state.profile = { first, last, bio };
      persist();
    }
    profile = { first, last, bio };
    if (chosen) drawProfile(chosen);
    else {
      ui.myName.textContent = [first, last].join(" ").trim();
      paint(ui.myPhoto, profileURL);
      ui.myBio.textContent = profile.bio || "Add a bio";
      paint(ui.profileFace, profileURL);
    }
    ui.discard.onclick();
    warn("Profile saved");
  } catch {
    warn(
      nameUpdated
        ? "Profile details saved. Photo update failed."
        : "Could not save your profile.",
    );
  } finally {
    ui.save.disabled = ui.change.disabled = ui.discard.disabled = false;
  }
};
function setTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  for (const b of document.querySelectorAll("[data-theme].choice"))
    b.setAttribute("aria-pressed", String(theme === b.dataset.theme));
}
for (const b of document.querySelectorAll(".themes button")) {
  b.classList.add("choice");
  b.onclick = () => setTheme(b.dataset.theme);
}
setTheme(localStorage.getItem("theme") || "sky");
ui.intensity.value =
  localStorage.getItem("intensity") ??
  (localStorage.getItem("motion") === "true" ? "0" : "55");
ui.intensity.oninput = () => {
  const n = Number(ui.intensity.value);
  document.body.classList.toggle("still", n === 0);
  document.body.style.setProperty("--duration", 165 + n * 1.65 + "ms");
  document.body.style.setProperty("--travel", n * 0.32 + "px");
  document.body.style.setProperty("--spring", String(1 + n * 0.00022));
  ui.amount.textContent = n ? n + "%" : "Off";
  localStorage.setItem("intensity", String(n));
};
ui.intensity.oninput();
function proxyHost() {
  if (!ui.proxy.checked) return "direct";
  const host = ui.relay.value
    .trim()
    .toLowerCase()
    .replace(/^wss:\/\//, "")
    .replace(/\/$/, "");
  if (!/^([a-z0-9][a-z0-9-]*\.)+[a-z]{2,63}$/.test(host)) {
    warn("Enter a valid relay hostname.");
    return null;
  }
  return host;
}
ui.probe.onclick = () => {
  const host = proxyHost();
  if (!host) return;
  ui.result.textContent = "Testing…";
  ui.probe.disabled = true;
  const start = performance.now();
  let socket, timeout;
  function done(ok) {
    if (!ui.probe.disabled) return;
    clearTimeout(timeout);
    ui.probe.disabled = false;
    ui.result.textContent = ok
      ? "WebSocket connected · " + Math.round(performance.now() - start) + " ms"
      : "Could not open a WebSocket.";
    socket?.close();
  }
  try {
    socket = new WebSocket(
      host === "direct"
        ? "wss://venus.web.telegram.org/apiws"
        : "wss://" + host + "/venus",
      "binary",
    );
    socket.onopen = () => done(true);
    socket.onerror = () => done(false);
    timeout = setTimeout(() => done(false), 7000);
  } catch {
    done(false);
  }
};
const saved = localStorage.getItem("app");
if (saved) connect(JSON.parse(saved));
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
