const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());

const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
let tasksCollection;

async function connectDB() {
  await client.connect();
  const db = client.db('taskdb');
  tasksCollection = db.collection('tasks');
}
connectDB().catch(console.error);

// Create a task
app.post('/tasks', async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const task = { title, description: description || '', completed: false };
  const result = await tasksCollection.insertOne(task);
  res.status(201).json({ _id: result.insertedId, ...task });
});

// Get all tasks
app.get('/tasks', async (req, res) => {
  const tasks = await tasksCollection.find({}).toArray();
  res.json(tasks);
});

// Get a single task by ID
app.get('/tasks/:id', async (req, res) => {
  let task;
  try {
    task = await tasksCollection.findOne({ _id: new ObjectId(req.params.id) });
  } catch (e) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Task Manager API (MongoDB) running on port ${PORT}`));