import 'dotenv/config';
import express from 'express';
import bodyParser from 'body-parser';
import bcrypt from 'bcrypt';
import { pool } from '../integrations/postgres/client';
import jwt from 'jsonwebtoken';

// Extend Express Request interface to include user property
import type { Request } from 'express';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      email: string;
    };
  }
}

const app = express();

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:8080');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(bodyParser.json());

// Use our own JWT secret for validating tokens
const JWT_SECRET = process.env.RAILWAY_AUTH_SECRET || 'change-me-dev-secret';

// Middleware to validate our own JWT tokens
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided' });
    }

    const token = authHeader.substring(7);
    
    // Verify our own JWT token
    interface JwtPayload {
      userId: string;
      email: string;
      [key: string]: unknown;
    }
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    if (!decoded || !decoded.userId || !decoded.email) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Add user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token validation failed' });
  }
};

// User registration endpoint
app.post('/api/auth/register', async (req: express.Request, res: express.Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in database
    const result = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
      [email, hashedPassword]
    );
    
    const user = result.rows[0];

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );

    res.status(201).json({ 
      token, 
      user: { id: user.id, email: user.email }
    });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// User login endpoint
app.post('/api/auth/login', async (req: express.Request, res: express.Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const result = await pool.query('SELECT id, email, password FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );

    res.json({ 
      token, 
      user: { id: user.id, email: user.email }
    });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Verify token endpoint
app.get('/api/verify-token', authenticateToken, (req: express.Request, res: express.Response) => {
  // If we get here, the token is valid (thanks to authenticateToken middleware)
  res.json({ 
    user: req.user 
  });
});

// Protected movies endpoint — requires JWT token
app.get('/api/movies', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    // Get movies from Railway database
    const result = await pool.query('SELECT id, title, poster_url AS "posterUrl" FROM movies LIMIT 50');
    res.json({ movies: result.rows });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Favorites endpoints
app.post('/api/favorites', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { tmdbId, mediaType, title, posterPath } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if already exists
    const existing = await pool.query(
      'SELECT id FROM user_favorites WHERE user_id = $1 AND tmdb_id = $2 AND media_type = $3',
      [userId, tmdbId, mediaType]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Already in favorites' });
    }

    // Add to favorites
    await pool.query(
      'INSERT INTO user_favorites (user_id, tmdb_id, media_type, title, poster_path) VALUES ($1, $2, $3, $4, $5)',
      [userId, tmdbId, mediaType, title, posterPath]
    );

    res.json({ success: true });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

app.delete('/api/favorites', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { tmdbId, mediaType } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    await pool.query(
      'DELETE FROM user_favorites WHERE user_id = $1 AND tmdb_id = $2 AND media_type = $3',
      [userId, tmdbId, mediaType]
    );

    res.json({ success: true });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

app.get('/api/favorites/check/:tmdbId', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { tmdbId } = req.params;
    const userId = req.user?.id;
    const mediaType = req.query.mediaType || 'movie';

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'SELECT id FROM user_favorites WHERE user_id = $1 AND tmdb_id = $2 AND media_type = $3',
      [userId, tmdbId, mediaType]
    );

    res.json({ isFavorite: result.rows.length > 0 });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Watch progress endpoints
app.post('/api/watch-progress', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { id, mediaType, progress, timestamp, duration, currentTime, season, episode } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Upsert watch progress
    await pool.query(`
      INSERT INTO watch_progress (user_id, tmdb_id, media_type, progress, timestamp_ms, duration_ms, current_time_seconds, season, episode)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT ON CONSTRAINT watch_progress_unique
      DO UPDATE SET 
        progress = EXCLUDED.progress,
        timestamp_ms = EXCLUDED.timestamp_ms,
        duration_ms = EXCLUDED.duration_ms,
        current_time_seconds = EXCLUDED.current_time_seconds,
        updated_at = CURRENT_TIMESTAMP
    `, [userId, id, mediaType, progress, timestamp, duration, currentTime, season || null, episode || null]);

    res.json({ success: true });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

app.get('/api/watch-progress/:tmdbId', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { tmdbId } = req.params;
    const userId = req.user?.id;
    const { mediaType, season, episode } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    let query = 'SELECT * FROM watch_progress WHERE user_id = $1 AND tmdb_id = $2 AND media_type = $3';
    const params = [userId, tmdbId, mediaType];

    if (season && episode) {
      query += ' AND season = $4 AND episode = $5';
      params.push(season as string, episode as string);
    }

    const result = await pool.query(query, params);
    
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.json(null);
    }
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Admin Analytics API
app.get('/api/admin/analytics', authenticateToken, async (req, res) => {
  try {
    // Get total users
    const totalUsersResult = await pool.query(
      'SELECT COUNT(*) as count FROM users'
    );
    const totalUsers = parseInt(totalUsersResult.rows[0]?.count || '0');

    // Get active users (users who have activity in the last 30 days)
    const activeUsersResult = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as count 
      FROM (
        SELECT user_id FROM user_favorites WHERE created_at > NOW() - INTERVAL '30 days'
        UNION
        SELECT user_id FROM watch_progress WHERE updated_at > NOW() - INTERVAL '30 days'
      ) as active_users
    `);
    const activeUsers = parseInt(activeUsersResult.rows[0]?.count || '0');

    // Get total favorites
    const totalFavoritesResult = await pool.query(
      'SELECT COUNT(*) as count FROM user_favorites'
    );
    const totalFavorites = parseInt(totalFavoritesResult.rows[0]?.count || '0');

    // Get total watch progress
    const totalWatchProgressResult = await pool.query(
      'SELECT COUNT(*) as count FROM watch_progress'
    );
    const totalWatchProgress = parseInt(totalWatchProgressResult.rows[0]?.count || '0');

    // Get popular movies
    const popularMoviesResult = await pool.query(`
      SELECT 
        tmdb_id, 
        title, 
        poster_path,
        COUNT(f.id) as favorites_count,
        COALESCE(w.watch_count, 0) as watch_count
      FROM user_favorites f
      LEFT JOIN (
        SELECT tmdb_id, COUNT(*) as watch_count 
        FROM watch_progress 
        WHERE media_type = 'movie' 
        GROUP BY tmdb_id
      ) w ON f.tmdb_id = w.tmdb_id
      WHERE f.media_type = 'movie'
      GROUP BY f.tmdb_id, f.title, f.poster_path, w.watch_count
      ORDER BY favorites_count DESC, watch_count DESC
      LIMIT 10
    `);

    // Get popular TV shows
    const popularTVShowsResult = await pool.query(`
      SELECT 
        tmdb_id, 
        title, 
        poster_path,
        COUNT(f.id) as favorites_count,
        COALESCE(w.watch_count, 0) as watch_count
      FROM user_favorites f
      LEFT JOIN (
        SELECT tmdb_id, COUNT(*) as watch_count 
        FROM watch_progress 
        WHERE media_type = 'tv' 
        GROUP BY tmdb_id
      ) w ON f.tmdb_id = w.tmdb_id
      WHERE f.media_type = 'tv'
      GROUP BY f.tmdb_id, f.title, f.poster_path, w.watch_count
      ORDER BY favorites_count DESC, watch_count DESC
      LIMIT 10
    `);

    // Get user activity for the last 30 days
    const userActivityResult = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as new_users,
        0 as active_users
      FROM users 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `);

    res.json({
      totalUsers,
      activeUsers,
      totalFavorites,
      totalWatchProgress,
      popularMovies: popularMoviesResult.rows,
      popularTVShows: popularTVShowsResult.rows,
      userActivity: userActivityResult.rows
    });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Admin Users API
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    const usersResult = await pool.query(`
      SELECT 
        u.id,
        u.email,
        u.created_at,
        u.last_sign_in_at,
        COALESCE(f.favorites_count, 0) as favorites_count,
        COALESCE(w.watch_progress_count, 0) as watch_progress_count,
        false as is_admin,
        'active' as status
      FROM users u
      LEFT JOIN (
        SELECT user_id, COUNT(*) as favorites_count 
        FROM user_favorites 
        GROUP BY user_id
      ) f ON u.id = f.user_id
      LEFT JOIN (
        SELECT user_id, COUNT(*) as watch_progress_count 
        FROM watch_progress 
        GROUP BY user_id
      ) w ON u.id = w.user_id
      ORDER BY u.created_at DESC
      LIMIT 100
    `);

    res.json({
      users: usersResult.rows
    });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

// Admin User Actions API (suspend, activate, ban)
app.post('/api/admin/users/:userId/:action', authenticateToken, async (req, res) => {
  try {
    const { userId, action } = req.params;
    
    // For demo purposes, we'll just return success
    // In production, you'd update user status in the database
    
    if (!['suspend', 'activate', 'ban'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    // Here you would update the user's status in the database
    // For now, we'll just simulate success
    
    res.json({
      success: true,
      message: `User ${action}ed successfully`
    });
  } catch (err) {
    const message = err && (err as Error).message ? (err as Error).message : String(err);
    res.status(500).json({ error: message });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Railway-only API server listening on http://localhost:${port}`);
});
