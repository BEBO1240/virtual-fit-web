import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface TransferRecord {
  imageData: string;
  createdAt: number;
}

const TRANSFER_TTL_MS = 15 * 60 * 1000;
const SESSION_ID_RE = /^[a-zA-Z0-9_-]{4,48}$/;
const IMAGE_DATA_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const transfers = new Map<string, TransferRecord>();

function pruneExpiredTransfers() {
  const now = Date.now();
  for (const [key, entry] of transfers.entries()) {
    if (now - entry.createdAt > TRANSFER_TTL_MS) {
      transfers.delete(key);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const production = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
  const allowedOrigins = new Set(
    (process.env.FRONTEND_ORIGIN ?? (production ? '' : 'http://localhost:5173,http://127.0.0.1:5173'))
      .split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({limit: '2mb'}));

  app.post('/api/transfers/:sessionId', (req, res) => {
    pruneExpiredTransfers();
    const {sessionId} = req.params;
    if (!SESSION_ID_RE.test(sessionId)) {
      res.status(400).json({error: 'Invalid transfer session identifier.'});
      return;
    }

    const imageData = req.body?.imageData;
    if (
      typeof imageData !== 'string' ||
      imageData.length > 1_600_000 ||
      !IMAGE_DATA_RE.test(imageData)
    ) {
      res.status(400).json({error: 'Invalid or oversized image payload.'});
      return;
    }

    transfers.set(sessionId, {
      imageData,
      createdAt: Date.now(),
    });

    res.status(200).json({ok: true, sessionId});
  });

  app.get('/api/transfers/:sessionId', (req, res) => {
    pruneExpiredTransfers();
    const {sessionId} = req.params;
    if (!SESSION_ID_RE.test(sessionId)) {
      res.status(400).json({error: 'Invalid transfer session identifier.'});
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    const record = transfers.get(sessionId);
    if (!record) {
      res.status(200).json({pending: true});
      return;
    }

    transfers.delete(sessionId);
    res.status(200).json({
      pending: false,
      imageData: record.imageData,
      createdAt: record.createdAt,
    });
  });

  app.get('/virtufit.zip', (_req, res) => {
    const zipPath = path.resolve(__dirname, 'virtufit.zip');
    if (fs.existsSync(zipPath)) {
      res.download(zipPath, 'virtufit.zip');
    } else {
      res.status(404).json({error: 'Zip archive not found.'});
    }
  });

  app.get('/health', (_req, res) => res.json({status: 'healthy', service: 'VirtuFit transfer server'}));
  app.use('/api', (_req, res) => res.status(404).json({error: 'API endpoint not found.'}));

  if (!production) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as {status: unknown}).status) || 500
      : 500;
    res.status(status).json({error: status === 413 ? 'Request body is too large.' : 'Request could not be processed.'});
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VirtuFit server running at http://localhost:${PORT}`);
  });
}

startServer();
