# 🚀 Deployment Guide

## Quick Deploy to Vercel

### Option 1: One-Click Deploy (Easiest)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yosephdev/jusplay-cinema-connect)

### Option 2: Manual Deploy

1. **Fork this repository** on GitHub

2. **Sign up/Login to Vercel**: https://vercel.com

3. **Connect GitHub account** in Vercel dashboard

4. **Import Project**:
   - Click "New Project" in Vercel dashboard
   - Select your forked repository
   - Vercel will auto-detect it's a Vite project

5. **Add Environment Variables**:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key
   VITE_TMDB_API_KEY=your_tmdb_key
   VITE_TMDB_ACCESS_TOKEN=your_tmdb_token
   ```

6. **Deploy**: Click "Deploy" button

### Option 3: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from your local machine
vercel

# Follow the prompts:
# - Link to existing project? No
# - Project name: jusplay-cinema-connect  
# - Directory: ./
# - Override settings? No

# Add environment variables in Vercel dashboard
# Then redeploy:
vercel --prod
```

## Environment Variables Setup

### Required Variables

| Variable | Description | Where to get |
|----------|-------------|--------------|
| `VITE_SUPABASE_URL` | Supabase project URL | [Supabase Dashboard](https://supabase.com/dashboard) → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key | [Supabase Dashboard](https://supabase.com/dashboard) → Settings → API |
| `VITE_TMDB_API_KEY` | TMDB API key | [TMDB API Settings](https://www.themoviedb.org/settings/api) |
| `VITE_TMDB_ACCESS_TOKEN` | TMDB Bearer token | [TMDB API Settings](https://www.themoviedb.org/settings/api) |

### Setting Up Services

#### 1. Supabase Setup
1. Create account: https://supabase.com
2. Create new project
3. Go to Settings → API
4. Copy Project URL and anon key

#### 2. TMDB Setup  
1. Create account: https://www.themoviedb.org
2. Go to Settings → API
3. Request API key
4. Copy API key and Bearer token

#### 3. Railway Database Setup
1. Your database is already set up with these tables:
   - `users` - User management
   - `watch_progress` - Video progress tracking
   - `user_favorites` - User favorites

## Build Configuration

The project is configured for Vercel with:
- ✅ Automatic builds from `main` branch
- ✅ Vite build optimization
- ✅ SPA routing support
- ✅ Environment variables support

## Post-Deployment Checklist

- [ ] Verify environment variables are set
- [ ] Test authentication flow
- [ ] Verify TMDB API integration
- [ ] Test video player functionality
- [ ] Check responsive design on mobile
- [ ] Verify database connectivity

## Custom Domain (Optional)

1. Go to Vercel dashboard → Project settings → Domains
2. Add your custom domain
3. Configure DNS records as shown
4. SSL certificate will be auto-generated

## Troubleshooting

### Build Errors
- Check environment variables are properly set
- Verify all dependencies are in package.json
- Check build logs in Vercel dashboard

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

---

🎬 Your JusPlay Cinema Connect streaming platform is ready for production!