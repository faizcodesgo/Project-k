# Project K · Private Vercel deployment

The local reader starts at `prototype/index.html`. Publish only the separate private Git checkout named `site-repo`. Never import the parent workspace. It holds raw photos, exports and working studies. The reader itself contains personal media and selected chat messages, so it also needs authentication.

## 1. Check the private repository

In PowerShell, open the project folder and run

```powershell
Set-Location .\site-repo
git status -sb
git remote get-url origin
git log -1 --oneline
```

Confirm the remote is the intended private Project-k repository in GitHub. Check whether a Vercel project already watches main. If it does, secure that project first, before pushing. A push to a connected branch can trigger a deployment.

## 2. Start offline

For a new project, leave PROJECT_K_PRIVATE_REVIEW unset. From the private checkout run `git push origin main` when ready. In Vercel choose **Add New → Project** and import the private repository. Use **Other** for the framework, the repository root for Root Directory and main as the production branch. Keep the settings in vercel.json. The build command is `node publish.cjs` and the output directory is `dist`. No database or application secrets are required.

Deploy once with the flag absent. Only the offline message should be built. Do not use prototype as the root or deploy the source folder directly. The publisher intentionally refuses to reuse a populated dist folder.

## 3. Protect every address

Open **Settings → Deployment Protection**. Enable **Vercel Authentication** and choose **All Deployments**. Save. Standard Protection excludes production domains. If the required scope is unavailable, leave the site offline. Check the [Vercel protection scopes](https://vercel.com/docs/deployment-protection) for available options.

In a signed-out private window open the production domain and the generated deployment URL. Both should require authentication even for the offline page. Check that no access exceptions or bypass links expose the archive. Invite only intended readers with suitable Vercel access.

## 4. Enable the reader

Under **Settings → Environment Variables**, set `PROJECT_K_PRIVATE_REVIEW` to `enabled` for Production only. Open **Deployments**, select the latest main deployment and redeploy without the build cache. The flag selects files for publication. It cannot restrict who can read them.

## 5. Verify and share privately

While signed out, verify that the domain, generated URL and any aliases require authentication at all of these paths

- `/`
- `/files.html`
- `/files/announcement/investigation.html`
- `/files/announcement/truth.png`

While signed in, open the main domain, enter The Files and test the ninth photograph, both black titles, phone, chapter turns, tracing paper, the 15 December reveal and return to the album. Test a phone and desktop. Share the protected main domain only after those checks.

## 6. Updates and rollback

Push reviewed changes to main in the private checkout. Check Deployment Protection again before changing domains. For a bad release, restore a known protected deployment or remove the flag and redeploy without cache. Previous generated URLs may still exist. Keep all deployments protected and remove obsolete sensitive deployments if appropriate. Never commit access tokens or the raw WhatsApp export.
