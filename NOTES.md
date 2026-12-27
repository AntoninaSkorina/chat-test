# NOTES

## 1. Assumptions

- **User identity:** no authentication is required by the task, so the frontend uses a fixed `userId` (one of the sample IDs from `seed.sql`: 1, 2, 3). Changing the user is a single constant in `ChannelListComponent`.
- **Active message:** a message is active iff `expires_at > NOW()`. Messages with `expires_at` in the past are excluded by the API and are also filtered out locally on the client.
- **Image content format:** `messages.content` for images already contains a full `data:image/...;base64,...` data URL (as in `seed.sql`). The frontend does not prepend another prefix; it validates the string and renders it directly.
- **Corrupted Base64:** `seed.sql` intentionally contains one invalid image (message 11). The UI shows an "Invalid image data" warning instead of a broken `<img>`. Validation checks the prefix, Base64 length, `atob()` decodability, and the file signature (magic bytes).
- **Expiration is client-driven:** the server returns only active messages, but the client keeps its own reactive clock (`now` signal updated every second). Expired messages disappear locally even if the server is unreachable.
- **Polling interval:** 3 seconds is a compromise between freshness and load. The first request is sent immediately via `startWith(0)`.
- **Text rendering:** text messages are rendered with `[innerHTML]` so safe tags like `<b>`/`<i>` from `seed.sql` are displayed. Angular's built-in sanitizer removes unsafe markup automatically.
- **Dev vs prod API URL:** in development the frontend calls `/api` and Vite proxies it to `http://localhost:3000`. In production an absolute URL is used via `.env.production`. This avoids CORS in dev and keeps prod configurable.

## 2. What I changed or rejected in the AI's output

- **Rejected `GROUP BY` for the channel list.** The initial AI suggestion used `LEFT JOIN messages ... GROUP BY channels.id`, which produces a cartesian product when a channel has many messages. I replaced it with two `LEFT JOIN LATERAL` subqueries (latest active message and unread count) so each channel is processed independently.
- **Rejected per-message `setTimeout` for expiration.** The first version scheduled a timer per message and called `messages.update(c => [...c])`. This failed when a message was already expired at scheduling time (`delay <= 0` → no timer) and relied on `computed` reacting to a signal change. I replaced it with a single reactive `now` signal updated every second; `visibleMessages` is a `computed` depending on `messages()` and `now()`, so expiration is guaranteed and simpler.
- **Changed polling error handling.** The AI initially returned `of([])` on error, which wiped all messages. I changed it to return `of(null)` and keep existing messages, so they can still expire locally while the error is displayed.
- **Moved from constructor injection to `inject()`.** ESLint (`@angular-eslint/prefer-inject`) flagged constructor parameter injection; I switched all services to `inject()`.
- **Replaced `HttpClientTestingModule`.** It is deprecated; tests now use `provideHttpClient()` + `provideHttpClientTesting()` in `providers`, with `provideHttpClient()` first.
- **Migrated standalone components in tests.** Components are `standalone: true`, so specs use `imports` instead of `declarations`.
- **Switched to signals and zoneless.** Because the app runs without Zone.js, plain property assignments in `subscribe` did not trigger change detection. State is now held in signals (`messages`, `loading`, `error`, `now`), and `ngOnChanges` resets state when switching channels.
- **Backend moved to ESM.** Ts.ED v8 is ESM-only; `package.json` has `"type": "module"`, `tsconfig.json` uses `NodeNext`, and relative imports include `.js`.

## 3. Weakest part

**The channel list does not update automatically.** `ChannelListComponent` loads channels once in `ngOnInit`. If a new message arrives in another channel or unread counts change, the sidebar stays stale until a page reload or channel re-selection. A proper fix is to poll `/api/channels` (or refresh it when a channel is selected / when a message list poll succeeds). I left it out to keep the solution small, but it is the first thing I would add next.

## Suggested indexes

```sql
-- Covers active-message lookup and the "latest message" LATERAL subquery:
--   WHERE channel_id = $1 AND expires_at > NOW() ORDER BY created_at DESC
CREATE INDEX idx_messages_channel_expires_created
ON messages (channel_id, expires_at, created_at DESC);

-- Covers the unread check:
--   NOT EXISTS (SELECT 1 FROM message_reads WHERE message_id = m.id AND user_id = $1)
CREATE INDEX idx_message_reads_message_user
ON message_reads (message_id, user_id);