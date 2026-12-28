import { createStore, get, set, del, clear } from "idb-keyval";
import { prepare, asFile } from "./images.js";
const store = createStore("feather-demo-images", "photos");
const scenery = import.meta.glob("./scenery/*.jpg", {
  eager: true,
  import: "default",
});
const sample = (name) => scenery["./scenery/" + name + ".jpg"];
let me;
import {
  createElement,
  Bike,
  Palette,
  Coffee,
  Image as ImageIcon,
  ArrowRight,
  ArrowUpRight,
  MessagesSquare,
  RotateCcw,
  SlidersHorizontal,
  SquarePen,
  Paperclip,
  Pin,
  BellOff,
  Moon,
  CheckCheck,
  Check,
  Reply,
  Copy,
  Trash2,
  CornerDownLeft,
  MessageCircle,
  ChevronUp,
  ChevronDown,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  UsersRound,
  Smile,
  ChevronRight,
  Search,
  UserRound,
  Phone,
  Settings,
  ChevronLeft,
  ArrowDown,
  ArrowUp,
  X,
} from "lucide";
const icons = {
  ArrowRight,
  ArrowUpRight,
  MessagesSquare,
  RotateCcw,
  SlidersHorizontal,
  SquarePen,
  Paperclip,
  Pin,
  BellOff,
  Moon,
  CheckCheck,
  Check,
  Reply,
  Copy,
  Trash2,
  CornerDownLeft,
  MessageCircle,
  ChevronUp,
  ChevronDown,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  UsersRound,
  Smile,
  ChevronRight,
  Search,
  UserRound,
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
    "Saturday morning? ☀️",
    "Meet by the lake at 9? 🌿",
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
function readState() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  return {};
}
const state = readState();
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
      read: j === 1,
      sample:
        j === 2
          ? ["lake", "ride", null, "studio", null, null, "sunset", "coffee"][i]
          : null,
    }));
    if (i === 0) {
      log.unshift(
        ...[
          "Found a trail by the lake!",
          "Near the cabins?",
          "Yes, a short walk from the station.",
        ].map((text, j) => ({
          id: j - 2,
          chat: peer,
          date: new Date(saved.created - (8 - j) * 60000),
          text,
          isOutgoing: j === 1,
          read: j === 1,
        })),
      );
    }
    for (const m of saved.extra)
      log.push({
        ...m,
        date: new Date(m.date),
        isOutgoing: !m.incoming,
        chat: peer,
      });
    for (let j = log.length - 1; j >= 0; j--) {
      const m = log[j];
      if (saved.deleted?.includes(m.id)) log.splice(j, 1);
      else if (saved.reactions?.[m.id]) m.reaction = saved.reactions[m.id];
    }
    saved.sequence = Math.max(
      saved.sequence || 3,
      ...saved.extra.map((m) => m.id),
    );

    return {
      peer,
      log,
      lastMessage: log[log.length - 1],
      unreadCount: saved.unread ?? (!saved.read && i % 3 === 0 ? 2 : 0),
    };
  });
  persist();
  yield* data.sort(
    (a, b) => (b.lastMessage?.date || 0) - (a.lastMessage?.date || 0),
  );
}
ui.demo.onclick = () => {
  ui.autoRow.hidden = false;
  ui.autoReply.checked = state.autoReply !== false;
  iterator = demo();
  ui.mode.hidden = false;
  ui.logout.textContent = "Exit demo";
  ui.storage.textContent =
    "Demo messages are saved only in this browser. You can clear them at any time.";
  ui.clear.hidden = false;
  enter();
};
ui.autoReply.onchange = () => {
  state.autoReply = ui.autoReply.checked;
  if (!state.autoReply) {
    for (const e of dialogs.values()) stopReply(e);
    clearTyping();
  }
  persist();
};
function exitDemo() {
  const url = new URL(location.href);
  url.searchParams.delete("demo");
  history.replaceState(null, "", url);
}
ui.clear.onclick = async () => {
  if (
    confirm(
      "Reset all demo chats, photos, drafts and your demo profile on this device?",
    )
  ) {
    for (const e of dialogs.values()) stopReply(e);
    await clear(store).catch(() => warn("Could not clear photos"));
    clearTimeout(draftTimer);
    draftTimer = null;
    localStorage.removeItem(storageKey);
    exitDemo();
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
  if (!client) {
    clearTimeout(draftTimer);
    exitDemo();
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
  if (!client && d.peer.emoji) {
    avatar.replaceChildren(
      createElement({ 2: Bike, 4: Palette, 8: Coffee }[id]),
    );
    avatar.style.setProperty("--h", { 2: 201, 4: 256, 8: 22 }[id]);
  }
  const photo = !client && photos["./faces/" + id + ".jpg"];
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
  const pref = client ? {} : state[id];
  const entry = {
    d,
    row,
    name,
    preview,
    time,
    count,
    draft: pref.draft || "",
    last: null,
    pref,
  };
  if (d.peer.type !== "user")
    meta.firstChild.prepend(createElement(UsersRound));
  row.classList.toggle("muted", !!pref.muted);
  dialogs.set(id, entry);
  update(entry, d.lastMessage, d.unreadCount);
  row.onclick = () => openChat(entry);
  ui.list.append(row);
}
let folder = "all",
  activeTab = "inbox";
function update(e, m, n) {
  e.last = m;
  const draft = e !== current?.entry && e.draft.trim();
  e.preview.replaceChildren();
  if (draft) e.preview.append(node("span", "Draft: ", "draftLabel"), draft);
  else if (m) {
    if (m.isOutgoing)
      e.preview.append(createElement(!client && m.read ? CheckCheck : Check));
    if (hasPhoto(m)) e.preview.append(createElement(ImageIcon));
    e.preview.append(
      m.text || (hasPhoto(m) ? "Photo" : "Media or service message"),
    );
  } else e.preview.textContent = "No messages";
  e.time.textContent = m ? shortDate(m.date) : "";
  e.row.classList.toggle("pinned", !!e.pref.pinned);
  e.row.classList.toggle("muted", !!e.pref.muted);
  if (e.pref.muted) e.time.prepend(createElement(BellOff));
  e.unread = Number(n) || 0;
  e.count.textContent = e.unread || "";
  e.count.classList.toggle("pinBadge", !e.unread && !!e.pref.pinned);
  if (!e.unread && e.pref.pinned) e.count.append(createElement(Pin));
  e.count.hidden = !e.unread && !e.pref.pinned;
}
function shortDate(t) {
  const today = new Date();
  if (today.toDateString() === t.toDateString()) return clock.format(t);
  today.setDate(today.getDate() - 1);
  if (today.toDateString() === t.toDateString()) return "Yesterday";
  return t.toLocaleDateString("en", { month: "short", day: "numeric" });
}
function orderChats() {
  const sorted = [...dialogs.values()].sort(
    (a, b) =>
      Number(!!b.pref.pinned) - Number(!!a.pref.pinned) ||
      (b.last?.date || 0) - (a.last?.date || 0),
  );
  let prev = null;
  for (const { row } of sorted) {
    const next = prev ? prev.nextElementSibling : ui.list.firstElementChild;
    if (next !== row) ui.list.insertBefore(row, next);
    prev = row;
  }
  filterChats();
}
function filterChats() {
  const term =
    activeTab === "inbox" ? ui.search.value.trim().toLowerCase() : "";
  let found = 0,
    total = 0,
    unread = 0;
  for (const e of dialogs.values()) {
    if (e.unread) unread++;
    if (!e.pref.muted) total += e.unread;
    const matches =
      folder === "all" ||
      (folder === "unread" && e.unread) ||
      (folder === "user" && e.d.peer.type === "user") ||
      (folder === "group" &&
        ["chat", "supergroup", "group"].includes(e.d.peer.type));
    e.row.hidden = !matches || !e.name.toLowerCase().includes(term);
    if (!e.row.hidden) found++;
  }
  ui.unreadTotal.hidden = !unread;
  ui.unreadTotal.textContent = unread;
  ui.badge.hidden = !total;
  ui.badge.textContent = total > 99 ? "99+" : total;
  ui.empty.hidden = !!found;
  ui.empty.textContent =
    folder === "unread" && !term
      ? "No unread chats"
      : "No matching conversations";
}
const folders = [...ui.folders.querySelectorAll("button")];
for (const btn of folders)
  btn.onclick = () => {
    folder = btn.dataset.filter;
    for (const item of folders)
      item.setAttribute("aria-pressed", String(btn === item));
    filterChats();
    ui.inbox.scrollTop = 0;
  };
ui.search.oninput = () => {
  if (activeTab === "contacts") renderPeople();
  else filterChats();
};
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
    orderChats();
    ui.more.disabled = false;
    renderPeople();
  }
}
ui.more.onclick = more;
let missedOnly = false;
ui.allCalls.onclick = () => {
  missedOnly = false;
  renderPeople();
};
ui.missedCalls.onclick = () => {
  missedOnly = true;
  renderPeople();
};
function renderPeople() {
  ui.people.replaceChildren();
  ui.recents.replaceChildren();
  const term =
    activeTab === "contacts" ? ui.search.value.trim().toLowerCase() : "";
  function item(e, note) {
    const row = e.row.cloneNode(true);
    row.hidden = false;
    row.className = "row";
    row.querySelector("time").remove();
    row.querySelector("b").remove();
    row.querySelector("em").textContent = note;
    row.onclick = () => openChat(e);
    return row;
  }
  for (const e of [...dialogs.values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (e.d.peer.type === "user" && e.name.toLowerCase().includes(term)) {
      const row = item(
        e,
        client
          ? statusLabel(e.d.peer)
          : e.row.querySelector(".online")
            ? "online"
            : "last seen recently",
      );
      if (row.querySelector(".online")) row.classList.add("available");
      ui.people.append(row);
    }
  }
  ui.noContacts.hidden = !!ui.people.childElementCount;
  ui.contactCount.textContent = ui.people.childElementCount + " contacts";
  if (client) {
    ui.callFilters.hidden = true;
    ui.callNote.textContent = "Call history is only available in the demo.";
    return;
  }
  ui.allCalls.setAttribute("aria-pressed", String(!missedOnly));
  ui.missedCalls.setAttribute("aria-pressed", String(missedOnly));
  for (const [id, note, icon] of [
    [1, "Incoming · Today", PhoneIncoming],
    [6, "Outgoing · Yesterday", PhoneOutgoing],
    [5, "Missed · Yesterday", PhoneMissed],
    [3, "Incoming · Monday", PhoneIncoming],
  ]) {
    const e = dialogs.get(id);
    if (!e || (missedOnly && id !== 5)) continue;
    const row = item(e, note);
    row.querySelector("em").prepend(createElement(icon));
    if (id === 5) row.classList.add("missed");
    ui.recents.append(row);
  }
}
const tabs = [...document.querySelectorAll("[data-tab]")];
function tab(key) {
  if (activeTab !== key) ui.search.value = "";
  activeTab = key;
  for (const btn of tabs) {
    const active = btn.dataset.tab === key;
    ui[btn.dataset.tab].hidden = !active;
    if (active) {
      btn.setAttribute("aria-current", "page");
      ui.title.textContent = key === "inbox" ? "Chats" : btn.textContent.trim();
    } else btn.removeAttribute("aria-current");
  }
  ui.new.hidden = ui.folders.hidden = key !== "inbox";
  ui.new.parentElement.classList.toggle("noCompose", ui.new.hidden);
  ui.find.hidden = key !== "inbox" && key !== "contacts";
  ui.search.placeholder =
    key === "contacts" ? "Search contacts" : "Search chats";
  ui.search.setAttribute("aria-label", ui.search.placeholder);
  if (key === "contacts" || key === "calls") renderPeople();
  filterChats();
}
tabs.forEach((btn) => (btn.onclick = () => tab(btn.dataset.tab)));
ui.new.onclick = () => {
  tab("contacts");
  ui.search.focus();
};
function saveDraft(entry) {
  if (entry.edit) return;
  entry.draft = ui.draft.value;
  if (!client) entry.pref.draft = entry.draft;
}
let draftTimer;
function queueDraft() {
  if (!current) return;
  saveDraft(current.entry);
  if (!client) {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(persist, 300);
  }
}
window.addEventListener("pagehide", () => {
  if (!client && draftTimer) persist();
});
function leave() {
  if (current) {
    clearTyping();
    const e = current.entry;
    saveDraft(e);
    e.edit = null;
    e.distance = distance();
    e.loaded = current.seen.size;
    ui.draft.blur();
    e.row.classList.remove("selected");
    current = null;
    if (!client) persist();
    update(e, e.last, e.unread);
    filterChats();
  }
  closeLookup();
  closeMenu();
  ui.emojis.hidden = ui.tray.hidden = ui.quoteBar.hidden = true;
  releaseImages();
  main.classList.remove("open");
  ui.blank.hidden = false;
  head.hidden = ui.history.hidden = ui.composer.hidden = true;
  ui.messages.replaceChildren();
  ui.jump.hidden = true;
}
function backToList() {
  if (history.state?.featherChat) history.back();
  else leave();
}
ui.back.onclick = backToList;
window.addEventListener("popstate", () => {
  if (!current || history.state?.featherChat) return;
  if (!ui.viewer.hidden) ui.dismiss.click();
  if (!ui.details.hidden) closeCard();
  leave();
});
function openChat(entry) {
  if (current?.entry === entry) return;
  leave();
  if (innerWidth <= 700 && !history.state?.featherChat)
    history.pushState({ featherChat: true }, "");
  if (!client) {
    entry.pref.read = true;
    entry.pref.unread = 0;
    persist();
  }
  ui.avatar.replaceChildren(entry.row.firstChild.cloneNode(true));
  ui.presence.textContent = client
    ? statusLabel(entry.d.peer)
    : entry.d.peer.emoji
      ? profiles[entry.d.peer.id - 1][2]
      : entry.row.firstChild.classList.contains("online")
        ? "online"
        : "last seen recently";
  current = { entry, seen: new Map(), status: ui.presence.textContent };
  update(entry, entry.last, client ? entry.unread : 0);
  filterChats();
  entry.row.classList.add("selected");
  ui.name.textContent = entry.name;
  ui.back.querySelector("span").textContent = ui.title.textContent;
  ui.draft.value = entry.draft;
  main.classList.add("open");
  ui.blank.hidden = true;
  head.hidden = ui.history.hidden = ui.composer.hidden = false;
  ui.older.hidden = !client;
  ui.history.scrollTop = 0;
  showTray();
  showQuote();
  older();
  if (entry.timer) showTyping(entry.d.peer.id, "typing");
}

function sender(m) {
  if (m.isOutgoing) return "You";
  return m.sender?.displayName || m.chat.displayName || "Unknown";
}
function summary(m) {
  return m.text || (hasPhoto(m) ? "Photo" : "Media or service message");
}
function bubble(m) {
  const b = node("div", "", "bubble" + (m.isOutgoing ? " out" : ""));
  b.dataset.message = m.id;
  if (!m.isOutgoing && m.chat.type !== "user" && m.sender)
    b.append(node("strong", sender(m), "sender"));
  const replyId = m.replyId ?? m.replyToMessage?.id;
  if (replyId != null) {
    const ref =
      current.seen.get(replyId)?.message ||
      current.entry.d.log?.find((x) => x.id === replyId);
    const quoted = node("button", "", "quote");
    quoted.append(
      node("strong", ref ? sender(ref) : "Reply"),
      node("em", ref ? summary(ref) : "Original message unavailable"),
    );
    quoted.onclick = () => jumpTo(replyId);
    b.append(quoted);
  }
  if (hasPhoto(m)) addImage(b, m);
  if (
    !hasPhoto(m) &&
    m.text &&
    /^(?:\p{Extended_Pictographic}|[\uFE0F\u200D]){1,6}$/u.test(m.text)
  )
    b.classList.add("bigEmoji");
  const body = node(
    "span",
    m.text || (hasPhoto(m) ? "" : summary(m)),
    "bodyText",
  );
  body.dir = "auto";
  b.append(body);
  if (m.reaction) {
    const r = node("button", m.reaction, "reaction");
    r.setAttribute("aria-label", "Remove reaction");
    r.onclick = () => reactTo(m);
    b.append(r);
  }
  const time = node("time", (m.edited ? "edited " : "") + clock.format(m.date));
  if (m.isOutgoing)
    time.append(createElement(!client && m.read ? CheckCheck : Check));
  b.append(time);
  b.tabIndex = 0;
  b.setAttribute(
    "aria-label",
    sender(m) + ": " + summary(m) + ". Message actions",
  );
  b.setAttribute("aria-haspopup", "dialog");
  b.onclick = (ev) => {
    if (!ev.target.closest("button")) openMenu(m);
  };
  b.oncontextmenu = (ev) => {
    ev.preventDefault();
    openMenu(m);
  };
  b.onkeydown = (ev) => {
    if (ev.target === b && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      openMenu(m);
    }
  };
  return b;
}
function dateKey(m) {
  return m.date.toDateString();
}
function day(m) {
  const today = new Date();
  const label =
    dateKey(m) === today.toDateString()
      ? "Today"
      : m.date.toLocaleDateString("en", {
          month: "short",
          day: "numeric",
          year:
            m.date.getFullYear() === today.getFullYear()
              ? undefined
              : "numeric",
        });
  return node("span", label, "day");
}
function drawPage(messages) {
  const frag = document.createDocumentFragment();
  let last;
  // Register the page before rendering, so a reply can resolve its parent.
  for (const m of messages) current.seen.set(m.id, { message: m });
  for (const m of messages) {
    if (!last || dateKey(last) !== dateKey(m)) frag.append(day(m));
    const el = bubble(m);
    current.seen.get(m.id).el = el;
    frag.append(el);
    last = m;
  }
  if (last && current.first && dateKey(last) === dateKey(current.first))
    ui.messages.firstElementChild?.remove();
  if (messages.length) current.first = messages[0];
  ui.messages.prepend(frag);
}
async function older() {
  const s = current,
    h = ui.history,
    d = s.entry.d;
  if (s.fetching) return;
  s.fetching = ui.older.disabled = true;
  try {
    const firstLoad = !s.started;
    const limit = Math.min(
      150 - s.seen.size,
      !client && firstLoad && s.entry.distance
        ? Math.max(25, s.entry.loaded || 0)
        : 25,
    );
    if (limit <= 0) return;
    let page, hasNext;
    if (client) {
      const res = await client.getHistory(d.peer.inputPeer, {
        limit,
        offset: s.offset,
      });
      if (current !== s) return;
      page = [...res].reverse();
      s.offset = res.next;
      hasNext = !!s.offset && page.length === limit;
    } else {
      const end = s.first ? d.log.indexOf(s.first) : d.log.length;
      page = d.log.slice(Math.max(0, end - limit), end);
      hasNext = end > limit;
    }
    const anchor = ui.messages.querySelector(".bubble");
    const before = anchor?.getBoundingClientRect().top;
    const remaining = 150 - s.seen.size;
    if (remaining > 0)
      drawPage(page.filter((m) => !s.seen.has(m.id)).slice(-remaining));
    ui.older.hidden = !hasNext || s.seen.size >= 150;
    if (firstLoad)
      h.scrollTop = h.scrollHeight - h.clientHeight - (s.entry.distance || 0);
    else if (anchor) h.scrollTop += anchor.getBoundingClientRect().top - before;
    s.started = true;
    if (!ui.lookup.hidden) matchMessages(false);
  } catch {
    ui.older.hidden = false;
    warn("History unavailable. Tap Earlier messages to retry.");
  } finally {
    s.fetching = false;
    if (current === s) ui.older.disabled = false;
  }
}
ui.older.onclick = older;
function removeVisible(id) {
  const visible = current.seen.get(id)?.el;
  if (visible) {
    const label = visible.previousElementSibling;
    if (
      label?.classList.contains("day") &&
      !visible.nextElementSibling?.classList.contains("bubble")
    )
      label.remove();
    disposeBubble(visible);
    current.seen.delete(id);
  }
  current.first = current.seen.get(
    Number(ui.messages.querySelector(".bubble")?.dataset.message),
  )?.message;
}
// Only resolve stored media near the viewport. Observers must release detached rows.
const localPhotos = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected) continue;
      localPhotos.unobserve(target);
      target.loadPhoto?.();
    }
  },
  { root: ui.history, rootMargin: "350px 0px" },
);
function discardPhoto(el) {
  localPhotos.unobserve(el);
  const src = el.querySelector("img")?.src;
  if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
}
function disposeBubble(el) {
  const photo = el.querySelector(".photo");
  if (photo) discardPhoto(photo);
  el.remove();
}
function receive(m) {
  if (!dialogs.has(m.chat.id)) add({ peer: m.chat });
  const e = dialogs.get(m.chat.id);
  if (e.last?.id !== m.id && (!client || !e.last || m.id > e.last.id)) {
    const count = e.unread + Number(!m.isOutgoing && current?.entry !== e);
    update(e, m, count);
    if (!client) e.pref.unread = count;
    orderChats();
  }
  if (current?.entry !== e || current.seen.has(m.id)) return;
  const follow = m.isOutgoing || distance() < 70;
  if (!m.isOutgoing) clearTyping();
  const end = ui.messages.lastElementChild;
  if (
    !end ||
    dateKey(current.seen.get(Number(end.dataset.message)).message) !==
      dateKey(m)
  )
    ui.messages.append(day(m));
  const fresh = bubble(m);
  fresh.classList.add("fresh");
  ui.messages.append(fresh);
  current.seen.set(m.id, { el: fresh, message: m });
  current.first ??= m;
  if (current.seen.size > 150) {
    const old = ui.messages.querySelector(".bubble");
    current.seen.delete(Number(old.dataset.message));
    disposeBubble(old);
    if (
      ui.messages.firstElementChild?.nextElementSibling?.classList.contains(
        "day",
      )
    )
      ui.messages.firstElementChild.remove();
    current.first = current.seen.get(
      Number(ui.messages.querySelector(".bubble").dataset.message),
    ).message;
    ui.older.hidden = true;
  }
  if (!ui.lookup.hidden) matchMessages(false);
  if (follow) bottom();
}
function addDemoMessage(entry, record) {
  const { d, pref } = entry;
  const m = { ...record, chat: d.peer, isOutgoing: !record.incoming };
  d.log.push(m);
  d.lastMessage = m;
  pref.extra.push(record);
  if (pref.extra.length > 145) {
    const old = pref.extra.shift();
    if (old.imageKey)
      del(old.imageKey, store).catch(() => warn("Could not clear old photo."));
    if (pref.reactions) delete pref.reactions[old.id];
    const index = d.log.findIndex((x) => x.id === old.id);
    if (index >= 0) d.log.splice(index, 1);
    if (current?.entry === entry && current.seen.has(old.id)) {
      removeVisible(old.id);
      if (entry.edit?.id === old.id || entry.reply?.id === old.id)
        cancelQuote();
    }
  }
  receive(m);
  persist();
}
function stopReply(e) {
  clearTimeout(e.timer);
  e.timer = e.pending = null;
}
function simulateReply(e, record) {
  if (!ui.autoReply.checked) return;
  stopReply(e);
  const id = e.d.peer.id;
  if (current?.entry === e) showTyping(id, "typing", 4000);
  e.pending = record;
  e.timer = setTimeout(() => {
    stopReply(e);
    if (!e.pref.extra.includes(record)) return;
    const responses = [
      [
        "I’ll bring coffee ☕️",
        "See you by the boathouse!",
        "Sounds good to me 🌿",
      ],
      ["Sam: I’ll send the route tonight 🚲", "Lily: See you there!"],
      ["عالیه، می‌بینمت 😊", "مرسی، خبرم کن!"],
      ["Lily: I’ll take a look now.", "Sam: Love it!"],
    ][id - 1] || [
      "Sounds good!",
      "Thanks for letting me know 😊",
      "Talk soon!",
    ];
    const count = e.pref.extra.filter((x) => x.incoming).length;
    for (const item of e.pref.extra) if (!item.incoming) item.read = true;
    for (const m of e.d.log)
      if (m.isOutgoing && m.id > 3) {
        m.read = true;
        if (current?.entry === e)
          current.seen
            .get(m.id)
            ?.el.querySelector("time svg")
            ?.replaceWith(createElement(CheckCheck));
      }
    addDemoMessage(e, {
      id: ++e.pref.sequence,
      incoming: true,
      date: new Date(),
      text: record.imageKey
        ? "Love this photo! 📷"
        : responses[count % responses.length],
    });
  }, 2300);
}
ui.composer.onsubmit = async (ev) => {
  ev.preventDefault();
  const s = current;
  if (!s) return;
  const e = s.entry,
    d = e.d,
    text = ui.draft.value.trim(),
    image = e.image;
  if ((!text && !image) || e.sending || e.preparing) return;
  if (image && text.length > 1024)
    return warn("Shorten the caption to 1,024 characters.");
  if (e.edit) {
    if (!e.pref.extra.some((x) => x.id === e.edit.id)) {
      cancelQuote();
      return warn("This message is no longer available.");
    }
    e.edit.text = text;
    e.edit.edited = true;
    const record = e.pref.extra.find((x) => x.id === e.edit.id);
    Object.assign(record, { text, edited: true });
    const target = e.edit;
    cancelQuote();
    refresh(target);
    update(e, e.last, e.unread);
    persist();
    return;
  }
  e.sending = true;
  showTray();
  const replyId = e.reply?.id;
  try {
    let m, record;
    if (client) {
      const params = replyId == null ? {} : { replyTo: replyId };
      m = image
        ? await client.sendMedia(
            d.peer.inputPeer,
            { type: "photo", file: asFile(image) },
            { caption: text, ...params },
          )
        : await client.sendText(d.peer.inputPeer, text, params);
      if (image) sentPhoto.set(m, image);
    } else {
      const id = ++e.pref.sequence;
      record = { id, text, date: new Date(), replyId };
      if (image) {
        record.imageKey = d.peer.id + "-" + id;
        await set(record.imageKey, await image.arrayBuffer(), store);
      }
    }
    e.reply = null;
    e.image = null;
    if (e.draft.trim() === text) e.draft = "";
    if (!client) e.pref.draft = e.draft;
    if (current?.entry === e) {
      if (ui.draft.value.trim() === text) ui.draft.value = "";
      ui.emojis.hidden = true;
      showQuote();
      showTray();
    }
    if (client) receive(m);
    else {
      addDemoMessage(e, record);
      simulateReply(e, record);
    }
  } catch {
    warn("Could not send. Your draft is saved in this tab.");
  } finally {
    e.sending = false;
    if (current?.entry === e) showTray();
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
function placeJump() {
  const gap =
    ui.thread.getBoundingClientRect().bottom -
    ui.history.getBoundingClientRect().bottom;
  ui.jump.style.bottom = gap + 10 + "px";
}
new ResizeObserver(placeJump).observe(ui.history);
ui.history.onscroll = () => (ui.jump.hidden = !current || distance() < 100);
ui.jump.onclick = bottom;
function fitDraft() {
  const follow = distance() < 55;
  ui.draft.style.height = "auto";
  ui.draft.style.height = Math.min(98, ui.draft.scrollHeight + 2) + "px";
  ui.send.disabled =
    !!current?.entry.sending ||
    !!current?.entry.preparing ||
    (!current?.entry.image && !ui.draft.value.trim());
  if (follow) bottom();
}
ui.draft.oninput = () => {
  fitDraft();
  queueDraft();
};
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
  document.body.style.setProperty("--view-height", h + "px");
  document.body.style.setProperty(
    "--view-offset",
    (viewport?.offsetTop || 0) + "px",
  );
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
ui.enterKey.addEventListener("change", toggleEnter);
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
ui.proxy.addEventListener("change", showProxy);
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
    if (!ui.menu.hidden) closeMenu();
    else if (!ui.viewer.hidden) ui.dismiss.click();
    else if (!ui.profile.hidden) ui.discard.click();
    else if (!ui.details.hidden) ui.cardClose.click();
    else if (!ui.emojis.hidden) ui.smile.click();
    else if (!ui.shade.hidden) ui.close.click();
    else if (!ui.lookup.hidden) closeLookup();
    else if (!ui.quoteBar.hidden) cancelQuote();
    else if (current) backToList();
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
  for (const photo of ui.messages.querySelectorAll(".photo"))
    discardPhoto(photo);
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
  ui.chatTools.hidden = !!(client || self);
  if (!ui.chatTools.hidden) chatTools();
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
  b.append(button);
  function display(src) {
    const img = picture(src, "Photo");
    img.loading = "lazy";
    img.onerror = () => {
      if (!button.isConnected) return;
      button.classList.remove("loaded");
      button.textContent = "Tap to retry";
      button.onclick = () => (m.sample ? display(sample(m.sample)) : load());
    };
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
      button.onclick = load;
      button.textContent = "Tap to retry";
      warn("Could not open photo.");
    } finally {
      button.disabled = false;
    }
  }
  if (m.imageKey || m.sample) {
    button.classList.add("loaded");
    button.loadPhoto = () => {
      if (!button.loadPhoto) return;
      button.loadPhoto = null;
      if (m.sample) display(sample(m.sample));
      else load();
    };
    button.onclick = button.loadPhoto;
    localPhotos.observe(button);
  } else if (sentPhoto.has(m)) display(toURL(sentPhoto.get(m)));
  else {
    button.textContent = m.media.hasSpoiler ? "Reveal photo" : "Download photo";
    button.onclick = load;
  }
}
function showTray() {
  const follow = distance() < 65;
  const entry = current.entry;
  ui.tray.hidden = !entry.image;
  ui.remove.disabled = !!entry.sending;
  ui.attach.disabled = !!(entry.sending || entry.preparing || entry.edit);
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
  chat.entry.preparing = true;
  showTray();
  try {
    const blob = await prepare(file);
    if (chat.entry !== current?.entry) return;
    clearPreview();
    chat.entry.image = blob;
  } catch (e) {
    warn(e.message);
  } finally {
    chat.entry.preparing = false;
    if (chat.entry === current?.entry) showTray();
  }
};
for (const emoji of "😂 🥹 😍 🥰 😎 🤩 😅 😭 😘 🤍 ❤️ 🔥 👍 👏 🙌 🤝 🫶 ✨ 💫 🌈 🦋 🌷 🍓 ☕️ 🎉 💌 🧸 🪐".split(
  " ",
)) {
  const btn = node("button", emoji);
  btn.onclick = () => {
    const el = ui.draft;
    if (
      el.value.length + emoji.length - (el.selectionEnd - el.selectionStart) >
      4096
    )
      return;
    el.setRangeText(emoji, el.selectionStart, el.selectionEnd, "end");
    ui.draft.oninput();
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
  ui.discard.focus({ preventScroll: true });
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
  ui.edit.focus({ preventScroll: true });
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
let menuTarget;
function closeMenu() {
  ui.menu.hidden = true;
  menuTarget = null;
}
function openMenu(m) {
  const e = current.entry;
  if (e.sending || e.preparing) return;
  menuTarget = m;
  ui.menu.hidden = false;
  ui.copy.hidden = !m.text;
  ui.editText.hidden = !!(
    client ||
    !m.isOutgoing ||
    m.id <= 3 ||
    hasPhoto(m) ||
    e.image
  );
  ui.deleteText.hidden = ui.react.hidden = !!client;
  for (const btn of ui.react.children)
    btn.setAttribute("aria-pressed", String(btn.textContent === m.reaction));
  ui.reply.focus({ preventScroll: true });
}
ui.cancelMenu.onclick = closeMenu;
ui.menu.onclick = (ev) => {
  if (ev.target === ui.menu) closeMenu();
};
function refresh(m) {
  const item = current.seen.get(m.id);
  if (!item) return;
  const follow = distance() < 65;
  const el = bubble(m);
  item.el.replaceWith(el);
  disposeBubble(item.el);
  item.el = el;
  if (follow) bottom();
  if (!ui.lookup.hidden) matchMessages(false);
}
function reactTo(m, emoji) {
  const prefs = current.entry.pref;
  prefs.reactions ??= {};
  if (!emoji || emoji === m.reaction) {
    delete prefs.reactions[m.id];
    delete m.reaction;
  } else prefs.reactions[m.id] = m.reaction = emoji;
  persist();
  closeMenu();
  refresh(m);
}
for (const emoji of ["❤️", "👍", "🔥", "😂", "🥰", "👏"]) {
  const btn = node("button", emoji);
  btn.onclick = () => reactTo(menuTarget, emoji);
  ui.react.append(btn);
}
function showQuote() {
  const e = current.entry,
    target = e.edit || e.reply;
  ui.quoteBar.hidden = !target;
  if (target) {
    ui.replyName.textContent = e.edit
      ? "Edit message"
      : "Reply to " + sender(target);
    ui.replyText.textContent = summary(target);
  }
  ui.attach.disabled = !!(e.sending || e.preparing || e.edit);
  ui.send.setAttribute("aria-label", e.edit ? "Save edit" : "Send");
}
function cancelQuote() {
  const e = current.entry;
  if (e.edit) ui.draft.value = e.draft;
  e.reply = e.edit = null;
  showQuote();
  fitDraft();
}
ui.cancelQuote.onclick = cancelQuote;
function composeAction(edit) {
  const e = current.entry,
    target = menuTarget,
    follow = distance() < 65;
  closeMenu();
  cancelQuote();
  if (edit) {
    e.edit = target;
    ui.draft.value = target.text;
  } else e.reply = target;
  showQuote();
  fitDraft();
  if (follow) bottom();
  ui.draft.focus({ preventScroll: true });
}
ui.reply.onclick = () => composeAction(false);
ui.editText.onclick = () => composeAction(true);
ui.copy.onclick = async () => {
  const text = menuTarget.text;
  closeMenu();
  try {
    await navigator.clipboard.writeText(text);
    warn("Text copied");
  } catch {
    warn("Could not copy. Check clipboard permissions.");
  }
};
ui.deleteText.onclick = () => {
  const m = menuTarget;
  closeMenu();
  if (!confirm("Delete this demo message from this device?")) return;
  const e = current.entry,
    { pref, d } = e;
  const record = pref.extra.find((x) => x.id === m.id);
  if (record) {
    pref.extra.splice(pref.extra.indexOf(record), 1);
    if (m.imageKey)
      del(m.imageKey, store).catch(() =>
        warn("Could not delete the photo data."),
      );
    if (record === e.pending) {
      stopReply(e);
      clearTyping();
    }
  } else (pref.deleted ??= []).push(m.id);
  if (pref.reactions) delete pref.reactions[m.id];
  if (e.edit === m || e.reply === m) cancelQuote();
  removeVisible(m.id);
  d.log.splice(d.log.indexOf(m), 1);
  d.lastMessage = d.log[d.log.length - 1];
  for (const { message } of current.seen.values())
    if (message.replyId === m.id) refresh(message);
  if (!current.first && d.log.length) older();
  update(e, d.lastMessage, 0);
  orderChats();
  if (!ui.lookup.hidden) matchMessages(false);
  persist();
};
function jumpTo(id) {
  const el = current.seen.get(id)?.el;
  if (!el) return warn("Original message is not loaded.");
  el.scrollIntoView({ block: "center" });
  el.classList.add("flash");
  setTimeout(() => el.classList.remove("flash"), 1100);
}
let matches = [],
  matchIndex = 0;
function closeLookup() {
  ui.lookup.hidden = true;
  ui.query.value = "";
  for (const el of matches) el.classList.remove("match");
  matches = [];
}
function highlightMatch(scroll) {
  for (const el of matches) el.classList.remove("match");
  const el = matches[matchIndex];
  ui.matchCount.textContent = ui.query.value.trim()
    ? el
      ? matchIndex + 1 + " / " + matches.length
      : "0 results"
    : "";
  ui.prev.disabled = ui.next.disabled = matches.length < 2;
  if (el) {
    el.classList.add("match");
    if (scroll) el.scrollIntoView({ block: "center" });
  }
}
function matchMessages(scroll = true) {
  for (const el of matches) el.classList.remove("match");
  const term = ui.query.value.trim().toLowerCase();
  matches = term
    ? [...ui.messages.querySelectorAll(".bubble")].filter((el) =>
        el.querySelector(".bodyText").textContent.toLowerCase().includes(term),
      )
    : [];
  matchIndex = Math.max(matches.length - 1, 0);
  highlightMatch(scroll);
}
ui.findMessage.onclick = () => {
  if (!ui.lookup.hidden) return closeLookup();
  ui.lookup.hidden = false;
  ui.emojis.hidden = true;
  ui.query.placeholder = "Search loaded messages";
  ui.query.focus();
  matchMessages();
};
ui.closeSearch.onclick = closeLookup;
ui.query.oninput = () => matchMessages();
ui.prev.onclick = () => {
  matchIndex = (matchIndex + matches.length - 1) % matches.length;
  highlightMatch(true);
};
ui.next.onclick = () => {
  matchIndex = (matchIndex + 1) % matches.length;
  highlightMatch(true);
};
ui.query.onkeydown = (ev) => {
  if (ev.key === "Enter") {
    ev.preventDefault();
    ui.next.click();
  }
};
const getDark = () => document.body.classList.contains("dark");
function appearance() {
  document.body.classList.toggle("dark", ui.dark.checked);
  document.querySelector('meta[name="theme-color"]').content = getDark()
    ? "#17212b"
    : "#ffffff";
  document.body.style.setProperty("--message-size", ui.fontSize.value + "px");
  ui.fontLabel.textContent = ui.fontSize.value + " px";
}
ui.dark.checked = localStorage.getItem("dark") === "true";
ui.fontSize.value = localStorage.getItem("fontSize") || "16";
ui.dark.onchange = () => {
  localStorage.setItem("dark", ui.dark.checked);
  appearance();
};
ui.fontSize.oninput = () => {
  const follow = distance() < 70;
  localStorage.setItem("fontSize", ui.fontSize.value);
  appearance();
  if (follow) bottom();
};
appearance();
function chatTools() {
  const pref = current.entry.pref;
  ui.pin.lastElementChild.textContent = pref.pinned ? "Unpin chat" : "Pin chat";
  ui.mute.lastElementChild.textContent = pref.muted ? "Unmute" : "Mute";
}
function toggleChat(key) {
  const e = current.entry;
  e.pref[key] = !e.pref[key];
  chatTools();
  persist();
  update(e, e.last, e.unread);
  orderChats();
}
ui.pin.onclick = () => toggleChat("pinned");
ui.mute.onclick = () => toggleChat("muted");
let startTouch;
ui.history.addEventListener(
  "touchstart",
  (ev) => {
    const pt = ev.touches[0];
    startTouch =
      ev.touches.length === 1 && pt.clientX < 38 && innerWidth <= 700
        ? pt
        : null;
  },
  { passive: true },
);
ui.history.addEventListener(
  "touchend",
  (ev) => {
    const pt = ev.changedTouches[0];
    if (
      startTouch &&
      pt.clientX - startTouch.clientX > 85 &&
      Math.abs(pt.clientY - startTouch.clientY) < 40
    )
      backToList();
    startTouch = null;
  },
  { passive: true },
);

// Keep keyboard navigation within the active sheet on older Safari without inert.
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Tab") return;
  const sheet = [ui.viewer, ui.menu, ui.profile, ui.details, ui.shade].find(
    (x) => !x.hidden,
  );
  if (!sheet) return;
  const focusable = [...sheet.querySelectorAll("button,input,textarea")].filter(
    (x) => !x.disabled && x.offsetWidth,
  );
  if (!focusable.length) return;
  const i = focusable.indexOf(document.activeElement);
  if (
    i === -1 ||
    (!ev.shiftKey && i === focusable.length - 1) ||
    (ev.shiftKey && i === 0)
  ) {
    ev.preventDefault();
    focusable[ev.shiftKey ? focusable.length - 1 : 0].focus();
  }
});
if (history.state?.featherChat) history.replaceState(null, "");
const saved = localStorage.getItem("app");
if (new URLSearchParams(location.search).get("demo") === "1") ui.demo.click();
else if (saved) {
  try {
    connect(JSON.parse(saved));
  } catch {
    ui.status.textContent = "Saved settings unavailable. Sign in again.";
  }
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
