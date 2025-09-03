import express from 'express';
import { pool, testConnection } from './mysql.js';

const app = express();
app.use(express.json());

// Test DB connection on startup
testConnection();

// Get all todos (with optional filtering)
app.get('/todos', async (req, res) => {
  const { completed } = req.query;

  try {
    let query = 'SELECT * FROM todos';
    const params = [];

    if (completed === 'true' || completed === 'false') {
      query += ' WHERE completed = ?';
      params.push(completed === 'true');
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos', details: err.message });
  }
});

// app.get('/todos', async (req, res) => {
//   try {
//     const [rows] = await pool.query('SELECT * FROM todos');
//     res.json(rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to fetch todos', details: err.message });
//   }
// });


// to get single todo by ID
app.get('/todos/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching todo', details: err.message });
  }
});

// Creating new todo
app.post('/todos', async (req, res) => {
  const { task } = req.body;

  if (!task) {
    return res.status(400).json({ error: 'Task is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO todos (task, completed) VALUES (?, ?)',
      [task, false]
    );

    const newTodo = {
      id: result.insertId,
      task,
      completed: false
    };

    res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create todo', details: err.message });
  }
});

// Mark todo as completed
app.patch('/todos/:id/complete', async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const [result] = await pool.query(
      'UPDATE todos SET completed = true WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task marked as completed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo', details: err.message });
  }
});

// to change the task of todo
app.patch('/todos/:id/task', async (req, res) => {
  const id = parseInt(req.params.id);
  const { task } = req.body;

  if (!task || typeof task !== 'string') {
    return res.status(400).json({ error: 'Task is required and must be a string' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE todos SET task = ? WHERE id = ?',
      [task, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task', details: err.message });
  }
});

// Delete a todo
app.delete('/todos/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [id]);

    if (result.affectedRows === 0) { // if no todo exists with that id then error
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo', details: err.message });
  }
});

// Start server
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});

