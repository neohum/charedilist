// usage-renderer.js
const { ipcRenderer } = require('electron');

let student = null;
let data = [];
let showingAll = false;

// 메인 프로세스에서 데이터 받기
ipcRenderer.on('usage-data', (event, usageData) => {
  student = usageData.student;
  data = usageData.data;
  displayUsage();
});

function displayUsage() {
  if (!student || !data) return;

  document.getElementById('studentName').textContent = showingAll
    ? `${student.name}의 인터넷 사용 기록 (전체)`
    : `${student.name}의 인터넷 사용 기록 (최신 10개)`;

  const list = document.getElementById('usageList');
  list.innerHTML = '';

  // 최신 날짜순 정렬
  const sorted = data.slice().sort((a, b) => new Date(b.lastVisitTime) - new Date(a.lastVisitTime));
  const items = showingAll ? sorted : sorted.slice(0, 10);

  items.forEach(item => {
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
    let searchTimeStr = '';
    if (item.searchTime) {
      const st = new Date(item.searchTime);
      const sy = st.getFullYear();
      const sm = String(st.getMonth() + 1).padStart(2, '0');
      const sd = String(st.getDate()).padStart(2, '0');
      const shh = String(st.getHours()).padStart(2, '0');
      const smm = String(st.getMinutes()).padStart(2, '0');
      const sss = String(st.getSeconds()).padStart(2, '0');
      searchTimeStr = ` | 검색일시: ${sy}-${sm}-${sd} ${shh}:${smm}:${sss}`;
    }
    li.textContent = `${dateStr} | ${item.title} - ${item.url} (방문 수: ${item.visitCount})${searchTimeStr}`;
    list.appendChild(li);
  });

  // 더 보기 버튼 표시 여부
  const showMoreBtn = document.getElementById('showMoreBtn');
  if (!showingAll && data.length > 10) {
    showMoreBtn.style.display = 'block';
  } else {
    showMoreBtn.style.display = 'none';
  }
}

// 더 보기 버튼 이벤트
document.addEventListener('DOMContentLoaded', () => {
  const showMoreBtn = document.getElementById('showMoreBtn');
  if (showMoreBtn) {
    showMoreBtn.addEventListener('click', () => {
      showingAll = true;
      displayUsage();
    });
  }

  const closeBtn = document.getElementById('closeBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      ipcRenderer.send('close-usage-window');
    });
  }
});