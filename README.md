# Pet RPG app

## Integrations

- Using better auth or Clerk for auth
- if chosen auth solution (Better auth or clerk) don't offer email sending then
  use Resend.com for sending email verification emails
- Use Resend.com for sending email notifications

## The modes of local development

### `pnpm run dev:without-auth`

Runs app dev server at http://localhost:3000/. Authentication is not possible
using this script.

### `pnpm run dev`

Runs the app with full authentication support at https://app.yotpo.com/. Follow
these steps:

### `pnpm run build:start`

Builds the app and then starts a as-close-as-possible-to-production local
server.

While we use `netlify` cli, we are passing `--geo mock` to avoid noisy changes
to `.netlify/state.json` file.

### `pnpm run deploy:netlify* <NETLIFY AUTH TOKEN>`

1. Login in Netlify.com using shared credentials in lastpass.
2. Generate a Personal Access Token via
   https://app.netlify.com/user/applications#personal-access-tokens
3. Build via `pnpm run build`
4. Run `pnpm run deploy:netlify <NETLIFY AUTH TOKEN>` for production
5. Run `pnpm run deploy:netlify:staging <NETLIFY AUTH TOKEN>` for staging

### `pnpm run deploy:vercel* <VERCEL AUTH TOKEN>`

1. Login in vercel.com using shared credentials in lastpass.
2. Generate a Personal Access Token via
   https://vercel.com/account/settings/tokens
3. Build via `TANSTACK_TARGET=vercel pnpm run build`
4. Run `pnpm run deploy:vercel <VERCEL AUTH TOKEN>` for production
5. Run `pnpm run deploy:vercel:staging <VERCEL AUTH TOKEN>` for staging
