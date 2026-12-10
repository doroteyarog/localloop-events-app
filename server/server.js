import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import eventsRouter from './routes/events.js';
import { loadEventsDB } from './storage/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[LocalLoop] ${req.method} ${req.url}`);
  next();
});

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', service: 'LocalLoop Events API', time: new Date().toISOString() });
});

// Dynamic community insights endpoint
app.get('/api/insights', async (req, res, next) => {
  try {
    const db = await loadEventsDB();
    const events = db.events;

    const totalEvents = events.length;
    let totalRSVPs = 0;
    let totalCapacity = 0;
    let totalQuestions = 0;
    const byMode = { 'In-Person': 0, Online: 0 };
    const byCategory = {};

    for (const ev of events) {
      totalRSVPs += ev.attendees.length;
      totalCapacity += ev.capacity;
      totalQuestions += ev.questions.length;
      byMode[ev.mode] = (byMode[ev.mode] || 0) + 1;
      byCategory[ev.category] = (byCategory[ev.category] || 0) + 1;
    }

    const averageFillRate = totalCapacity > 0 ? Math.round((totalRSVPs / totalCapacity) * 100) : 0;
    const mostPopular = [...events].sort((a, b) => b.attendees.length - a.attendees.length)[0] || null;

    res.json({
      totalEvents,
      totalRSVPs,
      totalCapacity,
      averageFillRate,
      totalQuestions,
      byMode,
      byCategory,
      mostPopular
    });
  } catch (err) {
    next(err);
  }
});

// Events API routes
app.use('/api/events', eventsRouter);

// Serve production frontend if built
const distDir = path.join(__dirname, '../client/dist');
app.use(express.static(distDir));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API route not found.' });
  }
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('LocalLoop API is running. Start the React client with npm run dev.');
    }
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`LocalLoop Express API listening on http://localhost:${PORT}`);
});
