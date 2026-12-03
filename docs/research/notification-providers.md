# Research: hosted notification providers for Cadence

Answers wayfinder ticket [#2 Compare hosted notification providers](https://github.com/ywoqovyx3g/software-factories-for-real-engineers/issues/2) (parent map [#1](https://github.com/ywoqovyx3g/software-factories-for-real-engineers/issues/1)). Researched 2026-12-03 from official docs and pricing pages. This file compares the options. It does **not** pick one: that is a separate human decision.

## What Cadence needs

- Channels: an **in-app feed** and **browser web push** only. No email, no native mobile.
- A **hosted SaaS with a free tier**. No home-grown notifications table.
- Recipients can have any role (Student, Instructor, Platform Admin, Team Admin).
- Stack: SSR React Router app on Node with SQLite. `package.json` pins `react-router` 8.3.0. The map says "v7", but the SSR model is the same.
- **DevUI user switching.** `app/components/dev-ui.tsx` posts a form to `/api/switch-user?redirectTo=…`. The session's user changes and the loaders run again through a client-side navigation, **without a full page reload**. A client-side notification SDK that was set up for user A therefore has to drop A's identity and token and re-authenticate as user B, or its feed keeps showing A's data.

## Candidates at a glance

| | **Knock** | **Novu Cloud** | **MagicBell** | **Courier** | **SuppressionKit** |
|---|---|---|---|---|---|
| Free tier | 10,000 messages/mo, unlimited channels and profiles, 30-day logs, Knock branding [1] | 10,000 workflow runs/mo, **max 5 workflows**, unlimited subscribers, **24 h activity retention**, 3 team members [6] | "Builder": **1,000 deliveries/mo**, 1 project, unlimited users, all integrations [11] | "Developer": 10,000 sends/mo (one template to one recipient = 1 send, however many channels) [15] | Not a notification provider (see below) |
| Prebuilt React feed | `@knocklabs/react`: `NotificationIconButton`, `NotificationFeedPopover`, `NotificationFeed`, plus headless hooks [2][3] | `@novu/react` `<Inbox />` (Bell, Notifications, Preferences, InboxContent), plus hooks [7] | `@magicbell/react`: `FloatingInbox`, `Inbox`, toasts [12] | `@trycourier/courier-react` v9: `CourierInbox`, toasts [16] | n/a |
| Styling | `--rnf-*` CSS variables, unique `rnf-` classes (or drop their CSS), `colorMode="dark"`, `renderItem` [3] | `appearance` prop: `baseTheme` (dark built in), `variables`, `elements` that take **Tailwind classes** or style objects, dynamic callbacks, custom icons [8] | `--magicbell-*` CSS variables, predefined `.magicbell--*` classes, per-component stylesheets [12] | `CourierInboxTheme` object (`mergeTheme(defaultLightTheme, …)`), light/dark themes, `renderListItem` [18] | n/a |
| Browser web push | Yes, via **FCM** (web token from the FCM web SDK, stored as the user's FCM channel data). No Knock web SDK for this [4][5] | Yes, through provider integrations: **FCM** (`webPush` overrides), **OneSignal** (mobile + web), **Pusher Beams** (web), **Pushpad** (web-only) [9] | Yes, **first-party**: `WebPushButton` + MagicBell service-worker script via `importScripts`, no third-party push account needed [12] | Through providers: FCM (Android/iOS/web), OneSignal for browser push [17] | n/a |
| Recipient preferences | Rich `PreferenceSet`: workflows, categories, channel types, channels; environment and tenant defaults; conditions. Hosted preference page or a custom one over the API. No prebuilt React preference component documented [19] | Workflow defaults, "critical" workflows, subscriber global and per-workflow channel preferences. **Built into `<Inbox />`** [10] | Categories × channels; `UserPreferences` React component; `/channels/user_preferences` API [12][13] | Topics-based preference center; `CourierPreferences` React component and `useCourier().preferences` [18] | n/a |
| Node server SDK | `@knocklabs/node`: `workflows.trigger`, users API, `signUserToken` [20] | `@novu/api`: `trigger`, subscribers CRUD, `subscribers.credentials` (push tokens) [21] | `magicbell-js` (`project-client` for server, `user-client`) [13] | `@trycourier/courier`: send, `auth.issueToken` [16] | n/a |
| Client auth | Public key + user id. "Enhanced security" requires an **RS256 JWT** signed with the Knock signing key (`sub`, `exp`). `signUserToken` defaults to 1 h; `onUserTokenExpiring` hook [2] | `applicationIdentifier` + subscriber id. With HMAC turned on, `subscriberHash = HMAC-SHA256(secretKey, subscriberId)` (does not expire) [7] | **HS256 user JWT** you sign with the project Secret Key (`user_external_id` or `user_email`, `api_key`). Docs show 1-year expiry [14] | Server calls `POST /auth/issue-token` with scopes `user_id:<id> inbox:read:messages inbox:write:events [read/write:preferences]` and `expires_in`. Client calls `signIn({userId, jwt})`. No auto-refresh [16] | n/a |
| Copes with DevUI user switch? | Yes: the docs say you can call `authenticate` again "at any time", and the realtime connection restarts. Prop-driven re-auth isn't documented, so remount the provider with `key={user.id}` [2] | Probably: pass the new `subscriber` + `subscriberHash`. Prop-change behaviour isn't documented, so remount with `key` [7] | Yes: the token is the only identity, so give the `ContextProvider` a new token and remount with `key`. Prop-change behaviour isn't documented [12] | Yes: explicit `signOut()` then `signIn()` with the new user's JWT. `signOut` "clears stored credentials, disconnects the real-time socket" [16] | n/a |
| RR SSR fit | Client components (hooks, websocket). Mint the token in a loader, render the feed client-side only | Same. Novu's Next.js example marks the inbox `"use client"`. Mint the hash in a loader | Same. Mint the JWT in a loader. The service worker must be served from `public/` | Same. Mint the JWT in a loader, call `signIn` in an effect | n/a |

## Per-provider notes

### Knock

- **Free tier:** 10k messages/mo, with no hard cap (Knock contacts you to add billing). Unlimited workflows, channels and stored profiles. Knock branding stays on, and logs are kept 30 days [1].
- **In-app feed:** wrap the UI in `KnockProvider` (`apiKey`, `user`) and `KnockFeedProvider` (`feedId` = in-app channel id). Import `@knocklabs/react/dist/index.css`, or replace it completely, since every class starts with `rnf-`. Theming uses `--rnf-*` variables and `colorMode`. `renderItem` / `NotificationCell` customise the rows [3]. Hooks are available for a fully custom UI [2].
- **Web push:** supported only through Knock's FCM channel. You get the browser token from Firebase's web SDK, send it to your server, and set it as the user's FCM channel data (`tokens` or `devices`) [4][5]. So you also need a Firebase project and Firebase's service worker.
- **Preferences:** the most expressive model of the four: workflow, category, channel-type and channel keys; environment and tenant defaults; preference conditions. Knock offers a hosted preference page (signed URL) or a custom UI over the API. The overview documents no drop-in React preference component [19].
- **Auth:** this is a real signed token: an RS256 JWT with `sub`/`exp`, made with `signUserToken` from `@knocklabs/node`. Knock recommends matching the token's lifetime to your session, or refreshing it through `onUserTokenExpiring` [2][20]. Switching users means calling `authenticate` again with the new id and token [2].

### Novu Cloud

- **Free tier:** 10k workflow runs/mo, unlimited subscribers, all channels. But it allows **only 5 workflows**, activity data is kept **24 hours**, and you get 2 environments [6]. If each Notification type is its own workflow, five workflows is a real constraint on the size of the catalogue.
- **In-app feed:** `<Inbox />` from `@novu/react` (React 18+, React 19 supported). It ships with **preferences built in** and can be split into `Bell`, `Notifications` and `Preferences` [7]. Styling is the most flexible of the four: the `appearance.elements` keys accept **Tailwind classes**, which fits Cadence's Tailwind/shadcn setup [8].
- **Web push:** there's no first-party web push SDK. You connect a provider (FCM, OneSignal, Pusher Beams or Pushpad) and store each subscriber's device tokens with `subscribers.credentials` [9][21].
- **Preferences:** workflow defaults (in code or the dashboard), critical workflows that subscribers can't turn off, and subscriber global and per-workflow channel preferences, all shown in the Inbox [10].
- **Auth:** a public `applicationIdentifier` plus subscriber id. Novu warns that without HMAC "a malicious actor could potentially guess another subscriber's `subscriberId`". Turning on HMAC means sending `subscriberHash`, which is a hex HMAC-SHA256 of the id. It is fixed for each user and never expires, so switching users just means a different id and hash [7].

### MagicBell

- **Free tier:** the smallest by far, at **1,000 deliveries/mo** [11]. A delivery is probably counted per channel, but the pricing page doesn't say how.
- **In-app feed:** `@magicbell/react`, with `ContextProvider token=…`, `FloatingInbox` and `Inbox`, styled with `--magicbell-*` variables and `.magicbell--*` classes [12].
- **Web push:** this is MagicBell's strongest point. Its own `WebPushButton` subscribes the browser through the Push API, and your `public/sw.js` adds MagicBell's script with `importScripts`. No Firebase or OneSignal account is needed [12]. Tokens can also be saved with `PUT /channels/web_push/tokens` [13].
- **Preferences:** categories × channels, with a `UserPreferences` React component and a user-preferences API [12][13].
- **Auth:** an HS256 JWT signed with the project Secret Key, carrying `user_external_id` (or `user_email`) and `api_key`. The token is the whole identity, so switching users means a new token [14].

### Courier

- **Free tier:** 10k sends/mo. One send is one template delivered to one recipient, however many channels it goes out on. Test and custom environments count too [15].
- **In-app feed:** `@trycourier/courier-react` v9 (`CourierInbox` plus toasts). The older `@trycourier/react-inbox` packages are deprecated [16]. Theming uses a `CourierInboxTheme` object and `renderListItem`. The preferences component has a separate theme with a different shape [18].
- **Web push:** goes through a provider. FCM is listed for Android, iOS and web, and Courier's guides use OneSignal for browser push [17]. There's no first-party web push.
- **Preferences:** a topic-based preference center, with the `CourierPreferences` component in the same package [18].
- **Auth:** the most explicit model. The server calls `auth.issueToken` with scopes bound to `user_id:<id>` and an `expires_in` (leave it out and the token never expires). The client calls `signIn({ userId, jwt })`. Courier documents `signOut()`, which "clears stored credentials, disconnects the real-time socket", and that is exactly the DevUI switch case. The SDK doesn't refresh tokens for you [16].

### SuppressionKit (does not fit)

Searches for "SuppressionKit" found **no notification product or service** by that name. The only software match is `rtwarren/suppresskit`, a library for small-cell suppression and k-anonymity checks in published aggregate health data [22]. It isn't a hosted notification service, so it's out. If the ticket meant a different vendor, someone needs to supply its URL.

## How each would plug into Cadence (React Router SSR)

All four follow the same shape:

1. **Server (loader in `layout.app.tsx` or a resource route):** read the current user from the session and mint the client credential with the server secret: a Knock token, a Novu hash, a MagicBell JWT or a Courier JWT. Return it in loader data. Secrets never reach the client.
2. **Client:** render the provider and feed only on the client. Every SDK uses hooks, websockets and browser APIs. Mount it with `key={currentUser.id}`, so a DevUI switch (a new loader result after the `/api/switch-user` redirect) tears down A's connection and authenticates as B. None of the four docs promise re-authentication when props change, so a forced remount is the safe pattern. Courier also documents `signOut`/`signIn` for the same thing.
3. **Triggering:** in actions, call the Node SDK (`knock.workflows.trigger`, `novu.trigger`, MagicBell broadcast, `courier.send`) with the Cadence user id as the recipient id. Sync roles and names as recipient or subscriber properties.
4. **Web push:** add a service worker in `public/`. That is MagicBell's own script, or Firebase/OneSignal's for the others. Then register the browser token against the recipient. A DevUI switch on the same browser should re-register (or move) the token for user B, or B could get A's pushes. This is part of the "Recipient identity" open question on the map.

## Trade-offs that matter for the choice

- **Web push effort:** MagicBell is the only one with first-party browser push. Knock, Novu and Courier all need a second vendor (Firebase FCM, OneSignal, Pushpad or Pusher Beams), with its own keys and service worker.
- **Free-tier headroom:** Knock, Novu and Courier each give about 10k units a month, while MagicBell gives 1k. Novu's **5-workflow cap** and **24 h retention** matter for a catalogue that spans Refund Requests, Seats, Enrollments, comments, questions and quizzes. Courier counts a multi-channel send once, which helps in-app + push.
- **Preferences:** Novu and Courier ship a drop-in preference UI with the feed, and MagicBell has a component too. Knock's model is the richest, but you build the UI yourself or use the hosted page.
- **Styling inside the app shell:** Novu's `appearance.elements` takes Tailwind classes directly. Knock and MagicBell use CSS variables and class names. Courier uses a theme object.
- **Auth and the DevUI switch:** all four can switch users by remounting with new credentials. Courier and Knock use expiring, scoped JWTs with documented re-auth. Novu's HMAC never expires and is only as strong as the HMAC toggle. MagicBell's sample tokens last a year.
- **Lock-in and portability:** Novu is open source (it can be self-hosted later). The others are closed SaaS.

## Sources

1. Knock pricing: https://knock.app/pricing
2. Knock in-app security and authentication: https://docs.knock.app/in-app-ui/security-and-authentication
3. Knock React feed guide: https://docs.knock.app/in-app-ui/react/feed (and overview https://docs.knock.app/in-app-ui/react/overview)
4. Knock FCM integration (web push): https://docs.knock.app/integrations/push/firebase
5. Knock push channel page (FAQ: "FCM delivers to Android, iOS, and web"): https://knock.app/channels/push
6. Novu pricing: https://novu.co/pricing
7. Novu Inbox overview and production/HMAC: https://docs.novu.co/platform/inbox/overview, https://docs.novu.co/platform/inbox/prepare-for-production
8. Novu Inbox styling: https://docs.novu.co/platform/inbox/configuration/styling
9. Novu push integrations: https://docs.novu.co/platform/integrations/push (FCM, OneSignal, Pusher Beams, Pushpad subpages)
10. Novu preferences: https://docs.novu.co/platform/concepts/preferences
11. MagicBell pricing: https://www.magicbell.com/pricing
12. MagicBell React components: https://www.magicbell.com/docs/libraries/magicbell-react
13. MagicBell JS client and API reference: https://www.magicbell.com/docs/libraries/magicbell-js, https://www.magicbell.com/docs/api/reference
14. MagicBell user auth: https://www.magicbell.com/docs/api/authentication/user
15. Courier pricing: https://www.courier.com/pricing
16. Courier Inbox overview and authentication: https://www.courier.com/docs/platform/inbox/inbox-overview, https://www.courier.com/docs/platform/inbox/authentication
17. Courier push overview: https://www.courier.com/docs/external-integrations/push/intro-to-push
18. Courier inbox and preferences customization: https://www.courier.com/docs/in-app/customize-the-inbox, https://www.courier.com/docs/in-app/customize-preferences
19. Knock preferences overview: https://docs.knock.app/preferences/overview
20. Knock Node SDK: https://github.com/knocklabs/knock-node
21. Novu TypeScript SDK (`@novu/api`): https://github.com/novuhq/novu-ts
22. suppresskit (unrelated health-data library): https://github.com/rtwarren/suppresskit
