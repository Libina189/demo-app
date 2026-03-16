const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

async function start() {
  await db.init();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// API Routes - CRUD for items

// GET all items
app.get('/api/items', (req, res) => {
  try {
    const items = db.getAll();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single item
app.get('/api/items/:id', (req, res) => {
  try {
    const item = db.getById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create item
app.post('/api/items', (req, res) => {
  try {
    const { name, description, father, mother, spouse } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });
    const item = db.create(name.trim(), description?.trim(), father?.trim(), mother?.trim(), spouse?.trim());
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update item
app.put('/api/items/:id', (req, res) => {
  try {
    const { name, description, father, mother, spouse } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });
    const existing = db.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Item not found' });
    const item = db.update(req.params.id, name.trim(), description?.trim(), father?.trim(), mother?.trim(), spouse?.trim());
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE item
app.delete('/api/items/:id', (req, res) => {
  try {
    const existing = db.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Item not found' });
    db.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();
