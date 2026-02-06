# Deploy to GitHub and Vercel

This file contains concise steps to push the project to GitHub and configure Vercel so builds run cleanly.

## 1) Prepare the repo locally

- Ensure `.gitignore` contains `/.next/` and `node_modules/` (this repo already does).
- If `.next` was accidentally committed, remove it from git tracking:

```bash
git rm -r --cached .next || true
git commit -m "Remove .next from repository" || true
```

## 2) Create GitHub repository

- On GitHub create a new repo (e.g. `PROYECTmindcare`). Use Public/Private as needed.

## 3) Add remote and push

Replace `<your-github-url>` with the repository URL shown by GitHub (HTTPS or SSH):

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-url>
git branch -M main
git push -u origin main
```

If the repo already had commits, just add remote and push.

## 4) Configure Vercel

1. In Vercel, create a new project and import the GitHub repository.
2. In Project Settings → Environment Variables add the required keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (set as Secret / Production only)
3. Ensure Build Command is `npm run build` and Output Directory is default (Vercel detects Next.js automatically).
4. Deploy the project (Vercel will run `npm ci` then `npm run build`).

## 5) If you see the ENOENT routes-manifest.json error

- We already adjusted `outputFileTracingRoot` in `next.config.ts` to point to the project root. If you still see `/vercel/path0/vercel/path0/.next/...` errors:
  - Confirm you don't commit a `.next` folder
  - Add `.vercelignore` (included in repo) to ensure build artifacts aren't uploaded
  - In Vercel, clear previous builds (Redeploy or Re-deploy with Clean Build)

## 6) Helpful local commands

Run these locally to test before pushing:

```bash
# install
npm ci
# dev
npm run dev
# build
npm run build
# start prod-server locally
npm run start
```

Notes for Windows PowerShell: if `npm` is blocked by execution policy, run commands in Git Bash or CMD, or adjust execution policy only if you understand the implications.

----
If you want, I can: create the GitHub repo for you (if you give me access), run the git commands here, or prepare a ready `vercel.json` (not required for Next.js but can set advanced options). Tell me which.
