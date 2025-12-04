// background.js
let ws;

// Connect on startup
connectWebSocket();
startService();

function connectWebSocket() {
  ws = new WebSocket('ws://localhost:3000');
  ws.onopen = () => console.log('Connected to electron server');
  ws.onclose = () => setTimeout(connectWebSocket, 1000);
}

function startService() {
  chrome.storage.sync.get(['code'], (result) => {
    if (result.code) {
      console.log('Service started with code:', result.code);
      // Start collecting if needed
    }
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed');
  // Already connected
});

chrome.runtime.onStartup.addListener(() => {
  console.log('Browser started');
  connectWebSocket();
  startService();
});

// Function to collect history
function collectHistory() {
  chrome.storage.sync.get(['code', 'school', 'grade', 'class', 'number', 'name'], (result) => {
    const code = result.code || 'default';
    const searchTime = new Date().toISOString();
    chrome.history.search({text: '', maxResults: 100}, (results) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'history', code, data: results, searchTime }));
      }
    });
  });
}

// Real-time monitoring
chrome.history.onVisited.addListener((historyItem) => {
  chrome.storage.sync.get(['code'], (result) => {
    const code = result.code || 'default';
    const searchTime = new Date().toISOString();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'history', code, data: [historyItem], searchTime }));
      console.log('Sent history:', historyItem);
    } else {
      console.log('WebSocket not connected');
    }
  });
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'collectHistory') {
    collectHistory();
  } else if (message.action === 'sendStudentInfo') {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'student', ...message.data }));
    }
  }
});

// Schedule hourly
chrome.alarms.create('hourlyCollect', {delayInMinutes: 1, periodInMinutes: 60});
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'hourlyCollect') {
    collectHistory();
  }
});