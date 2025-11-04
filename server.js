import express from 'express';
import session from 'express-session';
import FileStoreFactory from 'session-file-store';
import path from 'path';
import { fileURLToPath } from 'url';
import compression from 'compression';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import csrf from 'csurf';

import authRoutes from './server/routes/auth.js';
import catalogRoutes from './server/routes/catalog.js';
import { ensureDir, resolveDataPath } from './server/lib/fileStore.js';
import { ensureAdminAccount } from './server/lib/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const FileStore = FileStoreFactory(session);
const DATA_DIR = resolveDataPath('');

await ensureDir(DATA_DIR);
await ensureDir(resolveDataPath('catalog/series'));
await ensureDir(resolveDataPath('users'));
await ensureAdminAccount();

app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", 'data:', 'https:'],
      "media-src": ["'self'", 'https:'],
      "script-src": ["'self'", "'unsafe-inline'"],
      "connect-src": ["'self'", 'https:']
    }
  }
}));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

const sessionStore = new FileStore({
  path: resolveDataPath('sessions'),
  retries: 1
});

app.use(
  session({
    name: 'streamv6.sid',
    secret: process.env.SESSION_SECRET || 'streamv6_dev_secret',
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 7
    },
    store: sessionStore
  })
);

const csrfProtection = csrf({ cookie: false });
app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ token: req.csrfToken() });
});

app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);

const frontendDir = path.join(__dirname, 'frontend', 'dist');
app.use(express.static(frontendDir));
app.get(['/', '/login', '/app', '/admin', '/title/*'], (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`StreamV6 server listening on port ${port}`);
});
