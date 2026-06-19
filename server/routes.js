const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { readDb, writeDb, generateId } = require('./db');
const { authMiddleware, adminOnly, JWT_SECRET } = require('./auth');

// ─── AUTH ──────────────────────────────────────────────────────────────────────

// POST /api/auth/login
router.post('/auth/login', (req, res) => {
  const { name, pin } = req.body;
  if (!name || !pin) return res.status(400).json({ error: 'Name and PIN required' });

  const { learners } = readDb();
  const learner = learners.find(l => l.name.toLowerCase() === name.toLowerCase());
  if (!learner) return res.status(401).json({ error: 'Learner not found' });

  const valid = bcrypt.compareSync(String(pin), learner.pin_hash);
  if (!valid) return res.status(401).json({ error: 'Incorrect PIN' });

  const token = jwt.sign(
    { id: learner.id, name: learner.name, role: learner.role, category: learner.category },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
  res.json({ token, user: { id: learner.id, name: learner.name, role: learner.role, category: learner.category } });
});

// POST /api/auth/register
router.post('/auth/register', (req, res) => {
  const { name, pin, category } = req.body;
  if (!name || !pin || !category) return res.status(400).json({ error: 'Name, PIN and category required' });
  if (String(pin).length < 4) return res.status(400).json({ error: 'PIN must be at least 4 digits' });

  const { learners, logs, categories } = readDb();
  if (learners.find(l => l.name.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ error: 'Name already taken' });
  }
  if (!categories.find(c => c.id === category)) {
    return res.status(400).json({ error: 'Invalid category' });
  }

  const newLearner = {
    id: generateId(),
    name: name.trim(),
    category,
    pin_hash: bcrypt.hashSync(String(pin), 10),
    role: 'learner',
    created_at: new Date().toISOString(),
  };
  learners.push(newLearner);
  writeDb({ learners, logs, categories });

  const token = jwt.sign(
    { id: newLearner.id, name: newLearner.name, role: newLearner.role, category: newLearner.category },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
  res.status(201).json({ token, user: { id: newLearner.id, name: newLearner.name, role: newLearner.role, category: newLearner.category } });
});

// ─── CATEGORIES ────────────────────────────────────────────────────────────────

// GET /api/categories
router.get('/categories', (req, res) => {
  const { categories } = readDb();
  res.json(categories);
});

// ─── LEARNERS (admin) ──────────────────────────────────────────────────────────

// GET /api/learners  (admin only)
router.get('/learners', authMiddleware, adminOnly, (req, res) => {
  const { learners } = readDb();
  res.json(learners.filter(l => l.role !== 'admin').map(({ pin_hash, ...l }) => l));
});

// DELETE /api/learners/:id (admin only)
router.delete('/learners/:id', authMiddleware, adminOnly, (req, res) => {
  const { learners, logs, categories } = readDb();
  const idx = learners.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Learner not found' });
  learners.splice(idx, 1);
  const cleanedLogs = logs.filter(l => l.learner_id !== req.params.id);
  writeDb({ learners, logs: cleanedLogs, categories });
  res.json({ ok: true });
});

// ─── LOGS ──────────────────────────────────────────────────────────────────────

// GET /api/logs  — own logs (or all if admin)
router.get('/logs', authMiddleware, (req, res) => {
  const { logs } = readDb();
  if (req.user.role === 'admin') {
    const learnerId = req.query.learner_id;
    return res.json(learnerId ? logs.filter(l => l.learner_id === learnerId) : logs);
  }
  res.json(logs.filter(l => l.learner_id === req.user.id));
});

// POST /api/logs
router.post('/logs', authMiddleware, (req, res) => {
  if (req.user.role === 'admin') return res.status(403).json({ error: 'Admins cannot create logs' });
  const { date, topic, minutes, confidence, notes, resource } = req.body;
  if (!date || !topic || !notes) return res.status(400).json({ error: 'date, topic, notes required' });

  const { learners, logs, categories } = readDb();
  const existing = logs.find(l => l.learner_id === req.user.id && l.date === date);
  if (existing) return res.status(409).json({ error: 'Log for this date already exists. Use PUT to update.' });

  const entry = {
    id: generateId(),
    learner_id: req.user.id,
    date,
    topic: topic.trim(),
    minutes: Number(minutes) || 0,
    confidence: Number(confidence) || 3,
    notes: notes.trim(),
    resource: resource?.trim() || '',
    category: req.user.category,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  logs.push(entry);
  writeDb({ learners, logs, categories });
  res.status(201).json(entry);
});

// PUT /api/logs/:id
router.put('/logs/:id', authMiddleware, (req, res) => {
  const { learners, logs, categories } = readDb();
  const idx = logs.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Log not found' });
  if (logs[idx].learner_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not your log' });
  }
  // Learners can only edit their own
  if (logs[idx].learner_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { topic, minutes, confidence, notes, resource } = req.body;
  logs[idx] = {
    ...logs[idx],
    ...(topic !== undefined && { topic: topic.trim() }),
    ...(minutes !== undefined && { minutes: Number(minutes) }),
    ...(confidence !== undefined && { confidence: Number(confidence) }),
    ...(notes !== undefined && { notes: notes.trim() }),
    ...(resource !== undefined && { resource: resource.trim() }),
    updated_at: new Date().toISOString(),
  };
  writeDb({ learners, logs, categories });
  res.json(logs[idx]);
});

// DELETE /api/logs/:id
router.delete('/logs/:id', authMiddleware, (req, res) => {
  const { learners, logs, categories } = readDb();
  const idx = logs.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Log not found' });
  if (logs[idx].learner_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not your log' });
  }
  logs.splice(idx, 1);
  writeDb({ learners, logs, categories });
  res.json({ ok: true });
});

// ─── STATS (admin) ─────────────────────────────────────────────────────────────

// GET /api/stats
router.get('/stats', authMiddleware, adminOnly, (req, res) => {
  const { learners, logs } = readDb();
  const realLearners = learners.filter(l => l.role !== 'admin');
  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);

  const stats = realLearners.map(learner => {
    const myLogs = logs.filter(l => l.learner_id === learner.id).sort((a, b) => a.date.localeCompare(b.date));
    const monthLogs = myLogs.filter(l => l.date.startsWith(thisMonth));
    const streak = computeStreak(myLogs);
    const lastLog = myLogs[myLogs.length - 1];
    return {
      id: learner.id,
      name: learner.name,
      category: learner.category,
      streak,
      monthSessions: monthLogs.length,
      monthHours: Math.round(monthLogs.reduce((s, l) => s + (l.minutes || 0), 0) / 60 * 10) / 10,
      lastLog: lastLog?.date || null,
      activeToday: myLogs.some(l => l.date === today),
    };
  });

  res.json({
    totalLearners: realLearners.length,
    activeToday: stats.filter(s => s.activeToday).length,
    totalHoursThisMonth: Math.round(stats.reduce((s, l) => s + l.monthHours, 0) * 10) / 10,
    learners: stats,
  });
});

function computeStreak(entries) {
  const dateSet = new Set(entries.map(e => e.date));
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const dk = d => d.toISOString().slice(0, 10);
  if (!dateSet.has(dk(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (dateSet.has(dk(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}

module.exports = router;
