# Feathergram

An independent, unofficial Telegram web client for small screens. This early preview targets iPhone 7 on iOS 15.8 and includes a desktop split view. No affiliation with Telegram.

## Try it
[Open the demo](https://feather.jx3.ir/?demo=1) or choose **Explore demo chats**. The demo works without app keys, an account or a proxy. Opening the demo link skips automatic sign-in, even on a device with saved Telegram settings.

### Try a conversation
1. Open Maya Chen and send a message. The typing dots and replies come from a local timer. Switch to another chat before the reply arrives to see an unread badge. Switch off **Demo replies** in Settings for manual tests.
2. Tap a message to reply, copy text or react. Tap your own new text to edit it. **Delete for me** removes a demo message on this device. Tap the reaction again to remove it. Select a quoted message to jump to the original if loaded.
3. Search the loaded messages with the magnifier. Use the arrows to move between results. Select **Earlier messages** to include more history. Tap the down arrow to return to the newest message.
4. Open a chat profile to pin or mute a demo conversation. Muted chats still appear in Unread but do not add to the Chats tab badge. Search the contacts tab or filter the simulated call log by missed calls.
5. Adjust dark mode, message size, wallpaper, motion and Enter behavior in Settings. Text drafts and the last 145 sent or simulated messages per chat stay in this browser. Unsent photos last only while the page is open. **Clear demo history** also resets demo profile, drafts, pins, mutes and photos.

Calls are sample records only. Contact lists are derived from loaded dialogs. Demo content is independent of any Telegram account.

### Real sessions

For a real session, use a trusted HTTPS installation. Register your own application under [Telegram API development tools](https://my.telegram.org/apps) and follow the [Telegram API Terms](https://core.telegram.org/api/terms). Choose **Sign in with Telegram**, enter your app ID and hash, then your international phone number. Follow Telegram's code and two-step verification prompts. Telegram may deliver codes to an existing session and may restrict delivery to third-party apps.

The app configuration is in localStorage. The mtcute session and peer data use IndexedDB. Anyone controlling this site or browser could access them. Use a dedicated origin, secure your hosting account and never share credentials. **Start over** clears app configuration only. Use **Sign out** to end a session. If unavailable, revoke access in Telegram under Settings → Devices and clear site data. Never use a shared device.

## Scope
- Load dialogs in groups of 20, filter them and search loaded names. Start with 25 messages per chat and page back in batches of 25, preserving the visible scroll position. Render up to 150 messages at a time.
- Send text, replies and single photos with an optional caption. Editing, deletion, reactions, pinning and muting are demo features. Tap received photos to download them. Self-destructing photos, general file attachments, secret chats, notifications and full unread synchronization are unsupported. The interface does not mark conversations read.
- The static host distributes code. The browser connects directly to Telegram via mtcute WebSockets by default. A blocked phone network can prevent this. The optional Worker relays encrypted frames. It can observe connection metadata.
- Browser tests target Chromium and Playwright WebKit at 320, 360, 375 and 1280 CSS pixels. The compact test also exercises a 375 × 360 keyboard-sized viewport and 667 × 375 landscape. The smoke test intercepts the WebSocket constructor before login. Real account access, iOS hardware and Cloudflare deployment still need validation.

## Build and host
Use Node 22.12+ or 24 and npm. Run `npm ci`, `npm run build` and `npm test`. Set CHROMIUM to a local browser executable if it is outside /usr/bin/chromium. Use `npm run dev` for local development.

Upload feather-touch.png and the assets directory first, then index.html and sw.js from dist to an empty HTTPS document root. Serve .wasm with application/wasm, enable compression and revalidate index.html on each visit. Keep a strict boundary between the client and other hosted scripts. Do not embed private API credentials into the bundle.

## Optional Cloudflare Worker
1. In Workers & Pages create a Worker and open Edit code. Replace the starter code with [worker.js](worker.js).
2. Under Settings → Variables and Secrets add a text variable named APP_ORIGIN containing your exact HTTPS origin without a trailing slash. For the initial deployment use `https://feather.jx3.ir`. Deploy.
3. On the welcome screen open **Connection settings**. Enable **Use a WebSocket proxy** and enter the Worker hostname only, for example `example.account.workers.dev`, then **Save connection**. Switch the proxy off and save to restore direct mode. Test connection checks a WebSocket handshake only. Raw SOCKS5 and MTProxy are not supported by this browser client. No rebuild is needed.
4. A normal HTTP request should return 403. Test the WebSocket upgrade from your app with a test account. This Worker only allows the five configured Telegram data centers. Origin checks are not authentication. Configure traffic limits and monitor usage. Do not log frames or session details.

## Interface and storage

The app uses native form controls, system fonts and Lucide icons. Small sample portraits from [Random User](https://randomuser.me/photos) are bundled locally for the demo. No runtime third-party avatar requests are made. The interface follows Apple's guidance for [tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) and [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets).

The service worker caches the interface after the first successful load, including the demo entry point. Sample landscapes are fetched when near the visible history and cached when the worker is in control. A photo that has never been fetched may require network access. Telegram client code and WebAssembly download on demand. The worker only serves known static files and never caches API requests. A browser may evict storage. Live account access requires a network connection. Enter sends text by default. Shift+Enter inserts a newline. Change this in Settings.

For an additional browser check, install Playwright WebKit with `npx playwright-core install webkit` and run `WEBKIT=1 npm test` on a system with its runtime dependencies.

## Photos and personalization

Tap a conversation title or avatar to view its profile, public bio, username and up to 12 photos from the loaded conversation. Tap your own avatar to view your account or open Settings → Edit profile to change your name, bio or photo. In demo mode all changes stay local. While signed in, Save updates your actual Telegram profile. Profile details and photos use separate Telegram requests. Bio editing is disabled if the existing bio cannot be retrieved. Review the square crop before saving.

Select a photo with the image button, check its preview, optionally add text, then tap Send. Supported browser-decodable still photos up to 20 MB are flattened to JPEG with a maximum dimension of 1280 pixels, or a 640-pixel square for portraits. The demo keeps photo bytes in IndexedDB and profile names and bios in localStorage. Clearing demo history also resets the demo profile. In Settings adjust the motion slider or choose a chat background. The emoji picker uses the platform emoji font.

The welcome screen links to [official Telegram Web](https://web.telegram.org/) as an independent alternative. Its session does not transfer to Feathergram. See [Telegram API registration](https://core.telegram.org/api/obtaining_api_id).

Demo scenery comes from Unsplash ([lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), [outdoors](https://images.unsplash.com/photo-1552674605-db6ffd4facb5), [coffee](https://images.unsplash.com/photo-1442512595331-e89e73853f31), [road](https://images.unsplash.com/photo-1500530855697-b586d89ba3ee), [sunset](https://images.unsplash.com/photo-1470252649378-9c29740c9fa8)). It is bundled in the static build.

## Browser verification

Run the following commands after installing Chromium and WebKit with their runtime dependencies. The screenshot script checks 15 views per size in a disposable browser context with reduced motion. Pass additional width-height-engine arguments to override the defaults. Screenshots are ignored by Git.

```sh
npm ci
npm run build
npm test
WEBKIT=1 npm test
node screenshots.mjs 375-667-wk 320-568-chr 360-800-chr 1280-800-chr
```

The automated tests use local demo data, a corrupt image fixture, a 165-message burst, browser navigation, reload and offline checks. The sign-in smoke test uses fake credentials and stops at the WebSocket constructor. For a hardware check, open the demo on iOS 15.8, bring up the software keyboard, rotate the phone and revisit a long conversation after switching apps. Check the home screen and Safari separately.

The active chat header shows incoming Telegram typing, recording and upload events. In demo mode a simulated typing indicator appears briefly after sending. No typing status is sent to other users. Motion follows the slider and the system reduced-motion preference.
