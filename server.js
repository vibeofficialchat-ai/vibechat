const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;
const SUPA_URL = process.env.SUPABASE_URL;
const SUPA_KEY = process.env.SUPABASE_KEY;

if (!SUPA_URL || !SUPA_KEY) {
  console.error('Не заданы SUPABASE_URL / SUPABASE_KEY');
}

async function sb(pathname, method = 'GET', body = null, query = '') {
  const url = `${SUPA_URL}/rest/v1/${pathname}${query}`;
  const headers = {
    apikey: SUPA_KEY,
    Authorization: `Bearer ${SUPA_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const err = new Error('Supabase error ' + res.status);
    err.data = data;
    throw err;
  }
  return data;
}

// создаём админа при старте
async function ensureAdmin() {
  try {
    const existing = await sb('users', 'GET', null, '?email=eq.vibeofficialchat@gmail.com');
    if (!existing || existing.length === 0) {
      await sb('users', 'POST', {
        email: 'vibeofficialchat@gmail.com',
        password: '31441537a',
        username: 'VibeChatOfficialAdmin',
        nickname: 'Святая Чайка',
        role: 'admin'
      });
      console.log('Админ создан');
    }
  } catch (e) {
    console.error('Ошибка создания админа:', e.data || e.message);
  }
}

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// REST для регистрации/входа (чтобы не гонять пароль через сокет)
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, username, nickname } = req.body || {};
    if (!email || !password || !username || !nickname) {
      return res.status(400).json({ error: 'Заполните все поля' });
    }
    if (!/^[a-zA-Z0-9_]{1,16}$/.test(username)) {
      return res.status(400).json({ error: 'Юзернейм: латиница/цифры/_, до 16 символов' });
    }
    const byEmail = await sb('users', 'GET', null, `?email=eq.${encodeURIComponent(email)}`);
    if (byEmail && byEmail.length) return res.status(400).json({ error: 'Почта уже занята' });
    const byUser = await sb('users', 'GET', null, `?username=eq.${encodeURIComponent(username)}`);
    if (byUser && byUser.length) return res.status(400).json({ error: 'Юзернейм уже занят' });

    const inserted = await sb('users', 'POST', {
      email, password, username, nickname
    });
    const user = inserted[0];

    // создаём чат "Заметки" для этого пользователя
    const chat = await sb('chats', 'POST', {
      type: 'notes',
      title: 'Заметки',
      owner_id: user.id
    });
    await sb('chat_members', 'POST', {
      chat_id: chat[0].id,
      user_id: user.id,
      pinned: true
    });

    res.json({ user: { id: user.id, email: user.email, username: user.username, nickname: user.nickname } });
  } catch (e) {
    console.error(e.data || e);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const users = await sb('users', 'GET', null, `?email=eq.${encodeURIComponent(email)}&password=eq.${encodeURIComponent(password)}`);
    if (!users || users.length === 0) return res.status(400).json({ error: 'Неверная почта или пароль' });
    const user = users[0];
    res.json({ user: { id: user.id, email: user.email, username: user.username, nickname: user.nickname, role: user.role } });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').replace(/^@/, '').toLowerCase();
    if (!q) return res.json({ users: [] });
    const users = await sb('users', 'GET', null, `?username=ilike.*${encodeURIComponent(q)}*&limit=20`);
    res.json({
      users: (users || []).map(u => ({
        id: u.id, username: u.username, nickname: u.nickname, avatar: u.avatar || ''
      }))
    });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка поиска' });
  }
});

app.get('/api/me/:id', async (req, res) => {
  try {
    const users = await sb('users', 'GET', null, `?id=eq.${encodeURIComponent(req.params.id)}`);
    if (!users || !users.length) return res.status(404).json({ error: 'not found' });
    const u = users[0];
    res.json({ user: { id: u.id, email: u.email, username: u.username, nickname: u.nickname, avatar: u.avatar || '', role: u.role, bio: u.bio || '', theme: u.theme || 'dark' } });
  } catch {
    res.status(500).json({ error: 'Ошибка' });
  }
});

// Socket.IO для реального времени
const online = new Map(); // userId -> socket.id

io.on('connection', (socket) => {
  let myId = null;

  socket.on('auth', async ({ userId }) => {
    if (!userId) return;
    myId = userId;
    online.set(userId, socket.id);
    socket.join('u:' + userId);
    await sendChats(userId);
  });

  async function sendChats(userId) {
    try {
      const memberships = await sb('chat_members', 'GET', null, `?user_id=eq.${userId}`);
      const list = [];
      for (const m of memberships || []) {
        const chats = await sb('chats', 'GET', null, `?id=eq.${m.chat_id}`);
        if (!chats || !chats.length) continue;
        const chat = chats[0];
        let title = chat.title;
        let other = null;
        if (chat.type === 'dm') {
          const others = await sb('chat_members', 'GET', null, `?chat_id=eq.${chat.id}&user_id=neq.${userId}`);
          if (others && others.length) {
            const u = await sb('users', 'GET', null, `?id=eq.${others[0].user_id}`);
            if (u && u.length) {
              other = { id: u[0].id, username: u[0].username, nickname: u[0].nickname, avatar: u[0].avatar || '' };
              title = u[0].nickname;
            }
          }
        }
        list.push({
          id: chat.id,
          type: chat.type,
          title: title || 'Чат',
          pinned: !!m.pinned,
          other
        });
      }
      socket.emit('chats', list);
    } catch (e) {
      console.error('sendChats error', e.data || e);
    }
  }

  socket.on('open_chat', async ({ chatId }) => {
    try {
      const msgs = await sb('messages', 'GET', null, `?chat_id=eq.${chatId}&order=created_at.asc&limit=500`);
      socket.emit('chat_history', { chatId, messages: msgs || [] });
      // помечаем сообщения как прочитанные
      await sb('messages', 'PATCH', { status: 'read' }, `?chat_id=eq.${chatId}&from_id=neq.${myId}&status=eq.sent`);
      io.to('chat:' + chatId).emit('messages_read', { chatId });
    } catch (e) {
      console.error(e.data || e);
    }
  });

  socket.on('start_dm', async ({ otherId }) => {
    try {
      // проверяем, есть ли уже личный чат
      const myChats = await sb('chat_members', 'GET', null, `?user_id=eq.${myId}`);
      for (const m of myChats || []) {
        const chats = await sb('chats', 'GET', null, `?id=eq.${m.chat_id}&type=eq.dm`);
        if (chats && chats.length) {
          const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chats[0].id}`);
          if (members.some(x => x.user_id === otherId)) {
            socket.emit('dm_ready', { chatId: chats[0].id });
            return;
          }
        }
      }
      const chat = await sb('chats', 'POST', { type: 'dm', title: '' });
      await sb('chat_members', 'POST', [
        { chat_id: chat[0].id, user_id: myId },
        { chat_id: chat[0].id, user_id: otherId }
      ]);
      socket.emit('dm_ready', { chatId: chat[0].id });
      await sendChats(myId);
    } catch (e) {
      console.error(e.data || e);
    }
  });

  socket.on('message', async ({ chatId, text }) => {
    try {
      const msgs = await sb('messages', 'POST', {
        chat_id: chatId,
        from_id: myId,
        text: String(text).slice(0, 2000),
        status: 'sent'
      });
      const msg = msgs[0];
      const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}`);
      for (const m of members || []) {
        io.to('u:' + m.user_id).emit('message', msg);
      }
    } catch (e) {
      console.error(e.data || e);
    }
  });

  socket.on('disconnect', () => {
    if (myId) online.delete(myId);
  });
});

server.listen(PORT, async () => {
  console.log('Vibe Chat сервер на порту ' + PORT);
  await ensureAdmin();
});
