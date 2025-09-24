const express = require('express');

const { body, param, validationResult } = require("express-validator");

const app = express();
app.use(express.json());

let notes = [];
let nextId = 1;

// Validation error handler
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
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
  ],
  (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
    const note = { id: nextId++, title, content };
    notes.push(note);
    res.status(201).json(note);
});

// Read all notes
app.get('/notes', (req, res) => {
  res.json(notes);
});

// Read a single note
app.get('/notes/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    handleValidationErrors
  ],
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
  ],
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
  ],
  (req, res) => {
    const index = notes.findIndex(n => n.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Note not found' });
    notes.splice(index, 1);
    res.status(204).send();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Notes API running on port ${PORT}`));