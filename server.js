const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

// Serve static files
app.use(express.static('public'));

// Store rooms data (simple in-memory)
const rooms = {};

// Socket connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join room
  socket.on('join-room', (roomId, userName) => {
    socket.join(roomId);
    socket.userName = userName;
    socket.roomId = roomId;
    rooms[roomId] = rooms[roomId] || [];
    rooms[roomId].push({ id: socket.id, name: userName });

    // Notify room users
    socket.to(roomId).emit('user-joined', userName);
    io.to(roomId).emit('room-users', rooms[roomId].map(u => u.name));
  });

  // Chat message
  socket.on('chat-message', (msg) => {
    io.to(socket.roomId).emit('chat-message', {
      userName: socket.userName,
      msg,
      timestamp: new Date().toISOString()
    });
  });

  // Drawing event
  socket.on('drawing', (data) => {
    socket.to(socket.roomId).emit('drawing', data);
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (socket.roomId && rooms[socket.roomId]) {
      rooms[socket.roomId] = rooms[socket.roomId].filter(u => u.id !== socket.id);
      io.to(socket.roomId).emit('room-users', rooms[socket.roomId].map(u => u.name));
      if (rooms[socket.roomId].length === 0) {
        delete rooms[socket.roomId];
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

