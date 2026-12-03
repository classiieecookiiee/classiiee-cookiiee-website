# Backend staging draft — not activated
The active root wrangler.jsonc and .assetsignore remain untouched. This directory is intentionally outside the active asset allowlist. Do not upload or deploy this draft until preview authentication is independently verified. The repository is public: never commit PDFs, music masters, secrets, credentials, or customer information.

Activation plan (development only):
1. Confirm the preview is protected with Cloudflare Access and that the build uses wrangler preview, not wrangler deploy.
2. Replace root .assetsignore with assetsignore.preview (only index.html and product HTML/CSS are allowed); copy the draft config to the root, adjusting main to backend/worker.mjs and assets.directory to ".". Do not merge main.
3. Preview-only DIGITAL_PRODUCTS binding points to the verified private bucket. Worker never reads, lists, writes, or returns objects at this stage. Prefer a separate staging bucket with dummy fixtures before implementing download routes.
4. Verify preview build and unauthenticated denial; test homepage and catalog via authenticated browser. All commerce routes must return 503; no downloadable PDFs and no live payments.
5. Separately provision staging D1, customer authentication, server-side order/payment verification, entitlements, and PayPal sandbox. Add tests before enabling any commerce. No real customer data in staging.
6. Only after founder approval, plan production rollout. Keep checkout disabled until end-to-end tests pass.

Existing paid R2 bucket holds 7 manuals, 3 ebooks and 18 workbook PDFs. Finance companion not separately verified. No automatic sales, discounts, or entitlement claims are implemented by this draft.
