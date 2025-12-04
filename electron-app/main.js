// ...existing code...
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const WebSocket = require('ws');

const serverApp = express();
serverApp.use(cors());
serverApp.use(express.json());

const db = new sqlite3.Database(path.join(__dirname, 'usage.db'));

// Create table
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT,
    title TEXT,
    visitCount INTEGER,
    lastVisitTime TEXT,
    code TEXT,
    searchTime TEXT,
    date TEXT,
    time TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    school TEXT,
    grade TEXT,
    class TEXT,
    number TEXT,
    name TEXT
  )`);
});

serverApp.post('/upload', (req, res) => {
  const { code, data } = req.body;
  const stmt = db.prepare(`INSERT INTO history (url, title, visitCount, lastVisitTime, code) VALUES (?, ?, ?, ?, ?)`);
  data.forEach(item => {
    stmt.run(item.url, item.title, item.visitCount, item.lastVisitTime, code);
  });
  stmt.finalize();
  res.send('Data uploaded');
});

serverApp.get('/students/:code', (req, res) => {
  const { code } = req.params;
  db.all(`SELECT * FROM students WHERE code LIKE '${code}%'`, (err, rows) => {
    if (err) {
      res.status(500).send(err.message);
    } else {
      res.json(rows);
    }
  });
});

serverApp.get('/data/:code', (req, res) => {
  const { code } = req.params;
  db.all(`SELECT * FROM history WHERE code = ?`, [code], (err, rows) => {
    if (err) {
      res.status(500).send(err.message);
    } else {
      res.json(rows);
    }
  });
});

// 실시간 현황용 전체 데이터 API (serverApp 선언 이후, 모든 선언 마지막에 위치해야 함)
serverApp.get('/data/all', (req, res) => {
  db.all('SELECT * FROM history', (err, rows) => {
    if (err) {
      res.status(500).send(err.message);
    } else {
      res.json(rows);
    }
  });
});

const server = serverApp.listen(3000, () => {
  console.log('Server running on port 3000');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('Extension connected');
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    if (data.type === 'history') {
      const searchTime = data.searchTime || null;
      const stmt = db.prepare(`INSERT INTO history (url, title, visitCount, lastVisitTime, code, searchTime, date, time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      data.data.forEach(item => {
        // 날짜/시간 분리
        let date = '', time = '';
        if (item.lastVisitTime) {
          const dt = new Date(item.lastVisitTime);
          date = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
          time = `${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`;
        }
        stmt.run(item.url, item.title, item.visitCount, item.lastVisitTime, data.code, searchTime, date, time);
      });
      stmt.finalize();
      // Notify renderer
      BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('new-data', data);
      });
    } else if (data.type === 'student') {
      db.run(`INSERT OR REPLACE INTO students (code, school, grade, class, number, name) VALUES (?, ?, ?, ?, ?, ?)`,
        [data.code, data.school, data.grade, data.class, data.number, data.name]);
    }
  });
});

function createWindow() {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  // 메뉴 제거
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
  win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  server.close();
  db.close();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 새로운 사용 기록 창 열기
let usageWindow = null;

ipcMain.on('open-usage-window', async (event, student) => {
  if (usageWindow) {
    usageWindow.focus();
    return;
  }

  usageWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    parent: win, // 메인 창의 자식으로
    modal: false
  });

  usageWindow.loadFile('usage.html');

  usageWindow.webContents.once('did-finish-load', async () => {
    try {
      const response = await fetch(`http://localhost:3000/data/${student.code}`);
      const data = await response.json();
      usageWindow.webContents.send('usage-data', { student, data });
    } catch (error) {
      console.error('Error loading usage for new window:', error);
    }
  });

  usageWindow.on('closed', () => {
    usageWindow = null;
  });
});

ipcMain.on('close-usage-window', () => {
  if (usageWindow) {
    usageWindow.close();
  }
});