const box = document.getElementById('messages');

function add(cls, html) {
  const div = document.createElement('div');
  div.className = `msg ${cls}`;
  div.innerHTML = html;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function send() {
  const input = document.getElementById('msg');
  const msg = input.value.trim();
  if (!msg) return;

  // Escape user text to prevent XSS
  const safe = msg.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  add('user', safe);
  input.value = '';

  const thinking = document.createElement('div');
  thinking.className = 'msg bot thinking';
  thinking.textContent = 'Thinking…';
  box.appendChild(thinking);
  box.scrollTop = box.scrollHeight;

  try {
    const res = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg })
    });
    const data = await res.json();
    // Reply is already HTML from server-side markdown rendering
    thinking.classList.remove('thinking');
    thinking.innerHTML = data.reply;
  } catch (e) {
    thinking.textContent = 'Error — check your API key or connection.';
    thinking.classList.add('error');
  }
  box.scrollTop = box.scrollHeight;
}

function newChat() { box.innerHTML = ''; }

// Send on Enter (Shift+Enter for newline)
document.getElementById('msg').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
});
