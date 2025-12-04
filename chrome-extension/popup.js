// popup.js
document.getElementById('saveCode').addEventListener('click', () => {
  const school = document.getElementById('school').value;
  const grade = document.getElementById('grade').value;
  const classNum = document.getElementById('class').value;
  const number = document.getElementById('number').value;
  const name = document.getElementById('name').value;
  let code = document.getElementById('code').value;
  if (!code) {
    code = `${school}-${grade}-${classNum}-${number}`;
    document.getElementById('code').value = code;
  }

  // 인증코드 중복 체크
  fetch(`http://localhost:3000/students/${code}`)
    .then(res => res.json())
    .then(students => {
      if (students && students.length > 0) {
        document.getElementById('status').textContent = '이미 사용 중인 인증코드입니다. 다른 코드를 입력하세요.';
        return;
      }
      // 중복이 아니면 저장 진행
      chrome.storage.sync.set({ school, grade, class: classNum, number, name, code }, () => {
        document.getElementById('saveCode').disabled = true;
        document.getElementById('status').textContent = '정보가 저장되었습니다! 서비스가 시작됩니다.';
        // Send student info
        chrome.runtime.sendMessage({ action: 'sendStudentInfo', data: { code, school, grade, class: classNum, number, name } });
        // Auto send data
        chrome.runtime.sendMessage({ action: 'collectHistory' });
      });
    });

});


const sendDataBtn = document.getElementById('sendData');
if (sendDataBtn) {
  sendDataBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'collectHistory' });
  });
}

// 자동 로그인/저장/실행: 팝업이 열릴 때 저장된 정보가 있으면 자동 입력 및 서비스 시작
window.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(['school', 'grade', 'class', 'number', 'name', 'code'], (result) => {
    if (result.school) document.getElementById('school').value = result.school;
    if (result.grade) document.getElementById('grade').value = result.grade;
    if (result.class) document.getElementById('class').value = result.class;
    if (result.number) document.getElementById('number').value = result.number;
    if (result.name) document.getElementById('name').value = result.name;
    if (result.code) document.getElementById('code').value = result.code;
    // 값이 모두 있으면 자동 실행
    if (result.school && result.grade && result.class && result.number && result.name && result.code) {
      document.getElementById('saveCode').disabled = true;
      document.getElementById('status').textContent = '자동 로그인 및 서비스가 실행 중입니다.';
      chrome.runtime.sendMessage({ action: 'sendStudentInfo', data: {
        code: result.code,
        school: result.school,
        grade: result.grade,
        class: result.class,
        number: result.number,
        name: result.name
      }});
      chrome.runtime.sendMessage({ action: 'collectHistory' });
    }
  });
});