const socket = io();

// Elements
const roomIdInput = document.getElementById('roomId');
const userNameInput = document.getElementById('userName');
const joinBtn = document.getElementById('joinBtn');
const messages = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const usersList = document.getElementById('usersList');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('colorPicker');
const lineWidth = document.getElementById('lineWidth');
const clearBtn = document.getElementById('clearBtn');

let isDrawing = false;
let currentRoom = null;
let userName = '';

ctx.lineCap = 'round';
ctx.lineJoin = 'round';

// Drawing functions
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

function startDrawing(e) {
    if (!currentRoom) return;
    isDrawing = true;
    draw(e);
}

function draw(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    socket.emit('drawing', {
        x,
        y,
        color: colorPicker.value,
        width: parseInt(lineWidth.value)
    });
    drawLine(x, y);
}

function stopDrawing() {
    if (isDrawing) {
        isDrawing = false;
        ctx.beginPath();
    }
}

function drawLine(x, y) {
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

// Clear canvas
clearBtn.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    socket.emit('clear-canvas', currentRoom);
});

// Receive drawing
socket.on('drawing', (data) => {
    ctx.strokeStyle = data.color;
    ctx.lineWidth = data.width;
    drawLine(data.x, data.y);
});

socket.on('clear-canvas', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Join room
joinBtn.addEventListener('click', joinRoom);
roomIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoom();
});

function joinRoom() {
    const roomId = roomIdInput.value.trim();
    userName = userNameInput.value.trim() || 'Anonymous';
    if (!roomId) {
        alert('Enter room ID');
        return;
    }
    socket.emit('join-room', roomId, userName);
    currentRoom = roomId;
    joinBtn.textContent = 'Joined!';
    joinBtn.classList.add('joined');
    document.querySelector('.room-section').style.display = 'none';
}

// Chat
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function sendMessage() {
    const msg = messageInput.value.trim();
    if (!msg || !currentRoom) return;
    socket.emit('chat-message', msg);
    messageInput.value = '';
}

socket.on('chat-message', (data) => {
    const div = document.createElement('div');
    div.className = 'message';
    div.innerHTML = `<strong>${data.userName}:</strong> ${data.msg}<br><small>${new Date(data.timestamp).toLocaleTimeString()}</small>`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
});

// Room users
socket.on('room-users', (users) => {
    usersList.textContent = users.join(', ') || 'None';
});

socket.on('user-joined', (name) => {
    addStatusMessage(`${name} joined the room`);
});

function addStatusMessage(msg) {
    const div = document.createElement('div');
    div.className = 'message';
    div.style.color = '#667eea';
    div.style.fontStyle = 'italic';
    div.textContent = msg;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

