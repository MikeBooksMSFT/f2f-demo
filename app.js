const $ = selector => document.querySelector(selector);
const money = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const seed = [
  { id: 'morgan', name: 'Morgan', initials: 'MK', category: 'Getting to work', title: 'A reliable ride. A fresh start.', story: 'A car repair would help Morgan get back to work without missing another shift.', amount: 800, funded: 550, months: 8, type: 'loan', color: 'peach' },
  { id: 'alex', name: 'Alex', initials: 'AJ', category: 'Everyday essentials', title: 'A little breathing room.', story: 'Help Alex cover this month’s utility payment while settling into a new job.', amount: 300, funded: 175, months: 0, type: 'gift', color: 'lavender' },
  { id: 'sam', name: 'Sam', initials: 'SR', category: 'Learning & growing', title: 'Tools for the next chapter.', story: 'An interest-free loan for the tools Sam needs to start an apprenticeship.', amount: 600, funded: 200, months: 6, type: 'loan', color: 'sage' },
  { id: 'jules', name: 'Jules', initials: 'JT', category: 'A helping hand', title: 'Take a payment off their plate.', story: 'A community gift toward a fictional neighbor’s monthly loan payment.', amount: 150, funded: 50, months: 0, type: 'payment', color: 'butter' },
  { id: 'open-offer', name: 'Taylor', initials: 'TL', category: 'Open loan offer', title: 'A small boost, without the interest.', story: 'Taylor has set aside a demo pool for a neighbor’s next step. Explore an interest-free offer.', amount: 1000, funded: 0, months: 10, type: 'offer', color: 'sage' }
];
let state = { activity: [], requests: [], contributions: {}, session: false };
let storageWarning = '';
try {
  const saved = JSON.parse(localStorage.getItem('f2f-demo-v1') || 'null');
  if (saved && Array.isArray(saved.activity) && Array.isArray(saved.requests) && saved.contributions && typeof saved.contributions === 'object' && !Array.isArray(saved.contributions)) {
    const validTypes = ['loan', 'gift', 'payment', 'offer'];
    state = {
      session: saved.session === true,
      activity: saved.activity.filter(item => item && typeof item.title === 'string' && Number.isFinite(item.amount) && typeof item.date === 'string'),
      requests: saved.requests.filter(item => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.story === 'string' && typeof item.category === 'string' && validTypes.includes(item.type) && Number.isFinite(item.amount) && item.amount > 0 && Number.isInteger(item.months) && item.months >= 0),
      contributions: Object.fromEntries(Object.entries(saved.contributions).filter(([, value]) => Number.isFinite(value) && value >= 0))
    };
  } else if (saved) storageWarning = 'Saved demo data could not be read. A fresh demo has been opened.';
} catch {
  storageWarning = 'Device storage is unavailable or unreadable. Changes will last only for this visit.';
}
let filter = 'all';
let search = '';
let installPrompt;
let toastTimer;
const cards = () => [...state.requests, ...seed];
const fundedAmount = card => Math.min(card.amount, (card.funded || 0) + (state.contributions[card.id] || 0));
function persist() {
  try { localStorage.setItem('f2f-demo-v1', JSON.stringify(state)); }
  catch { notify('Device storage is unavailable. This demo change will last only for this visit.'); }
}
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 6500);
}
function enter() {
  state.session = true;
  persist();
  closeDialog();
  if (location.hash === '#app') render();
  else location.hash = 'app';
}
function closeDialog() { $('#dialog').close(); }
function showDialog(html) { $('#dialog-content').innerHTML = html; $('#dialog').showModal(); }
function cardHtml(card) {
  const funded = fundedAmount(card);
  const typeLabel = { loan: 'Interest-free loan', gift: 'Community gift', payment: 'Payment assistance', offer: 'Available loan offer' }[card.type];
  return `<article class="community-card">
    <div class="card-art ${escapeHtml(card.color || 'sage')}"><span class="art-caption">${escapeHtml(card.category)}</span><div class="abstract-orbit"><span>${escapeHtml(card.initials || 'YO')}</span></div><span class="art-spark" aria-hidden="true">✳</span><span class="fictional">Fictional story</span></div>
    <div class="card-content"><span class="eyebrow">${typeLabel}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.story)}</p>
    <div class="card-person"><span class="mini-avatar ${escapeHtml(card.color || 'sage')}">${escapeHtml(card.initials || 'YO')}</span><span>${escapeHtml(card.name || 'You')} <small>Demo community member</small></span></div>
    ${card.type === 'offer' ? `<div class="offer-amount">${money(card.amount)} <span>available · 0% interest</span></div>` : `<div class="progress-label"><strong>${money(funded)} <span>of ${money(card.amount)}</span></strong><span>${Math.round(funded / card.amount * 100)}%</span></div><progress value="${funded}" max="${card.amount}" aria-label="Demo funding for ${escapeHtml(card.title)}"></progress>`}
    <div class="card-bottom"><span>${card.type === 'loan' || card.type === 'offer' ? `${card.months} months · repayable` : 'A gift · no repayment'}</span><button class="round-button" data-action="detail" data-id="${escapeHtml(card.id)}" aria-label="Explore ${escapeHtml(card.title)}">↗</button></div></div></article>`;
}
function landing() {
  return `<section class="hero page-width">
    <div class="hero-copy"><div class="eyebrow"><span class="status-dot"></span> A COMMUNITY BUILT ON POSSIBILITY</div><h1>A little help.<br>A whole lot<br>of <em>forward.</em></h1><p>Life happens. Let’s show up for each other. Discover a kinder way to borrow, lend, and give — with people at the heart of it all.</p><div class="hero-actions"><button class="button" data-action="enter">Find your way forward <span>↗</span></button><a class="underline-link" href="#how">See how it works <span>↓</span></a></div><div class="hero-footnote"><div class="avatar-stack"><span>J</span><span>M</span><span>A</span><span>S</span></div><span>Small acts. Real possibility.<br><strong>Imagine what we could do together.</strong></span></div></div>
    <div class="hero-visual" aria-label="Illustration of community support"><div class="visual-grid"></div><span class="visual-note">GOOD PEOPLE.<br>GOOD THINGS AHEAD.</span><div class="sun-disc"></div><div class="arch arch-left"></div><div class="arch arch-right"></div><div class="plant-stem"></div><div class="leaf leaf-one"></div><div class="leaf leaf-two"></div><div class="leaf leaf-three"></div><span class="visual-star">✳</span><div class="floating-note"><span class="note-icon">↗</span><div>A boost, not a burden.<small>0% interest. 100% human.</small></div></div><div class="visual-label"><span>f2f</span> A LITTLE CLOSER. A LITTLE FURTHER.</div></div>
  </section>
  <section class="belief-bar"><span>Built on trust, not interest.</span><span>↗ <strong>0% interest</strong></span><span>♡ <strong>People first</strong></span><span>✳ <strong>Different ways to help</strong></span></section>
  <section class="section page-width" id="how"><div class="section-heading"><div><div class="eyebrow">MANY WAYS TO MOVE FORWARD</div><h2>One community.<br>A little help for every chapter.</h2></div><p>Need a hand? Have something to give?<br>There’s a place for both here.</p></div><div class="path-grid">
    <article><span class="path-number">01 / BORROW</span><span class="path-icon">↗</span><h3>A boost for what’s next.</h3><p>Share a need and explore a repayable, interest-free community loan. No interest doesn’t mean no repayment.</p><button class="text-button" data-action="request">Explore borrowing →</button></article>
    <article><span class="path-number">02 / LEND</span><span class="path-icon">⇄</span><h3>Put kindness in motion.</h3><p>Offer an interest-free loan. Help a neighbor move forward with a clear, simulated repayment schedule.</p><button class="text-button" data-action="offer">Explore lending →</button></article>
    <article><span class="path-number">03 / GIVE</span><span class="path-icon">♡</span><h3>Lighten someone’s load.</h3><p>Give without expecting repayment, or help with someone’s payment. A gift is different from a loan.</p><button class="text-button" data-action="gifts">Explore giving →</button></article>
  </div></section>
  <section class="community-section" id="community"><div class="page-width"><div class="section-heading"><div><div class="eyebrow">BEHIND EVERY NEED IS A PERSON</div><h2>Small steps. Brighter tomorrows.</h2></div><button class="text-button" data-action="enter">Meet the demo community ↗</button></div><p class="section-intro">A few fictional stories to show what people-powered support could look like.</p><div class="card-grid">${seed.slice(0, 3).map(cardHtml).join('')}</div></div></section>
  <section class="about-section page-width" id="about"><div class="eyebrow">A FRESH START FOR F2F</div><h2>What if getting ahead<br>didn’t mean going <em>alone?</em></h2><p>F2F is exploring a simple idea: people helping people move forward, through interest-free loans and gifts that meet everyday needs. Not a bank. Not another complicated system. Just a more human possibility.</p><button class="button light" data-action="login">Step inside the concept <span>↗</span></button><span class="about-star" aria-hidden="true">✳</span></section>
  <section class="demo-disclosure page-width"><strong>A little clarity before you explore.</strong><p>This is an interactive MVP concept, not a live lending platform. All people, stories, amounts, and activity are simulated. No accounts, money transfers, credit checks, or loan commitments are created. Your demo activity stays in this browser.</p></section>`;
}
function appView() {
  const total = state.activity.reduce((sum, item) => sum + item.amount, 0);
  return `<section class="app-shell page-width"><div class="app-topline"><span class="eyebrow"><span class="status-dot"></span> YOUR DEMO COMMUNITY</span><div><button class="text-button" data-action="reset">Reset demo</button><button class="text-button" data-action="logout">Leave demo ↗</button></div></div><div class="section-heading"><div><h1 class="app-title">Good to have you here.</h1><p>Find a little help. Be someone’s way forward.</p></div><div class="app-actions"><button class="button secondary" data-action="offer">Offer a loan ↗</button><button class="button" data-action="request">Request help +</button></div></div>
    <div class="demo-notice"><span>✳</span><p><strong>You’re in the demo.</strong> Everything here is fictional. Actions save to this device only — no money, real requests, or commitments.</p></div>
    <div class="stats-grid"><div><span>Your simulated support</span><strong>${money(total)}</strong><small>No real funds moved</small></div><div><span>Your local posts</span><strong>${state.requests.length.toString().padStart(2, '0')}</strong><small>Visible only in this browser</small></div><div><span>Interest on demo loans</span><strong>0<span>%</span></strong><small>Loan principal is repayable</small></div></div>
    <div class="board-heading"><div><div class="eyebrow">GOOD THINGS START WITH A CONNECTION</div><h2>The community board</h2></div><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search stories" aria-label="Search stories" value="${escapeHtml(search)}"></label></div>
    <div class="filters" role="group" aria-label="Filter community board">${[['all', 'All stories'], ['loan', 'Loan requests'], ['offer', 'Available loans'], ['gift', 'Gifts'], ['payment', 'Help a payment']].map(([value, label]) => `<button data-action="filter" data-filter="${value}" class="${filter === value ? 'active' : ''}" aria-pressed="${filter === value}">${label}</button>`).join('')}</div>
    <div id="board" class="card-grid"></div>
    <section class="activity-section"><div class="section-heading"><div><div class="eyebrow">YOUR LITTLE RIPPLE</div><h2>Demo activity</h2></div><span class="local-label">Device-local only</span></div>${state.activity.length ? `<ul class="activity-list">${state.activity.map(item => `<li><span class="activity-icon">↗</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.date)} · Simulation only</small></div><strong>${money(item.amount)}</strong></li>`).join('')}</ul>` : '<div class="empty-state"><span>↗</span><h3>Your next good thing starts here.</h3><p>Explore a story or post a demo request. Your simulated activity will appear here.</p></div>'}</section>
  </section>`;
}
function updateBoard() {
  const matches = cards().filter(card => (filter === 'all' || card.type === filter) && `${card.title} ${card.story} ${card.category}`.toLowerCase().includes(search.toLowerCase()));
  $('#board').innerHTML = matches.length ? matches.map(cardHtml).join('') : '<div class="empty-state full-width"><h3>No stories found.</h3><p>Try a different search or filter.</p><button class="text-button" data-action="clear-filters">Show all stories →</button></div>';
}
function render() {
  const app = location.hash === '#app';
  document.title = app ? 'Your demo community — F2F' : 'F2F — A little help. A way forward.';
  $('#main').innerHTML = app ? (state.session ? appView() : '<section class="locked page-width"><div class="eyebrow">A LOOK INSIDE F2F</div><h1>Your community is waiting.</h1><p>Enter the fictional demo. No email, password, or personal information needed.</p><button class="button" data-action="login">Enter demo →</button></section>') : landing();
  if (app && state.session) updateBoard();
  document.querySelectorAll('[data-action="login"]').forEach(button => { button.innerHTML = state.session ? 'Your demo ↗' : 'Demo log in ↗'; });
  const target = !app && location.hash ? document.getElementById(location.hash.slice(1)) : null;
  if (target) target.scrollIntoView();
}
function login() {
  if (state.session) { location.hash = 'app'; return; }
  showDialog(`<div class="eyebrow">NO PASSWORD. JUST POSSIBILITY.</div><h2 id="dialog-title">Come on in.</h2><p>Take a look around F2F as a fictional community member. No account or personal information needed.</p><div class="modal-callout"><strong>This isn’t real authentication.</strong><p>The demo uses a device-local session. Don’t enter real names, financial details, or sensitive information.</p></div><button class="button wide" data-action="enter">Continue as a demo member ↗</button><small class="fine-print">No real loans. No payments. No commitments.</small>`);
}
function newPost(kind) {
  const offer = kind === 'offer';
  showDialog(`<div class="eyebrow">${offer ? 'PUT KINDNESS IN MOTION' : 'EVERY NEXT STEP STARTS SOMEWHERE'}</div><h2 id="dialog-title">${offer ? 'Offer a little possibility.' : 'What would help you forward?'}</h2><p>Make a fictional ${offer ? 'interest-free loan offer' : 'request'}. It stays in your browser and isn’t sent to anyone.</p><form id="post-form">
    ${offer ? '<input type="hidden" name="type" value="offer">' : '<label>What kind of support?<select name="type" id="support-type"><option value="loan">Interest-free loan — repayable</option><option value="gift">Gift — no repayment</option><option value="payment">Payment assistance — a gift</option></select></label>'}
    <label>Give it a title<input name="title" required maxlength="70" placeholder="${offer ? 'A small boost for a neighbor' : 'Tools for a new beginning'}"></label>
    <label>A little about it<textarea name="story" required maxlength="350" rows="3" placeholder="Use an invented story. No personal or financial details."></textarea></label>
    <div class="form-row"><label>Demo amount (USD)<input name="amount" type="number" min="25" max="5000" step="1" value="500" required></label><label id="months-label">Repayment months<select name="months"><option value="3">3 months</option><option value="6" selected>6 months</option><option value="12">12 months</option></select></label></div>
    <div class="modal-callout" id="terms-preview">0% interest. Principal is repayable. No fees in this simulation.</div>
    <label class="checkbox"><input type="checkbox" required> I understand this creates a fictional post on this device only.</label><button class="button wide" type="submit">${offer ? 'Save demo loan offer' : 'Save demo request'} ↗</button></form>`);
  updateTerms();
}
function updateTerms() {
  const form = $('#post-form');
  if (!form) return;
  const values = new FormData(form);
  const repayable = ['loan', 'offer'].includes(values.get('type'));
  $('#months-label').hidden = !repayable;
  form.elements.months.disabled = !repayable;
  const amount = Number(values.get('amount'));
  const months = Number(form.elements.months.value);
  $('#terms-preview').textContent = repayable ? `0% interest · ${money(amount || 0)} principal repaid over ${months} months (about ${money((amount || 0) / months)}/month; final payment adjusted). No fees in this simulation.` : 'This is a gift. No repayment, ownership, or interest is expected.';
}
function detail(id) {
  const card = cards().find(item => item.id === id);
  if (!card) return;
  const offer = card.type === 'offer';
  const loan = card.type === 'loan' || offer;
  const remaining = card.amount - fundedAmount(card);
  showDialog(`<div class="eyebrow">${loan ? 'INTEREST-FREE. NOT REPAYMENT-FREE.' : 'A GIFT. NO STRINGS ATTACHED.'}</div><h2 id="dialog-title">${escapeHtml(card.title)}</h2><p>${escapeHtml(card.story)}</p><div class="detail-amount">${money(offer ? card.amount : remaining)}<span>${offer ? 'in this fictional loan offer' : 'still needed in this fictional story'}</span></div><div class="modal-callout"><strong>${loan ? 'A repayable loan, at 0% interest.' : 'A gift, not a loan.'}</strong><p>${loan ? `${money(card.amount)} principal over ${card.months} months. Approximately ${money(card.amount / card.months)}/month, with the final payment adjusted. No interest or fees in this simulation. Real lending terms and risk protections have not been designed.` : card.type === 'payment' ? 'Payment assistance is a non-repayable gift toward a fictional payment. No creditor is contacted and no payment is made.' : 'Community gifts do not need to be repaid. No tax deductibility is implied.'}</p></div>
    ${offer ? `<form id="offer-interest-form" data-id="${escapeHtml(id)}"><label class="checkbox"><input type="checkbox" required> I understand this only records fictional interest on my device.</label><button class="button wide" type="submit">Simulate interest in this offer ↗</button></form>` : remaining > 0 ? `<form id="support-form" data-id="${escapeHtml(id)}"><label>Your simulated ${loan ? 'loan contribution' : 'gift'} (USD)<input name="amount" type="number" min="1" max="${remaining}" step="1" value="${Math.min(50, remaining)}" required></label><label class="checkbox"><input type="checkbox" required> I understand no money moves and no commitment is created.</label><button class="button wide" type="submit">${loan ? 'Simulate lending' : 'Simulate giving'} ↗</button></form>` : '<div class="success-note">This fictional request is fully supported.</div>'}<small class="fine-print">Fictional demo story. No verification or real credit offer.</small>`);
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'close') closeDialog();
  if (action === 'login') login();
  if (action === 'enter') enter();
  if (action === 'request' || action === 'offer') newPost(action);
  if (action === 'detail') detail(button.dataset.id);
  if (action === 'gifts') { filter = 'gift'; enter(); }
  if (action === 'filter') { filter = button.dataset.filter; render(); }
  if (action === 'clear-filters') { filter = 'all'; search = ''; render(); }
  if (action === 'logout') { state.session = false; persist(); location.hash = 'home'; }
  if (action === 'reset') showDialog('<h2 id="dialog-title">A fresh start?</h2><p>This removes only your F2F demo posts, simulated support, and activity from this browser.</p><button class="button wide" data-action="confirm-reset">Reset my demo</button>');
  if (action === 'confirm-reset') { state = { activity: [], requests: [], contributions: {}, session: true }; persist(); filter = 'all'; search = ''; closeDialog(); render(); notify('Your demo has been reset.'); }
});
document.addEventListener('input', event => {
  if (event.target.id === 'search') { search = event.target.value; updateBoard(); }
  if (event.target.closest('#post-form')) updateTerms();
});
document.addEventListener('change', event => { if (event.target.closest('#post-form')) updateTerms(); });
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['post-form', 'support-form', 'offer-interest-form'].includes(form.id)) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  if (form.id === 'post-form') {
    const title = values.get('title').trim();
    const story = values.get('story').trim();
    if (!title || !story) { notify('Please add a title and an invented story, not just spaces.'); return; }
    const type = values.get('type');
    state.requests.unshift({ id: `local-${crypto.randomUUID()}`, title, story, type, amount: Number(values.get('amount')), months: ['loan', 'offer'].includes(type) ? Number(values.get('months')) : 0, name: 'You', initials: 'YO', category: 'Your fictional post', funded: 0, color: 'butter' });
    filter = type;
    search = '';
    enter();
    notify('Fictional post saved on this device. Nothing was published or sent.');
    return;
  }
  const card = cards().find(item => item.id === form.dataset.id);
  if (!card) return;
  if (form.id === 'offer-interest-form') {
    state.activity.unshift({ title: `Demo interest in: ${card.title}`, amount: 0, date: new Date().toLocaleDateString() });
  } else {
    const amount = Number(values.get('amount'));
    if (!Number.isInteger(amount) || amount < 1 || amount > card.amount - fundedAmount(card)) { notify('Choose a whole-dollar amount within the remaining fictional need.'); return; }
    state.contributions[card.id] = (state.contributions[card.id] || 0) + amount;
    state.activity.unshift({ title: `${card.type === 'loan' ? 'Simulated loan' : 'Simulated gift'} to ${card.name || 'your request'}`, amount, date: new Date().toLocaleDateString() });
  }
  enter();
  notify('Demo activity saved on this device. No money moved or commitment was created.');
});
window.addEventListener('hashchange', () => {
  render();
  if (['#app', '#home', ''].includes(location.hash)) window.scrollTo({ top: 0, behavior: 'instant' });
});
function connectionStatus() { $('#connection').textContent = navigator.onLine ? 'Demo changes stay on this device.' : 'You’re offline. Explore the cached demo; changes stay on this device.'; }
window.addEventListener('online', connectionStatus);
window.addEventListener('offline', connectionStatus);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install').hidden = false; });
$('#install').addEventListener('click', async () => { if (installPrompt) { await installPrompt.prompt(); installPrompt = null; $('#install').hidden = true; } });
window.addEventListener('appinstalled', () => { installPrompt = null; $('#install').hidden = true; });
if ('serviceWorker' in navigator && ['https:', 'http:'].includes(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => notify('Offline setup failed. The demo still works online; reload to retry.'));
}
render();
connectionStatus();
if (storageWarning) notify(storageWarning);
