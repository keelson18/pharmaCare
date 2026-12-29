const express = require('express');
const cors = require('cors');
const config = require('./config');
const pool = require('./config/db');
const { auth, adminOnly } = require('./middleware/auth');
const { validateTest } = require('./middleware/validate');
const { createTest, getAllTests, getTestsByCustomer } = require('./controllers/testController');
const { getUsers, deleteUser } = require('./controllers/userController');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Database health check failed:', err.message);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/notifications', require('./routes/notifications'));

app.get('/api/tests', auth, getAllTests);
app.post('/api/tests', auth, validateTest, createTest);
app.get('/api/tests/customer/:id', auth, getTestsByCustomer);

app.get('/api/users', auth, adminOnly, getUsers);
app.delete('/api/users/:id', auth, adminOnly, deleteUser);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Server error' });
});

async function start() {
  try {
    await pool.query('SELECT 1');
    app.listen(config.port, () => {
      console.log(`PharmaCare API listening on http://localhost:${config.port}`);
      console.log(`PostgreSQL connected: ${config.db.host}:${config.db.port}/${config.db.database}`);
    });
  } catch (err) {
    console.error(`Unable to connect to PostgreSQL at ${config.db.host}:${config.db.port}/${config.db.database}:`, err.message);
    process.exitCode = 1;
    await pool.end();
  }
}

start();
