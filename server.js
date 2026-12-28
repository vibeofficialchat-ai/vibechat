<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Vibe Chat</title>
<link rel="icon" href="data:,">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; overflow: hidden; }
body { font-family: system-ui, sans-serif; background: #0f0f14; color: #e6e6e6; display: flex; height: 100dvh; }
body.light { background: #f5f5f7; color: #1a1a1a; }
#auth-screen { position: fixed; inset: 0; background: #0f0f14; display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px; }
#auth-screen form { background: #1a1a24; padding: 24px; border-radius: 12px; width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 10px; }
#auth-screen input { padding: 12px; border-radius: 8px; border: 1px solid #2a2a3a; background: #0f0f14; color: #e6e6e6; font-size: 16px; }
#auth-screen button { padding: 12px; border: none; border-radius: 8px; background: #2b5278; color: #fff; cursor: pointer; font-size: 16px; }
.switch { text-align: center; font-size: 13px; color: #8a8aa0; cursor: pointer; }
.error { color: #ff6b6b; font-size: 13px; }
#app { display: none; width: 100%; height: 100dvh; flex-direction: column; min-height: 0; position: relative; }
#top { padding: 8px 12px; background: #1a1a24; border-bottom: 1px solid #2a2a3a; display: flex; gap: 8px; align-items: center; position: relative; flex-shrink: 0; z-index: 10; }
body.light #top, body.light #chat-list, body.light #chat-header, body.light #msg-input-bar, body.light #bottom-nav, body.light #settings-screen, body.light #support-screen, body.light #admin-screen, body.light #group-screen { background: #ffffff; border-color: #ddd; }
body.light #search-input, body.light #msg-input { background: #f0f0f2; color: #1a1a1a; border-color: #ccc; }
body.light .chat-item:hover, body.light .search-item:hover { background: #ececf0; }
body.light .msg { background: #e8e8ee; color: #1a1a1a; }
body.light .msg.own { background: #cfe3ff; }
#search-input { flex: 1; padding: 8px; border-radius: 8px; border: 1px solid #2a2a3a; background: #0f0f14; color: #e6e6e6; font-size: 15px; min-width: 0; }
#search-results { position: absolute; top: 48px; left: 12px; right: 12px; background: #1a1a24; border: 1px solid #2a2a3a; border-radius: 8px; max-height: 300px; overflow-y: auto; z-index: 20; display: none; }
.search-item { padding: 10px 12px; display: flex; gap: 10px; align-items: center; cursor: pointer; }
.search-item:hover { background: #22222e; }
.avatar { width: 34px; height: 34px; border-radius: 50%; background: #2b5278; display: flex; align-items: center; justify-content: center; font-size: 14px; overflow: hidden; flex-shrink: 0; }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
#content { flex: 1; display: flex; overflow: hidden; position: relative; min-height: 0; }
#chat-list { width: 280px; background: #1a1a24; border-right: 1px solid #2a2a3a; overflow-y: auto; flex-shrink: 0; }
.chat-item { padding: 12px; border-bottom: 1px solid #22222e; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.chat-item:hover { background: #22222e; }
.chat-item.active { background: #2b5278; }
.pin { font-size: 12px; color: #8ab4f8; }
#chat-area { flex: 1; display: flex; flex-direction: column; position: relative; min-width: 0; min-height: 0; }
#chat-header { padding: 10px 12px; background: #1a1a24; border-bottom: 1px solid #2a2a3a; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-shrink: 0; }
#chat-header .back-btn { display: none; cursor: pointer; font-size: 20px; padding: 0 6px; background: none; border: none; color: #8ab4f8; }
#chat-header .menu { cursor: pointer; font-size: 22px; padding: 0 8px; }
#chat-header .call-btn { cursor: pointer; font-size: 20px; padding: 0 8px; background: none; border: none; color: #8ab4f8; }
#messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.msg { max-width: 82%; padding: 8px 12px; border-radius: 12px; background: #1f1f2e; align-self: flex-start; word-wrap: break-word; }
.msg.own { background: #2b5278; align-self: flex-end; }
.msg .time { font-size: 11px; color: #7a7a90; margin-top: 4px; text-align: right; }
.status { font-size: 12px; margin-left: 4px; }
#msg-input-bar { display: flex; gap: 8px; padding: 8px 10px; background: #1a1a24; border-top: 1px solid #2a2a3a; flex-shrink: 0; }
#msg-input { flex: 1; padding: 10px; border-radius: 8px; border: 1px solid #2a2a3a; background: #0f0f14; color: #e6e6e6; font-size: 15px; min-width: 0; }
#send-btn { padding: 10px 14px; border: none; border-radius: 8px; background: #2b5278; color: #fff; cursor: pointer; font-size: 15px; flex-shrink: 0; }
#bottom-nav { display: flex; background: #1a1a24; border-top: 1px solid #2a2a3a; flex-shrink: 0; z-index: 45; position: relative; }
.nav-btn { flex: 1; padding: 8px; text-align: center; cursor: pointer; font-size: 20px; background: none; border: none; color: #8a8aa0; position: relative; }
.nav-btn.active { color: #8ab4f8; }
.nav-btn .dot { position: absolute; top: 4px; right: 28%; width: 9px; height: 9px; background: #e74c3c; border-radius: 50%; display: none; }
.dropdown { position: absolute; right: 12px; top: 46px; background: #1a1a24; border: 1px solid #2a2a3a; border-radius: 8px; z-index: 30; display: none; min-width: 200px; }
.dropdown div { padding: 10px 14px; cursor: pointer; }
.dropdown div:hover { background: #22222e; }
#limit-warning { color: #ffb86b; font-size: 13px; padding: 4px 12px; display: none; }
#pin-error { color: #ff6b6b; font-size: 13px; padding: 4px 12px; display: none; }
#settings-screen, #support-screen, #admin-screen, #group-screen { position: absolute; top: 0; left: 0; right: 0; bottom: 52px; background: #0f0f14; z-index: 40; display: none; flex-direction: column; overflow-y: auto; }
#settings-screen .inner, #support-screen .inner, #admin-screen .inner, #group-screen .inner { max-width: 600px; margin: 0 auto; width: 100%; padding: 16px; display: flex; flex-direction: column; gap: 14px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 13px; color: #8a8aa0; }
.field input, .field textarea { padding: 12px; border-radius: 8px; border: 1px solid #2a2a3a; background: #1a1a24; color: #e6e6e6; font-family: inherit; font-size: 15px; }
body.light .field input, body.light .field textarea { background: #fff; color: #1a1a1a; border-color: #ccc; }
.avatar-upload { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.avatar-upload .avatar { width: 64px; height: 64px; font-size: 24px; }
.btn { padding: 12px; border-radius: 8px; border: none; background: #2b5278; color: #fff; cursor: pointer; font-size: 15px; }
.toggle-row { display: flex; justify-content: space-between; align-items: center; }
.ticket { border: 1px solid #2a2a3a; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 6px; }
.ticket .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; }
.ticket .user { display: flex; align-items: center; gap: 8px; }
.ticket .actions { display: flex; gap: 8px; margin-top: 6px; }
.ticket .close-btn { background: #e74c3c; }
.admin-row { display: flex; flex-direction: column; border: 1px solid #2a2a3a; border-radius: 8px; padding: 10px; gap: 8px; }
.admin-row .info { display: flex; flex-direction: column; gap: 2px; }
.admin-row .actions { display: flex; gap: 6px; flex-wrap: wrap; }
.admin-row .actions button { padding: 8px 10px; border-radius: 6px; border: none; background: #2b5278; color: #fff; cursor: pointer; font-size: 13px; }
.admin-row .actions button.danger { background: #e74c3c; }
.admin-row .actions button.warn { background: #f39c12; }
.group-member { border: 1px solid #2a2a3a; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.group-member .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.group-member .perms { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; }
.group-member .perms label { display: flex; align-items: center; gap: 4px; }
.group-member .perms input:disabled { opacity: 0.5; }
.admin-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.admin-tabs button { padding: 8px 12px; border-radius: 8px; border: 1px solid #2a2a3a; background: #1a1a24; color: #e6e6e6; cursor: pointer; font-size: 13px; }
.admin-tabs button.active { background: #2b5278; color: #fff; }
body.light .admin-tabs button { background: #fff; color: #1a1a1a; border-color: #ccc; }
body.light .admin-tabs button.active { background: #2b5278; color: #fff; }
#call-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.92); z-index: 100; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 16px; }
#call-modal .videos { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
#call-modal video { width: 240px; max-width: 80vw; aspect-ratio: 4/3; background: #1a1a24; border-radius: 12px; object-fit: cover; }
#call-modal .call-name { font-size: 18px; }
#call-modal .call-actions { display: flex; gap: 16px; }
#call-modal button { padding: 12px 20px; border-radius: 10px; border: none; font-size: 16px; cursor: pointer; }
#call-accept { background: #2ecc71; color: #fff; }
#call-reject, #call-hangup { background: #e74c3c; color: #fff; }
#unmute-btn { background: #f39c12; color: #fff; display: none; }
@media (max-width: 700px) {
  #chat-list { width: 100%; border-right: none; }
  #chat-area { display: none; }
  body.mobile-chat-open #chat-list { display: none; }
  body.mobile-chat-open #chat-area { display: flex; }
  #chat-header .back-btn { display: inline-block; }
  .msg { max-width: 90%; }
  #top { padding: 6px 8px; }
  #bottom-nav .nav-btn { padding: 6px; font-size: 18px; }
  #msg-input-bar { padding: 6px 8px; }
  #send-btn { padding: 10px 12px; }
  #settings-screen, #support-screen, #admin-screen, #group-screen { bottom: 46px; }
}
</style>
</head>
<body>

<div id="auth-screen">
  <form id="auth-form">
    <h2 style="text-align:center;">Vibe Chat</h2>
    <input id="email" placeholder="Email" type="email" required>
    <input id="password" placeholder="Пароль" type="password" required>
    <div id="reg-fields" style="display:none;">
      <input id="nickname" placeholder="Ник" maxlength="30">
      <input id="username" placeholder="Юзернейм (@username, до 16)" maxlength="16">
    </div>
    <button type="submit" id="auth-submit">Войти</button>
    <div class="switch" id="switch-mode">Нет аккаунта? Зарегистрироваться</div>
    <div class="error" id="auth-error"></div>
  </form>
</div>

<div id="app">
  <div id="top">
    <input id="search-input" placeholder="Поиск по @юзернейму...">
    <button class="btn" id="new-group-btn" style="padding:8px 10px;font-size:13px;">+ Группа</button>
    <div id="search-results"></div>
  </div>
  <div id="content">
    <div id="chat-list"></div>
    <div id="chat-area">
      <div id="chat-header">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <button class="back-btn" id="back-btn">←</button>
          <span id="chat-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Выберите чат</span>
        </div>
        <div style="display:flex;align-items:center;">
          <button class="call-btn" id="call-btn" title="Позвонить">📞</button>
          <span class="menu" id="chat-menu">⋮</span>
        </div>
      </div>
      <div class="dropdown" id="chat-dropdown">
        <div id="dd-pin">📌 Закрепить/Открепить</div>
        <div id="dd-block">⛔ Заблокировать</div>
        <div id="dd-unblock">✅ Разблокировать</div>
        <div id="dd-clear">🧹 Очистить у себя</div>
        <div id="dd-delete">🗑 Удалить у себя</div>
        <div id="dd-group">👥 Настройки группы</div>
      </div>
      <div id="messages"></div>
      <div id="limit-warning">Собеседник не прочитал 3 сообщения. Дождитесь прочтения.</div>
      <div id="pin-error">Максимум 3 закреплённых чата.</div>
      <div id="msg-input-bar">
        <input id="msg-input" placeholder="Сообщение..." disabled>
        <button id="send-btn" disabled>Отправить</button>
      </div>
    </div>
  </div>
  <div id="bottom-nav">
    <button class="nav-btn active" data-tab="chats">📃</button>
    <button class="nav-btn" data-tab="settings">⚙️</button>
    <button class="nav-btn" data-tab="support" id="nav-support">🎧<span class="dot" id="support-dot"></span></button>
  </div>
</div>

<div id="settings-screen">
  <div class="inner">
    <h2>Настройки</h2>
    <div class="avatar-upload">
      <div class="avatar" id="settings-avatar"></div>
      <input type="file" id="avatar-file" accept="image/*" style="display:none">
      <button class="btn" onclick="document.getElementById('avatar-file').click()">Загрузить аватарку</button>
    </div>
    <div class="field"><label>Ник</label><input id="set-nickname" maxlength="30"></div>
    <div class="field"><label>Юзернейм</label><input id="set-username" maxlength="16"></div>
    <div class="field"><label>О себе</label><textarea id="set-bio" rows="3" maxlength="300"></textarea></div>
    <div class="toggle-row"><span>Тёмная тема</span><input type="checkbox" id="set-theme" checked></div>
    <div class="toggle-row"><span>Скрыть время захода</span><input type="checkbox" id="set-hide-online"></div>
    <button class="btn" id="save-profile">Сохранить</button>
    <div class="error" id="settings-error"></div>
    <button class="btn" id="logout-btn" style="background:#e74c3c;">Выйти из аккаунта</button>
  </div>
</div>

<div id="support-screen">
  <div class="inner">
    <h2 id="support-title">Поддержка</h2>
    <div id="support-user-box">
      <div id="support-user-dialog" style="display:none; flex-direction:column; gap:8px; margin-bottom:10px;"></div>
      <div class="field"><label>Опишите проблему или жалобу</label><textarea id="support-text" rows="4" maxlength="1000"></textarea></div>
      <button class="btn" id="support-send">Отправить обращение</button>
      <div class="error" id="support-error"></div>
    </div>
    <div id="support-agent-box" style="display:none; flex-direction:column; gap:10px;"></div>
  </div>
</div>

<div id="admin-screen">
  <div class="inner">
    <h2>Админ-панель</h2>
    <div class="admin-tabs" id="admin-tabs"></div>
    <div id="admin-content"></div>
  </div>
</div>

<div id="group-screen">
  <div class="inner">
    <h2>Настройки группы</h2>
    <div class="field"><label>Название группы</label><input id="group-title-input" maxlength="50"></div>
    <button class="btn" id="group-save-title">Сохранить название</button>
    <div class="field"><label>Добавить участника по @юзернейму</label>
      <div style="display:flex;gap:6px;">
        <input id="group-add-input" placeholder="@username" style="flex:1;">
        <button class="btn" id="group-add-btn">Добавить</button>
      </div>
    </div>
    <div id="group-members-list" style="display:flex;flex-direction:column;gap:8px;"></div>
    <button class="btn" id="group-delete-btn" style="background:#e74c3c;">Удалить группу</button>
    <button class="btn" id="group-close-btn">Назад</button>
  </div>
</div>

<div id="call-modal">
  <div class="call-name" id="call-name">Звонок</div>
  <div class="videos">
    <video id="local-video" autoplay muted playsinline></video>
    <video id="remote-video" autoplay playsinline></video>
  </div>
  <div class="call-actions" id="call-actions-incoming" style="display:none;">
    <button id="call-accept">Принять</button>
    <button id="call-reject">Отклонить</button>
  </div>
  <div class="call-actions" id="call-actions-active" style="display:none;">
    <button id="call-hangup">Завершить</button>
    <button id="unmute-btn">Включить звук</button>
  </div>
</div>

<script src="/socket.io/socket.io.js"></script>
<script>
const socket = io();
let me = null, currentChatId = null, chatsCache = {}, messagesCache = {}, pendingAvatar = null, adminTab = 'users';

const saved = localStorage.getItem('vibechat_session');
if (saved) { try { me = JSON.parse(saved); applyTheme(me.theme || 'dark'); enterApp(); } catch {} }

function applyTheme(theme) { document.body.classList.toggle('light', theme === 'light'); }

document.getElementById('switch-mode').onclick = () => {
  const reg = document.getElementById('reg-fields');
  const isReg = reg.style.display === 'none';
  reg.style.display = isReg ? 'block' : 'none';
  document.getElementById('auth-submit').textContent = isReg ? 'Зарегистрироваться' : 'Войти';
  document.getElementById('switch-mode').textContent = isReg ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
};

document.getElementById('auth-form').onsubmit = async (e) => {
  e.preventDefault();
  const isReg = document.getElementById('reg-fields').style.display !== 'none';
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const errEl = document.getElementById('auth-error'); errEl.textContent = '';
  try {
    let res;
    if (isReg) {
      const username = document.getElementById('username').value.trim().replace(/^@/, '');
      const nickname = document.getElementById('nickname').value.trim();
      res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, username, nickname }) });
    } else {
      res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    }
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error || 'Ошибка'; return; }
    me = data.user; localStorage.setItem('vibechat_session', JSON.stringify(me)); applyTheme(me.theme || 'dark'); enterApp();
  } catch { errEl.textContent = 'Ошибка сети'; }
};

function enterApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  socket.emit('auth', { userId: me.id });
  refreshMe(); updateNavByRole();
}

async function refreshMe() {
  try { const res = await fetch('/api/me/' + me.id); const data = await res.json(); if (data.user) { me = data.user; localStorage.setItem('vibechat_session', JSON.stringify(me)); applyTheme(me.theme || 'dark'); updateNavByRole(); } } catch {}
}

function updateNavByRole() {
  const nav = document.getElementById('bottom-nav');
  const oldAdmin = document.getElementById('nav-admin'); if (oldAdmin) oldAdmin.remove();
  if (me && (me.role === 'admin' || me.role === 'agent')) {
    const btn = document.createElement('button'); btn.className = 'nav-btn'; btn.id = 'nav-admin'; btn.dataset.tab = 'admin';
    btn.textContent = me.role === 'admin' ? '👔' : '👔❗';
    btn.onclick = () => openAdmin(); nav.appendChild(btn);
  }
}

socket.on('chats', (list) => { chatsCache = {}; list.forEach(c => chatsCache[c.id] = c); renderChatList(); });

function renderChatList() {
  const list = document.getElementById('chat-list');
  const chats = Object.values(chatsCache).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  list.innerHTML = '';
  chats.forEach(c => {
    const div = document.createElement('div'); div.className = 'chat-item' + (currentChatId === c.id ? ' active' : '');
    const title = c.other ? c.other.nickname : c.title;
    div.innerHTML = `<span style="display:flex;align-items:center;gap:8px;min-width:0;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${c.type === 'group' ? '👥 ' : ''}${title}</span></span>${c.pinned ? '<span class="pin">📌</span>' : ''}`;
    div.onclick = () => openChat(c.id); list.appendChild(div);
  });
}

function openChat(chatId) {
  currentChatId = chatId; document.body.classList.add('mobile-chat-open');
  const chat = chatsCache[chatId];
  document.getElementById('chat-title').textContent = chat ? (chat.other ? chat.other.nickname : chat.title) : 'Чат';
  document.getElementById('msg-input').disabled = false; document.getElementById('send-btn').disabled = false;
  socket.emit('open_chat', { chatId }); renderChatList(); document.getElementById('limit-warning').style.display = 'none';
  document.getElementById('dd-group').style.display = (chat && chat.type === 'group') ? 'block' : 'none';
}

document.getElementById('back-btn').onclick = () => { document.body.classList.remove('mobile-chat-open'); currentChatId = null; };
socket.on('chat_history', ({ chatId, messages }) => { messagesCache[chatId] = messages; if (currentChatId === chatId) renderMessages(); });
socket.on('message', (msg) => { if (!messagesCache[msg.chat_id]) messagesCache[msg.chat_id] = []; messagesCache[msg.chat_id].push(msg); if (currentChatId === msg.chat_id) renderMessages(); });
socket.on('messages_read', ({ chatId }) => { if (messagesCache[chatId]) { messagesCache[chatId].forEach(m => m.status = 'read'); if (currentChatId === chatId) renderMessages(); } });
socket.on('limit_error', ({ chatId }) => { if (currentChatId === chatId) document.getElementById('limit-warning').style.display = 'block'; });
socket.on('pin_error', () => { const el = document.getElementById('pin-error'); el.style.display = 'block'; setTimeout(() => el.style.display = 'none', 2500); });
socket.on('chat_cleared', ({ chatId }) => { messagesCache[chatId] = []; if (currentChatId === chatId) renderMessages(); });

function renderMessages() {
  const box = document.getElementById('messages'); const msgs = messagesCache[currentChatId] || []; box.innerHTML = '';
  msgs.forEach(m => {
    const own = m.from_id === me.id; const div = document.createElement('div'); div.className = 'msg' + (own ? ' own' : '');
    let statusIcon = ''; if (own) { if (m.status === 'read') statusIcon = '<span class="status" style="color:#2ecc71;">✔</span>'; else statusIcon = '<span class="status" style="color:#e74c3c;">✔</span>'; }
    div.innerHTML = `<div>${escapeHtml(m.text)}</div><div class="time">${new Date(m.created_at).toLocaleTimeString()} ${statusIcon}</div>`;
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

document.getElementById('send-btn').onclick = () => { const input = document.getElementById('msg-input'); const text = input.value.trim(); if (!text || !currentChatId) return; socket.emit('message', { chatId: currentChatId, text }); input.value = ''; };
document.getElementById('msg-input').onkeydown = (e) => { if (e.key === 'Enter') document.getElementById('send-btn').click(); };

let searchTimer;
document.getElementById('search-input').oninput = (e) => {
  clearTimeout(searchTimer); const q = e.target.value.trim();
  if (!q) { document.getElementById('search-results').style.display = 'none'; return; }
  searchTimer = setTimeout(async () => {
    const res = await fetch('/api/search?q=' + encodeURIComponent(q)); const data = await res.json();
    const box = document.getElementById('search-results'); box.innerHTML = '';
    if (!data.users || !data.users.length) { box.style.display = 'none'; return; }
    data.users.forEach(u => { const div = document.createElement('div'); div.className = 'search-item'; div.innerHTML = `<div class="avatar">${u.avatar ? `<img src="${u.avatar}">` : u.nickname[0]}</div><div><div>${u.nickname}</div><div style="font-size:12px;color:#8a8aa0;">@${u.username}</div></div>`; div.onclick = () => { socket.emit('start_dm', { otherId: u.id }); box.style.display = 'none'; document.getElementById('search-input').value = ''; }; box.appendChild(div); });
    box.style.display = 'block';
  }, 300);
};

socket.on('dm_ready', ({ chatId }) => openChat(chatId));
document.getElementById('chat-menu').onclick = () => { const dd = document.getElementById('chat-dropdown'); dd.style.display = dd.style.display === 'block' ? 'none' : 'block'; };
document.getElementById('dd-pin').onclick = () => { const chat = chatsCache[currentChatId]; if (!chat) return; socket.emit('pin_chat', { chatId: currentChatId, pinned: !chat.pinned }); document.getElementById('chat-dropdown').style.display = 'none'; };
document.getElementById('dd-block').onclick = () => { const chat = chatsCache[currentChatId]; if (chat && chat.other) socket.emit('block_user', { otherId: chat.other.id }); document.getElementById('chat-dropdown').style.display = 'none'; };
document.getElementById('dd-unblock').onclick = () => { const chat = chatsCache[currentChatId]; if (chat && chat.other) socket.emit('unblock_user', { otherId: chat.other.id }); document.getElementById('chat-dropdown').style.display = 'none'; };
document.getElementById('dd-clear').onclick = () => { if (currentChatId) socket.emit('clear_chat', { chatId: currentChatId }); document.getElementById('chat-dropdown').style.display = 'none'; };
document.getElementById('dd-delete').onclick = () => { if (currentChatId) socket.emit('delete_chat', { chatId: currentChatId }); document.getElementById('chat-dropdown').style.display = 'none'; };
document.getElementById('dd-group').onclick = () => { document.getElementById('chat-dropdown').style.display = 'none'; openGroupSettings(currentChatId); };

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('settings-screen').style.display = 'none';
    document.getElementById('support-screen').style.display = 'none';
    document.getElementById('admin-screen').style.display = 'none';
    document.getElementById('group-screen').style.display = 'none';
    if (tab === 'settings') openSettings(); else if (tab === 'support') openSupport(); else if (tab === 'admin') openAdmin();
  };
});

function openSettings() {
  document.getElementById('settings-screen').style.display = 'flex';
  document.getElementById('set-nickname').value = me.nickname || '';
  document.getElementById('set-username').value = me.username || '';
  document.getElementById('set-bio').value = me.bio || '';
  document.getElementById('set-theme').checked = (me.theme || 'dark') !== 'light';
  document.getElementById('set-hide-online').checked = !!me.hide_online_time;
  renderSettingsAvatar();
}

function renderSettingsAvatar() { const box = document.getElementById('settings-avatar'); const src = pendingAvatar || me.avatar; box.innerHTML = src ? `<img src="${src}">` : (me.nickname ? me.nickname[0] : '?'); }

document.getElementById('avatar-file').onchange = (e) => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { const img = new Image(); img.onload = () => { const canvas = document.createElement('canvas'); const max = 200; let w = img.width, h = img.height; if (w > h) { if (w > max) { h = h * max / w; w = max; } } else { if (h > max) { w = w * max / h; h = max; } } canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(img, 0, 0, w, h); pendingAvatar = canvas.toDataURL('image/jpeg', 0.7); renderSettingsAvatar(); }; img.src = reader.result; };
  reader.readAsDataURL(file);
};

document.getElementById('save-profile').onclick = async () => {
  const errEl = document.getElementById('settings-error'); errEl.textContent = '';
  const payload = { id: me.id, nickname: document.getElementById('set-nickname').value.trim(), username: document.getElementById('set-username').value.trim().replace(/^@/, ''), bio: document.getElementById('set-bio').value.trim(), theme: document.getElementById('set-theme').checked ? 'dark' : 'light', hide_online_time: document.getElementById('set-hide-online').checked };
  if (pendingAvatar) payload.avatar = pendingAvatar;
  try { const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); const data = await res.json(); if (!res.ok) { errEl.textContent = data.error || 'Ошибка'; return; } me = data.user; pendingAvatar = null; localStorage.setItem('vibechat_session', JSON.stringify(me)); applyTheme(me.theme || 'dark'); errEl.style.color = '#2ecc71'; errEl.textContent = 'Сохранено'; setTimeout(() => errEl.textContent = '', 2000); } catch { errEl.textContent = 'Ошибка сети'; }
};

document.getElementById('logout-btn').onclick = () => { localStorage.removeItem('vibechat_session'); location.reload(); };

function openSupport() {
  document.getElementById('support-screen').style.display = 'flex'; document.getElementById('support-dot').style.display = 'none';
  const isStaff = me.role === 'admin' || me.role === 'agent';
  document.getElementById('support-user-box').style.display = isStaff ? 'none' : 'flex';
  document.getElementById('support-agent-box').style.display = isStaff ? 'flex' : 'none';
  document.getElementById('support-title').textContent = isStaff ? 'Обращения' : 'Поддержка';
  if (isStaff) loadTickets(); else loadUserDialog();
}

document.getElementById('support-send').onclick = async () => {
  const text = document.getElementById('support-text').value.trim(); const err = document.getElementById('support-error'); err.textContent = ''; if (!text) return;
  const res = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: me.id, text }) }); const data = await res.json();
  if (!res.ok) { err.textContent = data.error || 'Ошибка'; return; }
  document.getElementById('support-text').value = ''; err.style.color = '#2ecc71'; err.textContent = 'Обращение отправлено'; setTimeout(() => err.textContent = '', 2000); loadUserDialog();
};

async function loadUserDialog() {
  const box = document.getElementById('support-user-dialog'); box.innerHTML = ''; box.style.display = 'none';
  try { const tickets = await fetch('/api/support/tickets'); const data = await tickets.json(); const my = (data.tickets || []).filter(t => t.user_id === me.id); if (!my.length) return; const ticket = my[0]; const msgsRes = await fetch('/api/support/messages/' + ticket.id); const msgsData = await msgsRes.json(); box.style.display = 'flex'; msgsData.messages.forEach(m => { const div = document.createElement('div'); div.className = 'msg' + (m.sender_id === me.id ? ' own' : ''); div.innerHTML = `<div>${escapeHtml(m.text)}</div>`; box.appendChild(div); }); } catch {}
}

async function loadTickets() {
  const box = document.getElementById('support-agent-box'); box.innerHTML = 'Загрузка...';
  const res = await fetch('/api/support/tickets'); const data = await res.json(); box.innerHTML = '';
  if (!data.tickets || !data.tickets.length) { box.textContent = 'Нет открытых обращений'; return; }
  data.tickets.forEach(t => {
    const div = document.createElement('div'); div.className = 'ticket'; const u = t.user || {};
    div.innerHTML = `<div class="head"><div class="user"><div class="avatar" style="width:28px;height:28px;font-size:12px;">${u.avatar ? `<img src="${u.avatar}">` : (u.nickname ? u.nickname[0] : '?')}</div><span>${escapeHtml(u.nickname || '')} (@${escapeHtml(u.username || '')})</span></div><span style="font-size:12px;color:#8a8aa0;">${new Date(t.created_at).toLocaleString()}</span></div><div class="support-msgs" id="msgs-${t.id}" style="display:flex;flex-direction:column;gap:6px;margin-top:6px;"></div><div style="display:flex;gap:6px;margin-top:6px;"><input id="reply-${t.id}" placeholder="Ответ..." style="flex:1;padding:8px;border-radius:8px;border:1px solid #2a2a3a;background:#0f0f14;color:#e6e6e6;"><button class="btn" onclick="sendSupportReply(${t.id})">Отправить</button><button class="btn close-btn" onclick="closeTicket(${t.id})">Закрыть</button></div>`;
    box.appendChild(div); loadTicketMessages(t.id);
  });
}

async function loadTicketMessages(ticketId) {
  const res = await fetch('/api/support/messages/' + ticketId); const data = await res.json(); const box = document.getElementById('msgs-' + ticketId); if (!box) return; box.innerHTML = '';
  (data.messages || []).forEach(m => { const div = document.createElement('div'); div.style.cssText = 'padding:6px 10px;border-radius:8px;background:' + (m.sender_id === me.id ? '#2b5278' : '#1f1f2e') + ';align-self:' + (m.sender_id === me.id ? 'flex-end' : 'flex-start') + ';max-width:85%;'; div.textContent = m.text; box.appendChild(div); });
}

async function sendSupportReply(ticketId) {
  const input = document.getElementById('reply-' + ticketId); const text = input.value.trim(); if (!text) return;
  await fetch('/api/support/reply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId, senderId: me.id, text }) });
  input.value = ''; loadTicketMessages(ticketId);
}

async function closeTicket(id) { await fetch('/api/support/close', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId: id }) }); loadTickets(); }

socket.on('support_new_ticket', () => {
  if (me && (me.role === 'admin' || me.role === 'agent')) {
    const dot = document.getElementById('support-dot'); dot.style.display = 'block';
    if (document.getElementById('support-screen').style.display === 'flex') loadTickets();
  }
});
socket.on('support_message', () => {
  if (document.getElementById('support-screen').style.display === 'flex') {
    if (me.role === 'admin' || me.role === 'agent') loadTickets(); else loadUserDialog();
  }
});
socket.on('support_ticket_closed', () => {
  if (document.getElementById('support-screen').style.display === 'flex') {
    if (me.role === 'admin' || me.role === 'agent') loadTickets();
  }
});

async function openAdmin() {
  document.getElementById('admin-screen').style.display = 'flex';
  const tabs = document.getElementById('admin-tabs'); tabs.innerHTML = '';
  const tabDefs = me.role === 'admin' ? [{ id: 'users', label: 'Пользователи' }, { id: 'agents', label: 'Агенты' }, { id: 'reports', label: 'Жалобы агентов' }] : [{ id: 'reports', label: 'Жалобы агентов' }];
  tabDefs.forEach(td => { const b = document.createElement('button'); b.textContent = td.label; b.className = adminTab === td.id ? 'active' : ''; b.onclick = () => { adminTab = td.id; openAdmin(); }; tabs.appendChild(b); });
  const box = document.getElementById('admin-content'); box.innerHTML = 'Загрузка...';
  if (adminTab === 'reports') {
    const res = await fetch('/api/agent-reports'); const data = await res.json(); box.innerHTML = '';
    if (!data.reports || !data.reports.length) { box.textContent = 'Жалоб от агентов пока нет'; return; }
    data.reports.forEach(r => { const div = document.createElement('div'); div.className = 'admin-row'; const a = r.agent || {}; div.innerHTML = `<div class="info"><b>${escapeHtml(a.nickname || 'Агент')}</b> <span style="font-size:12px;color:#8a8aa0;">@${escapeHtml(a.username || '')} · ${new Date(r.created_at).toLocaleString()}</span></div><div>${escapeHtml(r.text)}</div>`; box.appendChild(div); });
    return;
  }
  const res = await fetch('/api/admin/users'); const data = await res.json(); box.innerHTML = '';
  let users = data.users || []; if (adminTab === 'agents') users = users.filter(u => u.role === 'agent' || u.role === 'admin');
  users.forEach(u => {
    const div = document.createElement('div'); div.className = 'admin-row';
    const banned = u.banned_until && new Date(u.banned_until) > new Date(); const muted = u.support_muted_until && new Date(u.support_muted_until) > new Date();
    div.innerHTML = `<div class="info"><b>${escapeHtml(u.nickname)}</b> <span style="font-size:12px;color:#8a8aa0;">@${escapeHtml(u.username)} · ${u.role} · ID ${u.id}</span><span style="font-size:12px;color:${banned ? '#e74c3c' : '#2ecc71'};">${banned ? 'Забанен до ' + new Date(u.banned_until).toLocaleString() : 'Не забанен'}</span><span style="font-size:12px;color:${muted ? '#e74c3c' : '#2ecc71'};">${muted ? 'Мут поддержки до ' + new Date(u.support_muted_until).toLocaleString() : 'Поддержка доступна'}</span></div><div class="actions"><button onclick="banUser(${u.id})" class="danger">Бан</button><button onclick="unbanUser(${u.id})">Разбан</button><button onclick="muteSupport(${u.id})" class="warn">Мут поддержки</button><button onclick="setAgent(${u.id}, 'agent')">Сделать агентом</button><button onclick="setAgent(${u.id}, 'user')">Снять агента</button></div>`;
    box.appendChild(div);
  });
}

async function banUser(id) { const days = prompt('На сколько дней забанить?', '7'); if (!days) return; const reason = prompt('Причина бана:', 'Нарушение правил') || ''; const until = new Date(Date.now() + Number(days) * 86400000).toISOString(); await fetch('/api/admin/ban', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id, until, reason }) }); openAdmin(); }
async function unbanUser(id) { await fetch('/api/admin/unban', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id }) }); openAdmin(); }
async function muteSupport(id) { const days = prompt('На сколько дней запретить писать в поддержку?', '3'); if (!days) return; const reason = prompt('Причина:', 'Спам') || ''; const until = new Date(Date.now() + Number(days) * 86400000).toISOString(); await fetch('/api/admin/mute-support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id, until, reason }) }); openAdmin(); }
async function setAgent(id, role) { await fetch('/api/admin/set-role', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id, role }) }); openAdmin(); }

document.getElementById('new-group-btn').onclick = async () => {
  const title = prompt('Название новой группы:'); if (!title) return;
  const res = await fetch('/api/groups/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ownerId: me.id, title }) });
  const data = await res.json(); if (!res.ok) { alert(data.error || 'Ошибка'); return; }
  socket.emit('auth', { userId: me.id }); openChat(data.chat.id);
};

async function openGroupSettings(chatId) {
  const screen = document.getElementById('group-screen'); screen.style.display = 'flex';
  const res = await fetch('/api/groups/' + chatId + '/info'); const data = await res.json(); if (!data.chat) return;
  const myMember = (data.members || []).find(m => m.user_id === me.id);
  const myPerms = (myMember && myMember.permissions) || {};
  const canChangeProfile = myPerms.is_creator || myPerms.change_profile;
  const canAppoint = myPerms.is_creator || myPerms.appoint_admins;
  const canDelete = myPerms.is_creator || myPerms.delete_users;
  const canDeleteGroup = myPerms.is_creator;

  document.getElementById('group-title-input').value = data.chat.title || '';
  document.getElementById('group-title-input').disabled = !canChangeProfile;
  document.getElementById('group-save-title').disabled = !canChangeProfile;
  document.getElementById('group-add-btn').disabled = !canAppoint && !canDelete;
  document.getElementById('group-add-input').disabled = !canAppoint && !canDelete;
  document.getElementById('group-delete-btn').disabled = !canDeleteGroup;

  const list = document.getElementById('group-members-list'); list.innerHTML = '';
  (data.members || []).forEach(m => {
    const u = m.user || {}; const p = m.permissions || {};
    const isSelf = m.user_id === me.id;
    const canEditThis = canAppoint && !(p.is_creator && !myPerms.is_creator);
    const div = document.createElement('div'); div.className = 'group-member';
    div.innerHTML = `<div class="row"><b>${escapeHtml(u.nickname || '')}</b> <span style="font-size:12px;color:#8a8aa0;">@${escapeHtml(u.username || '')} ${p.is_creator ? '· создатель' : (p.is_admin ? '· админ' : '')}</span>${(!p.is_creator && canDelete && !isSelf) ? `<button class="btn" style="padding:6px 10px;background:#e74c3c;" onclick="removeGroupMember(${chatId}, ${m.user_id})">Удалить</button>` : ''}</div>
    <div class="perms">
      <label><input type="checkbox" ${p.change_profile ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'change_profile', this.checked)"> Профиль группы</label>
      <label><input type="checkbox" ${p.delete_users ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'delete_users', this.checked)"> Удалять людей</label>
      <label><input type="checkbox" ${p.block_users ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'block_users', this.checked)"> Блокировать</label>
      <label><input type="checkbox" ${p.mute_users ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'mute_users', this.checked)"> Запрет писать</label>
      <label><input type="checkbox" ${p.appoint_admins ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'appoint_admins', this.checked)"> Назначать админов</label>
      <label><input type="checkbox" ${p.change_admin_perms ? 'checked' : ''} ${canEditThis ? '' : 'disabled'} onchange="setGroupPerm(${chatId}, ${m.user_id}, 'change_admin_perms', this.checked)"> Менять права админов</label>
      <label><input type="checkbox" ${p.is_admin ? 'checked' : ''} ${(myPerms.is_creator && !p.is_creator) ? '' : 'disabled'} onchange="toggleGroupAdmin(${chatId}, ${m.user_id}, this.checked)"> Админ группы</label>
    </div>
    ${(myPerms.is_creator && !p.is_creator) ? `<button class="btn" style="padding:6px 10px;" onclick="transferGroup(${chatId}, ${m.user_id})">Передать права создателя</button>` : ''}`;
    list.appendChild(div);
  });

  document.getElementById('group-save-title').onclick = async () => { const title = document.getElementById('group-title-input').value.trim(); if (!title) return; const r = await fetch('/api/groups/update-profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, title, actorId: me.id }) }); const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка'); else socket.emit('auth', { userId: me.id }); };
  document.getElementById('group-add-btn').onclick = async () => { const q = document.getElementById('group-add-input').value.trim().replace(/^@/, ''); if (!q) return; const sr = await fetch('/api/search?q=' + encodeURIComponent(q)); const sd = await sr.json(); if (!sd.users || !sd.users.length) { alert('Пользователь не найден'); return; } const u = sd.users[0]; const r = await fetch('/api/groups/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, userId: u.id, actorId: me.id }) }); const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка'); document.getElementById('group-add-input').value = ''; openGroupSettings(chatId); };
  document.getElementById('group-delete-btn').onclick = async () => { if (!confirm('Удалить группу?')) return; const r = await fetch('/api/groups/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, actorId: me.id }) }); const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка'); else { screen.style.display = 'none'; socket.emit('auth', { userId: me.id }); } };
  document.getElementById('group-close-btn').onclick = () => { screen.style.display = 'none'; };
}

async function setGroupPerm(chatId, userId, key, value) {
  const info = await fetch('/api/groups/' + chatId + '/info').then(r => r.json());
  const m = (info.members || []).find(x => x.user_id === userId);
  const perms = { ...(m && m.permissions ? m.permissions : {}), [key]: value };
  const r = await fetch('/api/groups/set-perms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, targetId: userId, actorId: me.id, permissions: perms }) });
  const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка');
  openGroupSettings(chatId);
}

async function toggleGroupAdmin(chatId, userId, isAdmin) {
  const info = await fetch('/api/groups/' + chatId + '/info').then(r => r.json());
  const m = (info.members || []).find(x => x.user_id === userId);
  const perms = { ...(m && m.permissions ? m.permissions : {}), is_admin: isAdmin };
  const r = await fetch('/api/groups/set-perms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, targetId: userId, actorId: me.id, permissions: perms }) });
  const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка');
  openGroupSettings(chatId);
}

async function transferGroup(chatId, toId) {
  if (!confirm('Передать права создателя этому пользователю?')) return;
  const r = await fetch('/api/groups/transfer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, fromId: me.id, toId }) });
  const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка'); else openGroupSettings(chatId);
}

async function removeGroupMember(chatId, targetId) {
  if (!confirm('Удалить участника?')) return;
  const r = await fetch('/api/groups/remove-member', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, targetId, actorId: me.id }) });
  const d = await r.json(); if (!r.ok) alert(d.error || 'Ошибка'); else openGroupSettings(chatId);
}

// --- ЗВОНКИ ---
const rtcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' }
  ]
};
let pc = null;
let localStream = null;
let currentCallPeer = null;
let incomingOffer = null;
let isCallVideo = false;

function showCallModal(name, incoming, active) {
  document.getElementById('call-modal').style.display = 'flex';
  document.getElementById('call-name').textContent = name;
  document.getElementById('call-actions-incoming').style.display = incoming ? 'flex' : 'none';
  document.getElementById('call-actions-active').style.display = active ? 'flex' : 'none';
  if (!active) document.getElementById('unmute-btn').style.display = 'none';
}

function hideCallModal() {
  document.getElementById('call-modal').style.display = 'none';
  document.getElementById('local-video').srcObject = null;
  document.getElementById('remote-video').srcObject = null;
  document.getElementById('unmute-btn').style.display = 'none';
}

async function getMedia(video) {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
    document.getElementById('local-video').srcObject = localStream;
    return localStream;
  } catch (e) {
    alert('Нет доступа к камере/микрофону');
    throw e;
  }
}

function createPeer() {
  pc = new RTCPeerConnection(rtcConfig);
  pc.ontrack = (e) => {
    const remote = document.getElementById('remote-video');
    remote.srcObject = e.streams[0];
    remote.play().catch(() => {
      document.getElementById('unmute-btn').style.display = 'inline-block';
    });
  };
  pc.onicecandidate = (e) => {
    if (e.candidate && currentCallPeer) {
      socket.emit('ice-candidate', { to: currentCallPeer, candidate: e.candidate });
    }
  };
  if (localStream) {
    localStream.getTracks().forEach(t => pc.addTrack(t, localStream));
  }
}

async function startCall(video) {
  const chat = chatsCache[currentChatId];
  if (!chat || !chat.other) { alert('Звонки только в личных чатах'); return; }
  currentCallPeer = chat.other.id;
  isCallVideo = video;
  await getMedia(video);
  createPeer();
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit('call-offer', { to: currentCallPeer, offer, video });
  showCallModal('Звоним ' + chat.other.nickname + '...', false, true);
}

document.getElementById('call-btn').onclick = () => startCall(true);

socket.on('call-offer', async ({ from, offer, video }) => {
  if (pc) { socket.emit('call-reject', { to: from }); return; }
  currentCallPeer = from;
  incomingOffer = offer;
  isCallVideo = video;
  showCallModal('Входящий звонок', true, false);
});

document.getElementById('call-accept').onclick = async () => {
  if (!incomingOffer) return;
  await getMedia(isCallVideo);
  createPeer();
  await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  socket.emit('call-answer', { to: currentCallPeer, answer });
  showCallModal('Звонок', false, true);
  incomingOffer = null;
};

document.getElementById('call-reject').onclick = () => {
  if (currentCallPeer) socket.emit('call-reject', { to: currentCallPeer });
  hideCallModal();
  currentCallPeer = null;
};

document.getElementById('call-hangup').onclick = () => {
  if (currentCallPeer) socket.emit('call-end', { to: currentCallPeer });
  if (pc) { pc.close(); pc = null; }
  if (localStream) { localStream.getTracks().forEach(t => t.stop()); localStream = null; }
  hideCallModal();
  currentCallPeer = null;
};

document.getElementById('unmute-btn').onclick = () => {
  const remote = document.getElementById('remote-video');
  remote.muted = false;
  remote.play().catch(() => {});
  document.getElementById('unmute-btn').style.display = 'none';
};

socket.on('call-answer', async ({ from, answer }) => {
  if (!pc) return;
  await pc.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async ({ from, candidate }) => {
  if (!pc) return;
  try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch (e) {}
});

socket.on('call-end', () => {
  if (pc) { pc.close(); pc = null; }
  if (localStream) { localStream.getTracks().forEach(t => t.stop()); localStream = null; }
  hideCallModal();
  currentCallPeer = null;
});

socket.on('call-reject', () => {
  hideCallModal();
  currentCallPeer = null;
  alert('Звонок отклонён');
});

setInterval(async () => { if (!me || (me.role !== 'agent' && me.role !== 'admin')) return; try { const res = await fetch('/api/support/tickets'); const data = await res.json(); const dot = document.getElementById('support-dot'); dot.style.display = (data.tickets && data.tickets.length) ? 'block' : 'none'; } catch {} }, 15000);
</script>
</body>
</html>
