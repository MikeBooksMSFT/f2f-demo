const $ = selector => document.querySelector(selector);
const STORAGE = 'f2f-demo-v2';
const money = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const purposes = {
  work: { label: 'Work & transport', title: 'A little help getting to work.', story: 'A fictional interest-free request for transport or work essentials.' },
  learning: { label: 'Learning & growing', title: 'Tools for the next chapter.', story: 'A fictional interest-free request for learning tools and a new beginning.' },
  essentials: { label: 'Everyday essentials', title: 'A little breathing room.', story: 'A fictional interest-free request for everyday essentials.' },
  fresh: { label: 'A fresh start', title: 'A boost for what comes next.', story: 'A fictional interest-free request to help with a fresh start.' }
};
const loans = [
  { id: 'F2F-1042', name: 'Jules', title: 'Work commute loan', principal: 1200, balance: 750, due: 150, paid: 50, installment: 'Installment 4 of 8' },
  { id: 'F2F-1051', name: 'Alex', title: 'Everyday essentials loan', principal: 600, balance: 425, due: 100, paid: 25, installment: 'Installment 3 of 6' },
  { id: 'F2F-1080', name: 'You (demo)', title: 'Learning tools loan', principal: 600, balance: 400, due: 100, paid: 20, installment: 'Installment 3 of 6' }
];
const seed = [
  { id: 'morgan', name: 'Morgan', initials: 'MK', purpose: 'work', title: 'A reliable ride. A fresh start.', story: 'An interest-free loan for a car repair, so Morgan can get to work without missing another shift.', amount: 800, funded: 550, months: 8, type: 'loan', color: 'sky' },
  { id: 'jules', name: 'Jules', initials: 'JT', purpose: 'essentials', title: 'Take a payment off their plate.', story: 'Chip in toward Jules’s next payment on an existing fictional F2F loan. This help is a gift, not another loan.', amount: 150, months: 0, type: 'payment', loanId: 'F2F-1042', color: 'mint' },
  { id: 'open-offer', name: 'Taylor', initials: 'TL', purpose: 'fresh', title: 'A small boost, without the interest.', story: 'Taylor is offering an interest-free demo loan for a neighbor’s next step. Principal would be repayable.', amount: 1000, months: 10, type: 'offer', color: 'sky' },
  { id: 'sam', name: 'Sam', initials: 'SR', purpose: 'learning', title: 'Tools for the next chapter.', story: 'An interest-free loan for the tools Sam needs to start an apprenticeship.', amount: 600, funded: 200, months: 6, type: 'loan', color: 'mint' },
  { id: 'alex', name: 'Alex', initials: 'AJ', purpose: 'essentials', title: 'Help make this month a little easier.', story: 'A non-repayable contribution toward Alex’s next installment on a fictional F2F essentials loan.', amount: 100, months: 0, type: 'payment', loanId: 'F2F-1051', color: 'ice' },
  { id: 'payment-offer', name: 'Casey', initials: 'CR', purpose: 'fresh', title: 'I can help with an F2F payment.', story: 'Casey is offering up to $100 of fictional payment help. Try applying it to an existing demo loan installment.', amount: 100, months: 0, type: 'payment-offer', color: 'mint' }
];
const isOffer = card => ['offer', 'payment-offer'].includes(card.type);
const isRepayable = card => ['loan', 'offer'].includes(card.type);
const freshState = () => ({ session: false, requests: [], contributions: {}, payments: {}, activity: [] });
const getLoan = id => loans.find(loan => loan.id === id);
function validPost(card) {
  return card && typeof card.id === 'string' && /^request-[a-zA-Z0-9-]{1,48}$/.test(card.id)
    && typeof card.shareCode === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(card.shareCode)
    && ['loan', 'payment', 'offer', 'payment-offer'].includes(card.type) && Object.hasOwn(purposes, card.purpose)
    && ['direct', 'community'].includes(card.audience) && !(card.audience === 'direct' && isOffer(card))
    && typeof card.title === 'string' && card.title.length <= 70 && typeof card.story === 'string' && card.story.length <= 350
    && Number.isInteger(card.amount) && card.amount >= 25 && card.amount <= 5000
    && Number.isInteger(card.months) && (isRepayable(card) ? card.months >= 1 && card.months <= 24 : card.months === 0)
    && (card.type !== 'payment' || (getLoan(card.loanId) && card.amount === getLoan(card.loanId).due));
}
let state = freshState();
let storageWarning = '';
try {
  const raw = localStorage.getItem(STORAGE);
  const saved = raw ? JSON.parse(raw) : null;
  if (saved && Array.isArray(saved.requests) && Array.isArray(saved.activity) && saved.contributions && saved.payments) {
    state.session = saved.session === true;
    state.requests = saved.requests.filter(validPost);
    state.activity = saved.activity.filter(item => item && typeof item.title === 'string' && item.title.length <= 200 && Number.isInteger(item.amount) && item.amount >= 0 && typeof item.date === 'string');
    state.contributions = Object.fromEntries(Object.entries(saved.contributions).filter(([id, amount]) => /^[a-zA-Z0-9-]{1,60}$/.test(id) && Number.isInteger(amount) && amount >= 0 && amount <= 5000));
    state.payments = Object.fromEntries(loans.map(loan => [loan.id, Number.isInteger(saved.payments[loan.id]) && saved.payments[loan.id] >= 0 && saved.payments[loan.id] <= loan.due - loan.paid ? saved.payments[loan.id] : 0]));
    if (state.requests.length !== saved.requests.length || state.activity.length !== saved.activity.length) storageWarning = 'Some saved demo entries were invalid and were not loaded.';
  } else if (saved) storageWarning = 'Saved demo data could not be read. A fresh sandbox has been opened.';
  else if (localStorage.getItem('f2f-demo-v1')) storageWarning = 'This revised demo starts a new sandbox. Earlier prototype activity is not carried over; no real records are affected.';
} catch {
  storageWarning = 'Device storage is unavailable or unreadable. Changes will last only for this visit.';
}
let filter = 'all';
let search = '';
let view = 'community';
let sharingCard;
let installPrompt;
let toastTimer;
const cards = () => [...state.requests, ...seed];
const paymentStatus = loan => {
  const added = state.payments[loan.id] || 0;
  return { covered: loan.paid + added, remaining: loan.due - loan.paid - added, balance: loan.balance - added };
};
const fundedAmount = card => card.type === 'payment' ? paymentStatus(getLoan(card.loanId)).covered : Math.min(card.amount, (card.funded || 0) + (state.contributions[card.id] || 0));
function persist() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); return true; }
  catch { notify('Device storage is unavailable. This demo change will last only for this visit.'); return false; }
}
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 6500);
}
function closeDialog() { $('#dialog').close(); }
function showDialog(html) { $('#dialog-content').innerHTML = html; $('#dialog').showModal(); }
function enter() {
  state.session = true;
  const saved = persist();
  closeDialog();
  if (location.hash === '#app') render();
  else location.hash = 'app';
  return saved;
}
function loanSnapshot(loan) {
  const status = paymentStatus(loan);
  return `<div class="loan-snapshot"><div><span class="eyebrow">EXISTING DEMO LOAN · ${loan.id}</span><strong>${escapeHtml(loan.name)} · ${loan.title}</strong><small>${loan.installment} · 0% interest</small></div><div class="loan-numbers"><span><strong>${money(status.covered)} / ${money(loan.due)}</strong> installment covered</span><span><strong>${money(status.remaining)}</strong> left on this installment</span><span><strong>${money(status.balance)}</strong> demo principal remaining</span></div><progress value="${status.covered}" max="${loan.due}" aria-label="Installment covered for ${loan.id}"></progress></div>`;
}
function labelFor(card) {
  return { loan: 'Request · interest-free loan', payment: 'Request · help an F2F payment', offer: 'Offer · interest-free loan', 'payment-offer': 'Offer · help an F2F payment' }[card.type];
}
function cardHtml(card) {
  const funded = fundedAmount(card);
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  return `<article class="community-card"><div class="card-art ${escapeHtml(card.color || 'sky')}"><span class="art-caption">${isOffer(card) ? 'OFFERING A HAND' : 'ASKING FOR A HAND'}</span><div class="abstract-orbit"><span>${escapeHtml(card.initials || 'YO')}</span></div><span class="card-art-symbol" aria-hidden="true">${isOffer(card) ? '↗' : '＋'}</span><span class="fictional">${card.audience ? 'Your device-local post' : 'Fictional story'}</span></div>
    <div class="card-content"><span class="eyebrow">${labelFor(card)}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.story)}</p><div class="card-person"><span class="mini-avatar ${escapeHtml(card.color || 'sky')}">${escapeHtml(card.initials || 'YO')}</span><span>${escapeHtml(card.name || 'You (demo)')}<small>${card.audience === 'direct' ? 'Share with your circle · forwardable' : 'Demo community member'}</small></span></div>
    ${card.type === 'payment' ? `<div class="loan-reference">${card.loanId} · ${getLoan(card.loanId).installment}</div>` : ''}
    ${isOffer(card) ? `<div class="offer-amount">${money(available)} <span>available in this simulation</span></div>` : `<div class="progress-label"><strong>${money(funded)} <span>of ${money(card.amount)}</span></strong><span>${Math.round(funded / card.amount * 100)}%</span></div><progress value="${funded}" max="${card.amount}" aria-label="Demo support for ${escapeHtml(card.title)}"></progress>`}
    <div class="card-bottom"><span>${isRepayable(card) ? `${card.months} months · repayable` : 'Payment help · not repayable'}</span><button class="text-button" data-action="detail" data-id="${escapeHtml(card.id)}">${isOffer(card) ? 'Respond to offer' : 'View request'} ↗</button></div>${!isOffer(card) ? `<button class="card-share" data-action="share" data-id="${escapeHtml(card.id)}">Share demo request ↗</button>` : ''}</div></article>`;
}
function landing() {
  return `<section class="hero page-width"><div class="hero-copy"><div class="eyebrow"><span class="status-dot"></span> PERSONAL LENDING. COMMUNITY HEART.</div><h1>Your people.<br>Your community.<br>Your way <em>forward.</em></h1><p>The clarity of a loan. The care of a community. Ask people you know, open a request to the community, or help someone with an existing F2F payment.</p><div class="hero-actions"><button class="button" data-action="request">Ask for a little help <span>↗</span></button><button class="text-button" data-action="offer">Offer a hand →</button></div><div class="hero-footnote"><div class="avatar-stack"><span>J</span><span>M</span><span>A</span><span>S</span></div><span>Interest-free loans. Payment support.<br><strong>Different ways to show up for each other.</strong></span></div></div>
    <div class="hero-visual"><img class="hero-watermark" src="./assets/f2f-logo.png" alt=""><div class="visual-note">CLEAR PLANS.<br>HUMAN CONNECTIONS.</div><div class="finance-card"><div class="finance-card-header"><img src="./assets/f2f-logo.png" alt="" width="34" height="34"><span>A NEXT STEP, TOGETHER</span><span class="demo-pill">DEMO</span></div><span class="eyebrow">MORGAN’S FICTIONAL REQUEST</span><h3>Back on the road.<br>On to better things.</h3><div class="finance-amount">$550 <span>of $800</span></div><progress value="550" max="800" aria-label="Fictional loan 69 percent supported"></progress><div class="finance-terms"><span>0% interest</span><span>8 monthly repayments</span></div><div class="finance-people"><span>↗</span> A clear request. A plan to repay.</div></div><div class="floating-note"><span class="note-icon">✓</span><div>A payment, a little lighter.<small>$25 toward Alex’s F2F installment · demo gift</small></div></div><div class="visual-label"><span>f2f</span> REAL POSSIBILITY. FICTIONAL DEMO.</div></div></section>
    <section class="belief-bar"><span>More human. More connected.</span><span>↗ <strong>Interest-free loans</strong></span><span>♡ <strong>Help an F2F payment</strong></span><span>⇄ <strong>Your circle + community</strong></span></section>
    <section class="section page-width" id="how"><div class="section-heading"><div><div class="eyebrow">TWO WAYS TO ASK. MANY WAYS TO HELP.</div><h2>Start with your people.<br>Or find a wider circle.</h2></div><p>A clear ask and a clear kind of help.<br>No social integration or contacts needed.</p></div><div class="path-grid">
      <article><span class="path-number">01 / ASK YOUR CIRCLE</span><span class="path-icon">↗</span><h3>People you already know.</h3><p>Create a demo request and choose SMS, email, Facebook, or device sharing. You decide where to send it. Links are forwardable, not private invitations.</p><button class="text-button" data-action="request" data-audience="direct">Create a shareable request →</button></article>
      <article><span class="path-number">02 / ASK THE COMMUNITY</span><span class="path-icon">＋</span><h3>Make room for more kindness.</h3><p>Post a fictional request to the demo board. Explore repayable loans and non-repayable help with a specific existing F2F loan payment.</p><button class="text-button" data-action="request" data-audience="community">Post to the demo community →</button></article>
      <article><span class="path-number">03 / OFFER A HAND</span><span class="path-icon">⇄</span><h3>Put your good intentions to work.</h3><p>Offer an interest-free demo loan or offer to cover part of an F2F payment. Find requests to support, or let a neighbor respond to your offer.</p><button class="text-button" data-action="offer">Post a demo offer →</button></article>
    </div></section>
    <section class="community-section" id="community"><div class="page-width"><div class="section-heading"><div><div class="eyebrow">A BOARD WITH BOTH SIDES OF THE STORY</div><h2>Some ask. Some offer. Everyone matters.</h2></div><button class="text-button" data-action="enter">Explore the community ↗</button></div><p class="section-intro">Fictional stories, clear terms, and different ways to help. Your community posts stay local in this MVP.</p><div class="card-grid">${seed.slice(0, 3).map(cardHtml).join('')}</div></div></section>
    <section class="about-section page-width" id="about"><div class="eyebrow">A LITTLE STRUCTURE. A LOT OF HEART.</div><h2>Borrow with a plan.<br>Help with <em>a purpose.</em></h2><p>An interest-free loan is repayable. Helping with someone’s F2F payment is a non-repayable contribution toward their existing loan installment — not a new debt. F2F brings both ideas into one people-powered concept.</p><button class="button light" data-action="login">Step inside the demo ↗</button><img class="about-mark" src="./assets/f2f-logo.png" alt=""></section>
    <section class="demo-disclosure page-width"><strong>A little clarity before you explore.</strong><p>F2F is a concept, not a bank or live lending service. No real accounts, credit offers, money transfers, loan commitments, or friend/contact access. Activity is simulated and device-local. Shared links open independent demo copies, not synchronized fundraisers.</p></section>`;
}
function ledgerView() {
  return `<div class="board-heading"><div><div class="eyebrow">CLARITY FOR EVERY INSTALLMENT</div><h2>F2F loan payments</h2></div><span class="local-label">All balances are fictional</span></div><p class="section-intro">Payment help is a gift toward an existing loan, not another loan. Simulate a contribution and watch the installment and principal change on this device.</p><div class="ledger-grid">${loans.map(loan => `<article class="ledger-card">${loanSnapshot(loan)}<button class="button secondary wide" data-action="help-payment" data-loan="${loan.id}" ${paymentStatus(loan).remaining === 0 ? 'disabled' : ''}>${paymentStatus(loan).remaining === 0 ? 'Demo installment covered' : 'Help this payment ↗'}</button></article>`).join('')}</div>`;
}
function appView() {
  const total = state.activity.reduce((sum, item) => sum + item.amount, 0);
  return `<section class="app-shell page-width"><div class="app-topline"><span class="eyebrow"><span class="status-dot"></span> YOUR F2F DEMO</span><div><button class="text-button" data-action="reset">Reset demo</button><button class="text-button" data-action="logout">Leave demo ↗</button></div></div><div class="section-heading"><div><h1 class="app-title">Your people. Your next step.</h1><p>A clear request. A little support. A way forward together.</p></div><div class="app-actions"><button class="button secondary" data-action="offer">Offer help ↗</button><button class="button" data-action="request">Request help +</button></div></div>
    <div class="demo-notice"><span>ⓘ</span><p><strong>A safe space to try the idea.</strong> No accounts, money, or commitments. Community activity is local and simulated; shared links are forwardable demo snapshots, not private or synchronized.</p></div>
    <div class="stats-grid"><div><span>Your simulated support</span><strong>${money(total)}</strong><small>No real funds moved</small></div><div><span>Your local posts & requests</span><strong>${state.requests.length.toString().padStart(2, '0')}</strong><small>No public community backend</small></div><div><span>Interest on demo loans</span><strong>0<span>%</span></strong><small>Loan principal is repayable</small></div></div>
    <div class="app-tabs" role="group" aria-label="Demo sections">${[['community', 'Community board'], ['mine', 'My requests & offers'], ['payments', 'F2F loan payments']].map(([key, label]) => `<button class="${view === key ? 'active' : ''}" aria-pressed="${view === key}" data-action="view" data-view="${key}">${label}</button>`).join('')}</div>
    ${view === 'payments' ? ledgerView() : `${view === 'community' ? '<div class="ask-paths"><button data-action="request" data-audience="direct"><span>↗</span><strong>Ask people you know</strong><small>Preview a link. Choose how to share.</small></button><button data-action="request" data-audience="community"><span>＋</span><strong>Ask the community</strong><small>Post to the local, simulated board.</small></button></div>' : ''}
    <div class="board-heading"><div><div class="eyebrow">${view === 'mine' ? 'YOUR DEVICE-LOCAL SANDBOX' : 'ASK FOR A HAND. OFFER ONE BACK.'}</div><h2>${view === 'mine' ? 'My requests & offers' : 'The community board'}</h2></div><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search stories" aria-label="Search stories" value="${escapeHtml(search)}"></label></div>
    <div class="filters" role="group" aria-label="Filter community board">${[['all', 'All stories'], ['requests', 'Requests'], ['offers', 'Offers to help'], ['loan', 'Interest-free loans'], ['payment', 'F2F payment help']].map(([key, label]) => `<button data-action="filter" data-filter="${key}" class="${filter === key ? 'active' : ''}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div><div id="board" class="card-grid"></div>`}
    <section class="activity-section"><div class="section-heading"><div><div class="eyebrow">YOUR LOCAL RIPPLE</div><h2>Demo activity</h2></div><span class="local-label">No transfers · no sync</span></div>${state.activity.length ? `<ul class="activity-list">${state.activity.map(item => `<li><span class="activity-icon">↗</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.date)} · Simulation only</small></div><strong>${money(item.amount)}</strong></li>`).join('')}</ul>` : '<div class="empty-state"><span>↗</span><h3>Your next good thing starts here.</h3><p>Support a fictional request or respond to an offer. Your device-local activity will appear here.</p></div>'}</section></section>`;
}
function updateBoard() {
  const pool = view === 'mine' ? state.requests : cards().filter(card => card.audience !== 'direct');
  const matches = pool.filter(card => (filter === 'all' || (filter === 'requests' && !isOffer(card)) || (filter === 'offers' && isOffer(card)) || (filter === 'loan' && isRepayable(card)) || (filter === 'payment' && !isRepayable(card)))
    && `${card.title} ${card.story} ${purposes[card.purpose].label}`.toLowerCase().includes(search.toLowerCase()));
  $('#board').innerHTML = matches.length ? matches.map(cardHtml).join('') : '<div class="empty-state full-width"><h3>No stories here yet.</h3><p>Try a different search or create a fictional request or offer.</p><button class="text-button" data-action="clear-filters">Show all stories →</button></div>';
}
function sharePayload(card) {
  const params = new URLSearchParams({ v: '1', code: card.shareCode || `seed-${card.id.toLowerCase()}`, type: card.type });
  if (card.type === 'payment') params.set('loan', card.loanId);
  else { params.set('purpose', card.purpose); params.set('amount', String(card.amount)); params.set('months', String(card.months)); }
  return params;
}
function parseSharedRequest(hash = location.hash) {
  if (!hash.startsWith('#request?')) return null;
  if (hash.length > 300) return { error: true };
  const params = new URLSearchParams(hash.slice(9));
  const type = params.get('type');
  const required = type === 'payment' ? ['v', 'code', 'type', 'loan'] : ['v', 'code', 'type', 'purpose', 'amount', 'months'];
  if ([...params.keys()].length !== required.length || !required.every(key => params.getAll(key).length === 1) || params.get('v') !== '1' || !/^(?:seed-[a-z0-9-]{1,40}|[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(params.get('code') || '')) return { error: true };
  const base = { id: `request-${params.get('code')}`, shareCode: params.get('code'), audience: 'direct', name: 'Demo requester', initials: 'F2F', color: 'sky', funded: 0 };
  if (type === 'payment') {
    const loan = getLoan(params.get('loan'));
    if (!loan) return { error: true };
    return { ...base, type, loanId: loan.id, purpose: 'essentials', amount: loan.due, months: 0, title: `Help ${loan.name} with an F2F payment.`, story: `A fictional contribution toward ${loan.id}, ${loan.title.toLowerCase()}. This is a gift toward an existing installment, not a new loan.` };
  }
  const purpose = params.get('purpose');
  const amount = Number(params.get('amount'));
  const months = Number(params.get('months'));
  if (type !== 'loan' || !Object.hasOwn(purposes, purpose) || !/^\d+$/.test(params.get('amount')) || !Number.isInteger(amount) || amount < 25 || amount > 5000 || !/^\d+$/.test(params.get('months')) || !Number.isInteger(months) || months < 1 || months > 24) return { error: true };
  return { ...base, type, purpose, amount, months, title: purposes[purpose].title, story: purposes[purpose].story };
}
function shareUrl(card) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = `request?${sharePayload(card)}`;
  return url.href;
}
function findCard(id) {
  const card = cards().find(item => item.id === id);
  if (card) return card;
  const loan = loans.find(item => `ledger-${item.id}` === id);
  if (loan) return { id, type: 'payment', loanId: loan.id, purpose: 'learning', title: `A hand with ${loan.name}'s demo installment.`, story: 'Try a non-repayable contribution toward this existing fictional F2F loan.', amount: loan.due, months: 0, name: loan.name, initials: 'YO', color: 'ice' };
  const shared = parseSharedRequest();
  return shared && !shared.error && shared.id === id ? shared : null;
}
function supportForm(card) {
  const remaining = card.type === 'payment' ? paymentStatus(getLoan(card.loanId)).remaining : card.amount - fundedAmount(card);
  if (remaining <= 0) return '<div class="success-note">This fictional request is fully supported on this device.</div>';
  return `<form id="support-form" data-id="${escapeHtml(card.id)}"><label>Your simulated ${card.type === 'loan' ? 'loan contribution' : 'payment contribution'} (USD)<input name="amount" type="number" min="1" max="${remaining}" step="1" value="${Math.min(25, remaining)}" required></label><label class="checkbox"><input type="checkbox" required> I understand no money moves, no message is sent, and no commitment is created.</label><button class="button wide" type="submit">${card.type === 'loan' ? 'Simulate lending' : 'Simulate helping this payment'} ↗</button></form>`;
}
function termsHtml(card) {
  return `<div class="modal-callout"><strong>${isRepayable(card) ? 'A repayable loan, at 0% interest.' : 'Payment help is a gift, not a new loan.'}</strong><p>${isRepayable(card) ? `${money(card.amount)} principal over ${card.months} months. Approximately ${money(card.amount / card.months)}/month; final payment adjusted. No interest or fees in this simulation.` : 'A non-repayable contribution toward a specific installment on an existing fictional F2F loan. No creditor is contacted and no payment is made.'}</p></div>`;
}
function sharedView(card) {
  if (card.error) return '<section class="locked page-width"><div class="eyebrow">LET’S TRY A FRESH LINK</div><h1>This demo link can’t be opened.</h1><p>It contains unsupported or invalid request details. Ask the sender to copy a new demo link.</p><button class="button" data-action="enter">Explore F2F instead ↗</button></section>';
  return `<section class="shared-page page-width"><div class="shared-heading"><img src="./assets/f2f-logo.png" alt="" width="56" height="56"><span class="eyebrow">A SHARED DEMO REQUEST · NOT A PRIVATE INVITATION</span></div><div class="shared-layout"><div><h1>${escapeHtml(card.title)}</h1><p class="shared-story">${escapeHtml(card.story)}</p><div class="demo-notice"><p><strong>Anyone with this link can forward it.</strong> No identity is authenticated. This is your independent demo copy; activity does not sync with the sender. Local-only titles, notes, names, and contacts are not included in the link.</p></div>${termsHtml(card)}<button class="text-button" data-action="share" data-id="${escapeHtml(card.id)}">Preview or share this demo link ↗</button></div><article class="shared-support"><span class="eyebrow">${card.type === 'loan' ? 'A CLEAR PLAN TO REPAY' : 'A SPECIFIC F2F PAYMENT'}</span>${card.type === 'payment' ? loanSnapshot(getLoan(card.loanId)) : `<div class="detail-amount">${money(card.amount)}<span>fictional interest-free loan request</span></div><div class="progress-label"><strong>${money(fundedAmount(card))} <span>of ${money(card.amount)}</span></strong></div><progress value="${fundedAmount(card)}" max="${card.amount}" aria-label="Support on this device"></progress>`}${supportForm(card)}<small class="fine-print">No real account, loan, payment, or commitment.</small></article></div></section>`;
}
function render() {
  const shared = parseSharedRequest();
  const app = location.hash === '#app';
  document.title = shared ? 'A shared demo request — F2F' : app ? 'Your F2F demo — Loans & community' : 'F2F — Your people. Your way forward.';
  $('#main').innerHTML = shared ? sharedView(shared) : app ? (state.session ? appView() : '<section class="locked page-width"><img class="login-logo" src="./assets/f2f-logo.png" alt="F2F"><h1>Your community is waiting.</h1><p>Enter the fictional demo. No email, password, or personal information needed.</p><button class="button" data-action="login">Enter demo →</button></section>') : landing();
  if (app && state.session && view !== 'payments') updateBoard();
  document.querySelectorAll('header [data-action="login"]').forEach(button => { button.innerHTML = state.session ? 'Your demo ↗' : 'Demo log in ↗'; });
  const target = !app && !shared && location.hash ? document.getElementById(location.hash.slice(1)) : null;
  if (target) target.scrollIntoView();
}
function login() {
  if (state.session) { location.hash = 'app'; return; }
  showDialog(`<img class="login-logo" src="./assets/f2f-logo.png" alt="F2F"><div class="eyebrow">YOUR PEOPLE. YOUR NEXT STEP.</div><h2 id="dialog-title">A little structure.<br>A lot of heart.</h2><p>Explore interest-free loans and F2F payment support as a fictional member. No email, password, bank details, or contact access.</p><div class="modal-callout"><strong>This isn’t real authentication.</strong><p>Everything is simulated. Activity stays on this device, and shared links are forwardable demo snapshots — not private invitations.</p></div><button class="button wide" data-action="enter">Continue as a demo member ↗</button>`);
}
function newPost(kind, audience = 'direct') {
  const offer = kind === 'offer';
  showDialog(`<div class="eyebrow">${offer ? 'TURN GOOD INTENTIONS INTO A CLEAR OFFER' : 'A CLEAR ASK IS A GOOD START'}</div><h2 id="dialog-title">${offer ? 'How could you help?' : 'Who would you like to ask?'}</h2><p>${offer ? 'Offer an interest-free loan or a gift toward an existing F2F payment. This post stays in your local demo.' : 'Create a fictional request for people you know or for the demo community. No one is contacted automatically.'}</p><form id="post-form" data-kind="${kind}">
    ${offer ? '<input type="hidden" name="audience" value="community">' : `<fieldset class="audience-options"><legend>Choose your path</legend><label><input type="radio" name="audience" value="direct" ${audience === 'direct' ? 'checked' : ''}><span><strong>People I know</strong><small>Share a forwardable demo link.</small></span></label><label><input type="radio" name="audience" value="community" ${audience === 'community' ? 'checked' : ''}><span><strong>The community</strong><small>Post to this device’s demo board.</small></span></label></fieldset>`}
    <label>${offer ? 'What would you like to offer?' : 'What kind of help?'}<select name="type"><option value="${offer ? 'offer' : 'loan'}">Interest-free ${offer ? 'loan offer' : 'loan'} — principal repayable</option><option value="${offer ? 'payment-offer' : 'payment'}">${offer ? 'Offer F2F payment help' : 'Help with an existing F2F payment'} — a gift</option></select></label>
    <label id="purpose-label">What is it for?<select name="purpose">${Object.entries(purposes).map(([key, item]) => `<option value="${key}">${item.label}</option>`).join('')}</select></label>
    <label id="loan-label" hidden>Which existing demo loan payment?<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="post-loan-preview"></div>
    <div class="form-row"><label id="amount-label">Demo amount (USD)<input name="amount" type="number" min="25" max="5000" step="1" value="500" required></label><label id="months-label">Repayment months<select name="months"><option value="3">3 months</option><option value="6" selected>6 months</option><option value="12">12 months</option></select></label></div>
    <details class="local-note"><summary>Add a local-only title or note (optional)</summary><label>Local-only title<input name="title" maxlength="70" placeholder="A fictional title, never included in the share link"></label><label>Local-only note<textarea name="story" maxlength="350" rows="2" placeholder="Invented details only. Do not enter personal or financial information."></textarea></label></details>
    <div class="modal-callout" id="terms-preview"></div><label class="checkbox"><input type="checkbox" required> I understand this is fictional. Nothing is sent, published to a live community, or financially committed.</label><button class="button wide" id="post-submit" type="submit"></button></form>`);
  updateTerms();
}
function updateTerms() {
  const form = $('#post-form');
  if (!form) return;
  const values = new FormData(form);
  const type = values.get('type');
  const payment = type === 'payment';
  const repayable = ['loan', 'offer'].includes(type);
  $('#months-label').hidden = !repayable;
  form.elements.months.disabled = !repayable;
  $('#purpose-label').hidden = !repayable;
  $('#loan-label').hidden = !payment;
  $('#amount-label').hidden = payment;
  form.elements.amount.disabled = payment;
  const loan = getLoan(values.get('loanId'));
  $('#post-loan-preview').innerHTML = payment ? loanSnapshot(loan) : '';
  const amount = Number(values.get('amount'));
  const months = Number(form.elements.months.value);
  $('#terms-preview').textContent = repayable ? `0% interest · ${money(amount || 0)} principal over ${months} months (about ${money((amount || 0) / months)}/month; final payment adjusted). No fees in this simulation.` : payment ? `A gift toward ${loan.id}. ${money(paymentStatus(loan).remaining)} remains on the existing installment; no new debt or repayment to the helper.` : 'Offer non-repayable help toward an existing F2F installment. A responder chooses a fictional loan; no money moves.';
  $('#post-submit').textContent = isOffer({ type }) ? 'Post offer to local demo community ↗' : values.get('audience') === 'direct' ? 'Create & preview demo share link ↗' : 'Post request to local demo community ↗';
}
function detail(id) {
  const card = findCard(id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  showDialog(`<div class="eyebrow">${labelFor(card)}</div><h2 id="dialog-title">${escapeHtml(card.title)}</h2><p>${escapeHtml(card.story)}</p>${card.type === 'payment' ? loanSnapshot(getLoan(card.loanId)) : `<div class="detail-amount">${money(isOffer(card) ? available : card.amount - fundedAmount(card))}<span>${isOffer(card) ? 'available in this fictional offer' : 'still needed in this fictional request'}</span></div>`}${termsHtml(card)}
    ${card.type === 'offer' ? `<form id="offer-interest-form" data-id="${escapeHtml(card.id)}"><label class="checkbox"><input type="checkbox" required> I understand this records fictional interest, not a loan agreement.</label><button class="button wide" type="submit">Respond to demo loan offer ↗</button></form>` : card.type === 'payment-offer' ? `<form id="payment-offer-form" data-id="${escapeHtml(card.id)}"><label>Apply this fictional help to<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="offer-loan-preview"></div><label>Simulated contribution (USD)<input name="amount" type="number" min="1" max="${available}" step="1" value="${Math.min(25, available)}" required></label><p class="fine-print">Limited by the offer balance and selected installment’s remaining amount.</p><label class="checkbox"><input type="checkbox" required> I understand no transfer, message, or commitment occurs.</label><button class="button wide" type="submit" ${available === 0 ? 'disabled' : ''}>Simulate applying payment help ↗</button></form>` : supportForm(card)}
    ${!isOffer(card) ? `<button class="text-button modal-share" data-action="share" data-id="${escapeHtml(card.id)}">Preview sharing options ↗</button>` : ''}<small class="fine-print">Fictional member. No verified identity or real financial service.</small>`);
  updateOfferPreview();
}
function updateOfferPreview() {
  const form = $('#payment-offer-form');
  if (!form) return;
  const loan = getLoan(new FormData(form).get('loanId'));
  $('#offer-loan-preview').innerHTML = loanSnapshot(loan);
  const card = findCard(form.dataset.id);
  form.elements.amount.max = Math.min(card.amount - (state.contributions[card.id] || 0), paymentStatus(loan).remaining);
}
function previewShare(id) {
  const card = findCard(id);
  if (!card || isOffer(card)) { notify('Only a valid demo request can be shared. Open a request from the board.'); return; }
  sharingCard = card;
  const url = shareUrl(card);
  const snapshot = parseSharedRequest(new URL(url).hash);
  const text = `Explore this fictional F2F ${card.type === 'loan' ? 'interest-free loan request' : 'loan payment-help request'}. Demo only; no real money or commitments. ${url}`;
  const smsPrefix = /iPad|iPhone|iPod/.test(navigator.userAgent || '') ? 'sms:&body=' : 'sms:?body=';
  closeDialog();
  showDialog(`<div class="eyebrow">YOU CHOOSE WHERE IT GOES</div><h2 id="dialog-title">A clear ask.<br>Your own circle.</h2><p>Preview exactly what a recipient can open, then choose a sharing method. F2F does not access friends or contacts, or send messages for you.</p><div class="share-preview"><span class="eyebrow">RECIPIENT’S DEMO SNAPSHOT</span><h3>${escapeHtml(snapshot.title)}</h3><p>${escapeHtml(snapshot.story)}</p><strong>${card.type === 'loan' ? `${money(card.amount)} · 0% interest · ${card.months} months · repayable` : `${card.loanId} · ${money(getLoan(card.loanId).due)} installment · non-repayable help`}</strong></div><div class="modal-callout"><strong>Forwardable, not private or authenticated.</strong><p>The link contains only a random/demo code and preset request details: type, purpose, amount/term or fictional loan ID. Local titles, notes, names, and contacts stay out. Recipients start an independent demo; activity does not sync.</p></div><label>Demo request link<input id="share-link" value="${escapeHtml(url)}" readonly></label><div class="share-actions"><a class="button secondary" href="mailto:?subject=${encodeURIComponent('A fictional F2F request')}&body=${encodeURIComponent(text)}">Email ↗</a><a class="button secondary" href="${smsPrefix}${encodeURIComponent(text)}">SMS ↗</a><a class="button secondary" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">Facebook ↗</a><button class="button secondary" data-action="native-share" ${typeof navigator.share === 'function' ? '' : 'hidden'}>Device share ↗</button><button class="button" data-action="copy-link">Copy link</button></div><p id="share-feedback" role="status" class="fine-print">External sharing opens your chosen app. You review and send there.</p>`);
}
async function copyLink() {
  try { await navigator.clipboard.writeText($('#share-link').value); $('#share-feedback').textContent = 'Demo link copied. Anyone you send it to can forward it.'; }
  catch { $('#share-link').focus(); $('#share-link').select(); $('#share-feedback').textContent = 'Automatic copying is unavailable. The link is selected; copy it manually.'; }
}
async function deviceShare() {
  if (!sharingCard || typeof navigator.share !== 'function') { notify('Device sharing is unavailable. Use the other sharing options or copy the link.'); return; }
  try { await navigator.share({ title: 'A fictional F2F request', text: 'Explore a demo request. No real money or commitments.', url: shareUrl(sharingCard) }); }
  catch (error) { if (error.name !== 'AbortError') notify('Device sharing did not open. Use email, SMS, Facebook, or copy the link.'); }
}
function record(title, amount) { state.activity.unshift({ title, amount, date: new Date().toLocaleDateString() }); }
function finishSupport() {
  let saved;
  if (parseSharedRequest()) { saved = persist(); closeDialog(); render(); }
  else saved = enter();
  if (saved) notify('Demo state updated on this device only. No money moved. No message was sent or commitment created.');
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'close') closeDialog();
  if (action === 'login') login();
  if (action === 'enter') enter();
  if (action === 'request' || action === 'offer') newPost(action, button.dataset.audience);
  if (action === 'detail') detail(button.dataset.id);
  if (action === 'help-payment') detail(seed.find(card => card.loanId === button.dataset.loan)?.id || `ledger-${button.dataset.loan}`);
  if (action === 'share') previewShare(button.dataset.id);
  if (action === 'copy-link') void copyLink();
  if (action === 'native-share') void deviceShare();
  if (action === 'view') { view = button.dataset.view; filter = 'all'; search = ''; render(); }
  if (action === 'filter') { filter = button.dataset.filter; render(); }
  if (action === 'clear-filters') { filter = 'all'; search = ''; render(); }
  if (action === 'logout') { state.session = false; persist(); location.hash = 'home'; }
  if (action === 'reset') showDialog('<h2 id="dialog-title">A fresh demo start?</h2><p>This resets this version’s local requests, offers, loan payment help, and activity. Shared links remain reusable fictional snapshots, not live records.</p><button class="button wide" data-action="confirm-reset">Reset my demo</button>');
  if (action === 'confirm-reset') { state = { ...freshState(), session: true }; const saved = persist(); view = 'community'; filter = 'all'; search = ''; closeDialog(); render(); if (saved) notify('Your demo has been reset. No real records were affected.'); }
});
document.addEventListener('input', event => {
  if (event.target.id === 'search') { search = event.target.value; updateBoard(); }
  if (event.target.closest('#post-form')) updateTerms();
});
document.addEventListener('change', event => {
  if (event.target.closest('#post-form')) updateTerms();
  if (event.target.closest('#payment-offer-form')) updateOfferPreview();
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['post-form', 'support-form', 'offer-interest-form', 'payment-offer-form'].includes(form.id)) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  if (form.id === 'post-form') {
    const type = values.get('type');
    const purpose = values.get('purpose');
    if (!Object.hasOwn(purposes, purpose)) { notify('Choose one of the preset demo purposes.'); return; }
    const loan = getLoan(values.get('loanId'));
    const shareCode = crypto.randomUUID();
    const payment = type === 'payment';
    const card = { id: `request-${shareCode}`, shareCode, type, purpose, audience: isOffer({ type }) ? 'community' : values.get('audience'), amount: payment && loan ? loan.due : Number(values.get('amount')), months: ['loan', 'offer'].includes(type) ? Number(values.get('months')) : 0, loanId: payment ? loan?.id : undefined, title: String(values.get('title') || '').trim() || (payment ? `Help ${loan?.name} with an F2F payment.` : type === 'offer' ? 'An interest-free boost for a neighbor.' : type === 'payment-offer' ? 'I can help with an F2F payment.' : purposes[purpose].title), story: String(values.get('story') || '').trim() || (payment ? 'A fictional gift toward a specific existing F2F installment.' : type === 'offer' ? 'A fictional interest-free loan offer. Principal is repayable.' : type === 'payment-offer' ? 'An offer of non-repayable help toward an existing fictional F2F loan payment.' : purposes[purpose].story), name: 'You (demo)', initials: 'YO', funded: 0, color: 'sky' };
    if (!validPost(card) || (payment && paymentStatus(loan).remaining <= 0)) { notify('Check the request details and choose an installment that still needs help. Amounts must be whole dollars from $25 to $5,000.'); return; }
    state.requests.unshift(card);
    view = card.audience === 'direct' ? 'mine' : 'community';
    filter = 'all';
    search = '';
    const saved = enter();
    if (card.audience === 'direct') {
      previewShare(card.id);
      if (!saved) $('#share-feedback').textContent = 'Device storage is unavailable, so your local request lasts only for this visit. The link still opens an independent fictional copy.';
    } else if (saved) notify('Posted to your local demo community only. Nothing was published to a live board.');
    return;
  }
  const card = findCard(form.dataset.id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  if (form.id === 'offer-interest-form' && card.type === 'offer') {
    record(`Responded to demo loan offer from ${card.name || 'a member'}`, 0);
    finishSupport();
    return;
  }
  const amount = Number(values.get('amount'));
  const loan = form.id === 'payment-offer-form' ? getLoan(values.get('loanId')) : card.type === 'payment' ? getLoan(card.loanId) : null;
  const remaining = loan ? paymentStatus(loan).remaining : card.amount - fundedAmount(card);
  const offerRemaining = card.type === 'payment-offer' ? card.amount - (state.contributions[card.id] || 0) : Infinity;
  if (!Number.isInteger(amount) || amount < 1 || amount > remaining || amount > offerRemaining || (form.id === 'payment-offer-form' && (!loan || card.type !== 'payment-offer'))) { notify('Choose a whole-dollar amount within the remaining fictional need and any offer limit.'); return; }
  if (loan) {
    state.payments[loan.id] = (state.payments[loan.id] || 0) + amount;
    if (card.type === 'payment-offer') state.contributions[card.id] = (state.contributions[card.id] || 0) + amount;
    record(`Simulated payment help to ${loan.name} · ${loan.id}`, amount);
  } else {
    if (card.type !== 'loan') { notify('This offer cannot be funded as a request. Use its response option.'); return; }
    state.contributions[card.id] = (state.contributions[card.id] || 0) + amount;
    record(`Simulated loan support · ${card.title}`, amount);
  }
  finishSupport();
});
window.addEventListener('hashchange', () => { render(); if (location.hash === '#app' || location.hash === '#home' || parseSharedRequest()) window.scrollTo({ top: 0, behavior: 'instant' }); });
function connectionStatus() { $('#connection').textContent = navigator.onLine ? 'Demo activity stays on this device. Shared links do not sync.' : 'Offline demo · local interactions work. External sharing apps need a connection.'; }
window.addEventListener('online', connectionStatus);
window.addEventListener('offline', connectionStatus);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install').hidden = false; });
$('#install').addEventListener('click', async () => { if (installPrompt) { await installPrompt.prompt(); installPrompt = null; $('#install').hidden = true; } });
window.addEventListener('appinstalled', () => { installPrompt = null; $('#install').hidden = true; });
if ('serviceWorker' in navigator && ['https:', 'http:'].includes(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => notify('Offline setup failed. The demo still works online; reload to retry.'));
render();
connectionStatus();
if (storageWarning) notify(storageWarning);
