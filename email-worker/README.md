# Classiiee Cookiiee music email sender

The Worker runs at 18:50 UTC every day. On eligible days it schedules one Klaviyo campaign for 19:00 UTC, which is 12:00 PM in Arizona. From January 1 through January 27, 2027, it sends every other day. January 28 is the launch email. Starting February 2, it sends Tuesdays and Thursdays. The VIP prelaunch list ID is configured; Klaviyo applies each profile's email consent at delivery.

**This repository is preparation only. No email sends until deployed and enabled.**

1. Create a separate Cloudflare Worker using this folder. Create a KV namespace for send state and add its binding to `wrangler.toml` as `[[kv_namespaces]]`, `binding = "SEND_STATE"`, and `id = "<actual namespace ID>"`. Do not commit a private key.
2. In Cloudflare, add a secret named `KLAVIYO_PRIVATE_API_KEY` with Klaviyo `campaigns:read`, `campaigns:write`, `templates:write` permissions. Review these scopes against the current API permissions before issuing the key.
3. Verify the music page and album availability before launch; the postlaunch call to action points to the music page. Review all copy in `src/content.js`. Keep the audience set to `WAXvhw` only if the VIP prelaunch subscribers are the intended music audience.
4. Run `npm test`. Deploy using `npx wrangler deploy` with `SEND_ENABLED = "false"`, inspect a dry run and the Cloudflare logs, then set `SEND_ENABLED = "true"` and deploy. The first eligible send requires deployment before 18:50 UTC. Cloudflare cron executions may be delayed; the Klaviyo API rejects scheduling in the past, so alert on failures.
5. Add new, distinct Tuesday/Thursday entries to `src/content.js` before February 25. Missing copy deliberately stops that day's email rather than repeating text. Maintain the queue to continue sending indefinitely.

Each date has a unique campaign name. The Worker checks Klaviyo for that name and stores campaign/message IDs in KV to reduce duplicate sends on retries. If an API call fails after scheduling but before KV is updated, inspect the campaign in Klaviyo before manually retrying. Monitor Worker errors and campaign status. This setup cannot create new original copy indefinitely on its own.
