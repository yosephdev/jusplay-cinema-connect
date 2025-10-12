# 🎬 JusPlay Cinema Connect

A modern streaming platform built with React, TypeScript, and Vite. Features TV series browsing, advanced search, user favorites, watch progress tracking, and admin dashboard.

## ✨ Features

- 🎥 **Movie & TV Series Browsing** - Comprehensive media library with TMDB integration
- 🔍 **Advanced Search** - Filter by genre, year, rating, and media type
- ⭐ **User Favorites** - Save and manage favorite movies and shows
- 📺 **Watch Progress** - Track viewing progress across devices
- 🎯 **Season/Episode Navigation** - Complete TV series experience
- 👥 **Admin Dashboard** - User management and analytics
- 🔐 **Authentication** - Secure user accounts with Supabase
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Built with Tailwind CSS and shadcn/ui components

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: PostgreSQL (Railway)
- **Authentication**: Supabase Auth
- **API**: TMDB (The Movie Database)
- **Video Player**: VidkingPlayer integration
- **Deployment**: Vercel

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yosephdev/jusplay-cinema-connect.git
   cd jusplay-cinema-connect
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_TMDB_API_KEY=your_tmdb_api_key
   VITE_TMDB_ACCESS_TOKEN=your_tmdb_access_token
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Deployment

### Vercel (Recommended)

1. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Add Environment Variables**
   In Vercel dashboard, add your environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` 
   - `VITE_TMDB_API_KEY`
   - `VITE_TMDB_ACCESS_TOKEN`

## 🗄️ Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User account management
- **watch_progress** - Video progress tracking
- **user_favorites** - User favorite movies/shows

## 🔐 Security Features

- ✅ TMDB-only data integration (no external video URLs)
- ✅ Secure authentication with Supabase
- ✅ Input validation and sanitization
- ✅ Protected admin routes
- ✅ Environment variable management

## 📖 API Documentation

### TMDB Integration
- Movies: `/discover/movie`, `/movie/{id}`
- TV Shows: `/discover/tv`, `/tv/{id}`
- Search: `/search/multi`
- Genres: `/genre/movie/list`, `/genre/tv/list`

### Authentication
- Powered by Supabase Auth
- JWT token-based authentication
- Social login support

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
- [Supabase](https://supabase.com/) for authentication and database
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [VidkingPlayer](https://vidking.net/) for video streaming

---

Built with ❤️ by [Yoseph Berhane](https://github.com/yosephdev)
