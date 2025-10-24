# 🚀 Deployment Guide

## Quick Deploy to Netlify

### Option 1: One-Click Deploy (Easiest)

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yosephdev/jusplay-cinema-connect)

### Option 2: Manual Deploy

1. **Fork this repository** on GitHub

2. **Sign up/Login to Netlify**: <https://app.netlify.com>

3. **Connect GitHub account** in Netlify dashboard

4. **Import Project**:
   - Click "Add new site" → "Import an existing project"
   - Select GitHub and choose your forked repository
   - Netlify will auto-detect it's a Vite project

5. **Configure Build Settings**:
   - Build command: `npm run build` or `bun run build`
   - Publish directory: `dist`
   - These should be auto-detected

6. **Add Environment Variables**:
   - Go to Site settings → Environment variables

   ```
   VITE_TMDB_API_KEY=your_tmdb_key
   VITE_TMDB_ACCESS_TOKEN=your_tmdb_token
   ```

7. **Deploy**: Click "Deploy site" button

### Option 3: Netlify CLI

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy from your local machine
netlify init

# Deploy to production
netlify deploy --prod
```

## Environment Variables Setup

### Required Variables

| Variable | Description | Where to get |
|----------|-------------|--------------|
| `VITE_TMDB_API_KEY` | TMDB API key | [TMDB API Settings](https://www.themoviedb.org/settings/api) |
| `VITE_TMDB_ACCESS_TOKEN` | TMDB Bearer token | [TMDB API Settings](https://www.themoviedb.org/settings/api) |

### Setting Up Services

#### TMDB Setup

1. Create account: <https://www.themoviedb.org>
2. Go to Settings → API
3. Request API key
4. Copy API key and Bearer token

#### Railway Database Setup

Your database is already set up with these tables:

- `users` - User management
- `watch_progress` - Video progress tracking
- `user_favorites` - User favorites

## Build Configuration

The project is configured for Netlify with:

- ✅ Automatic builds from `main` branch
- ✅ Vite build optimization
- ✅ SPA routing support via `_redirects` file
- ✅ Environment variables support
- ✅ Continuous deployment from GitHub

## Post-Deployment Checklist

- [ ] Verify environment variables are set
- [ ] Test authentication flow
- [ ] Verify TMDB API integration
- [ ] Test video player functionality
- [ ] Check responsive design on mobile
- [ ] Verify database connectivity

## Custom Domain (Optional)

1. Go to Netlify dashboard → Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain name
4. Configure DNS records as shown (or use Netlify DNS)
5. SSL certificate will be auto-generated with Let's Encrypt

## Troubleshooting

### Build Errors

- Check environment variables are properly set in Site settings
- Verify all dependencies are in package.json
- Check build logs in Netlify dashboard under Deploys

### Runtime Errors

- Open browser console for JavaScript errors
- Check network tab for failed API calls
- Verify CORS settings if API calls fail

### Database Connection Issues

- Verify Railway database is running
- Check connection string format
- Test database connection locally first

## Performance Optimization

The app is already optimized with:

- ✅ Code splitting with React.lazy()
- ✅ Image optimization
- ✅ Tailwind CSS purging
- ✅ Vite build optimization
- ✅ Component-level lazy loading

## Additional Netlify Features

- **Preview Deployments**: Every pull request gets a unique preview URL
- **Deploy Previews**: Test changes before merging to production
- **Rollback**: Instantly rollback to any previous deploy
- **Forms**: Native form handling support
- **Functions**: Serverless functions support (if needed in future)

---

🎬 Your JusPlay Cinema Connect streaming platform is ready for production!
