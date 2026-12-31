# Project-k

Public Project K friendship archive. The main site is [GitHub Pages](https://faizcodesgo.github.io/Project-k/prototype/index.html); commits to `main` publish the repository pages. Open `prototype/index.html` locally to start. The last eight photos in The Files link to their original chapters. Scroll past the album to meet Faiz. Entering the portal is optional.

## Optional private Vercel preview

1. Import this repository at its root from https://vercel.com/new. Select **Other** and keep the settings from `vercel.json`. Leave the environment variables empty. Deploy once. The only output should be a private preview offline message.
2. In the project's **Settings → Deployment Protection**, enable **Vercel Authentication** for **All Deployments**, then save. Standard Protection leaves production domains public.
3. Open the production domain in a signed-out private window. Confirm Vercel requires authentication even to see the offline message. Stop here if it does not.
4. In **Settings → Environment Variables** add `PROJECT_K_PRIVATE_REVIEW` with the value `enabled` for **Production** only. Under **Deployments**, redeploy the production build without the build cache.
5. Copy the production domain. While signed out, verify that the home page, `/files.html` and `/files/IMG-20261204-WA0127.jpg` require authentication. Test the full reader while signed in.

The build flag controls which files are published. Vercel Authentication provides access control. Keep protection on for all deployments, including past URLs. See [protection scopes](https://vercel.com/docs/deployment-protection).

Run `node prototype/build.cjs` after changing lobby sources. The reader is served directly. The local checks use Playwright with Chrome.
