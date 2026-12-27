const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;
const messages = [];
const users = new Map();

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  socket.emit('history', messages.slice(-100));

  socket.on('join', (username) => {
    users.set(socket.id, username);
    io.emit('users', Array.from(users.values()));
  });

  socket.on('message', (text) => {
    const user = users.get(socket.id) || 'Аноним';
    const msg = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      user,
      text: String(text).slice(0, 2000),
      time: new Date().toISOString()
    };
    messages.push(msg);
    if (messages.length > 500) messages.shift();
    io.emit('message', msg);
  });

  socket.on('disconnect', () => {
    users.delete(socket.id);
    io.emit('users', Array.from(users.values()));
  });
});

server.listen(PORT, () => console.log('Сервер на порту ' + PORT));
