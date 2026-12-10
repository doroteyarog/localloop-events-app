import express from 'express';
import crypto from 'crypto';
import { loadEventsDB, saveEventsDB } from '../storage/database.js';

const router = express.Router();

const VALID_CATEGORIES = ['Tech & Code', 'Design', 'Photography', 'Creative', 'Wellness'];
const VALID_MODES = ['In-Person', 'Online'];
const VALID_THEMES = ['emerald', 'terracotta', 'ocean', 'amber', 'plum', 'forest'];

/**
 * GET /api/events
 * Filter by category, mode, search query, and sort order.
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, mode, search, sort = 'soonest' } = req.query;
    const db = await loadEventsDB();
    let list = [...db.events];

    if (category && category !== 'All') {
      list = list.filter((e) => e.category === category);
    }
    if (mode && mode !== 'All') {
      list = list.filter((e) => e.mode === mode);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.host.toLowerCase().includes(q)
      );
    }

    if (sort === 'popular') {
      list.sort((a, b) => b.attendees.length - a.attendees.length);
    } else if (sort === 'seats') {
      list.sort((a, b) => (b.capacity - b.attendees.length) - (a.capacity - a.attendees.length));
    } else {
      list.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
    }

    res.json({ count: list.length, events: list });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/events/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const db = await loadEventsDB();
    const event = db.events.find((e) => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/events
 * Create a new community event with validation.
 */
router.post('/', async (req, res, next) => {
  try {
    const {
      title,
      summary,
      category = 'Tech & Code',
      mode = 'In-Person',
      location,
      date,
      time,
      host,
      capacity = 20,
      bannerTheme = 'emerald'
    } = req.body;

    if (!title || title.trim().length < 4) {
      return res.status(400).json({ error: 'Event title must be at least 4 characters.' });
    }
    if (!summary || summary.trim().length < 10) {
      return res.status(400).json({ error: 'Event summary must be at least 10 characters.' });
    }
    if (!location || location.trim().length < 2) {
      return res.status(400).json({ error: 'Please specify a location or online link.' });
    }
    if (!date || !time) {
      return res.status(400).json({ error: 'Event date and time are required.' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid event category.' });
    }
    if (!VALID_MODES.includes(mode)) {
      return res.status(400).json({ error: 'Mode must be In-Person or Online.' });
    }

    const parsedCapacity = Number(capacity);
    if (Number.isNaN(parsedCapacity) || parsedCapacity < 2 || parsedCapacity > 500) {
      return res.status(400).json({ error: 'Capacity must be between 2 and 500.' });
    }

    const db = await loadEventsDB();
    const newEvent = {
      id: `evt-${crypto.randomBytes(3).toString('hex')}`,
      title: title.trim(),
      summary: summary.trim(),
      category,
      mode,
      location: location.trim(),
      date,
      time,
      host: host && host.trim() ? host.trim() : 'Community Host',
      capacity: parsedCapacity,
      bannerTheme: VALID_THEMES.includes(bannerTheme) ? bannerTheme : 'emerald',
      attendees: host && host.trim() ? [host.trim()] : [],
      questions: [],
      createdAt: new Date().toISOString()
    };

    db.events.push(newEvent);
    await saveEventsDB(db);

    res.status(201).json(newEvent);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/events/:id/rsvp
 * Toggles RSVP for an attendee name and enforces live seat capacity.
 */
router.post('/:id/rsvp', async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your name (at least 2 characters) to RSVP.' });
    }

    const cleanName = name.trim();
    const db = await loadEventsDB();
    const event = db.events.find((e) => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const existingIdx = event.attendees.findIndex(
      (a) => a.toLowerCase() === cleanName.toLowerCase()
    );

    let action = 'joined';
    if (existingIdx !== -1) {
      event.attendees.splice(existingIdx, 1);
      action = 'cancelled';
    } else {
      if (event.attendees.length >= event.capacity) {
        return res.status(409).json({ error: 'This event has reached full capacity.' });
      }
      event.attendees.push(cleanName);
    }

    await saveEventsDB(db);
    res.json({ action, event });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/events/:id/questions
 * Adds a live Q&A message to an event.
 */
router.post('/:id/questions', async (req, res, next) => {
  try {
    const { author, message } = req.body;
    if (!message || message.trim().length < 3) {
      return res.status(400).json({ error: 'Question must be at least 3 characters long.' });
    }

    const db = await loadEventsDB();
    const event = db.events.find((e) => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const newQuestion = {
      id: `q-${crypto.randomBytes(3).toString('hex')}`,
      author: author && author.trim() ? author.trim() : 'Guest',
      message: message.trim(),
      createdAt: new Date().toISOString()
    };

    event.questions.push(newQuestion);
    await saveEventsDB(db);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/events/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const db = await loadEventsDB();
    const before = db.events.length;
    db.events = db.events.filter((e) => e.id !== req.params.id);
    if (db.events.length === before) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    await saveEventsDB(db);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
