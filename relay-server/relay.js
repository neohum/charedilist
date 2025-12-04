const express = require('express');
const WebSocket = require('ws');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(express.json());

const db = new sqlite3.Database('./relay.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT,
    title TEXT,
    visitCount INTEGER,
    lastVisitTime TEXT,
    code TEXT
  )`);
});

const server = app.listen(4000, () => {
  console.log('Relay server running on port 4000');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('Extension connected');
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    if (data.type === 'history') {
      const stmt = db.prepare(`INSERT INTO history (url, title, visitCount, lastVisitTime, code) VALUES (?, ?, ?, ?, ?)`);
      data.data.forEach(item => {
        stmt.run(item.url, item.title, item.visitCount, item.lastVisitTime, data.code);
      });
      stmt.finalize();
    }
  });
});

app.get('/data/:code', (req, res) => {
  const { code } = req.params;
  db.all(`SELECT * FROM history WHERE code = ?`, [code], (err, rows) => {
    if (err) {
      res.status(500).send(err.message);
    } else {
      res.json(rows);
    }
  });
});