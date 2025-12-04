// 실시간 현황 버튼 기능
document.addEventListener('DOMContentLoaded', () => {
  const monitorBtn = document.getElementById('monitorBtn');
  if (monitorBtn) {
    monitorBtn.addEventListener('click', () => {
      const monitorPanel = document.getElementById('monitorPanel');
      if (monitorPanel.style.display === 'none' || monitorPanel.style.display === '') {
        monitorPanel.style.display = 'block';
        loadMonitor();
      } else {
        monitorPanel.style.display = 'none';
      }
    });
  }
});

// 실시간 현황 데이터 로드
async function loadMonitor() {
  try {
    const response = await fetch('http://localhost:3000/data/all');
    const data = await response.json();
    displayMonitor(data);
  } catch (error) {
    console.error('Error loading monitor:', error);
  }
}

function displayMonitor(data) {
  const list = document.getElementById('monitorList');
  list.innerHTML = '';
  // 최신순 30개만
  const sorted = data.slice().sort((a, b) => new Date(b.lastVisitTime) - new Date(a.lastVisitTime));
  if (sorted.length === 0) {
    list.innerHTML = '<li>실시간 데이터가 없습니다.</li>';
  } else {
    sorted.slice(0, 30).forEach(item => {
      const li = document.createElement('li');
      let dateStr = '';
      if (item.date && item.time) {
        dateStr = `${item.date} ${item.time}`;
      } else {
        const date = new Date(item.lastVisitTime);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        const ss = String(date.getSeconds()).padStart(2, '0');
        dateStr = `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
      }
      li.textContent = `${dateStr} | ${item.title} - ${item.url} (${item.code})`;
      list.appendChild(li);
    });
  }
}
// 실시간 현황용 전체 데이터 API
// main.js에 /data/all 엔드포인트 추가 필요
// renderer.js
const { ipcRenderer } = require('electron');

// 실시간 데이터 업데이트 리스너
ipcRenderer.on('new-data', (event, data) => {
  console.log('Received new data:', data);
  // 실시간 현황 패널이 열려있으면 업데이트
  const monitorPanel = document.getElementById('monitorPanel');
  if (monitorPanel && monitorPanel.style.display !== 'none') {
    loadMonitor();
  }
});

document.getElementById('loadStudents').addEventListener('click', async () => {
  const code = document.getElementById('code').value;
  if (!code) return;

  try {
    const response = await fetch(`http://localhost:3000/students/${code}`);
    const students = await response.json();
    displayStudents(students);
  } catch (error) {
    console.error('Error loading students:', error);
  }
});

function displayStudents(students) {
  const list = document.getElementById('studentList');
  list.innerHTML = '';
  students.forEach(student => {
    const li = document.createElement('li');
    li.textContent = `${student.name} (${student.school} ${student.grade}-${student.class} ${student.number})`;
    li.addEventListener('click', () => {
      ipcRenderer.send('open-usage-window', student);
    });
    list.appendChild(li);
  });
}