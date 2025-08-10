// backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static frontend from parent folder so http://localhost:3000/forms.html works
app.use(express.static(path.join(__dirname, '..')));

// === Configure DB connection ===
// Replace 'YOUR_MYSQL_PASSWORD' with your actual MySQL password
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Daburhoney@02',
  database: 'greenearth'
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('✅ Connected to MySQL');
});

// POST route to save form data
app.post('/submit', (req, res) => {
  const {
    firstName,
    lastName,
    username,
    city,
    state,
    zip,
    envOpinion,
    contribution,
    agree
  } = req.body;

  // simple validation
  if (!firstName) {
    return res.status(400).json({ success: false, error: 'firstName required.' });
  }

  const sql = `INSERT INTO ideas
    (firstName, lastName, username, city, state, zip, envOpinion, contribution, agree)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const agreeVal = agree ? 1 : 0;

  db.query(sql, [firstName, lastName, username, city, state, zip, envOpinion, contribution, agreeVal], (err, result) => {
    if (err) {
      console.error('DB Insert Error:', err);
      return res.status(500).json({ success: false, error: 'Database error' });
    }
    console.log('New submission id:', result.insertId);
    res.json({ success: true, id: result.insertId });
  });
});

// GET route: list submissions for debugging
app.get('/ideas', (req, res) => {
  db.query('SELECT * FROM ideas ORDER BY created_at DESC', (err, results) => {
    if (err) {
      console.error('DB Select Error:', err);
      return res.status(500).json({ success: false, error: 'Database error' });
    }
    res.json(results);
  });
});

// health-check
app.get('/', (req, res) => {
  res.send('GreenEarth backend running. Open /forms.html or GET /ideas.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
