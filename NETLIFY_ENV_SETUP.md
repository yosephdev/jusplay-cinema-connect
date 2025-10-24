# 🔑 Netlify Environment Variables Setup

## Required Steps

### 1. Get Your TMDB API Key

1. Go to [TMDB API Settings](https://www.themoviedb.org/settings/api)
2. Log in or create an account
3. Request an API key (choose "Developer" when asked)
4. Copy both:
   - **API Key (v3 auth)** - 32 character string
   - **API Read Access Token (v4 auth)** - Long Bearer token

### 2. Add Environment Variables to Netlify

1. Go to your [Netlify Dashboard](https://app.netlify.com)
2. Select your **jusplay-cinema-connect** site
3. Go to **Site settings** → **Environment variables**
4. Click **Add a variable** and add each of these:

```bash
VITE_TMDB_API_KEY=your_32_character_api_key_here
VITE_TMDB_ACCESS_TOKEN=your_bearer_token_here
```

**Important:** 
- Do NOT use quotes around the values
- Make sure the variable names are EXACTLY as shown above
- The `VITE_` prefix is required for Vite to expose them to the browser

### 3. Trigger a Redeploy

After adding the environment variables:

1. Go to **Deploys** tab
2. Click **Trigger deploy** → **Clear cache and deploy site**
3. Wait for the build to complete

### 4. Verify API is Working

Once deployed:
1. Visit your live site
2. You should see movies loading from TMDB
3. No more "API key configuration" warning

---

## Optional: Local Development Setup

For local development, create a `.env` file in the root directory:

```bash
# .env (create this file, don't commit it to git)
VITE_TMDB_API_KEY=your_32_character_api_key_here
VITE_TMDB_ACCESS_TOKEN=your_bearer_token_here
RAILWAY_DATABASE_URL=your_railway_database_url
```

Then restart your dev server:
```bash
npm run dev
# or
bun run dev
```

---

## Troubleshooting

### Still seeing API errors?
- Double-check variable names (case-sensitive)
- Ensure there are no extra spaces
- Redeploy after adding variables
- Check browser console for specific error messages

### Movies not loading?
- Verify your TMDB API key is active
- Check you haven't exceeded rate limits (30 requests per 10 seconds)
- Look at Network tab in browser DevTools

---

✨ **Once configured, your site will show real movie data from TMDB!**
