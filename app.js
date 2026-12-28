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
  ui.actions.hidden = ui.setup.hidden = true;
  ui.cancel.hidden = false;
  ui.status.textContent = "Connecting…";
  try {
    const { create } = await import("./client.js");
    client = create(...config);
    await client.start({
      phone: () => ask("Phone number with country code", "tel", "tel"),
      code: () =>
        ask("Enter your Telegram login code", "text", "one-time-code"),
      password: () =>
        ask("Two-step verification password", "password", "current-password"),
      invalidCodeCallback: () => warn("Incorrect code or password. Try again."),
    });
    client.onNewMessage.add(receive);
    iterator = client.iterDialogs({ chunkSize: 20 });
    enter();
  } catch {
    ui.status.textContent =
      "Connection or sign-in failed. Check your app credentials and network, then try again.";
  }
}
const samples = [
  "Maya Chen",
  "Weekend rides",
  "Arman",
  "Design studio",
  "Lily Park",
  "Theo",
  "Nora",
  "Coffee club",
];
const snippets = [
  "See you by the lake 🌿",
  "Can we start at nine?",
  "سلام، خوبی؟",
  "The new icons look great!",
  "Thanks for sending this",
  "On my way",
  "Let’s meet tomorrow",
  "Who’s in for Saturday?",
];
function* demo() {
  for (let i = 0; i < samples.length; i++) {
    const peer = { id: i + 1, displayName: samples[i] };
    const log = [
      "Hey! Are we still on for tomorrow?",
      "Yes, absolutely.",
      snippets[i],
    ].map((text, j) => ({
      id: j + 1,
      chat: peer,
      date: new Date(Date.now() - (i * 22 + 3 - j) * 60000),
      text,
      isOutgoing: j === 1,
    }));
    yield { peer, log, lastMessage: log[2], unreadCount: i % 3 === 0 ? 2 : 0 };
  }
}
ui.demo.onclick = () => {
  iterator = demo();
  ui.mode.textContent = "Demo";
  ui.logout.textContent = "Exit demo";
  enter();
};
function enter() {
  ui.welcome.hidden = true;
  main.hidden = false;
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
    avatar = node("i", Array.from(name)[0]);
  avatar.style.background = "hsl(" + (Math.abs(id * 47) % 360) + ",49%,46%)";
  const summary = node("span", "", "summary"),
    preview = node("em"),
    meta = node("span"),
    time = node("time"),
    count = node("b");
  summary.append(node("strong", name), preview);
  meta.append(time, count);
  row.append(avatar, summary, meta);
  const entry = { d, row, name, preview, time, count, draft: "", last: null };
  dialogs.set(id, entry);
  update(entry, d.lastMessage, d.unreadCount);
  row.onclick = () => openChat(entry);
  ui.list.append(row);
}
function update(e, m, n) {
  e.last = m;
  e.preview.textContent = m
    ? m.text || "Media or service message"
    : "No messages";
  e.time.textContent = m ? clock.format(m.date) : "";
  e.count.textContent = n || "";
  e.count.hidden = !n;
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
  }
}
ui.more.onclick = more;
ui.search.oninput = () => {
  for (const e of dialogs.values())
    e.row.hidden = !e.name
      .toLowerCase()
      .includes(ui.search.value.toLowerCase());
};
function leave() {
  if (current) {
    current.entry.draft = ui.draft.value;
    current.entry.row.classList.remove("selected");
  }
  current = null;
  main.classList.remove("open");
  $("h3").hidden = false;
  head.hidden = ui.history.hidden = ui.composer.hidden = true;
  ui.messages.replaceChildren();
}
ui.back.onclick = leave;
function openChat(entry) {
  leave();
  current = { entry, seen: new Set() };
  entry.row.classList.add("selected");
  ui.name.textContent = entry.name;
  ui.draft.value = entry.draft;
  main.classList.add("open");
  $("h3").hidden = true;
  head.hidden = ui.history.hidden = ui.composer.hidden = false;
  ui.older.hidden = false;
  older();
}
function bubble(m) {
  const b = node(
    "div",
    m.text || "Media or service message",
    "bubble" + (m.isOutgoing ? " out" : ""),
  );
  b.dir = "auto";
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
    h.scrollTop = s.offset
      ? h.scrollTop + h.scrollHeight - prev
      : h.scrollHeight;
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
    update(e, m, Number(e.count.textContent) + Number(!m.isOutgoing));
    ui.list.prepend(e.row);
    ui.search.oninput();
  }
  if (current?.entry !== e || current.seen.has(m.id)) return;
  const h = ui.history,
    follow = m.isOutgoing || h.scrollHeight - h.scrollTop - h.clientHeight < 70;
  ui.messages.append(bubble(m));
  current.seen.add(m.id);
  if (ui.messages.childElementCount > 150) {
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
  if (!text || s.entry.sending) return;
  s.entry.sending = true;
  try {
    const m = client
      ? await client.sendText(d.peer.inputPeer, text)
      : {
          id: d.log.length + 1,
          chat: d.peer,
          text,
          date: new Date(),
          isOutgoing: true,
        };
    if (!client) d.log.push(m);
    if (current?.entry === s.entry && ui.draft.value.trim() === text)
      ui.draft.value = "";
    if (s.entry.draft.trim() === text) s.entry.draft = "";
    receive(m);
  } catch {
    warn("Could not send. Your draft is saved in this tab.");
  } finally {
    s.entry.sending = false;
  }
};
window.addEventListener("offline", () => warn("You’re offline."));
if (window.visualViewport) {
  const resize = () =>
    (main.style.height = window.visualViewport.height + "px");
  window.visualViewport.addEventListener("resize", resize);
  resize();
}
ui.relay.value = (localStorage.getItem("relay") || "").replace("wss://", "");
ui.network.onsubmit = (e) => {
  e.preventDefault();
  const host = ui.relay.value.trim();
  if (host) localStorage.setItem("relay", "wss://" + host);
  else localStorage.removeItem("relay");
  location.reload();
};
const saved = localStorage.getItem("app");
if (saved) connect(JSON.parse(saved));
