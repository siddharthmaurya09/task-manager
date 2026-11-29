# Taskflow — React Task Manager

A responsive task manager built with React 18 and Vite. It is configured for **GitHub Pages** deployment using GitHub Actions.

## Features
- Add tasks with priority and optional due date
- Mark tasks complete / active
- Edit and delete tasks
- Filter All / Active / Completed
- Search tasks
- Completion progress and task counts
- Clear completed tasks with confirmation
- Browser `localStorage` persistence
- Responsive layout for desktop, tablet and mobile
- Accessible labels, keyboard focus styles and empty states

> **Storage note:** Tasks are saved in the browser's localStorage. They stay on the same browser/device and are not synced between devices or users. Clearing browser site data will remove them.

## Run locally

Requirements: Node.js 20 LTS (Node.js 18.0+ should also work) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Test the production build

```bash
npm run build
npm run preview
```

Vite creates the production website in the `dist/` folder.

## Publish on GitHub Pages

1. Create a new **public** GitHub repository, for example `taskflow-manager`.
2. Upload/push the contents of this folder to the repository root (the `.github` folder must also be uploaded).
3. Push your code to the `main` branch.
4. On GitHub open **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for `Deploy Taskflow to GitHub Pages` to finish successfully.
7. Your website URL will be shown in the deployment job, usually:
   `https://YOUR-USERNAME.github.io/taskflow-manager/`

The Vite `base: './'` setting means you do not need to edit the repository name into the source code for a standard GitHub Pages project site.

## Update the live website

Make changes locally, then:

```bash
git add .
git commit -m "Update Taskflow app"
git push
```

GitHub Actions will build and redeploy the site automatically.

## Troubleshooting

- **Blank page / 404:** confirm the workflow completed successfully and Pages source is set to GitHub Actions.
- **Workflow not running:** confirm the default branch is `main` and `.github/workflows/deploy.yml` exists in the repository.
- **Install/build issue:** use Node.js 20 LTS, then remove `node_modules` and `package-lock.json` and run `npm install` again.
- **Changes not visible:** hard refresh the page (`Ctrl + Shift + R`) or wait for GitHub Pages CDN to update.

## Tech stack
React 18 · Vite 5 · JavaScript · CSS · Lucide React · localStorage · GitHub Actions
