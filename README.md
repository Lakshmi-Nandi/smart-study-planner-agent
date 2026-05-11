<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/50ed4a7b-fd8d-4db4-b9bb-ebb146d83113

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy

### Quick Deploy Options (Recommended)

#### 🚀 Vercel (Easiest)
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign up/login
3. Click "New Project" and import your GitHub repo
4. Add environment variable: `GEMINI_API_KEY` = your API key
5. Deploy!

#### 🌐 Netlify (Also Easy)
1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and sign up/login
3. Click "New site from Git" and connect your GitHub repo
4. Set build command: `npm run build`
5. Set publish directory: `dist`
6. Add environment variable: `GEMINI_API_KEY` = your API key
7. Deploy!

### Manual Deploy Options

#### GitHub Pages
1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to package.json scripts:
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```
3. Deploy: `npm run deploy`
4. **Note:** GitHub Pages doesn't support environment variables, so you'll need to hardcode the API key or use a different approach

#### Firebase Hosting
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Select your project and set public directory to `dist`
5. Add environment variable in Firebase console
6. Deploy: `firebase deploy`

#### Traditional Hosting
1. Build the app: `npm run build`
2. Upload the `dist` folder contents to any static hosting service
3. Ensure your host supports SPA routing (or add a `_redirects` file for Netlify-style hosting)

### Environment Variables

Your app requires a `GEMINI_API_KEY`. Get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

**Never commit API keys to your repository!** Use your hosting platform's environment variable settings instead.
