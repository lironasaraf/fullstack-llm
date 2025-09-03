import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.js';
import todosRoutes from './routes/todos.js';
import { requireAuth } from './middleware/auth.js';

// ====== config ======
const PORT = Number(process.env.PORT ?? 3030);
const MONGODB_URI = process.env.MONGODB_URI!;
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

// ====== app ======
const app = express(); // ← קודם יוצרים app
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

// ====== routes ======
app.get('/health', (_req, res) =>
  res.json({ ok: true, time: new Date().toISOString() })
);

app.use('/auth', authRoutes);
app.use('/todos', todosRoutes);              // ← עכשיו זה במקום הנכון

app.get('/me', requireAuth, (req, res) => {  // דוגמת ראוט מוגן
  res.json({ userId: req.userId });
});

// ====== start ======
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Mongo connected');
    app.listen(PORT, () =>
      console.log(`✅ Server listening on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error('❌ Failed to start server', err);
    process.exit(1);
  }
}
start();
