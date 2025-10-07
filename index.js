const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { body, param, validationResult } = require("express-validator");

const app = express();
app.use(express.json());

let notes = [];
let nextId = 1;

const users = [];
const secret = 'myJwtSecret';
const saltRounds = 10;

// Validation error handler
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Expect: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, secret, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
    req.user = user; // Attach user info to request
    next();
  });
}

app.get("/", (req, res) => {
    // res.set('Content-Type', 'text/plain');
    res.send(
      `Use these endpoints by Postman:
      POST   /notes        — Create a note (expects { title, content } in JSON body)
      GET    /notes        — Get all notes
      GET    /notes/:id    — Get a single note by ID
      PUT    /notes/:id    — Update a note (can update title and/or content)
      DELETE /notes/:id    — Delete a note`
    );
});

// Create a note
app.post('/notes', [
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    handleValidationErrors
  ], authenticateToken,
  (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
    const note = { id: nextId++, title, content };
    notes.push(note);
    res.status(201).json(note);
});

// Read all notes
app.get('/notes', authenticateToken, (req, res) => {
  res.json(notes);
});

// Read a single note
app.get('/notes/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    handleValidationErrors
  ], authenticateToken,
  (req, res) => {
    const note = notes.find(n => n.id === parseInt(req.params.id));
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
});

// Update a note
app.put('/notes/:id',   [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('content').optional().notEmpty().withMessage('Content cannot be empty'),
    handleValidationErrors
  ], authenticateToken,
  (req, res) => {
    const note = notes.find(n => n.id === parseInt(req.params.id));
    if (!note) return res.status(404).json({ error: 'Note not found' });
    const { title, content } = req.body;
    if (title) note.title = title;
    if (content) note.content = content;
    res.json(note);
});

// Delete a note
app.delete('/notes/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    handleValidationErrors
  ], authenticateToken,
  (req, res) => {
    const index = notes.findIndex(n => n.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Note not found' });
    notes.splice(index, 1);
    res.status(204).send();
});



// Register
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, saltRounds);
  users.push({ username, password: hash });
  res.json({ message: 'User registered' });
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ username }, secret, { expiresIn: '1h' });
  res.json({ token });
});

// Protected route
app.get('/profile', authenticateToken, (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token' });
  const token = auth.split(' ')[1];
  jwt.verify(token, secret, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    res.json({ message: `Hello, ${decoded.username}` });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Notes API running on port ${PORT}`));