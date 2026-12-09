const $ = selector => document.querySelector(selector);
const STORAGE = 'f2f-demo-v2';
const money = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const purposes = {
  work: { label: 'Work & transport', title: 'A little help getting to work.', story: 'A fictional interest-free request for transport or work essentials.' },
  learning: { label: 'Learning & growing', title: 'Tools for the next chapter.', story: 'A fictional interest-free request for learning tools and a new beginning.' },
  essentials: { label: 'Everyday essentials', title: 'A little breathing room.', story: 'A fictional interest-free request for everyday essentials.' },
  fresh: { label: 'A fresh start', title: 'A boost for what comes next.', story: 'A fictional interest-free request to help with a fresh start.' },
  teachers: { label: 'Teachers & classrooms', title: 'A little support for the classroom.', story: 'A fictional request for classroom supplies or teaching essentials.' },
  college: { label: 'College expenses', title: 'Keep the next chapter on track.', story: 'A fictional request for college books, supplies, or other study expenses.' },
  medical: { label: 'Medical expenses', title: 'Some breathing room for a medical expense.', story: 'A fictional request around a medical expense. No health or treatment details are collected.' },
  emergency: { label: 'Emergencies', title: 'A hand when the unexpected happens.', story: 'A fictional request for an unexpected expense or emergency.' },
  housing: { label: 'Housing & bills', title: 'Help keep the essentials covered.', story: 'A fictional request for housing or household bills.' }
};
const supportGroups = { everyone: 'Everyone', military: 'Military community', responders: 'First responders', teachers: 'Teachers' };
const serviceGroups = ['military', 'responders'];
const loans = [
  { id: 'F2F-1042', name: 'Anonymous member #022', title: 'Work commute loan', principal: 1200, balance: 750, due: 150, paid: 50, installment: 'Installment 4 of 8' },
  { id: 'F2F-1051', name: 'Anonymous member #075', title: 'Everyday essentials loan', principal: 600, balance: 425, due: 100, paid: 25, installment: 'Installment 3 of 6' },
  { id: 'F2F-1080', name: 'Your demo profile', title: 'Learning tools loan', principal: 600, balance: 400, due: 100, paid: 20, installment: 'Installment 3 of 6' }
];
const seed = [
  { id: 'morgan', shareCode: 'seed-014', purpose: 'work', title: 'A reliable ride. A fresh start.', story: 'An interest-free demo loan for a car repair, so an anonymous community member can get to work.', amount: 800, funded: 550, months: 8, type: 'loan', color: 'sky', claim: 'military', identityStatus: 'simulated' },
  { id: 'jules', shareCode: 'seed-022', purpose: 'emergency', title: 'Take a payment off their plate.', story: 'Help an anonymous member’s next payment on an existing fictional F2F loan. This is a gift, not another loan.', amount: 150, months: 0, type: 'payment', loanId: 'F2F-1042', color: 'mint', claim: 'responders', identityStatus: 'simulated' },
  { id: 'open-offer', purpose: 'fresh', title: 'A small boost, without the interest.', story: 'An anonymous helper is offering an interest-free demo loan focused on the military community. Principal would be repayable.', amount: 1000, months: 10, type: 'offer', color: 'sky', targetGroup: 'military' },
  { id: 'sam', shareCode: 'seed-063', purpose: 'college', title: 'Books for the next chapter.', story: 'An interest-free demo loan for textbooks and supplies to help an anonymous student continue college.', amount: 600, funded: 200, months: 6, type: 'loan', color: 'mint' },
  { id: 'alex', shareCode: 'seed-075', purpose: 'medical', title: 'A little room for an unexpected expense.', story: 'An anonymous member has a fictional medical expense and could use help with an existing F2F installment. No health details are shared.', amount: 100, months: 0, type: 'payment', loanId: 'F2F-1051', color: 'ice' },
  { id: 'payment-offer', purpose: 'emergency', title: 'I can help with an F2F payment.', story: 'An anonymous helper is offering up to $100 of fictional payment help, focused on first responders.', amount: 100, months: 0, type: 'payment-offer', color: 'mint', targetGroup: 'responders' },
  { id: 'classroom', shareCode: 'seed-091', purpose: 'teachers', title: 'A little more for the classroom.', story: 'A fictional teacher needs classroom supplies. Explore a clear interest-free loan rather than a gift.', amount: 450, funded: 180, months: 6, type: 'loan', color: 'ice' },
  { id: 'teacher-offer', purpose: 'teachers', title: 'A boost for the people who teach.', story: 'An anonymous helper is offering a fictional interest-free loan focused on teachers and classroom needs.', amount: 750, months: 6, type: 'offer', color: 'sky', targetGroup: 'teachers' },
  { id: 'storm-help', shareCode: 'seed-097', purpose: 'emergency', title: 'When an unexpected repair can’t wait.', story: 'A fictional emergency repair request from an anonymous community member. A clear plan to repay, at 0% interest.', amount: 650, funded: 200, months: 6, type: 'loan', color: 'mint' },
  { id: 'bicycle-repair', memberNumber: '101', shareCode: 'seed-101', purpose: 'work', title: 'Two wheels. One dependable commute.', story: 'A fictional bicycle repair and safety-kit request for a reliable work commute. A small loan with a clear repayment plan.', amount: 275, funded: 100, months: 4, type: 'loan', color: 'mint' },
  { id: 'trade-tools', memberNumber: '102', shareCode: 'seed-102', purpose: 'work', title: 'The right tools for a new trade.', story: 'An anonymous demo member is planning a starter toolkit for a new role. Support is repayable, with no interest.', amount: 1200, funded: 450, months: 12, type: 'loan', color: 'ice' },
  { id: 'teacher-laptop', memberNumber: '103', shareCode: 'seed-103', purpose: 'teachers', title: 'A laptop that can keep up with lesson plans.', story: 'A fictional classroom technology request. Explore helping a teacher replace an unreliable laptop through an interest-free loan.', amount: 950, funded: 400, months: 10, type: 'loan', color: 'sky' },
  { id: 'classroom-storage', memberNumber: '104', shareCode: 'seed-104', purpose: 'teachers', title: 'A more organized start to the school day.', story: 'A demo request for classroom storage and reusable supplies. A modest amount, spread over five repayments.', amount: 325, funded: 100, months: 5, type: 'loan', color: 'mint' },
  { id: 'campus-laptop', memberNumber: '105', shareCode: 'seed-105', purpose: 'college', title: 'A dependable laptop for the semester.', story: 'A fictional college equipment request from an anonymous student. Help close the remaining gap with a repayable loan.', amount: 1100, funded: 625, months: 12, type: 'loan', color: 'ice' },
  { id: 'tuition-gap', memberNumber: '106', shareCode: 'seed-106', purpose: 'college', title: 'Close a gap. Keep a semester on track.', story: 'This invented college-expense request demonstrates a larger interest-free loan with twenty monthly repayments.', amount: 2500, funded: 1300, months: 20, type: 'loan', color: 'sky' },
  { id: 'medical-travel', memberNumber: '109', shareCode: 'seed-109', purpose: 'medical', title: 'Room in the budget for an extra journey.', story: 'A fictional request for travel around a medical expense. No condition, treatment, or personal health information is shared.', amount: 700, funded: 225, months: 7, type: 'loan', color: 'mint' },
  { id: 'clinic-bridge', memberNumber: '110', shareCode: 'seed-110', purpose: 'medical', title: 'A little breathing room for an unexpected bill.', story: 'An invented first-responder persona is exploring a short interest-free loan around a medical expense. No health details are collected.', amount: 400, funded: 150, months: 4, type: 'loan', color: 'ice', claim: 'responders', identityStatus: 'simulated' },
  { id: 'urgent-appliance', memberNumber: '111', shareCode: 'seed-111', purpose: 'emergency', title: 'An everyday essential stopped working.', story: 'A fictional emergency appliance repair. A community loan could spread the cost over five repayments, without interest.', amount: 575, funded: 300, months: 5, type: 'loan', color: 'sky' },
  { id: 'home-repair', memberNumber: '112', shareCode: 'seed-112', purpose: 'housing', title: 'A small repair before it becomes a bigger one.', story: 'An anonymous demo member is planning an essential home repair. This is a repayable loan request, not a gift.', amount: 1800, funded: 700, months: 18, type: 'loan', color: 'mint' },
  { id: 'utility-bridge', memberNumber: '113', shareCode: 'seed-113', purpose: 'housing', title: 'Keep the household essentials covered.', story: 'A fictional short-term bridge for a utility bill. Three repayments, clear principal, and no demo interest or fees.', amount: 300, funded: 75, months: 3, type: 'loan', color: 'ice' },
  { id: 'grocery-bridge', memberNumber: '114', shareCode: 'seed-114', purpose: 'essentials', title: 'A little space between everyday bills.', story: 'An invented request for groceries and household essentials. Explore a smaller community loan with three repayments.', amount: 225, funded: 100, months: 3, type: 'loan', color: 'sky' },
  { id: 'new-role', memberNumber: '115', shareCode: 'seed-115', purpose: 'fresh', title: 'A fresh start with a practical plan.', story: 'A fictional military-community persona is planning moving essentials for a new chapter. The profile review is simulated, never genuine verification.', amount: 1500, funded: 500, months: 15, type: 'loan', color: 'mint', claim: 'military', identityStatus: 'simulated' },
  { id: 'certification', memberNumber: '116', shareCode: 'seed-116', purpose: 'learning', title: 'One certification closer to the next chapter.', story: 'A fictional learning request for a course and exam materials. A clear interest-free loan, repaid over nine months.', amount: 900, funded: 350, months: 9, type: 'loan', color: 'ice' },
  { id: 'training-kit', memberNumber: '117', shareCode: 'seed-117', purpose: 'learning', title: 'Practical supplies for a new skill.', story: 'An anonymous demo member is assembling a training kit. Help fund an invented five-month loan with no interest.', amount: 375, funded: 125, months: 5, type: 'loan', color: 'sky' },
  { id: 'work-tools-offer', memberNumber: '118', purpose: 'work', title: 'Ready to help someone get to work.', story: 'An anonymous demo helper offers a repayable interest-free loan for work tools or transport. No commitment is created.', amount: 1500, months: 12, type: 'offer', color: 'mint' },
  { id: 'commute-offer', memberNumber: '119', purpose: 'work', title: 'A steadier commute for someone who served.', story: 'A fictional loan offer focused on military-community transport needs. Support focus does not establish eligibility.', amount: 500, months: 5, type: 'offer', color: 'ice', targetGroup: 'military' },
  { id: 'college-offer', memberNumber: '120', purpose: 'college', title: 'Invest in a semester, not an interest rate.', story: 'A fictional helper offers an interest-free college-expense loan. The principal would be repaid over twenty months.', amount: 2000, months: 20, type: 'offer', color: 'sky' },
  { id: 'books-offer', memberNumber: '121', purpose: 'college', title: 'A smaller boost for books and supplies.', story: 'An anonymous demo helper has a modest interest-free loan offer for college books. Explore responding before agreeing any terms.', amount: 350, months: 5, type: 'offer', color: 'mint' },
  { id: 'classroom-offer', memberNumber: '122', purpose: 'teachers', title: 'Let good classroom ideas take shape.', story: 'A fictional loan offer focused on teachers and classroom resources. Repayable principal, with no interest or real funds.', amount: 1200, months: 12, type: 'offer', color: 'ice', targetGroup: 'teachers' },
  { id: 'medical-offer', memberNumber: '123', purpose: 'medical', title: 'Some breathing room when plans change.', story: 'A demo helper offers an interest-free loan around medical expenses. No personal health information is requested or shared.', amount: 1000, months: 10, type: 'offer', color: 'sky' },
  { id: 'emergency-offer', memberNumber: '124', purpose: 'emergency', title: 'A practical hand for a first responder.', story: 'A fictional emergency-expense loan offer focused on first responders. This is a preference, not verified eligibility.', amount: 500, months: 5, type: 'offer', color: 'mint', targetGroup: 'responders' },
  { id: 'housing-offer', memberNumber: '125', purpose: 'housing', title: 'A bigger plan for the place called home.', story: 'An anonymous demo helper offers a larger interest-free loan for essential housing costs, with twenty-four repayments.', amount: 3000, months: 24, type: 'offer', color: 'ice' },
  { id: 'essentials-offer', memberNumber: '126', purpose: 'essentials', title: 'Small amounts can make room to breathe.', story: 'A fictional $250 loan offer for everyday essentials. A simple five-month repayment plan and zero interest.', amount: 250, months: 5, type: 'offer', color: 'sky' },
  { id: 'restart-offer', memberNumber: '127', purpose: 'fresh', title: 'Back a fresh start with a longer runway.', story: 'A fictional larger loan offer focused on military-community fresh starts. No credit decision or real commitment occurs.', amount: 5000, months: 24, type: 'offer', color: 'mint', targetGroup: 'military' },
  { id: 'learning-offer', memberNumber: '128', purpose: 'learning', title: 'Make room for someone to learn.', story: 'An anonymous helper offers a fictional interest-free loan for courses, tools, or learning materials.', amount: 800, months: 8, type: 'offer', color: 'ice' },
  { id: 'installment-circle', memberNumber: '129', purpose: 'housing', title: 'I can lighten an existing loan payment.', story: 'An anonymous demo helper offers non-repayable support toward a specific F2F installment. Choose a demo loan when responding.', amount: 200, months: 0, type: 'payment-offer', color: 'sky' }
];
const isOffer = card => ['offer', 'payment-offer'].includes(card.type);
const isRepayable = card => ['loan', 'offer'].includes(card.type);
const profileLabels = { member: 'Anonymous member #108', neighbor: 'Anonymous neighbor #108', helper: 'Anonymous helper #108' };
const profileIntents = { both: 'Ask for help & offer a hand', ask: 'Explore a little support', help: 'Find ways to help' };
const profileBios = { community: 'A little structure. A lot of heart. Exploring how a community can help each other move forward.', plans: 'Clear plans, thoughtful questions, and small steps toward a stronger community.', forward: 'Looking for practical ways to offer a hand and keep good things moving forward.' };
const freshProfile = () => ({ alias: 'member', color: 'sky', intent: 'both', bio: 'community', focus: 'everyone', interests: ['teachers', 'college', 'essentials'] });
function validProfile(profile) {
  return profile && typeof profile === 'object' && !Array.isArray(profile)
    && Object.keys(profile).every(key => ['alias', 'color', 'intent', 'bio', 'focus', 'interests'].includes(key))
    && Object.hasOwn(profileLabels, profile.alias) && ['sky', 'mint', 'ice'].includes(profile.color)
    && Object.hasOwn(profileIntents, profile.intent) && Object.hasOwn(profileBios, profile.bio)
    && Object.hasOwn(supportGroups, profile.focus) && Array.isArray(profile.interests)
    && profile.interests.length <= Object.keys(purposes).length && new Set(profile.interests).size === profile.interests.length
    && profile.interests.every(key => Object.hasOwn(purposes, key));
}
const freshState = () => ({ session: false, requests: [], contributions: {}, payments: {}, activity: [], comments: {}, chats: {}, demoIdentities: {}, profile: freshProfile() });
const getLoan = id => loans.find(loan => loan.id === id);
const memberNumbers = { morgan: '014', jules: '022', 'open-offer': '041', sam: '063', alex: '075', 'payment-offer': '088', classroom: '091', 'teacher-offer': '095', 'storm-help': '097' };
function memberLabel(card) {
  if (state.requests.some(item => item.id === card.id)) return `${profileLabels[state.profile.alias]} (you)`;
  return `Anonymous ${isOffer(card) ? 'helper' : 'member'} #${memberNumbers[card.id] || card.memberNumber || '100'}`;
}
function anonymizeLegacyText(text) {
  const labels = { Morgan: '#014', Jules: '#022', Taylor: '#041', Sam: '#063', Alex: '#075', Casey: '#088' };
  return text.replace(/\b(Morgan|Jules|Taylor|Sam|Alex|Casey)\b/g, name => `anonymous member ${labels[name]}`);
}
function validMessage(item) { return item && typeof item.body === 'string' && item.body.trim().length > 0 && item.body.length <= 280 && typeof item.at === 'string' && item.at.length <= 80; }
function validPost(card) {
  return card && typeof card.id === 'string' && /^request-[a-zA-Z0-9-]{1,48}$/.test(card.id)
    && typeof card.shareCode === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(card.shareCode)
    && ['loan', 'payment', 'offer', 'payment-offer'].includes(card.type) && Object.hasOwn(purposes, card.purpose)
    && ['direct', 'community'].includes(card.audience) && !(card.audience === 'direct' && isOffer(card))
    && typeof card.title === 'string' && card.title.length <= 70 && typeof card.story === 'string' && card.story.length <= 350
    && Number.isInteger(card.amount) && card.amount >= 25 && card.amount <= 5000
    && Number.isInteger(card.months) && (isRepayable(card) ? card.months >= 1 && card.months <= 24 : card.months === 0)
    && Object.hasOwn(supportGroups, card.targetGroup) && ['none', ...serviceGroups].includes(card.claim)
    && (card.claim === 'none' || card.identityStatus === 'simulated')
    && (card.type !== 'payment' || (getLoan(card.loanId) && card.amount === getLoan(card.loanId).due));
}
let state = freshState();
let storageWarning = '';
try {
  const raw = localStorage.getItem(STORAGE);
  const saved = raw ? JSON.parse(raw) : null;
  if (saved && Array.isArray(saved.requests) && Array.isArray(saved.activity) && saved.contributions && saved.payments) {
    state.session = saved.session === true;
    state.requests = saved.requests.map(item => item && ({ ...item, targetGroup: item.targetGroup ?? 'everyone', claim: item.claim ?? 'none', title: typeof item.title === 'string' ? anonymizeLegacyText(item.title) : item.title, story: typeof item.story === 'string' ? anonymizeLegacyText(item.story) : item.story })).filter(validPost);
    state.activity = saved.activity.filter(item => item && typeof item.title === 'string' && item.title.length <= 200 && Number.isInteger(item.amount) && item.amount >= 0 && typeof item.date === 'string').map(item => ({ ...item, title: anonymizeLegacyText(item.title) }));
    state.contributions = Object.fromEntries(Object.entries(saved.contributions).filter(([id, amount]) => /^[a-zA-Z0-9-]{1,60}$/.test(id) && Number.isInteger(amount) && amount >= 0 && amount <= 5000));
    state.payments = Object.fromEntries(loans.map(loan => [loan.id, Number.isInteger(saved.payments[loan.id]) && saved.payments[loan.id] >= 0 && saved.payments[loan.id] <= loan.due - loan.paid ? saved.payments[loan.id] : 0]));
    const validThreadId = id => /^[a-zA-Z0-9-]{1,60}$/.test(id);
    state.comments = Object.fromEntries(Object.entries(saved.comments || {}).filter(([id, items]) => validThreadId(id) && Array.isArray(items)).map(([id, items]) => [id, items.filter(validMessage)]));
    state.chats = Object.fromEntries(Object.entries(saved.chats || {}).filter(([id, chat]) => validThreadId(id) && chat && ['requested', 'open'].includes(chat.stage) && Array.isArray(chat.messages)).map(([id, chat]) => [id, { stage: chat.stage, messages: chat.messages.filter(item => validMessage(item) && ['you', 'demo'].includes(item.from)) }]));
    state.demoIdentities = Object.fromEntries(serviceGroups.filter(group => ['pending', 'simulated'].includes(saved.demoIdentities?.[group])).map(group => [group, saved.demoIdentities[group]]));
    if (saved.profile !== undefined) {
      if (validProfile(saved.profile)) state.profile = saved.profile;
      else storageWarning = 'Saved demo profile settings were invalid. The neutral fictional profile has been restored.';
    }
    if (state.requests.length !== saved.requests.length || state.activity.length !== saved.activity.length) storageWarning = 'Some saved demo entries were invalid and were not loaded.';
  } else if (saved) storageWarning = 'Saved demo data could not be read. A fresh sandbox has been opened.';
  else if (localStorage.getItem('f2f-demo-v1')) storageWarning = 'This revised demo starts a new sandbox. Earlier prototype activity is not carried over; no real records are affected.';
} catch {
  storageWarning = 'Device storage is unavailable or unreadable. Changes will last only for this visit.';
}
let filter = 'all';
let search = '';
let categoryFilter = 'all';
let groupFilter = 'all';
let supportFilter = 'all';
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
function enter(destination = 'app') {
  state.session = true;
  const saved = persist();
  closeDialog();
  if (location.hash === `#${destination}`) render();
  else location.hash = destination;
  return saved;
}
function loanSnapshot(loan) {
  const status = paymentStatus(loan);
  return `<div class="loan-snapshot"><div><span class="eyebrow">EXISTING DEMO LOAN · ${loan.id}</span><strong>${escapeHtml(loan.name)} · ${loan.title}</strong><small>${loan.installment} · 0% interest</small></div><div class="loan-numbers"><span><strong>${money(status.covered)} / ${money(loan.due)}</strong> installment covered</span><span><strong>${money(status.remaining)}</strong> left on this installment</span><span><strong>${money(status.balance)}</strong> demo principal remaining</span></div><progress value="${status.covered}" max="${loan.due}" aria-label="Installment covered for ${loan.id}"></progress></div>`;
}
function labelFor(card) {
  return { loan: 'Request · interest-free loan', payment: 'Request · help an F2F payment', offer: 'Offer · interest-free loan', 'payment-offer': 'Offer · help an F2F payment' }[card.type];
}
function communityTags(card) {
  return `<div class="community-tags"><span>${purposes[card.purpose].label}</span>${card.targetGroup && card.targetGroup !== 'everyone' ? `<span class="focus-tag">Support focus: ${supportGroups[card.targetGroup]}</span>` : ''}${serviceGroups.includes(card.claim) ? `<span class="identity-tag">${supportGroups[card.claim]} · fictional profile</span><span class="not-verified">Simulated review · Not verified</span>` : ''}</div>`;
}
function cardHtml(card) {
  const funded = fundedAmount(card);
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  return `<article class="community-card"><div class="card-art ${escapeHtml(card.color || 'sky')}"><span class="art-caption">${isOffer(card) ? 'OFFERING A HAND' : 'ASKING FOR A HAND'}</span><div class="abstract-orbit"><span>${isOffer(card) ? '↗' : '＋'}</span></div><span class="card-art-symbol" aria-hidden="true">${isOffer(card) ? '⇄' : '↗'}</span><span class="fictional">${card.audience ? 'Your device-local post' : 'Fictional story'}</span></div>
    <div class="card-content"><span class="eyebrow">${labelFor(card)}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.story)}</p><div class="card-person"><span class="mini-avatar ${escapeHtml(card.color || 'sky')}" aria-hidden="true">●</span><span>${memberLabel(card)}<small>${card.audience === 'direct' ? 'Friends & family link · forwardable' : 'Names hidden in this demo · not real anonymity'}</small></span></div>${communityTags(card)}
    ${card.type === 'payment' ? `<div class="loan-reference">${card.loanId} · ${getLoan(card.loanId).installment}</div>` : ''}
    ${isOffer(card) ? `<div class="offer-amount">${money(available)} <span>available in this simulation</span></div>` : `<div class="progress-label"><strong>${money(funded)} <span>of ${money(card.amount)}</span></strong><span>${Math.round(funded / card.amount * 100)}%</span></div><progress value="${funded}" max="${card.amount}" aria-label="Demo support for ${escapeHtml(card.title)}"></progress>`}
    <div class="card-bottom"><span>${isRepayable(card) ? `${card.months} months · repayable` : 'Payment help · not repayable'}</span><button class="text-button" data-action="detail" data-id="${escapeHtml(card.id)}">${isOffer(card) ? 'Respond to offer' : 'View request'} ↗</button></div><div class="card-connections"><button class="text-button" data-action="chat" data-id="${escapeHtml(card.id)}">Conversation · demo</button><button class="text-button" data-action="detail" data-id="${escapeHtml(card.id)}">Comments (${1 + (state.comments[card.id]?.length || 0)})</button></div>${!isOffer(card) ? `<button class="card-share" data-action="share" data-id="${escapeHtml(card.id)}">Share demo request ↗</button>` : ''}</div></article>`;
}
function serviceSection() {
  return `<section class="service-section page-width" id="service"><div><div class="eyebrow">A DEDICATED PLACE TO CONNECT</div><h2>Military & first responders</h2><p>Explore fictional requests and offers focused on these communities. Support focus is not eligibility: every profile and review here is a simulation, never genuine verification.</p></div><div class="service-options"><button data-action="discover" data-group="military"><span>↗</span><strong>Military community</strong><small>See who is asking and offering.</small></button><button data-action="discover" data-group="responders"><span>＋</span><strong>First responders</strong><small>Find a need or offer a hand.</small></button></div><small>No service records, credentials, or ID uploads. Fictional profile claims require a simulated review step before posting.</small></section>`;
}
function landing() {
  return `<section class="hero page-width"><div class="hero-copy"><div class="eyebrow"><span class="status-dot"></span> PERSONAL LENDING. COMMUNITY HEART.</div><h1>Your people.<br>Your community.<br>Your way <em>forward.</em></h1><p>The clarity of a loan. The care of a community. Find anonymous demo requests and offers, ask friends or family, or help with an existing F2F payment.</p><div class="hero-actions"><button class="button" data-action="browse">Search the community <span>↗</span></button><button class="text-button" data-action="request">Ask friends or family →</button></div><div class="hero-footnote"><div class="avatar-stack"><span>01</span><span>02</span><span>03</span><span>04</span></div><span>Interest-free loans. Payment support.<br><strong>Different ways to show up for each other.</strong></span></div></div>
    <div class="hero-visual"><img class="hero-watermark" src="./assets/f2f-logo.png" alt=""><div class="visual-note">CLEAR PLANS.<br>HUMAN CONNECTIONS.</div><div class="finance-card"><div class="finance-card-header"><img src="./assets/f2f-logo.png" alt="" width="34" height="34"><span>A NEXT STEP, TOGETHER</span><span class="demo-pill">DEMO</span></div><span class="eyebrow">ANONYMOUS MEMBER #014 · FICTIONAL REQUEST</span><h3>Back on the road.<br>On to better things.</h3><div class="finance-amount">$550 <span>of $800</span></div><progress value="550" max="800" aria-label="Fictional loan 69 percent supported"></progress><div class="finance-terms"><span>0% interest</span><span>8 monthly repayments</span></div><div class="finance-people"><span>↗</span> A clear request. A plan to repay.</div></div><div class="floating-note"><span class="note-icon">✓</span><div>A payment, a little lighter.<small>$25 toward member #075’s F2F installment · demo gift</small></div></div><div class="visual-label"><span>f2f</span> REAL POSSIBILITY. FICTIONAL DEMO.</div></div></section>
    <section class="belief-bar"><span>More human. More connected.</span><span>↗ <strong>Interest-free loans</strong></span><span>♡ <strong>Help an F2F payment</strong></span><span>⇄ <strong>Your circle + community</strong></span></section>
    <section class="section page-width" id="how"><div class="section-heading"><div><div class="eyebrow">TWO WAYS TO ASK. MANY WAYS TO HELP.</div><h2>Start with your people.<br>Or find a wider circle.</h2></div><p>A clear ask and a clear kind of help.<br>No social integration or contacts needed.</p></div><div class="path-grid">
      <article><span class="path-number">01 / ASK YOUR CIRCLE</span><span class="path-icon">↗</span><h3>People you already know.</h3><p>Create a demo request and choose SMS, email, Facebook, or device sharing. You decide where to send it. Links are forwardable, not private invitations.</p><button class="text-button" data-action="request" data-audience="direct">Create a shareable request →</button></article>
      <article><span class="path-number">02 / ASK THE COMMUNITY</span><span class="path-icon">＋</span><h3>Make room for more kindness.</h3><p>Post a fictional request to the demo board. Explore repayable loans and non-repayable help with a specific existing F2F loan payment.</p><button class="text-button" data-action="request" data-audience="community">Post to the demo community →</button></article>
      <article><span class="path-number">03 / OFFER A HAND</span><span class="path-icon">⇄</span><h3>Put your good intentions to work.</h3><p>Offer an interest-free demo loan or offer to cover part of an F2F payment. Find requests to support, or let a neighbor respond to your offer.</p><button class="text-button" data-action="offer">Post a demo offer →</button></article>
    </div></section>
    <section class="community-section" id="community"><div class="page-width"><div class="section-heading"><div><div class="eyebrow">FIND WHO’S ASKING. FIND WHO’S OFFERING.</div><h2>A community around everyday needs.</h2></div><button class="text-button" data-action="browse">Search all demo posts ↗</button></div><form class="public-search" id="public-search"><label for="public-query">What kind of help are you looking for?</label><div><input id="public-query" name="query" type="search" maxlength="80" placeholder="Try college, medical, classroom, or car repair"><button class="button" type="submit">Search community ↗</button></div></form><div class="discovery-chips">${['teachers', 'college', 'medical', 'emergency'].map(key => `<button data-action="discover" data-category="${key}">${purposes[key].label} ↗</button>`).join('')}</div><p class="section-intro">Names are hidden behind neutral demo labels. Explore comments and conversation requests — all interactions stay on this device and are never delivered.</p><div class="card-grid">${seed.slice(0, 3).map(cardHtml).join('')}</div></div></section>
    ${serviceSection()}
    <section class="about-section page-width" id="about"><div class="eyebrow">A LITTLE STRUCTURE. A LOT OF HEART.</div><h2>Borrow with a plan.<br>Help with <em>a purpose.</em></h2><p>An interest-free loan is repayable. Helping with someone’s F2F payment is a non-repayable contribution toward their existing loan installment — not a new debt. F2F brings both ideas into one people-powered concept.</p><button class="button light" data-action="login">Step inside the demo ↗</button><img class="about-mark" src="./assets/f2f-logo.png" alt=""></section>
    <section class="demo-disclosure page-width"><strong>A little clarity before you explore.</strong><p>F2F is a concept, not a bank or live lending service. No real accounts, credit offers, money transfers, loan commitments, or friend/contact access. Activity is simulated and device-local. Shared links open independent demo copies, not synchronized fundraisers.</p></section>`;
}
function ledgerView() {
  return `<div class="board-heading"><div><div class="eyebrow">CLARITY FOR EVERY INSTALLMENT</div><h2>F2F loan payments</h2></div><span class="local-label">All balances are fictional</span></div><p class="section-intro">Payment help is a gift toward an existing loan, not another loan. Simulate a contribution and watch the installment and principal change on this device.</p><div class="ledger-grid">${loans.map(loan => `<article class="ledger-card">${loanSnapshot(loan)}<button class="button secondary wide" data-action="help-payment" data-loan="${loan.id}" ${paymentStatus(loan).remaining === 0 ? 'disabled' : ''}>${paymentStatus(loan).remaining === 0 ? 'Demo installment covered' : 'Help this payment ↗'}</button></article>`).join('')}</div>`;
}
function discoveryControls() {
  const service = view === 'service';
  return `${service ? '<div class="service-intro"><span class="eyebrow">MILITARY & FIRST RESPONDERS</span><h2>Support the people who serve.</h2><p>Browse fictional affiliations and support-focused offers. Every review is simulated; no member is genuinely verified or determined eligible.</p></div>' : ''}
    <div class="board-heading"><div><div class="eyebrow">${view === 'mine' ? 'YOUR DEVICE-LOCAL SANDBOX' : 'ASK FOR A HAND. OFFER ONE BACK.'}</div><h2>${view === 'mine' ? 'My requests & offers' : service ? 'Service community board' : 'Search the community'}</h2></div><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" maxlength="80" placeholder="Search needs & offers" aria-label="Search community needs and offers" value="${escapeHtml(search)}"></label></div>
    <p class="search-help">Start with a need such as “college” or “medical.” Choose who is asking or offering, then narrow by category, support focus, and kind of help.</p>
    <div class="filters" role="group" aria-label="Who is asking or offering">${[['all', 'All posts'], ['requests', 'People asking'], ['offers', 'People offering']].map(([key, label]) => `<button data-action="filter" data-filter="${key}" class="${filter === key ? 'active' : ''}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div>
    <div class="discovery-filters"><label>Reason for help<select id="category-filter"><option value="all">All categories</option>${Object.entries(purposes).map(([key, item]) => `<option value="${key}" ${categoryFilter === key ? 'selected' : ''}>${item.label}</option>`).join('')}</select></label>
    <label>Community / support focus<select id="group-filter"><option value="${service ? 'service' : 'all'}">${service ? 'Military + first responders' : 'All communities'}</option>${Object.entries(supportGroups).filter(([key]) => key !== 'everyone' && (!service || key !== 'teachers')).map(([key, label]) => `<option value="${key}" ${groupFilter === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <label>Kind of help<select id="support-filter"><option value="all">Loans + payment help</option><option value="loan" ${supportFilter === 'loan' ? 'selected' : ''}>Interest-free loans</option><option value="payment" ${supportFilter === 'payment' ? 'selected' : ''}>Help an F2F payment</option></select></label></div>
    <div class="results-bar"><p id="results-summary" role="status" aria-live="polite"></p><button class="text-button" data-action="clear-filters">Clear filters</button></div><div id="board" class="card-grid"></div>`;
}
function profileView() {
  const profile = state.profile;
  const ownLoan = getLoan('F2F-1080');
  const payment = paymentStatus(ownLoan);
  const support = state.activity.reduce((sum, item) => sum + item.amount, 0);
  const conversations = Object.values(state.chats).filter(chat => chat.stage === 'open').length;
  return `<section class="profile-page" aria-labelledby="profile-title"><div class="profile-cover"><span class="eyebrow">YOUR CORNER OF THE COMMUNITY</span><img src="./assets/f2f-logo.png" alt="" width="90" height="90"><span class="profile-cover-note">A LITTLE STRUCTURE.<br>A LOT OF HEART.</span></div>
    <div class="profile-heading"><div class="profile-avatar ${profile.color}" aria-hidden="true">108</div><div><span class="eyebrow">FICTIONAL DEMO PERSONA · DEVICE-LOCAL</span><h2 id="profile-title">${profileLabels[profile.alias]}</h2><p>${profileIntents[profile.intent]}</p></div><button class="button secondary small" data-action="edit-profile">Edit demo profile ↗</button></div>
    <div class="profile-grid"><div class="profile-main"><article class="profile-panel"><div class="eyebrow">ABOUT THIS DEMO PERSONA</div><h3>Good neighbors. Clear intentions.</h3><p>${profileBios[profile.bio]}</p><div class="profile-facts"><span><small>Community label</small><strong>Anonymous · #108</strong></span><span><small>Support preference</small><strong>${supportGroups[profile.focus]}</strong></span><span><small>Identity status</small><strong>Not verified · demo only</strong></span></div><h4>Causes to explore</h4><div class="discovery-chips">${profile.interests.length ? profile.interests.map(key => `<button data-action="discover" data-category="${key}">${purposes[key].label} ↗</button>`).join('') : '<span class="local-label">Open to exploring every category.</span>'}</div><p class="fine-print">These are fictional support interests, not personal circumstances or eligibility.</p></article>
    <article class="profile-panel profile-ripple"><div class="eyebrow">YOUR LOCAL RIPPLE</div><h3>Small steps, in one place.</h3><div class="profile-metrics"><span><strong>${state.requests.length}</strong><small>Local requests & offers</small></span><span><strong>${money(support)}</strong><small>Simulated support · no funds moved</small></span><span><strong>${conversations}</strong><small>Open local chat simulations</small></span></div><div class="profile-links"><button class="text-button" data-action="view" data-view="mine">My requests & offers ↗</button><button class="text-button" data-action="${profile.focus === 'everyone' ? 'browse' : 'discover'}" data-group="${profile.focus}">Explore my support focus ↗</button></div></article>
    <form class="profile-panel profile-editor" id="profile-form"><div class="eyebrow">MAKE THE DEMO YOUR OWN</div><h3>Edit your fictional profile.</h3><p>Choose preset labels and preferences, not real personal information. Changes stay unencrypted in this browser. No contact details, real identity, photo, documents, or sensitive free text are collected.</p><div class="form-row"><label for="profile-alias">Anonymous display label<select id="profile-alias" name="alias">${Object.entries(profileLabels).map(([key, label]) => `<option value="${key}" ${profile.alias === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Avatar palette<select name="color">${[['sky', 'F2F blue'], ['mint', 'Community green'], ['ice', 'Soft slate']].map(([key, label]) => `<option value="${key}" ${profile.color === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <label>How this persona would like to take part<select name="intent">${Object.entries(profileIntents).map(([key, label]) => `<option value="${key}" ${profile.intent === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>About this fictional persona<select name="bio">${Object.entries(profileBios).map(([key, label]) => `<option value="${key}" ${profile.bio === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Support focus — a preference, not an affiliation<select name="focus">${Object.entries(supportGroups).map(([key, label]) => `<option value="${key}" ${profile.focus === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <fieldset class="profile-interests"><legend>Causes this persona would like to explore</legend>${Object.entries(purposes).map(([key, item]) => `<label class="checkbox"><input type="checkbox" name="interests" value="${key}" ${profile.interests.includes(key) ? 'checked' : ''}>${item.label}</label>`).join('')}</fieldset><p class="fine-print">An empty selection means open to all categories. These settings never enter shared request links and do not claim a real affiliation.</p><button class="button" type="submit">Save demo profile ↗</button><p class="inline-status" id="profile-status" role="status">Only this fictional persona is editable. This is not a real account.</p></form></div>
    <aside class="profile-sidebar"><article class="profile-panel profile-loan"><span class="eyebrow">A CLEAR PLAN TO REPAY · FICTIONAL</span><h3>Your demo loan</h3><span class="loan-reference">${ownLoan.id} · ${ownLoan.title}</span><div class="profile-balance">${money(payment.balance)}<small>remaining principal in this simulation</small></div><div class="progress-label"><strong>${money(payment.covered)} <span>of ${money(ownLoan.due)} installment covered</span></strong></div><progress value="${payment.covered}" max="${ownLoan.due}" aria-label="Your fictional installment coverage"></progress><p>0% interest. ${money(payment.remaining)} remains on the current installment. No real debt, payments, or lending.</p><button class="button secondary wide" data-action="view" data-view="payments">View demo loan payments ↗</button></article>
    <article class="profile-panel"><span class="eyebrow">CLEAR BOUNDARIES, MORE TRUST</span><h3>Anonymous by design. Demo by definition.</h3><ul class="profile-boundaries"><li>Your selected neutral label appears on local posts and comments.</li><li>No public profile is published. Labels are not authentication or a real anonymity guarantee.</li><li>Shared requests exclude your profile, interests, group preferences, reviews, and conversations.</li><li>Leaving the demo does not erase local state. Use Reset demo to clear it.</li></ul></article>
    <article class="profile-panel"><span class="eyebrow">FICTIONAL GROUP REVIEWS</span><h3>Representation, not verification.</h3>${serviceGroups.map(group => `<div class="profile-review"><strong>${supportGroups[group]}</strong><small>${state.demoIdentities[group] === 'simulated' ? 'Simulated review complete · Not verified' : state.demoIdentities[group] === 'pending' ? 'Simulated review pending · Not verified' : 'No fictional claim selected · Not verified'}</small></div>`).join('')}<p>Try the existing fictional review step when creating a post. No service records or IDs are collected.</p><button class="text-button" data-action="request" data-audience="community">Try a fictional community post ↗</button></article></aside></div></section>`;
}
function appView() {
  const total = state.activity.reduce((sum, item) => sum + item.amount, 0);
  return `<section class="app-shell page-width"><div class="app-topline"><span class="eyebrow"><span class="status-dot"></span> YOUR F2F DEMO</span><div><button class="text-button" data-action="reset">Reset demo</button><button class="text-button" data-action="logout">Leave demo ↗</button></div></div><div class="section-heading"><div><h1 class="app-title">Your people. Your next step.</h1><p>A clear request. A little support. A way forward together.</p></div><div class="app-actions"><button class="button secondary" data-action="offer">Offer help ↗</button><button class="button" data-action="request">Request help +</button></div></div>
    <div class="demo-notice"><span>ⓘ</span><p><strong>A safe space to try the idea.</strong> No accounts, money, or commitments. Community activity is local and simulated; shared links are forwardable demo snapshots, not private or synchronized.</p></div>
    <div class="app-tabs" role="group" aria-label="Demo sections">${[['community', 'Community board'], ['service', 'Military & first responders'], ['mine', 'My requests & offers'], ['payments', 'F2F loan payments'], ['profile', 'My demo profile']].map(([key, label]) => `<button class="${view === key ? 'active' : ''}" aria-pressed="${view === key}" data-action="view" data-view="${key}">${label}</button>`).join('')}</div>
    ${view === 'profile' ? profileView() : view === 'payments' ? ledgerView() : `${view === 'community' ? '<div class="ask-paths"><button data-action="request" data-audience="direct"><span>↗</span><strong>Ask people you know</strong><small>Preview a link. Choose how to share.</small></button><button data-action="request" data-audience="community"><span>＋</span><strong>Ask the community</strong><small>Post to the local, simulated board.</small></button></div>' : ''}
    ${discoveryControls()}`}
    <div class="stats-grid"><div><span>Your simulated support</span><strong>${money(total)}</strong><small>No real funds moved</small></div><div><span>Your local posts & requests</span><strong>${state.requests.length.toString().padStart(2, '0')}</strong><small>No public community backend</small></div><div><span>Interest on demo loans</span><strong>0<span>%</span></strong><small>Loan principal is repayable</small></div></div>
    <section class="activity-section"><div class="section-heading"><div><div class="eyebrow">YOUR LOCAL RIPPLE</div><h2>Demo activity</h2></div><span class="local-label">No transfers · no sync</span></div>${state.activity.length ? `<ul class="activity-list">${state.activity.map(item => `<li><span class="activity-icon">↗</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.date)} · Simulation only</small></div><strong>${money(item.amount)}</strong></li>`).join('')}</ul>` : '<div class="empty-state"><span>↗</span><h3>Your next good thing starts here.</h3><p>Support a fictional request or respond to an offer. Your device-local activity will appear here.</p></div>'}</section></section>`;
}
function matchingCards() {
  const pool = view === 'mine' ? state.requests : cards().filter(card => card.audience !== 'direct');
  const inGroup = (card, group) => card.claim === group || card.targetGroup === group || (group === 'teachers' && card.purpose === 'teachers');
  return pool.filter(card => (filter === 'all' || (filter === 'requests' && !isOffer(card)) || (filter === 'offers' && isOffer(card)))
    && (categoryFilter === 'all' || card.purpose === categoryFilter)
    && (supportFilter === 'all' || (supportFilter === 'loan') === isRepayable(card))
    && (view !== 'service' || serviceGroups.some(group => inGroup(card, group)))
    && (['all', 'service'].includes(groupFilter) || inGroup(card, groupFilter))
    && `${card.title} ${card.story} ${purposes[card.purpose].label} ${supportGroups[card.targetGroup] || ''} ${supportGroups[card.claim] || ''} ${memberLabel(card)}`.toLowerCase().includes(search.trim().toLowerCase()));
}
function updateBoard() {
  const matches = matchingCards();
  const asking = matches.filter(card => !isOffer(card)).length;
  $('#results-summary').textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} · ${asking} asking · ${matches.length - asking} offering · fictional, device-local posts`;
  $('#board').innerHTML = matches.length ? matches.map(cardHtml).join('') : '<div class="empty-state full-width"><h3>No stories here yet.</h3><p>Try a different search or create a fictional request or offer.</p><button class="text-button" data-action="clear-filters">Show all stories →</button></div>';
}
function discussionHtml(card, status = '') {
  const comments = state.comments[card.id] || [];
  return `<div class="discussion-heading"><div><span class="eyebrow">COMMUNITY DISCUSSION · SIMULATION</span><h3>Questions. Encouragement. Connection.</h3></div><button class="button secondary small" data-action="chat" data-id="${escapeHtml(card.id)}">Private chat · demo ↗</button></div><div class="discussion-warning"><strong>Public comments and private-style chat are different.</strong><p>Comments below model a public post. Chat has its own request/accept flow and separate history. Neither is delivered or published; both are unencrypted device-local simulations, not a real anonymity or privacy service.</p></div>
    <h4>Public comments · demo only</h4><div class="comment-list" aria-live="polite"><article class="comment"><strong>Anonymous member #031 <span>Sample, not live</span></strong><p>${isRepayable(card) ? 'Could you explain the repayment schedule before someone offers a hand?' : 'Can a helper contribute to just part of this installment?'}</p></article>${comments.map(item => `<article class="comment"><strong>${profileLabels[state.profile.alias]} (you) <span>Local public-style comment</span></strong><p>${escapeHtml(item.body)}</p><small>${escapeHtml(item.at)} · Not published or delivered</small></article>`).join('')}</div>
    <form id="comment-form" data-id="${escapeHtml(card.id)}"><label for="comment-body">Add an invented public-style comment<textarea id="comment-body" name="body" maxlength="280" rows="2" required placeholder="Encouragement or a question. No names, contact, ID, or sensitive details."></textarea></label><label class="checkbox"><input type="checkbox" required> I understand this models a public comment but stays only in this browser.</label><button class="button secondary" type="submit">Add local demo comment</button><p class="inline-status" id="comment-status" role="status">${escapeHtml(status || 'Nothing here is sent to another person or a live community.')}</p></form>`;
}
function conversationDialog(id) {
  const card = findCard(id);
  if (!card) { notify('Open a valid demo post before starting a conversation.'); return; }
  const chat = state.chats[id];
  const stage = chat?.stage;
  closeDialog();
  showDialog(`<div class="eyebrow">PRIVATE-STYLE CONVERSATION · DEMO ONLY</div><h2 id="dialog-title">Talk through the next step.</h2><p>About “${escapeHtml(card.title)}” · ${memberLabel(card)}. Personal names are hidden in the interface, not authenticated or truly anonymized.</p><div class="discussion-warning"><strong>No real private messaging.</strong><p>No message is sent. This browser stores the simulation unencrypted; someone using the same browser could read it. Chats never appear in the public-style comments or shared links. Use invented text only — no personal, contact, service, medical, or financial details.</p></div>
    <ol class="chat-steps"><li class="${!stage ? 'current' : ''}">Request a conversation</li><li class="${stage === 'requested' ? 'current' : ''}">Simulate acceptance</li><li class="${stage === 'open' ? 'current' : ''}">Try a local conversation</li></ol><p class="chat-stage" role="status">${stage === 'open' ? 'Open in this simulation · no real member or delivery' : stage === 'requested' ? 'Request pending locally · not sent to anyone' : 'No conversation requested'}</p>
    ${!stage ? `<button class="button wide" data-action="request-chat" data-id="${escapeHtml(id)}">Request a demo conversation ↗</button>` : stage === 'requested' ? `<p class="fine-print">In a real product, the other member would decide whether to accept. Here, you control the fictional demonstration.</p><button class="button wide" data-action="accept-chat" data-id="${escapeHtml(id)}">Simulate the other member accepting</button>` : `<div class="chat-messages" aria-live="polite"><article class="chat-message demo"><strong>Automated demo counterpart</strong><p>This is a sample conversation, not a real person. You can try discussing the fictional request here.</p></article>${chat.messages.map(item => `<article class="chat-message ${item.from}"><strong>${item.from === 'you' ? `${profileLabels[state.profile.alias]} (you)` : 'Automated demo reply'}</strong><p>${escapeHtml(item.body)}</p><small>${escapeHtml(item.at)} · Local only, not delivered</small></article>`).join('')}</div><form id="chat-form" data-id="${escapeHtml(id)}"><label for="chat-body">Invented message<textarea id="chat-body" name="body" rows="2" maxlength="280" required placeholder="Try a question. No names or sensitive details."></textarea></label><button class="button wide" type="submit">Add message to local simulation</button><p class="fine-print">Replies are fixed demonstration text, not a person or AI chat service.</p></form>`}`);
}
function identityPanel(group) {
  if (!serviceGroups.includes(group)) return '';
  const stage = state.demoIdentities[group];
  if (stage === 'simulated') return `<div class="identity-panel complete" role="status"><strong>${supportGroups[group]} fictional persona</strong><p>Simulated review complete · <strong>Not verified.</strong> This proves no identity, service, or eligibility.</p></div>`;
  return `<div class="identity-panel"><strong>A fictional affiliation needs a simulated review.</strong><p>Do not identify yourself or upload ID. Choose an invented persona only. This demonstration cannot verify identity, military service, first-responder status, or loan eligibility.</p>${stage === 'pending' ? `<ol><li>Fictional group selected: ${supportGroups[group]}</li><li>No evidence or documents are collected.</li><li>Acknowledge the simulation, then preview the status.</li></ol><label class="checkbox"><input id="identity-consent" type="checkbox"> I am trying a fictional persona, not asserting my actual identity or service.</label><button type="button" class="button secondary" data-action="complete-identity" data-group="${group}">Finish simulated review</button><small>Review pending in this browser only. Nothing has been submitted.</small>` : `<button type="button" class="button secondary" data-action="start-identity" data-group="${group}">Start simulated verification step</button>`}</div>`;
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
  const app = ['#app', '#profile'].includes(location.hash);
  if (location.hash === '#profile') view = 'profile';
  else if (view === 'profile') view = 'community';
  document.title = shared ? 'A shared demo request — F2F' : app ? (view === 'profile' ? 'Your demo profile — F2F' : 'Your F2F demo — Loans & community') : 'F2F — Your people. Your way forward.';
  $('#main').innerHTML = shared ? sharedView(shared) : app ? (state.session ? appView() : '<section class="locked page-width"><img class="login-logo" src="./assets/f2f-logo.png" alt="F2F"><h1>Your community is waiting.</h1><p>Enter the fictional demo. No email, password, or personal information needed.</p><button class="button" data-action="login">Enter demo →</button></section>') : landing();
  if (app && state.session && ['community', 'service', 'mine'].includes(view)) updateBoard();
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
    ${offer ? `<label>Who is this offer focused on?<select name="targetGroup">${Object.entries(supportGroups).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label><p class="fine-print">A support preference, not verified eligibility or a promise to lend.</p>` : '<input type="hidden" name="targetGroup" value="everyone">'}
    <label>Optional fictional profile — not your identity<select name="claim"><option value="none">No affiliation claim</option><option value="military">Fictional military persona</option><option value="responders">Fictional first-responder persona</option></select></label><div id="identity-review"></div><p class="fine-print">Do not enter real service or identity details. Profile claims, reviews, and support focus are local only and never included in shared links.</p>
    <label id="loan-label" hidden>Which existing demo loan payment?<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="post-loan-preview"></div>
    <div class="form-row"><label id="amount-label">Demo amount (USD)<input name="amount" type="number" min="25" max="5000" step="1" value="500" required></label><label id="months-label">Repayment months<select name="months"><option value="3">3 months</option><option value="6" selected>6 months</option><option value="12">12 months</option></select></label></div>
    <details class="local-note"><summary>Add a local-only title or note (optional)</summary><label>Local-only title<input name="title" maxlength="70" placeholder="A fictional title, never included in the share link"></label><label>Local-only note<textarea name="story" maxlength="350" rows="2" placeholder="Invented details only. Do not enter personal or financial information."></textarea></label></details>
    <div class="modal-callout" id="terms-preview"></div><label class="checkbox"><input type="checkbox" required> I understand this is fictional. Nothing is sent, published to a live community, or financially committed.</label><button class="button wide" id="post-submit" type="submit"></button></form>`);
  updateTerms();
  updateIdentityPanel();
}
function updateIdentityPanel() {
  const form = $('#post-form');
  if (form) $('#identity-review').innerHTML = identityPanel(new FormData(form).get('claim'));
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
  $('#loan-label').hidden = !payment;
  $('#amount-label').hidden = payment;
  form.elements.amount.disabled = payment;
  const loan = getLoan(values.get('loanId'));
  $('#post-loan-preview').innerHTML = payment ? loanSnapshot(loan) : '';
  const amount = Number(values.get('amount'));
  const months = Number(form.elements.months.value);
  $('#terms-preview').textContent = repayable ? `0% interest · ${money(amount || 0)} principal over ${months} months (about ${money((amount || 0) / months)}/month; final payment adjusted). No fees in this simulation.` : payment ? `A gift toward ${loan.id}. ${money(paymentStatus(loan).remaining)} remains on the existing installment; no new debt or repayment to the helper.` : 'Offer non-repayable help toward an existing F2F installment. A responder chooses a fictional loan; no money moves.';
  $('#post-submit').textContent = isOffer({ type }) ? 'Post offer to local demo community ↗' : values.get('audience') === 'direct' ? 'Create & preview demo share link ↗' : 'Post request to local demo community ↗';
  const claim = values.get('claim');
  $('#post-submit').disabled = serviceGroups.includes(claim) && state.demoIdentities[claim] !== 'simulated';
}
function detail(id) {
  const card = findCard(id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  closeDialog();
  showDialog(`<div class="eyebrow">${labelFor(card)}</div><h2 id="dialog-title">${escapeHtml(card.title)}</h2><p class="detail-member">${memberLabel(card)} · Names hidden in this demo</p>${communityTags(card)}<p>${escapeHtml(card.story)}</p>${card.type === 'payment' ? loanSnapshot(getLoan(card.loanId)) : `<div class="detail-amount">${money(isOffer(card) ? available : card.amount - fundedAmount(card))}<span>${isOffer(card) ? 'available in this fictional offer' : 'still needed in this fictional request'}</span></div>`}${termsHtml(card)}
    ${card.type === 'offer' ? `<form id="offer-interest-form" data-id="${escapeHtml(card.id)}"><label class="checkbox"><input type="checkbox" required> I understand this records fictional interest, not a loan agreement.</label><button class="button wide" type="submit">Respond to demo loan offer ↗</button></form>` : card.type === 'payment-offer' ? `<form id="payment-offer-form" data-id="${escapeHtml(card.id)}"><label>Apply this fictional help to<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="offer-loan-preview"></div><label>Simulated contribution (USD)<input name="amount" type="number" min="1" max="${available}" step="1" value="${Math.min(25, available)}" required></label><p class="fine-print">Limited by the offer balance and selected installment’s remaining amount.</p><label class="checkbox"><input type="checkbox" required> I understand no transfer, message, or commitment occurs.</label><button class="button wide" type="submit" ${available === 0 ? 'disabled' : ''}>Simulate applying payment help ↗</button></form>` : supportForm(card)}
    ${!isOffer(card) ? `<button class="text-button modal-share" data-action="share" data-id="${escapeHtml(card.id)}">Preview sharing options ↗</button>` : ''}<small class="fine-print">Fictional member. No verified identity or real financial service.</small><section class="discussion" id="discussion">${discussionHtml(card)}</section>`);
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
  else saved = enter(location.hash === '#profile' ? 'profile' : 'app');
  if (saved) notify('Demo state updated on this device only. No money moved. No message was sent or commitment created.');
}
function resetFilters() { filter = 'all'; search = ''; categoryFilter = 'all'; groupFilter = 'all'; supportFilter = 'all'; }
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'close') closeDialog();
  if (action === 'login') login();
  if (action === 'enter') enter(location.hash === '#profile' ? 'profile' : 'app');
  if (action === 'edit-profile') { $('#profile-form').scrollIntoView({ behavior: 'instant', block: 'start' }); $('#profile-alias').focus(); }
  if (action === 'browse' || action === 'discover') {
    resetFilters();
    view = serviceGroups.includes(button.dataset.group) ? 'service' : 'community';
    if (Object.hasOwn(purposes, button.dataset.category)) categoryFilter = button.dataset.category;
    if (Object.hasOwn(supportGroups, button.dataset.group)) groupFilter = button.dataset.group;
    enter();
  }
  if (action === 'request' || action === 'offer') newPost(action, button.dataset.audience);
  if (action === 'detail') detail(button.dataset.id);
  if (action === 'help-payment') detail(seed.find(card => card.loanId === button.dataset.loan)?.id || `ledger-${button.dataset.loan}`);
  if (action === 'share') previewShare(button.dataset.id);
  if (action === 'chat') conversationDialog(button.dataset.id);
  if (action === 'request-chat' || action === 'accept-chat') {
    const id = button.dataset.id;
    if (!findCard(id)) { notify('Open a valid demo post before trying a conversation.'); return; }
    if (action === 'request-chat' && !state.chats[id]) state.chats[id] = { stage: 'requested', messages: [] };
    else if (action === 'accept-chat' && state.chats[id]?.stage === 'requested') state.chats[id].stage = 'open';
    else { notify('This local conversation has already changed. Reopen it from the post.'); return; }
    persist();
    conversationDialog(id);
  }
  if (action === 'start-identity' || action === 'complete-identity') {
    const group = button.dataset.group;
    if (!serviceGroups.includes(group)) { notify('Choose a supported fictional group.'); return; }
    if (action === 'complete-identity' && (state.demoIdentities[group] !== 'pending' || !$('#identity-consent')?.checked)) { notify('Acknowledge that this is a fictional persona before completing the simulated review.'); return; }
    state.demoIdentities[group] = action === 'start-identity' ? 'pending' : 'simulated';
    persist();
    updateIdentityPanel();
    updateTerms();
  }
  if (action === 'copy-link') void copyLink();
  if (action === 'native-share') void deviceShare();
  if (action === 'view') {
    view = button.dataset.view;
    resetFilters();
    const target = view === 'profile' ? '#profile' : '#app';
    if (location.hash !== target) location.hash = target;
    else render();
  }
  if (action === 'filter') { filter = button.dataset.filter; render(); }
  if (action === 'clear-filters') { resetFilters(); render(); }
  if (action === 'logout') { state.session = false; persist(); location.hash = 'home'; }
  if (action === 'reset') showDialog('<h2 id="dialog-title">A fresh demo start?</h2><p>This resets local requests, offers, payment help, comments, chats, fictional review statuses, and activity. Shared links remain reusable snapshots, not live records.</p><button class="button wide" data-action="confirm-reset">Reset my demo</button>');
  if (action === 'confirm-reset') { state = { ...freshState(), session: true }; const saved = persist(); view = 'community'; resetFilters(); closeDialog(); render(); if (saved) notify('Your demo has been reset. No real records were affected.'); }
});
document.addEventListener('input', event => {
  if (event.target.id === 'search') { search = event.target.value; updateBoard(); }
  if (event.target.closest('#post-form') && event.target.name === 'amount') updateTerms();
});
document.addEventListener('change', event => {
  if (['category-filter', 'group-filter', 'support-filter'].includes(event.target.id)) {
    if (event.target.id === 'category-filter') categoryFilter = event.target.value;
    if (event.target.id === 'group-filter') groupFilter = event.target.value;
    if (event.target.id === 'support-filter') supportFilter = event.target.value;
    updateBoard();
  }
  if (event.target.closest('#post-form') && ['type', 'audience', 'months', 'loanId', 'claim'].includes(event.target.name)) {
    updateTerms();
    if (event.target.name === 'claim') updateIdentityPanel();
  }
  if (event.target.closest('#payment-offer-form')) updateOfferPreview();
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['profile-form', 'public-search', 'post-form', 'comment-form', 'chat-form', 'support-form', 'offer-interest-form', 'payment-offer-form'].includes(form.id)) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  if (form.id === 'profile-form') {
    const profile = { alias: values.get('alias'), color: values.get('color'), intent: values.get('intent'), bio: values.get('bio'), focus: values.get('focus'), interests: values.getAll('interests') };
    if (!validProfile(profile)) { notify('Choose the preset demo profile options only. No personal details can be saved here.'); return; }
    state.profile = profile;
    const saved = persist();
    render();
    $('#profile-status').textContent = saved ? 'Demo profile saved on this device only. Nothing was published or shared.' : 'Storage unavailable: profile changes last only for this visit. Nothing was published.';
    $('#profile-alias').focus();
    if (saved) notify('Your fictional demo profile is updated. Nothing was published or shared.');
    return;
  }
  if (form.id === 'public-search') { resetFilters(); view = 'community'; search = String(values.get('query') || '').trim().slice(0, 80); enter(); return; }
  if (form.id === 'post-form') {
    const type = values.get('type');
    const purpose = values.get('purpose');
    if (!Object.hasOwn(purposes, purpose)) { notify('Choose one of the preset demo purposes.'); return; }
    const loan = getLoan(values.get('loanId'));
    const shareCode = crypto.randomUUID();
    const payment = type === 'payment';
    const claim = values.get('claim');
    if (serviceGroups.includes(claim) && state.demoIdentities[claim] !== 'simulated') { notify('Complete the fictional review step first. No actual identity or eligibility can be verified here.'); return; }
    const card = { id: `request-${shareCode}`, shareCode, type, purpose, claim, identityStatus: claim === 'none' ? undefined : 'simulated', targetGroup: isOffer({ type }) ? values.get('targetGroup') : 'everyone', audience: isOffer({ type }) ? 'community' : values.get('audience'), amount: payment && loan ? loan.due : Number(values.get('amount')), months: ['loan', 'offer'].includes(type) ? Number(values.get('months')) : 0, loanId: payment ? loan?.id : undefined, title: String(values.get('title') || '').trim() || (payment ? `Help ${loan?.name} with an F2F payment.` : type === 'offer' ? 'An interest-free boost for a neighbor.' : type === 'payment-offer' ? 'I can help with an F2F payment.' : purposes[purpose].title), story: String(values.get('story') || '').trim() || (payment ? 'A fictional gift toward a specific existing F2F installment.' : type === 'offer' ? 'A fictional interest-free loan offer. Principal is repayable.' : type === 'payment-offer' ? 'An offer of non-repayable help toward an existing fictional F2F loan payment.' : purposes[purpose].story), funded: 0, color: 'sky' };
    if (!validPost(card) || (payment && paymentStatus(loan).remaining <= 0)) { notify('Check the request details and choose an installment that still needs help. Amounts must be whole dollars from $25 to $5,000.'); return; }
    state.requests.unshift(card);
    view = card.audience === 'direct' ? 'mine' : 'community';
    resetFilters();
    const saved = enter();
    if (card.audience === 'direct') {
      previewShare(card.id);
      if (!saved) $('#share-feedback').textContent = 'Device storage is unavailable, so your local request lasts only for this visit. The link still opens an independent fictional copy.';
    } else if (saved) notify('Posted to your local demo community only. Nothing was published to a live board.');
    return;
  }
  const card = findCard(form.dataset.id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  if (form.id === 'comment-form' || form.id === 'chat-form') {
    const message = { body: String(values.get('body') || '').trim(), at: new Date().toLocaleString() };
    if (!validMessage(message)) { notify('Use 1–280 characters of invented text. No names or sensitive details.'); return; }
    if (form.id === 'comment-form') {
      (state.comments[card.id] ||= []).push(message);
      const saved = persist();
      render();
      $('#discussion').innerHTML = discussionHtml(card, saved ? 'Comment saved locally only. Not published or delivered.' : 'Storage unavailable: this comment lasts only for this visit. Not published or delivered.');
    } else {
      const chat = state.chats[card.id];
      if (chat?.stage !== 'open') { notify('Request a conversation and simulate acceptance before adding messages.'); return; }
      chat.messages.push({ ...message, from: 'you' }, { body: 'This is a fixed demo reply, not a person. A real conversation would discuss the request and clear terms before any decision. Nothing is agreed or sent here.', at: message.at, from: 'demo' });
      persist();
      conversationDialog(card.id);
      $('#chat-body').focus();
    }
    return;
  }
  if (form.id === 'offer-interest-form' && card.type === 'offer') {
    record(`Responded to demo loan offer from ${memberLabel(card)}`, 0);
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
window.addEventListener('hashchange', () => { render(); if (['#app', '#profile', '#home'].includes(location.hash) || parseSharedRequest()) window.scrollTo({ top: 0, behavior: 'instant' }); });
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
