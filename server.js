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

async function sb(pathname, method = 'GET', body = null, query = '') {
  const url = `${SUPA_URL}/rest/v1/${pathname}${query}`;
  const headers = { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) { console.error('SB ERROR:', method, pathname, query, data); throw new Error('Supabase error ' + res.status); }
  return data;
}

async function ensureAdmin() {
  try {
    const existing = await sb('users', 'GET', null, '?email=eq.vibeofficialchat@gmail.com');
    if (!existing || existing.length === 0) {
      await sb('users', 'POST', { email: 'vibeofficialchat@gmail.com', password: '31441537a', username: 'VibeChatOfficialAdmin', nickname: 'Святая Чайка', role: 'admin' });
      console.log('Админ создан');
    }
  } catch (e) { console.error('ensureAdmin', e.message); }
}

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '5mb' }));

// --- API (регистрация, вход, профиль, поиск, поддержка, админ, группы, жалобы агентов) ---
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, username, nickname } = req.body || {};
    if (!email || !password || !username || !nickname) return res.status(400).json({ error: 'Заполните все поля' });
    if (!/^[a-zA-Z0-9_]{1,16}$/.test(username)) return res.status(400).json({ error: 'Юзернейм: латиница/цифры/_, до 16 символов' });
    const byEmail = await sb('users', 'GET', null, `?email=eq.${encodeURIComponent(email)}`);
    if (byEmail && byEmail.length) return res.status(400).json({ error: 'Почта уже занята' });
    const byUser = await sb('users', 'GET', null, `?username=eq.${encodeURIComponent(username)}`);
    if (byUser && byUser.length) return res.status(400).json({ error: 'Юзернейм уже занят' });
    const inserted = await sb('users', 'POST', { email, password, username, nickname });
    const user = inserted[0];
    const chat = await sb('chats', 'POST', { type: 'notes', title: 'Заметки', owner_id: user.id });
    await sb('chat_members', 'POST', { chat_id: chat[0].id, user_id: user.id, pinned: true });
    res.json({ user: { id: user.id, email: user.email, username: user.username, nickname: user.nickname, role: user.role || 'user', avatar: user.avatar || '', bio: user.bio || '', theme: user.theme || 'dark', hide_online_time: !!user.hide_online_time } });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const users = await sb('users', 'GET', null, `?email=eq.${encodeURIComponent(email)}&password=eq.${encodeURIComponent(password)}`);
    if (!users || users.length === 0) return res.status(400).json({ error: 'Неверная почта или пароль' });
    const user = users[0];
    if (user.banned_until && new Date(user.banned_until) > new Date()) return res.status(403).json({ error: `Вы забанены до ${new Date(user.banned_until).toLocaleString()}. Причина: ${user.ban_reason || 'не указана'}` });
    res.json({ user: { id: user.id, email: user.email, username: user.username, nickname: user.nickname, role: user.role, avatar: user.avatar || '', bio: user.bio || '', theme: user.theme || 'dark', hide_online_time: !!user.hide_online_time } });
  } catch (e) { res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/me/:id', async (req, res) => {
  try {
    const users = await sb('users', 'GET', null, `?id=eq.${encodeURIComponent(req.params.id)}`);
    if (!users || !users.length) return res.status(404).json({ error: 'not found' });
    const u = users[0];
    res.json({ user: { id: u.id, email: u.email, username: u.username, nickname: u.nickname, role: u.role, avatar: u.avatar || '', bio: u.bio || '', theme: u.theme || 'dark', hide_online_time: !!u.hide_online_time } });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/profile', async (req, res) => {
  try {
    const { id, nickname, username, avatar, bio, theme, hide_online_time } = req.body || {};
    if (!id) return res.status(400).json({ error: 'no id' });
    if (username && !/^[a-zA-Z0-9_]{1,16}$/.test(username)) return res.status(400).json({ error: 'Юзернейм: латиница/цифры/_, до 16 символов' });
    if (username) { const clash = await sb('users', 'GET', null, `?username=eq.${encodeURIComponent(username)}&id=neq.${id}`); if (clash && clash.length) return res.status(400).json({ error: 'Юзернейм уже занят' }); }
    const patch = {};
    if (nickname !== undefined) patch.nickname = nickname;
    if (username !== undefined) patch.username = username;
    if (avatar !== undefined) patch.avatar = avatar;
    if (bio !== undefined) patch.bio = bio;
    if (theme !== undefined) patch.theme = theme;
    if (hide_online_time !== undefined) patch.hide_online_time = hide_online_time;
    const r = await fetch(`${SUPA_URL}/rest/v1/users?id=eq.${id}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(patch) });
    const txt = await r.text(); let data; try { data = JSON.parse(txt); } catch { data = txt; }
    if (!r.ok) { console.error('PATCH profile', data); return res.status(500).json({ error: 'Ошибка сохранения' }); }
    const u = data[0];
    res.json({ user: { id: u.id, email: u.email, username: u.username, nickname: u.nickname, role: u.role, avatar: u.avatar || '', bio: u.bio || '', theme: u.theme || 'dark', hide_online_time: !!u.hide_online_time } });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').replace(/^@/, '').toLowerCase();
    if (!q) return res.json({ users: [] });
    const users = await sb('users', 'GET', null, `?username=ilike.*${encodeURIComponent(q)}*&limit=20`);
    res.json({ users: (users || []).map(u => ({ id: u.id, username: u.username, nickname: u.nickname, avatar: u.avatar || '' })) });
  } catch (e) { res.status(500).json({ error: 'Ошибка поиска' }); }
});

// --- ПОДДЕРЖКА ---
app.post('/api/support', async (req, res) => {
  try {
    const { userId, text } = req.body || {};
    if (!userId || !text) return res.status(400).json({ error: 'Заполните текст' });
    const users = await sb('users', 'GET', null, `?id=eq.${userId}`);
    if (!users || !users.length) return res.status(404).json({ error: 'Пользователь не найден' });
    const u = users[0];
    if (u.support_muted_until && new Date(u.support_muted_until) > new Date()) return res.status(403).json({ error: `Вам запрещено писать в поддержку до ${new Date(u.support_muted_until).toLocaleString()}. Причина: ${u.support_mute_reason || 'не указана'}` });
    const t = await sb('support_tickets', 'POST', { user_id: userId, text });
    const ticket = t[0];
    await sb('support_messages', 'POST', { ticket_id: ticket.id, sender_id: userId, text });
    res.json({ ticket });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/support/tickets', async (req, res) => {
  try {
    const tickets = await sb('support_tickets', 'GET', null, `?status=eq.open&order=created_at.desc`);
    const enriched = [];
    for (const t of tickets || []) {
      const u = await sb('users', 'GET', null, `?id=eq.${t.user_id}`);
      enriched.push({ ...t, user: u && u[0] ? { id: u[0].id, nickname: u[0].nickname, username: u[0].username, avatar: u[0].avatar || '' } : null });
    }
    res.json({ tickets: enriched });
  } catch (e) { res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/support/messages/:ticketId', async (req, res) => {
  try {
    const msgs = await sb('support_messages', 'GET', null, `?ticket_id=eq.${encodeURIComponent(req.params.ticketId)}&order=created_at.asc`);
    res.json({ messages: msgs || [] });
  } catch (e) { res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.post('/api/support/reply', async (req, res) => {
  try {
    const { ticketId, senderId, text } = req.body || {};
    if (!ticketId || !senderId || !text) return res.status(400).json({ error: 'Заполните поля' });
    const m = await sb('support_messages', 'POST', { ticket_id: ticketId, sender_id: senderId, text });
    const t = await sb('support_tickets', 'GET', null, `?id=eq.${ticketId}`);
    if (t && t.length && !t[0].agent_id) {
      await fetch(`${SUPA_URL}/rest/v1/support_tickets?id=eq.${ticketId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ agent_id: senderId }) });
    }
    res.json({ message: m[0] });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.post('/api/support/close', async (req, res) => {
  try {
    const { ticketId } = req.body || {};
    const r = await fetch(`${SUPA_URL}/rest/v1/support_tickets?id=eq.${ticketId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ status: 'closed' }) });
    if (!r.ok) return res.status(500).json({ error: 'Ошибка' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка сервера' }); }
});

// --- ЖАЛОБЫ АГЕНТОВ ---
app.post('/api/agent-reports', async (req, res) => {
  try {
    const { agentId, text } = req.body || {};
    if (!agentId || !text) return res.status(400).json({ error: 'Заполните текст' });
    const r = await sb('agent_reports', 'POST', { agent_id: agentId, text });
    res.json({ report: r[0] });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/agent-reports', async (req, res) => {
  try {
    const reports = await sb('agent_reports', 'GET', null, `?order=created_at.desc`);
    const enriched = [];
    for (const r of reports || []) {
      const u = await sb('users', 'GET', null, `?id=eq.${r.agent_id}`);
      enriched.push({ ...r, agent: u && u[0] ? { id: u[0].id, nickname: u[0].nickname, username: u[0].username, avatar: u[0].avatar || '' } : null });
    }
    res.json({ reports: enriched });
  } catch (e) { res.status(500).json({ error: 'Ошибка сервера' }); }
});

// --- АДМИН ---
app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await sb('users', 'GET', null, `?order=id.asc`);
    res.json({ users: (users || []).map(u => ({ id: u.id, email: u.email, username: u.username, nickname: u.nickname, role: u.role, banned_until: u.banned_until, ban_reason: u.ban_reason, support_muted_until: u.support_muted_until, support_mute_reason: u.support_mute_reason, avatar: u.avatar || '' })) });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/admin/ban', async (req, res) => {
  try { const { userId, until, reason } = req.body || {}; await fetch(`${SUPA_URL}/rest/v1/users?id=eq.${userId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ banned_until: until, ban_reason: reason }) }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});
app.post('/api/admin/unban', async (req, res) => {
  try { const { userId } = req.body || {}; await fetch(`${SUPA_URL}/rest/v1/users?id=eq.${userId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ banned_until: null, ban_reason: null }) }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});
app.post('/api/admin/mute-support', async (req, res) => {
  try { const { userId, until, reason } = req.body || {}; await fetch(`${SUPA_URL}/rest/v1/users?id=eq.${userId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ support_muted_until: until, support_mute_reason: reason }) }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});
app.post('/api/admin/set-role', async (req, res) => {
  try { const { userId, role } = req.body || {}; await fetch(`${SUPA_URL}/rest/v1/users?id=eq.${userId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ role }) }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

// --- ГРУППЫ ---
app.post('/api/groups/create', async (req, res) => {
  try {
    const { ownerId, title } = req.body || {};
    if (!ownerId || !title) return res.status(400).json({ error: 'Введите название группы' });
    const chat = await sb('chats', 'POST', { type: 'group', title, owner_id: ownerId });
    const group = chat[0];
    await sb('chat_members', 'POST', { chat_id: group.id, user_id: ownerId, permissions: { is_creator: true, is_admin: true, change_profile: true, delete_users: true, block_users: true, mute_users: true, appoint_admins: true, change_admin_perms: true } });
    res.json({ chat: group });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка сервера' }); }
});

app.get('/api/groups/:chatId/info', async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const chat = await sb('chats', 'GET', null, `?id=eq.${chatId}`);
    if (!chat || !chat.length) return res.status(404).json({ error: 'Группа не найдена' });
    const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}`);
    const enriched = [];
    for (const m of members || []) {
      const u = await sb('users', 'GET', null, `?id=eq.${m.user_id}`);
      enriched.push({ ...m, user: u && u[0] ? { id: u[0].id, nickname: u[0].nickname, username: u[0].username, avatar: u[0].avatar || '' } : null });
    }
    res.json({ chat: chat[0], members: enriched });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/add', async (req, res) => {
  try { const { chatId, userId } = req.body || {}; await sb('chat_members', 'POST', { chat_id: chatId, user_id: userId, permissions: {} }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/update-profile', async (req, res) => {
  try {
    const { chatId, title, actorId } = req.body || {};
    const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}&user_id=eq.${actorId}`);
    if (!members || !members.length) return res.status(403).json({ error: 'Вы не участник' });
    const perms = members[0].permissions || {};
    if (!perms.is_creator && !perms.change_profile) return res.status(403).json({ error: 'Нет прав менять профиль группы' });
    await fetch(`${SUPA_URL}/rest/v1/chats?id=eq.${chatId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ title }) });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/set-perms', async (req, res) => {
  try {
    const { chatId, targetId, actorId, permissions } = req.body || {};
    const actor = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}&user_id=eq.${actorId}`);
    if (!actor || !actor.length) return res.status(403).json({ error: 'Вы не участник' });
    const ap = actor[0].permissions || {};
    if (!ap.is_creator && !ap.appoint_admins) return res.status(403).json({ error: 'Нет прав назначать админов' });
    await fetch(`${SUPA_URL}/rest/v1/chat_members?chat_id=eq.${chatId}&user_id=eq.${targetId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ permissions }) });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/transfer', async (req, res) => {
  try {
    const { chatId, fromId, toId } = req.body || {};
    const actor = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}&user_id=eq.${fromId}`);
    if (!actor || !actor.length) return res.status(403).json({ error: 'Вы не участник' });
    const ap = actor[0].permissions || {};
    if (!ap.is_creator) return res.status(403).json({ error: 'Только создатель может передать права' });
    const newOwnerPerms = { is_creator: true, is_admin: true, change_profile: true, delete_users: true, block_users: true, mute_users: true, appoint_admins: true, change_admin_perms: true };
    await fetch(`${SUPA_URL}/rest/v1/chat_members?chat_id=eq.${chatId}&user_id=eq.${toId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ permissions: newOwnerPerms }) });
    await fetch(`${SUPA_URL}/rest/v1/chat_members?chat_id=eq.${chatId}&user_id=eq.${fromId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ permissions: { is_creator: false, is_admin: false } }) });
    await fetch(`${SUPA_URL}/rest/v1/chats?id=eq.${chatId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ owner_id: toId }) });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/remove-member', async (req, res) => {
  try {
    const { chatId, targetId, actorId } = req.body || {};
    const actor = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}&user_id=eq.${actorId}`);
    if (!actor || !actor.length) return res.status(403).json({ error: 'Вы не участник' });
    const ap = actor[0].permissions || {};
    if (!ap.is_creator && !ap.delete_users) return res.status(403).json({ error: 'Нет прав удалять участников' });
    await fetch(`${SUPA_URL}/rest/v1/chat_members?chat_id=eq.${chatId}&user_id=eq.${targetId}`, { method: 'DELETE', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

app.post('/api/groups/delete', async (req, res) => {
  try {
    const { chatId, actorId } = req.body || {};
    const actor = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}&user_id=eq.${actorId}`);
    if (!actor || !actor.length) return res.status(403).json({ error: 'Вы не участник' });
    const ap = actor[0].permissions || {};
    if (!ap.is_creator) return res.status(403).json({ error: 'Только создатель может удалить группу' });
    await fetch(`${SUPA_URL}/rest/v1/chats?id=eq.${chatId}`, { method: 'DELETE', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Ошибка' }); }
});

// --- SOCKET.IO ---
const online = new Map();

io.on('connection', (socket) => {
  let myId = null;

  async function sendChats(userId) {
    try {
      const memberships = await sb('chat_members', 'GET', null, `?user_id=eq.${userId}`);
      const hidden = await sb('user_hidden', 'GET', null, `?user_id=eq.${userId}`);
      const hiddenMap = new Map((hidden || []).map(h => [h.chat_id, h]));
      const list = [];
      for (const m of memberships || []) {
        const chats = await sb('chats', 'GET', null, `?id=eq.${m.chat_id}`);
        if (!chats || !chats.length) continue;
        const chat = chats[0];
        if (hiddenMap.has(chat.id) && !hiddenMap.get(chat.id).cleared_at) continue;
        let title = chat.title;
        let other = null;
        if (chat.type === 'dm') {
          const others = await sb('chat_members', 'GET', null, `?chat_id=eq.${chat.id}&user_id=neq.${userId}`);
          if (others && others.length) {
            const u = await sb('users', 'GET', null, `?id=eq.${others[0].user_id}`);
            if (u && u.length) { other = { id: u[0].id, username: u[0].username, nickname: u[0].nickname, avatar: u[0].avatar || '' }; title = u[0].nickname; }
          }
        }
        list.push({ id: chat.id, type: chat.type, title: title || 'Чат', pinned: !!m.pinned, other, permissions: m.permissions || {} });
      }
      socket.emit('chats', list);
    } catch (e) { console.error('sendChats', e.message); }
  }

  socket.on('auth', async ({ userId }) => {
    if (!userId) return;
    myId = userId;
    online.set(userId, socket.id);
    socket.join('u:' + userId);
    await sendChats(userId);
  });

  socket.on('open_chat', async ({ chatId }) => {
    try {
      socket.join('chat:' + chatId);
      const msgs = await sb('messages', 'GET', null, `?chat_id=eq.${chatId}&order=created_at.asc&limit=500`);
      socket.emit('chat_history', { chatId, messages: msgs || [] });
      const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}`);
      for (const m of members || []) io.to('u:' + m.user_id).emit('messages_read', { chatId });
      await fetch(`${SUPA_URL}/rest/v1/messages?chat_id=eq.${chatId}&from_id=neq.${myId}&status=eq.sent`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ status: 'read' }) });
      await fetch(`${SUPA_URL}/rest/v1/user_hidden?user_id=eq.${myId}&chat_id=eq.${chatId}`, { method: 'DELETE', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } });
    } catch (e) { console.error('open_chat', e.message); }
  });

  socket.on('start_dm', async ({ otherId }) => {
    try {
      const myChats = await sb('chat_members', 'GET', null, `?user_id=eq.${myId}`);
      for (const m of myChats || []) {
        const chats = await sb('chats', 'GET', null, `?id=eq.${m.chat_id}&type=eq.dm`);
        if (chats && chats.length) {
          const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chats[0].id}`);
          if (members.some(x => x.user_id === otherId)) { socket.emit('dm_ready', { chatId: chats[0].id }); return; }
        }
      }
      const chat = await sb('chats', 'POST', { type: 'dm', title: '' });
      await sb('chat_members', 'POST', [{ chat_id: chat[0].id, user_id: myId }, { chat_id: chat[0].id, user_id: otherId }]);
      socket.emit('dm_ready', { chatId: chat[0].id });
      await sendChats(myId);
    } catch (e) { console.error('start_dm', e.message); }
  });

  socket.on('message', async ({ chatId, text }) => {
    try {
      const chat = await sb('chats', 'GET', null, `?id=eq.${chatId}`);
      if (chat && chat.length && chat[0].type === 'dm') {
        const pending = await sb('messages', 'GET', null, `?chat_id=eq.${chatId}&from_id=eq.${myId}&status=eq.sent`);
        if (pending && pending.length >= 3) { socket.emit('limit_error', { chatId }); return; }
      }
      const msgs = await sb('messages', 'POST', { chat_id: chatId, from_id: myId, text: String(text).slice(0, 2000), status: 'sent' });
      const msg = msgs[0];
      io.to('chat:' + chatId).emit('message', msg);
      const members = await sb('chat_members', 'GET', null, `?chat_id=eq.${chatId}`);
      for (const m of members || []) io.to('u:' + m.user_id).emit('message', msg);
    } catch (e) { console.error('message', e.message); }
  });

  socket.on('pin_chat', async ({ chatId, pinned }) => {
    try {
      if (pinned) { const cur = await sb('chat_members', 'GET', null, `?user_id=eq.${myId}&pinned=eq.true`); if (cur && cur.length >= 3) { socket.emit('pin_error'); return; } }
      await fetch(`${SUPA_URL}/rest/v1/chat_members?user_id=eq.${myId}&chat_id=eq.${chatId}`, { method: 'PATCH', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ pinned }) });
      await sendChats(myId);
    } catch (e) { console.error('pin_chat', e.message); }
  });

  socket.on('block_user', async ({ otherId }) => { try { await sb('user_blocks', 'POST', { user_id: myId, blocked_id: otherId }); } catch (e) { console.error(e.message); } });
  socket.on('unblock_user', async ({ otherId }) => { try { await fetch(`${SUPA_URL}/rest/v1/user_blocks?user_id=eq.${myId}&blocked_id=eq.${otherId}`, { method: 'DELETE', headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } }); } catch (e) { console.error(e.message); } });
  socket.on('clear_chat', async ({ chatId }) => { try { await sb('user_hidden', 'POST', { user_id: myId, chat_id: chatId, cleared_at: new Date().toISOString() }); socket.emit('chat_cleared', { chatId }); } catch (e) { console.error(e.message); } });
  socket.on('delete_chat', async ({ chatId }) => { try { await sb('user_hidden', 'POST', { user_id: myId, chat_id: chatId, cleared_at: null }); await sendChats(myId); } catch (e) { console.error(e.message); } });

  socket.on('disconnect', () => { if (myId) online.delete(myId); });
});

server.listen(PORT, async () => {
  console.log('Vibe Chat сервер на порту ' + PORT);
  await ensureAdmin();
});
