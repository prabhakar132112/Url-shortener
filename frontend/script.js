// script.js
// Talks to the backend API and renders the UI. No frameworks — plain JS.

const API_BASE = ''; // same origin, since Express serves the frontend too

const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const customCodeInput = document.getElementById('custom-code-input');
const submitBtn = document.getElementById('submit-btn');
const formError = document.getElementById('form-error');

const resultCard = document.getElementById('result-card');
const resultLink = document.getElementById('result-link');
const copyBtn = document.getElementById('copy-btn');

const linksList = document.getElementById('links-list');
const refreshBtn = document.getElementById('refresh-btn');

function showError(message) {
  formError.textContent = message;
  formError.classList.remove('hidden');
}

function clearError() {
  formError.textContent = '';
  formError.classList.add('hidden');
}

function formatDate(isoString) {
  const d = new Date(isoString + 'Z'); // SQLite datetime('now') is UTC
  return d.toLocaleString();
}

async function shortenUrl(url, customCode) {
  const res = await fetch(`${API_BASE}/api/shorten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, customCode: customCode || undefined }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong.');
  }
  return data;
}

async function fetchLinks() {
  const res = await fetch(`${API_BASE}/api/urls`);
  if (!res.ok) throw new Error('Failed to load links.');
  return res.json();
}

async function deleteLink(code) {
  const res = await fetch(`${API_BASE}/api/urls/${code}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete link.');
}

function renderLinks(links) {
  linksList.innerHTML = '';

  if (links.length === 0) {
    linksList.innerHTML = `<div class="empty-state">No links yet — shorten your first one above 👆</div>`;
    return;
  }

  links.forEach((link) => {
    const item = document.createElement('div');
    item.className = 'link-item';
    item.innerHTML = `
      <p class="original">${link.originalUrl}</p>
      <div class="short-row">
        <a href="${link.shortUrl}" target="_blank">${link.shortUrl.replace(/^https?:\/\//, '')}</a>
        <div class="link-actions">
          <button class="small-btn copy-link" data-url="${link.shortUrl}">Copy</button>
          <button class="small-btn delete delete-link" data-code="${link.code}">Delete</button>
        </div>
      </div>
      <div class="link-meta">
        <span>👆 ${link.clicks} click${link.clicks === 1 ? '' : 's'}</span>
        <span>🕒 ${formatDate(link.createdAt)}</span>
      </div>
    `;
    linksList.appendChild(item);
  });

  // Wire up per-item copy buttons
  document.querySelectorAll('.copy-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.url);
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = 'Copy'), 1200);
    });
  });

  // Wire up per-item delete buttons
  document.querySelectorAll('.delete-link').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await deleteLink(btn.dataset.code);
        await loadLinks();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

async function loadLinks() {
  try {
    const links = await fetchLinks();
    renderLinks(links);
  } catch (err) {
    linksList.innerHTML = `<div class="empty-state">Couldn't load links. Is the server running?</div>`;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();
  resultCard.classList.add('hidden');

  const url = urlInput.value.trim();
  const customCode = customCodeInput.value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Shortening...';

  try {
    const data = await shortenUrl(url, customCode);
    resultLink.href = data.shortUrl;
    resultLink.textContent = data.shortUrl;
    resultCard.classList.remove('hidden');
    form.reset();
    await loadLinks();
  } catch (err) {
    showError(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Shorten it';
  }
});

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(resultLink.href);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => (copyBtn.textContent = 'Copy'), 1200);
});

refreshBtn.addEventListener('click', loadLinks);

// Initial load
loadLinks();
