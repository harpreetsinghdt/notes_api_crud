const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { MongoClient, ObjectId } = require('mongodb');

const { body, param, validationResult } = require("express-validator");

const app = express();
app.use(express.json());

const uri = 'mongodb+srv://myAtlasDBUser:myAtlasDBPassword@myatlasclusteredu.ygk8drg.mongodb.net/';
const client = new MongoClient(uri);

let users, notes, tasks;
const secret = 'myJwtSecret';
const saltRounds = 10;

async function connectDB() {
  await client.connect();
  const db = client.db('notes_api_crud_db');
  users = db.collection('users');
  notes = db.collection('notes');
  tasks = db.collection('tasks');
}
connectDB().catch(console.error);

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



// Register
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required' });
  const existing = users.find(u => u.username === username);
  console.log(existing);
  if (existing)
    return res.status(409).json({ error: 'Username already exists' });
  const hash = await bcrypt.hash(password, saltRounds);
  const result = await users.insertOne({ username, password: hash });
  res.status(201).json({ message: 'User registered', result });
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await users.findOne({ username });
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ _id: user._id, username }, secret, { expiresIn: '1h' });
  res.json({ token });
});

// Protected route
app.get('/profile', authenticateToken, (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token' });
  const token = auth.split(' ')[1];
  jwt.verify(token, secret, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    res.json({ message: `Hello, ${decoded.username}`, decoded });
  });
});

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
  async (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
    const note = { title, content };
    const result = await notes.insertOne(note);
    res.status(201).json({ _id: result.insertedId, ...note });
});

// Read all notes
app.get('/notes', [
  query('title').optional().isString().withMessage('Title must be a string'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Limit must be a positive integer'),
  query('skip').optional().isInt({ min: 0 }).withMessage('Skip must be a non-negative integer'),
  query('sort').optional().isString().withMessage('Sort must be a string'),
  handleValidationErrors
], authenticateToken, async (req, res) => {
  const { title, limit = 10, skip = 0, sort } = req.query;
  const filter = { userId: new ObjectId(req.user.userId) };

  // Filtering
  if (title) filter.title = { $regex: title, $options: 'i' };

  // Sorting
  let sortObj = {};
  if (sort) {
    // Example: sort=createdAt:desc or sort=title:asc
    const [field, order] = sort.split(':');
    sortObj[field] = order === 'desc' ? -1 : 1;
  }

  // Pagination and query
  const notesList = await notes
    .find(filter)
    .sort(sortObj)
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .toArray();

  res.json(notesList);
});

// Read a single note
app.get('/notes/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    handleValidationErrors
  ], authenticateToken,
  async (req, res) => {
    const note = await notes.findOne({ _id: new ObjectId(req.params.id) });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({ _id: note._id, ...note });
});

// Update a note
app.put('/notes/:id',   [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('content').optional().notEmpty().withMessage('Content cannot be empty'),
    handleValidationErrors
  ], authenticateToken,
  async (req, res) => {
    const note = await notes.findOne({ _id: new ObjectId(req.params.id) });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    const { title, content } = req.body;
    if (title) note.title = title;
    if (content) note.content = content;
    const result = await notes.updateOne({ _id: new ObjectId(req.params.id) }, { $set: note });
    res.json({ _id: note._id, ...note });
});

// Delete a note
app.delete('/notes/:id', [
    param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
    handleValidationErrors
  ], authenticateToken,
  async (req, res) => {
    const note = await notes.findOne({ _id: new ObjectId(req.params.id) });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    const result = await notes.deleteOne({ _id: new ObjectId(req.params.id) });
    res.status(204).send();
});

// Create a task
app.post('/tasks', [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty').isString().withMessage('Description must be a string'),
  handleValidationErrors
], authenticateToken, async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const task = { title, description: description || '', completed: false };
  const result = await tasks.insertOne(task);
  res.status(201).json({ _id: result.insertedId, ...task });
});

// Get all tasks
app.get('/tasks', authenticateToken, async (req, res) => {
  const { title, completed, limit = 10, skip = 0, sort } = req.query;
  const filter = { userId: new ObjectId(req.user.userId) };

  // Filtering
  if (title) filter.title = { $regex: title, $options: 'i' };
  if (completed !== undefined) filter.completed = completed === 'true';

  // Sorting
  let sortObj = {};
  if (sort) {
    const [field, order] = sort.split(':');
    sortObj[field] = order === 'desc' ? -1 : 1;
  }

  // Pagination and query
  const tasksList = await tasks
    .find(filter)
    .sort(sortObj)
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .toArray();
  if (!tasksList) return res.status(404).json({ error: 'Tasks not found' });
  res.json(tasksList);
});

// Get a single task by ID
app.get('/tasks/:id', authenticateToken, async (req, res) => {
  let task;
  try {
    task = await tasks.findOne({ _id: new ObjectId(req.params.id) });
  } catch (e) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Notes API running on port ${PORT}`));