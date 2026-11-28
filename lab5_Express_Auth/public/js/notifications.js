const socket = io();
const container = document.getElementById('notifications');

socket.on('courseCreated', data => {
    const notice = document.createElement('div');
    notice.className = 'notification';
    notice.innerHTML = `<span>Добавлен новый курс: <strong>${data.title}</strong><br>Преподаватель: ${data.teacherName}</span><button type="button">×</button>`;
    container.appendChild(notice);
    const close = () => notice.remove();
    notice.querySelector('button').addEventListener('click', close);
    setTimeout(close, 8000);
});