# 🎬 JusPlay Cinema Connect

A modern streaming platform built with React, TypeScript, and Vite. Features TV series browsing, advanced search, user favorites, watch progress tracking, and subscription management.

**[🚀 Try Live Demo](https://jusplay.netlify.app/)**

![JusPlay App Preview](./jusplay-preview.png)

## ✨ Features

- 🎥 **Movie & TV Series Browsing** - Comprehensive media library with TMDB integration
- 🔍 **Advanced Search** - Filter by genre, year, rating, and media type
- ⭐ **User Favorites** - Save and manage favorite movies and shows
- 📺 **Watch Progress** - Track viewing progress across devices
- 🎯 **Season/Episode Navigation** - Complete TV series experience
- � **Subscription Plans** - Region-based pricing and plans
- � **Download Manager** - Offline viewing support
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Built with Tailwind CSS and shadcn/ui components

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: PostgreSQL (Railway)
- **API**: TMDB (The Movie Database)
- **Video Player**: Custom HLS player with quality selection
- **Payments**: Stripe, M-Pesa, UPI integration
- **Deployment**: Netlify

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yosephdev/jusplay-cinema-connect.git
   cd jusplay-cinema-connect
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_TMDB_API_KEY=your_tmdb_api_key
   VITE_TMDB_ACCESS_TOKEN=your_tmdb_access_token
   VITE_RAILWAY_DATABASE_URL=your_railway_database_url
   VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
   VITE_MPESA_SHORTCODE=your_mpesa_shortcode
   VITE_MPESA_PASSKEY=your_mpesa_passkey
   ```

4. **Start development server**
   ```bash
   npm run dev
   # or
   bun run dev
   ```

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Deployment

### Netlify (Recommended)

1. **One-Click Deploy**
   
   [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yosephdev/jusplay-cinema-connect)

2. **Manual Deploy**
   - Connect your GitHub repository to Netlify
   - Build command: `bun run build` or `npm run build`
   - Publish directory: `dist`

3. **Add Environment Variables**
   In Netlify dashboard (Site settings → Environment variables), add:
   - `VITE_TMDB_API_KEY`
   - `VITE_TMDB_ACCESS_TOKEN`
   - (Optional) `VITE_STRIPE_PUBLIC_KEY`
   - (Optional) `VITE_MPESA_SHORTCODE`
   - (Optional) `VITE_MPESA_PASSKEY`

4. **Deploy**
   - Push to your main branch
   - Netlify will automatically build and deploy

## 🗄️ Database Schema

The application uses PostgreSQL (Railway) with the following main tables:

- **users** - User account management
- **watch_progress** - Video progress tracking
- **user_favorites** - User favorite movies/shows
- **subscription_plans** - Region-based subscription tiers
- **regions** - Geographic regions with currency settings
- **user_preferences** - User playback and download preferences
- **user_downloads** - Offline download tracking

## 🔐 Security Features

- ✅ TMDB-only data integration (no external video URLs)
- ✅ Input validation and sanitization
- ✅ Environment variable management
- ✅ Secure payment processing (Stripe, M-Pesa)
- ✅ CORS protection
- ✅ Rate limiting on API calls

## 📖 API Documentation

### TMDB Integration
- Movies: `/discover/movie`, `/movie/{id}`
- TV Shows: `/discover/tv`, `/tv/{id}`
- Search: `/search/multi`
- Genres: `/genre/movie/list`, `/genre/tv/list`

### Payment Methods
- **Card Payments**: Stripe integration
- **Mobile Money**: M-Pesa support (Kenya)
- **UPI**: Indian payment method support
- **Carrier Billing**: Direct carrier charging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [TMDB](https://www.themoviedb.org/) for movie/TV data
- [Railway](https://railway.app/) for PostgreSQL database hosting
- [Netlify](https://www.netlify.com/) for deployment and hosting
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [Stripe](https://stripe.com/) for payment processing

---

Built with ❤️ by [Yoseph Berhane](https://github.com/yosephdev)
