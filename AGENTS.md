# Feathergram

Build an independent English Telegram client. Target iPhone 7 Safari 15.8 at 375 × 667 first. Check narrow screens and a desktop split view before shipping.

## Delivery plan
1. Ship a static HTTPS client with Telegram user authorization, persistent device storage, logout and paginated dialogs.
2. Open a conversation, page backwards and send text. Receive live updates while connected. Leave attachments on demand.
3. Validate real-device sign-in, reconnect, memory and transfer cost. Add media, search and notifications only after those checks.

## Boundaries
Use a maintained MTProto library. Bot API cannot list a user's existing chats. cPanel serves static assets in a dedicated origin. Cloudflare may relay encrypted WebSocket frames to fixed Telegram endpoints only. Never send user login details, session keys or plaintext conversations to either backend. Never log message contents. Never commit credentials, build outputs, browser profiles or local configuration.

Use text nodes for untrusted names and messages. Limit history and avoid automatic media downloads. Run npm ci, npm run build and npm test. Check live behavior with an authorized test account before claiming a release. Publish source only. Never replace an existing site without checking the destination.

## Demo and regression checks
- Keep the English demo reachable at `?demo=1` without starting mtcute or contacting the relay. The browser owns demo data. Preserve existing `feather-demo-v2` messages when updating the schema.
- Keep mock replies, local edit/delete, reactions, mute and pin separate from live account actions. Do not claim that simulated delivery tests verify Telegram.
- Run `WEBKIT=1 npm test` alongside the Chromium suite after building. Capture the compact layout first with `node screenshots.mjs 375-667-wk`. Check the 320 px layout, Android-sized view and desktop split view too.
- Before a static update, compare the live deployment with the previous build. Keep the previous assets for cached sessions. Verify new assets before replacing index.html and update sw.js last.
