# Site admin

`/admin` edits the site's copy, images, product page content, articles, policies and Batch Passports. Everything is
stored in Shopify, and the site reads the published copy on every page load, so a publish shows on the next visit
without a rebuild.

## How it works

- **Drafts and publishing.** Saving keeps a draft that visitors don't see. Publish puts it live. "Discard changes" goes
  back to what is live. "Preview drafts" opens the site with your drafts laid over it, for your browser only, until you
  click "Exit preview".
- **Where content lives in Shopify:**

  | Content | Draft | Live |
  |---|---|---|
  | Site sections (home, about, contact, footer…) | `site_content_draft` metaobject | `site_content` metaobject |
  | Batch Passports | `site_content_draft` `batch-<code>` | `site_content` `batch-<code>` |
  | Product page content | product metafield `vytae.content_draft` | `vytae.content` |
  | Articles | `site_content_draft` `article-<handle>` | the blog article |
  | Policies | `site_content_draft` `policy-<key>` | the shop policy |

- **Product name, price, photos, stock and categories** stay in Shopify admin.
- **Section fields** are defined once in `app/content/sections.ts` and `app/content/kinds.ts`. To add a field, add it
  there (with a default) and use it in the component through `useSection(...)`. The admin form, the server's checks
  and the site's fallback all follow automatically.

## Setup

1. **Content types** (once per store; safe to re-run, never overwrites edits):
   `SEED_ONLY=content node --env-file=.env.local scripts/seed-shopify.ts`
2. **Password:** `npm run admin:hash-password -- "a long password"`, then set in Netlify (and `.env.local` for local
   work):
   - `ADMIN_PASSWORD_HASH` = the printed value
   - `ADMIN_SESSION_SECRET` = 32+ random characters
3. **Shopify app scopes** (already granted on the dev store): `read/write_metaobject_definitions`,
   `read/write_metaobjects`, `read/write_files`, `read/write_products`, `read/write_content`,
   `read/write_legal_policies`.

Without both admin variables the admin stays closed ("The admin is not set up yet.").

## Local development

`netlify dev` runs the site and the functions together on http://localhost:8888 (plain `npm run dev` has no
functions, so the admin shows "The admin functions are not running").

## Security notes

- One shared password; the session is an HttpOnly, SameSite=Strict cookie signed with `ADMIN_SESSION_SECRET`, valid
  for 12 hours. Changing the secret signs everyone out.
- Five wrong passwords lock that address out for 15 minutes. Counts are kept per function instance, so treat this as
  a speed bump, not a guarantee; use a long password.
- Every write is checked against the field definitions and must come from this site (Origin check).
- Two people saving the same item at once: the second save is refused with a "reload" message instead of
  overwriting.
- Article and policy HTML is written by the admin and shown as-is on the site; only give the password to people you
  trust with the site.
