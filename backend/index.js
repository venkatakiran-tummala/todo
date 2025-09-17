// index.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = 3001;

// --- Database Connection ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- Middleware ---
const corsOptions = {
  origin: 'http://localhost:3000',
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());

// --- API Routes ---

// Get all todos (or filter by category)
app.get('/api/todos', async (req, res) => {
  try {
    const { category } = req.query; // Get category from query parameters (e.g., /api/todos?category=Personal)
    let queryText = 'SELECT * FROM todos';
    const queryParams = [];

    if (category) {
      queryText += ' WHERE category = $1';
      queryParams.push(category);
    }
    queryText += ' ORDER BY id ASC'; // Always order by ID

    const allTodos = await pool.query(queryText, queryParams);
    res.json(allTodos.rows);
  } catch (err) {
    console.error('Error fetching todos:', err.message);
    res.status(500).send('Server Error');
  }
});

// Create a todo
app.post('/api/todos', async (req, res) => {
  try {
    const { task, category } = req.body; // Now expecting 'task' and 'category'
    if (!task) {
      return res.status(400).json({ msg: 'Please provide a task' });
    }
    const newTodo = await pool.query(
      'INSERT INTO todos (task, category) VALUES($1, $2) RETURNING *', // Insert into category column
      [task, category || 'Personal'] // Default to 'Personal' if category is not provided
    );
    res.json(newTodo.rows[0]);
  } catch (err) {
    console.error('Error creating todo:', err.message);
    res.status(500).send('Server Error');
  }
});

// Update a todo (mark as completed/uncompleted)
app.put('/api/todos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { is_completed } = req.body; // Only expecting is_completed for this update
        await pool.query(
            'UPDATE todos SET is_completed = $1 WHERE id = $2',
            [is_completed, id]
        );
        res.json({ msg: 'Todo updated successfully' });
    } catch (err) {
        console.error('Error updating todo:', err.message);
        res.status(500).send('Server Error');
    }
});


// Delete a single todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM todos WHERE id = $1', [id]);
    res.json({ msg: 'Todo deleted' });
  } catch (err) {
    console.error('Error deleting todo:', err.message);
    res.status(500).send('Server Error');
  }
});

// NEW: Delete all completed todos for a specific category
app.delete('/api/todos/completed/:category', async (req, res) => {
  try {
    const { category } = req.params;
    await pool.query('DELETE FROM todos WHERE is_completed = TRUE AND category = $1', [category]);
    res.json({ msg: `Completed tasks in ${category} category cleared.` });
  } catch (err) {
    console.error('Error clearing completed todos:', err.message);
    res.status(500).send('Server Error');
  }
});


// --- Start Server ---
app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});