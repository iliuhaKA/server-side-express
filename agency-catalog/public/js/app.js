const socket = io();

socket.on('property-created', data => {
    const notifications = document.getElementById('notifications');
    if (!notifications) return;

    const notification = document.createElement('div');
    notification.className = 'notification';
    const date = new Date(data.date).toLocaleString('ru-RU');
    notification.innerHTML =
        '<button type="button" aria-label="Закрыть">&times;</button>' +
        '<strong>Добавлен объект</strong><div>' + escapeHtml(data.name) +
        '</div><small>Администратор: ' + escapeHtml(data.adminName) + '<br>' + escapeHtml(date) + '</small>';

    notification.querySelector('button').addEventListener('click', () => notification.remove());
    notifications.appendChild(notification);
    setTimeout(() => notification.remove(), 10000);
});

function escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = value;
    return element.innerHTML;
}
