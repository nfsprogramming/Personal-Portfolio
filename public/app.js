document.getElementById('year').textContent = new Date().getFullYear();

const list = document.getElementById('projectList');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

fetch('/api/projects')
  .then(r => r.json())
  .then(items => {
    list.innerHTML = items.map(p => `
      <article class="card">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <div class="tags">${(p.tech || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        ${p.link && p.link !== '#' ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">View project</a>` : ''}
      </article>`).join('');
  })
  .catch(() => { list.innerHTML = '<p>Projects could not be loaded. Refresh to try again.</p>'; });

const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
form.addEventListener('submit', async e => {
  e.preventDefault();
  status.className = ''; status.textContent = 'Sending…';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    status.className = 'ok'; status.textContent = 'Message sent. Thank you!';
    form.reset();
  } catch (err) {
    status.className = 'err'; status.textContent = err.message || 'Could not send. Try again.';
  }
});
