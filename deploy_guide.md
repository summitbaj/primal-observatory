# Deployment Guide: GitHub Pages

Follow these steps to deploy your game to GitHub Pages.

## 1. Initialize Git (if not already done)
If you haven't initialized a git repository yet, run:
```bash
git init
git add .
git commit -m "Initial commit"
```

## 2. Create a GitHub Repository
1. Go to [GitHub.com](https://github.com) and create a new repository.
2. Name it `primal-observatory` (or whatever you prefer).
3. **Important**: Do not initialize with README, .gitignore, or License (keep it empty).

## 3. Link to GitHub
Copy the commands provided by GitHub after creating the repo, which look like this:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## 4. Deploy
Run the deployment script we just added:
```bash
npm run deploy
```

## 5. Enable GitHub Pages
1. Go to your repository **Settings** on GitHub.
2. Click **Pages** in the left sidebar.
3. Under **Build and deployment** > **Source**, select **Deploy from a branch**.
4. Under **Branch**, select `gh-pages` and `/ (root)`.
5. Click **Save**.

Your game will be live at `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/` in a few minutes!
