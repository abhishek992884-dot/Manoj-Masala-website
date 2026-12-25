# Save the source project in your GitHub account

## Important status

This project was prepared as a source backup locally. **It has NOT been pushed to GitHub.** This session has no supported GitHub connector, so the account owner must upload or push it from their computer. Never share a GitHub password, personal access token or login code in chat.

## Browser upload — no Git commands

1. Sign in to your own GitHub account and choose **New repository**.
2. Name it `manoj-masala-website` or another name you prefer.
3. Choose **Private** unless you intentionally want to publish the project's source and public shop details. Do not initialize another README when uploading this complete project.
4. Download `Manoj-Masala-GitHub-Backup.zip` from this conversation and extract it on your computer.
5. In the new repository use **uploading an existing file**, or **Add file > Upload files**.
6. Upload the CONTENTS of the extracted `manoj-masala` folder, including all subfolders. Do not upload only the ZIP: that stores an archive, not an editable project tree.
7. Ensure the hidden `.gitignore` and `.env.example` files are included. On Windows enable File Explorer's hidden-file display if needed. Only the blank `.env.example` belongs here; no real environment files.
8. Enter a commit message such as `Back up Manoj & Masala website source`, then **Commit changes**.
9. Confirm `package.json`, `README.md`, `src.jsx`, `supabase/migrations/`, and `public/images/` appear in the repository. Share only the repository URL if you want guidance checking it. A private repository may not be readable from this assistant session.

If GitHub's browser upload rejects folders or hidden files, use GitHub Desktop with the extracted folder, review the changes, and publish as a private repository. Sign in only in the official application/browser.

## Existing repository — review before pushing

Do not overwrite an existing unrelated repository or force-push. Clone the intended repository locally, copy these project files into it, review its changes and secrets, then commit and push normally. Preserve any existing work.

## Command-line option for a NEW repository

After creating an empty private repository on GitHub, open a terminal inside the extracted `manoj-masala` folder. Configure your preferred commit name/email locally if Git asks; use GitHub's no-reply email if you want to keep your personal email private.

```sh
git init -b main
git add .
git status
# Review the staged files before committing. Never stage a real .env file.
git commit -m "Back up Manoj & Masala website source"
```

Copy the exact repository URL from your own GitHub repository page, then run `git remote add origin` followed by that URL. Finally run:

```sh
git push -u origin main
```

Authenticate through your computer's supported GitHub sign-in/credential manager. Do not put a token into a remote URL, script, screenshot or chat.

## Excluded on purpose

- `node_modules`, generated `dist`, logs, caches and local Git credentials/history.
- Private environment files, passwords, certificates/private keys and access tokens.
- Browser screenshots and machine-specific test reports (test SOURCE is included).

Dependencies are restored with `npm ci`; deployment files are rebuilt with `npm run build`. See PROJECT-HANDOVER.md and BACKEND-SETUP.md for pending live-backend setup and hosting limitations.
