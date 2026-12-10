// app.js — Main UI Controller for The Lost & Found Detective

let state = {
  db: loadDB(),
  currentUser: Security.getSession(),
  currentPage: 'landing',
  activeMatchId: null,
  authMode: 'login',
  reportSearch: '',
  reportFilter: 'All',
  largeText: false,
  highContrast: false
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAuthModal();
});

function toggleLargeText() {
  state.largeText = !state.largeText;
  document.body.classList.toggle('text-large', state.largeText);
}

function toggleHighContrast() {
  state.highContrast = !state.highContrast;
  document.body.classList.toggle('high-contrast', state.highContrast);
}

function persist() {
  saveDB(state.db);
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    info: 'bg-navy-900 text-white border-teal-500',
    success: 'bg-teal-600 text-white border-teal-300',
    warning: 'bg-amber-500 text-white border-amber-300',
    error: 'bg-rose-600 text-white border-rose-300'
  };
  const el = document.createElement('div');
  el.className = `px-4 py-3 rounded-xl shadow-lg border-l-4 text-sm font-medium fade-in ${colors[type] || colors.info}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function navigate(page, extra = {}) {
  state.currentPage = page;
  if (extra.matchId) state.activeMatchId = extra.matchId;
  render();
  window.scrollTo(0, 0);
}

// Auth Handlers
function openAuthModal(mode = 'login') {
  state.authMode = mode;
  document.getElementById('auth-modal-title').textContent = mode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('auth-name-wrap').classList.toggle('hidden', mode === 'login');
  document.getElementById('auth-role-wrap').classList.toggle('hidden', mode === 'login');
  document.getElementById('auth-modal').classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.add('hidden');
}

function quickLogin(role) {
  const user = state.db.users.find(u => u.role === role);
  if (!user) return;
  state.currentUser = user;
  Security.createSession(user);
  closeAuthModal();
  showToast(`Signed in as ${user.name} (${role})`, 'success');
  navigate(role === 'admin' ? 'admin' : role === 'staff' ? 'staff' : 'dashboard');
}

function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  if (state.authMode === 'login') {
    const user = state.db.users.find(u => u.email === email && u.password === password);
    if (!user) {
      showToast('Invalid email or password. Try a Quick Demo account!', 'error');
      return;
    }
    state.currentUser = user;
    localStorage.setItem('lfd_current_user', JSON.stringify(user));
    closeAuthModal();
    navigate(user.role === 'admin' ? 'admin' : user.role === 'staff' ? 'staff' : 'dashboard');
  } else {
    const name = document.getElementById('auth-name').value.trim() || 'Campus User';
    const role = document.getElementById('auth-role').value;
    if (state.db.users.some(u => u.email === email)) {
      showToast('Email already registered.', 'error');
      return;
    }
    const newUser = { id: uid('u'), name, email, password, role };
    state.db.users.push(newUser);
    persist();
    state.currentUser = newUser;
    localStorage.setItem('lfd_current_user', JSON.stringify(newUser));
    closeAuthModal();
    showToast(`Welcome, ${name}!`, 'success');
    navigate(role === 'admin' ? 'admin' : role === 'staff' ? 'staff' : 'dashboard');
  }
}

function logout() {
  state.currentUser = null;
  Security.clearSession();
  navigate('landing');
}

// Helper Badges
function statusBadge(status) {
  const map = {
    'Report Submitted': 'bg-slate-100 text-slate-700',
    'AI Analysis in Progress': 'bg-blue-100 text-blue-700',
    'Potential Match Found': 'bg-amber-100 text-amber-800',
    'Ownership Verification Pending': 'bg-purple-100 text-purple-800',
    'Verification Successful': 'bg-teal-100 text-teal-800',
    'Awaiting Collection': 'bg-cyan-100 text-cyan-800',
    'Successfully Recovered': 'bg-emerald-100 text-emerald-800',
    'Under Admin Review': 'bg-orange-100 text-orange-800',
    'Rejected': 'bg-rose-100 text-rose-800'
  };
  return `<span class="px-2.5 py-1 rounded-full text-xs font-semibold ${map[status] || 'bg-slate-100 text-slate-700'}">${status}</span>`;
}

function renderNavbar() {
  const u = state.currentUser;
  const unread = u ? state.db.notifications.filter(n => n.userId === u.id && !n.isRead).length : 0;
  return `
    <header class="bg-navy-900 text-white shadow-md sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3 cursor-pointer" onclick="navigate('${u ? (u.role === 'admin' ? 'admin' : u.role === 'staff' ? 'staff' : 'dashboard') : 'landing'}')">
          <div class="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center font-bold text-navy-900 text-lg">🔍</div>
          <div>
            <span class="font-bold text-lg tracking-tight">Lost & Found Detective</span>
            <span class="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded bg-navy-700 text-teal-400">Multi-Agent AI</span>
          </div>
        </div>
        <nav class="flex items-center gap-2 sm:gap-3 text-sm flex-wrap">
          <button onclick="navigate('landing')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'landing' ? 'bg-navy-800 text-teal-400' : ''}">Home</button>
          ${u ? `
            <button onclick="navigate('dashboard')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'dashboard' ? 'bg-navy-800 text-teal-400' : ''}">Dashboard</button>
            <button onclick="navigate('report-lost')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'report-lost' ? 'bg-navy-800 text-teal-400' : ''}">Report Lost</button>
            <button onclick="navigate('report-found')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'report-found' ? 'bg-navy-800 text-teal-400' : ''}">Report Found</button>
            <button onclick="navigate('my-reports')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'my-reports' ? 'bg-navy-800 text-teal-400' : ''}">My Reports</button>
            <button onclick="navigate('matches')" class="px-3 py-1.5 rounded-lg hover:bg-navy-800 ${state.currentPage === 'matches' ? 'bg-navy-800 text-teal-400' : ''}">AI Matches</button>
            ${u.role === 'admin' ? `<button onclick="navigate('admin')" class="px-3 py-1.5 rounded-lg bg-teal-600/20 text-teal-300 hover:bg-teal-600/30">Admin</button>` : ''}
            ${u.role === 'staff' ? `<button onclick="navigate('staff')" class="px-3 py-1.5 rounded-lg bg-teal-600/20 text-teal-300 hover:bg-teal-600/30">Staff</button>` : ''}
            <button onclick="navigate('notifications')" class="relative p-2 rounded-lg hover:bg-navy-800" title="Notifications">
              🔔 ${unread > 0 ? `<span class="absolute -top-0.5 -right-0.5 bg-teal-500 text-navy-900 text-[10px] font-bold px-1.5 rounded-full">${unread}</span>` : ''}
            </button>
            <button onclick="toggleLargeText()" aria-label="Toggle large text" class="px-2 py-1 rounded bg-navy-800 hover:bg-navy-700 text-xs" title="Toggle Large Text">A+</button>
            <button onclick="toggleHighContrast()" aria-label="Toggle high contrast mode" class="px-2 py-1 rounded bg-navy-800 hover:bg-navy-700 text-xs" title="High Contrast">◐</button>
            <button onclick="logout()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300">Logout</button>
          ` : `
            <button onclick="openAuthModal('login')" class="px-4 py-1.5 rounded-lg hover:bg-navy-800 font-medium">Sign In</button>
            <button onclick="openAuthModal('register')" class="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-900 font-semibold">Get Started</button>
          `}
        </nav>
      </div>
    </header>
  `;
}

// Page 1: Landing Page
function renderLanding() {
  const totalLost = state.db.lost_items.length;
  const totalFound = state.db.found_items.length;
  const totalMatches = state.db.ai_matches.length;
  const recovered = state.db.lost_items.filter(i => i.status === 'Successfully Recovered').length;

  return `
    <section class="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white py-20 px-4">
      <div class="max-w-6xl mx-auto text-center">
        <span class="inline-block px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold tracking-wider uppercase mb-6">
          7-Agent AI Recovery Platform
        </span>
        <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          Lost Something? <span class="text-teal-400">Let AI Find It.</span>
        </h1>
        <p class="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10">
          The Lost & Found Detective uses specialized AI agents for image intelligence, semantic matching, and private ownership verification to reunite people with their belongings.
        </p>
        <div class="flex flex-wrap justify-center gap-4">
          <button onclick="openAuthModal('login')" class="px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold shadow-lg transition">Report Lost Item</button>
          <button onclick="openAuthModal('login')" class="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition">Report Found Item</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto">
          <div class="bg-white/5 border border-white/10 rounded-2xl p-5"><div class="text-3xl font-bold text-teal-400">${totalLost}</div><div class="text-xs text-slate-300 mt-1">Lost Reports</div></div>
          <div class="bg-white/5 border border-white/10 rounded-2xl p-5"><div class="text-3xl font-bold text-teal-400">${totalFound}</div><div class="text-xs text-slate-300 mt-1">Found Items</div></div>
          <div class="bg-white/5 border border-white/10 rounded-2xl p-5"><div class="text-3xl font-bold text-teal-400">${totalMatches}</div><div class="text-xs text-slate-300 mt-1">AI Matches</div></div>
          <div class="bg-white/5 border border-white/10 rounded-2xl p-5"><div class="text-3xl font-bold text-teal-400">${recovered}</div><div class="text-xs text-slate-300 mt-1">Recovered</div></div>
        </div>
      </div>
    </section>

    <section class="py-16 px-4 max-w-6xl mx-auto">
      <h2 class="text-2xl font-bold text-center text-navy-900 mb-10">How Our Multi-Agent AI Works</h2>
      <div class="grid md:grid-cols-4 gap-6">
        ${[
          ['1. Smart Reporting', 'Upload a photo or use our AI Detective Chatbot to report lost or found items in seconds.'],
          ['2. Image & Text AI', 'Image Intelligence & Item Agents extract colors, brands, and hidden attributes.'],
          ['3. Confidence Matching', 'Matching Agent scores category, visuals, location & time with clear explanations.'],
          ['4. Private Verification', 'Verification Agent asks private questions before Staff confirms physical handover.']
        ].map(([t, d]) => `
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 class="font-bold text-navy-900 mb-2">${t}</h3>
            <p class="text-sm text-slate-600">${d}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

// Page 2: User Dashboard (with AI Detective Chatbot + Interactive Campus Map)
function renderDashboard() {
  const u = state.currentUser;
  const myLost = state.db.lost_items.filter(i => i.userId === u.id);
  const myFound = state.db.found_items.filter(i => i.userId === u.id);
  const myMatches = state.db.ai_matches.filter(m => myLost.some(l => l.id === m.lostItemId));
  const recovered = myLost.filter(i => i.status === 'Successfully Recovered').length;
  const notifs = state.db.notifications.filter(n => n.userId === u.id).slice(0, 4);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-navy-900">Welcome back, ${u.name}</h1>
          <p class="text-sm text-slate-500">Role: <span class="capitalize font-medium text-teal-600">${u.role}</span></p>
        </div>
        <div class="flex gap-3">
          <button onclick="navigate('report-lost')" class="px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-sm font-semibold">+ Report Lost Item</button>
          <button onclick="navigate('report-found')" class="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold">+ Report Found Item</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-sm text-slate-500">My Lost Reports</div><div class="text-3xl font-bold text-navy-900 mt-1">${myLost.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-sm text-slate-500">My Found Reports</div><div class="text-3xl font-bold text-navy-900 mt-1">${myFound.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-sm text-slate-500">AI Matches Found</div><div class="text-3xl font-bold text-teal-600 mt-1">${myMatches.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div class="text-sm text-slate-500">Recovered Items</div><div class="text-3xl font-bold text-emerald-600 mt-1">${recovered}</div></div>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <!-- AI Detective Chatbot -->
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="text-xl">🕵️‍♂️</span>
              <h2 class="text-lg font-bold text-navy-900">AI Detective Chatbot</h2>
            </div>
            <p class="text-sm text-slate-500 mb-4">Describe what you lost in plain English and our AI will auto-extract details and create a report.</p>
          </div>
          <form onsubmit="handleChatbotSubmit(event)" class="flex gap-2">
            <input id="chatbot-input" type="text" required placeholder='e.g. "I lost my black water bottle near the library"' class="flex-1 px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
            <button type="submit" class="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold">Auto-Report</button>
          </form>
        </div>

        <!-- Recent Notifications -->
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold text-navy-900">Recent Notifications</h2>
            <button onclick="navigate('notifications')" class="text-xs text-teal-600 font-semibold hover:underline">View All</button>
          </div>
          <div class="space-y-3">
            ${notifs.length ? notifs.map(n => `
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div class="text-sm font-semibold text-navy-900">${n.title}</div>
                <div class="text-xs text-slate-600 mt-0.5">${n.message}</div>
              </div>
            `).join('') : '<p class="text-sm text-slate-400">No notifications yet.</p>'}
          </div>
        </div>
      </div>

      <!-- Interactive Campus Map -->
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex flex-wrap justify-between items-center mb-4 gap-2">
          <div>
            <h2 class="text-lg font-bold text-navy-900">Interactive Campus Lost & Found Map</h2>
            <p class="text-xs text-slate-500">Hover or click pins to see lost (rose) and found (teal) reports by building.</p>
          </div>
          <div class="flex gap-4 text-xs font-medium">
            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-rose-500 inline-block"></span> Lost Item</span>
            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-teal-500 inline-block"></span> Found Item</span>
          </div>
        </div>
        <div class="relative w-full h-72 bg-slate-100 rounded-xl border border-slate-200 overflow-hidden" style="background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 20px 20px;">
          ${CAMPUS_LOCATIONS.map(loc => {
            const lostCount = state.db.lost_items.filter(i => i.lostLocation === loc.name).length;
            const foundCount = state.db.found_items.filter(i => i.foundLocation === loc.name).length;
            return `
              <div style="left:${loc.x}%; top:${loc.y}%" class="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer">
                <div class="px-2.5 py-1 rounded-lg bg-white shadow border border-slate-200 text-xs font-semibold text-navy-900 whitespace-nowrap flex items-center gap-1.5">
                  <span>${loc.name}</span>
                  ${lostCount ? `<span class="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">${lostCount}</span>` : ''}
                  ${foundCount ? `<span class="px-1.5 py-0.2 rounded-full bg-teal-500 text-white text-[10px]">${foundCount}</span>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function handleChatbotSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('chatbot-input');
  const parsed = AIEngine.parseChatbotReport(input.value);
  const newItem = {
    id: uid('l'),
    userId: state.currentUser.id,
    ...parsed,
    imageUrl: '',
    aiDescription: '',
    aiTags: [],
    status: 'Report Submitted',
    createdAt: new Date().toISOString()
  };
  AIEngine.runLostItemAgent(state.db, newItem);
  AIEngine.runImageIntelligenceAgent(state.db, newItem, 'lost');
  state.db.lost_items.unshift(newItem);
  const matches = AIEngine.runMatchingAgent(state.db);
  persist();
  input.value = '';
  showToast(`AI Chatbot created report "${newItem.itemName}" (${matches.length} new match(es) found)!`, 'success');
  render();
}

// Page 3: Report Lost Item
function renderReportLost() {
  return `
    <div class="max-w-2xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-navy-900 mb-6">Report a Lost Item</h1>
      <form onsubmit="handleLostSubmit(event)" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Item Name</label>
            <input id="lost-name" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. Black AirPods Pro" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select id="lost-cat" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Detailed Description</label>
          <textarea id="lost-desc" required rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Color, brand, size, condition..."></textarea>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Last Seen Location</label>
            <select id="lost-loc" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              ${CAMPUS_LOCATIONS.map(l => `<option value="${l.name}">${l.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Date Lost</label>
            <input id="lost-date" type="date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Approx. Time</label>
            <input id="lost-time" type="time" value="14:00" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Distinguishing Characteristics <span class="text-xs text-teal-600">(Kept Private for Verification)</span></label>
          <input id="lost-priv" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. Blue sticker on back, initials 'AR' inside" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Item Image (Optional)</label>
          <input id="lost-img" type="file" accept="image/*" onchange="previewImage(this, 'lost-img-preview')" class="w-full text-sm text-slate-500" />
          <img id="lost-img-preview" class="hidden mt-3 w-40 h-32 object-cover rounded-xl border border-slate-200" alt="Lost item preview" />
        </div>
        <button type="submit" class="w-full py-3 bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-xl transition">Submit & Run AI Matching</button>
      </form>
    </div>
  `;
}

function previewImage(inputEl, previewId) {
  const preview = document.getElementById(previewId);
  const file = inputEl.files && inputEl.files[0];
  if (!file || !preview) return;
  const reader = new FileReader();
  reader.onload = () => {
    preview.src = reader.result;
    preview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

function readImageFile(inputEl, cb) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return cb('');
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

function handleLostSubmit(e) {
  e.preventDefault();
  const fileInput = document.getElementById('lost-img');
  const fileCheck = Security.validateImageFile(fileInput.files && fileInput.files[0]);
  if (!fileCheck.valid) {
    showToast(fileCheck.error, 'error');
    return;
  }
  readImageFile(fileInput, (imgData) => {
    const item = {
      id: uid('l'),
      userId: state.currentUser.id,
      itemName: Security.sanitizeText(document.getElementById('lost-name').value, 100),
      category: document.getElementById('lost-cat').value,
      description: Security.sanitizeText(document.getElementById('lost-desc').value, 500),
      lostLocation: document.getElementById('lost-loc').value,
      lostDate: document.getElementById('lost-date').value,
      lostTime: document.getElementById('lost-time').value,
      distinguishingFeatures: Security.sanitizeText(document.getElementById('lost-priv').value, 300),
      imageUrl: imgData,
      aiDescription: '',
      aiTags: [],
      status: 'Report Submitted',
      createdAt: new Date().toISOString()
    };
    const dupes = AIEngine.detectDuplicateReport(state.db, 'lost', item);
    if (dupes.length > 0) {
      showToast(`Note: ${dupes.length} similar lost report(s) already exist.`, 'warning');
    }
    AIEngine.runLostItemAgent(state.db, item);
    AIEngine.runImageIntelligenceAgent(state.db, item, 'lost');
    state.db.lost_items.unshift(item);
    const matches = AIEngine.runMatchingAgent(state.db);
    persist();
    showToast(`Lost report submitted! ${matches.length} potential AI match(es) detected.`, 'success');
    navigate('matches');
  });
}

// Page 4: Report Found Item
function renderReportFound() {
  return `
    <div class="max-w-2xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-navy-900 mb-6">Report a Found Item</h1>
      <form onsubmit="handleFoundSubmit(event)" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select id="found-cat" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Found Location</label>
            <select id="found-loc" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              ${CAMPUS_LOCATIONS.map(l => `<option value="${l.name}">${l.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Visual Description</label>
          <textarea id="found-desc" required rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Describe color, type, brand..."></textarea>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Date Found</label>
            <input id="found-date" type="date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Time Found</label>
            <input id="found-time" type="time" value="15:00" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Private Observations <span class="text-xs text-teal-600">(Hidden from public)</span></label>
          <input id="found-priv" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Unique marks, contents, serial number..." />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Upload Image (Optional)</label>
          <input id="found-img" type="file" accept="image/*" onchange="previewImage(this, 'found-img-preview')" class="w-full text-sm text-slate-500" />
          <img id="found-img-preview" class="hidden mt-3 w-40 h-32 object-cover rounded-xl border border-slate-200" alt="Found item preview" />
        </div>
        <button type="submit" class="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-xl transition">Submit Found Item & Match</button>
      </form>
    </div>
  `;
}

function handleFoundSubmit(e) {
  e.preventDefault();
  readImageFile(document.getElementById('found-img'), (imgData) => {
    const item = {
      id: uid('f'),
      userId: state.currentUser.id,
      category: document.getElementById('found-cat').value,
      visualDescription: document.getElementById('found-desc').value.trim(),
      foundLocation: document.getElementById('found-loc').value,
      foundDate: document.getElementById('found-date').value,
      foundTime: document.getElementById('found-time').value,
      additionalObservations: document.getElementById('found-priv').value.trim(),
      imageUrl: imgData,
      aiDescription: '',
      aiTags: [],
      status: 'Report Submitted',
      createdAt: new Date().toISOString()
    };
    AIEngine.runFoundItemAgent(state.db, item);
    AIEngine.runImageIntelligenceAgent(state.db, item, 'found');
    state.db.found_items.unshift(item);
    const matches = AIEngine.runMatchingAgent(state.db);
    persist();
    showToast(`Found item logged! ${matches.length} new AI match(es) generated.`, 'success');
    navigate('matches');
  });
}

// Page 5: AI Match Results
function renderMatches() {
  const matches = state.db.ai_matches;
  return `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-navy-900">AI Match Results</h1>
          <p class="text-sm text-slate-500">Confidence scores combine image, category, text, location, and time similarity.</p>
        </div>
        <button onclick="AIEngine.runMatchingAgent(state.db); persist(); render();" class="px-4 py-2 bg-navy-900 text-white rounded-xl text-sm font-semibold">Re-run Matching Agent</button>
      </div>
      <div class="space-y-4">
        ${matches.length ? matches.map(m => {
          const lost = state.db.lost_items.find(l => l.id === m.lostItemId);
          const found = state.db.found_items.find(f => f.id === m.foundItemId);
          if (!lost || !found) return '';
          const badgeColor = m.confidenceLevel === 'High' ? 'bg-emerald-100 text-emerald-800' : m.confidenceLevel === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700';
          return `
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div class="flex flex-wrap justify-between items-start gap-4 mb-4">
                <div>
                  <span class="px-3 py-1 rounded-full text-xs font-bold ${badgeColor}">${m.confidenceScore}% Match (${m.confidenceLevel} Confidence)</span>
                  <h3 class="text-lg font-bold text-navy-900 mt-2">${lost.itemName}</h3>
                  <p class="text-xs text-slate-500">Lost at ${lost.lostLocation} (${lost.lostDate}) • Found at ${found.foundLocation} (${found.foundDate})</p>
                </div>
                <div class="flex items-center gap-2">
                  ${statusBadge(m.status)}
                  ${m.status === 'Potential Match Found' ? `<button onclick="navigate('verify', { matchId: '${m.id}' })" class="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold rounded-xl">Verify Ownership</button>` : ''}
                </div>
              </div>
              <div class="grid sm:grid-cols-2 gap-4 mb-4">
                <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 flex gap-3 items-center">
                  ${lost.imageUrl ? `<img src="${lost.imageUrl}" class="w-20 h-16 object-cover rounded-lg" />` : `<div class="w-20 h-16 bg-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-500">No Image</div>`}
                  <div class="text-xs"><div class="font-semibold text-navy-900">Lost Report</div><div class="text-slate-600">${lost.description}</div></div>
                </div>
                <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 flex gap-3 items-center">
                  ${found.imageUrl ? `<img src="${found.imageUrl}" class="w-20 h-16 object-cover rounded-lg" />` : `<div class="w-20 h-16 bg-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-500">No Image</div>`}
                  <div class="text-xs"><div class="font-semibold text-navy-900">Found Report</div><div class="text-slate-600">${found.visualDescription}</div></div>
                </div>
              </div>
              <div class="bg-teal-50/60 border border-teal-100 rounded-xl p-3">
                <div class="text-xs font-bold text-teal-800 mb-1">AI Match Explanation:</div>
                <ul class="list-disc list-inside text-xs text-teal-900 space-y-0.5">
                  ${m.matchReasons.map(r => `<li>${r}</li>`).join('')}
                </ul>
              </div>
            </div>
          `;
        }).join('') : '<p class="text-slate-500">No matches found yet.</p>'}
      </div>
    </div>
  `;
}

// Page 6: Ownership Verification
function renderVerify() {
  const match = state.db.ai_matches.find(m => m.id === state.activeMatchId) || state.db.ai_matches[0];
  if (!match) return `<div class="p-8 text-center">No match selected.</div>`;
  const questions = state.db.verification_questions.filter(q => q.matchId === match.id);
  const lost = state.db.lost_items.find(l => l.id === match.lostItemId);

  return `
    <div class="max-w-2xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-navy-900 mb-2">Ownership Verification</h1>
      <p class="text-sm text-slate-500 mb-6">Answer these private AI-generated questions for <strong>${lost ? lost.itemName : 'your item'}</strong>.</p>
      <form onsubmit="handleVerifySubmit(event, '${match.id}')" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        ${questions.map((q, idx) => `
          <div>
            <label class="block text-sm font-semibold text-navy-900 mb-1">${idx + 1}. ${q.questionText}</label>
            <input name="${q.id}" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Your answer..." />
          </div>
        `).join('')}
        <button type="submit" class="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-xl">Submit Verification Answers</button>
      </form>
    </div>
  `;
}

function handleVerifySubmit(e, matchId) {
  e.preventDefault();
  if (Security.checkRepeatedClaim(state.db, matchId, state.currentUser.id)) {
    showToast('Multiple failed verification attempts detected. Flagged for Admin Review.', 'error');
    const m = state.db.ai_matches.find(x => x.id === matchId);
    if (m) m.status = 'Under Admin Review';
    persist();
    navigate('my-reports');
    return;
  }
  const formData = new FormData(e.target);
  const answers = {};
  for (const [k, v] of formData.entries()) answers[k] = v;
  const res = AIEngine.evaluateVerification(state.db, matchId, state.currentUser.id, answers);
  persist();
  if (res.passed) {
    showToast(`Verification Passed (${res.verificationScore}%)! Ready for collection.`, 'success');
  } else {
    showToast(`Score ${res.verificationScore}% — Escalated to Admin Review.`, 'warning');
  }
  navigate('my-reports');
}

// Page 7: My Reports
function renderMyReports() {
  const u = state.currentUser;
  const lost = state.db.lost_items.filter(i => i.userId === u.id);
  const found = state.db.found_items.filter(i => i.userId === u.id);
  const combined = [
    ...lost.map(i => ({ ...i, kind: 'Lost', title: i.itemName, loc: i.lostLocation, date: i.lostDate })),
    ...found.map(i => ({ ...i, kind: 'Found', title: i.category + ' (Found)', loc: i.foundLocation, date: i.foundDate }))
  ].filter(i => i.title.toLowerCase().includes(state.reportSearch.toLowerCase()));

  return `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 class="text-2xl font-bold text-navy-900">My Reports</h1>
        <input type="text" value="${state.reportSearch}" oninput="state.reportSearch=this.value; render();" placeholder="Search reports..." class="px-3 py-2 border border-slate-300 rounded-xl text-sm" />
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr><th class="p-4">Type</th><th class="p-4">Item</th><th class="p-4">Location</th><th class="p-4">Date</th><th class="p-4">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${combined.map(r => `
              <tr>
                <td class="p-4 font-semibold ${r.kind === 'Lost' ? 'text-rose-600' : 'text-teal-600'}">${r.kind}</td>
                <td class="p-4 font-medium text-navy-900">${r.title}</td>
                <td class="p-4 text-slate-600">${r.loc}</td>
                <td class="p-4 text-slate-600">${r.date}</td>
                <td class="p-4">${statusBadge(r.status)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Page 8: Notifications
function renderNotifications() {
  const notifs = state.db.notifications.filter(n => n.userId === state.currentUser.id);
  notifs.forEach(n => n.isRead = true);
  persist();
  return `
    <div class="max-w-3xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-navy-900 mb-6">Notifications</h1>
      <div class="space-y-3">
        ${notifs.length ? notifs.map(n => `
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div class="font-bold text-navy-900">${n.title}</div>
            <p class="text-sm text-slate-600 mt-1">${n.message}</p>
            <div class="text-xs text-slate-400 mt-2">${new Date(n.createdAt).toLocaleString()}</div>
          </div>
        `).join('') : '<p class="text-slate-500">No notifications.</p>'}
      </div>
    </div>
  `;
}

// Page 9: Admin Dashboard
function renderAdmin() {
  const db = state.db;
  return `
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-navy-900">Administrator Dashboard</h1>
        <button onclick="state.db = resetDB(); render(); showToast('Demo data reset!', 'info');" class="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-semibold">Reset Demo Data</button>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200"><div class="text-xs text-slate-500">Total Users</div><div class="text-2xl font-bold text-navy-900">${db.users.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200"><div class="text-xs text-slate-500">Lost / Found</div><div class="text-2xl font-bold text-navy-900">${db.lost_items.length} / ${db.found_items.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200"><div class="text-xs text-slate-500">AI Matches</div><div class="text-2xl font-bold text-teal-600">${db.ai_matches.length}</div></div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200"><div class="text-xs text-slate-500">Agent Actions</div><div class="text-2xl font-bold text-navy-900">${db.agent_logs.length}</div></div>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-2xl border border-slate-200">
          <h2 class="text-lg font-bold text-navy-900 mb-4">AI Match Review</h2>
          <div class="space-y-3">
            ${db.ai_matches.map(m => {
              const lost = db.lost_items.find(l => l.id === m.lostItemId);
              return `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center gap-2">
                  <div>
                    <div class="text-sm font-bold text-navy-900">${lost ? lost.itemName : m.lostItemId} (${m.confidenceScore}%)</div>
                    <div class="text-xs text-slate-500">Status: ${m.status}</div>
                  </div>
                  <div class="flex gap-2">
                    <button onclick="adminUpdateMatch('${m.id}', 'Verification Successful')" class="px-2.5 py-1 bg-teal-600 text-white text-xs rounded-lg">Approve</button>
                    <button onclick="adminUpdateMatch('${m.id}', 'Rejected')" class="px-2.5 py-1 bg-rose-600 text-white text-xs rounded-lg">Reject</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-200">
          <h2 class="text-lg font-bold text-navy-900 mb-4">Multi-Agent Activity Logs</h2>
          <div class="space-y-2 max-h-72 overflow-y-auto">
            ${db.agent_logs.slice(0, 12).map(log => `
              <div class="text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span class="font-bold text-teal-700">[${log.agentName}]</span> ${log.action}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function adminUpdateMatch(matchId, newStatus) {
  const m = state.db.ai_matches.find(x => x.id === matchId);
  if (!m) return;
  m.status = newStatus;
  const lost = state.db.lost_items.find(l => l.id === m.lostItemId);
  if (lost) lost.status = newStatus === 'Verification Successful' ? 'Awaiting Collection' : newStatus;
  state.db.admin_actions.push({ id: uid('adm'), adminId: state.currentUser.id, actionType: newStatus, targetId: matchId, timestamp: new Date().toISOString() });
  persist();
  showToast(`Match updated to ${newStatus}`, 'success');
  render();
}

// Page 10: Staff Dashboard
function renderStaff() {
  const pendingHandovers = state.db.ai_matches.filter(m => m.status === 'Verification Successful' || m.status === 'Potential Match Found');
  return `
    <div class="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 class="text-2xl font-bold text-navy-900">Campus Security & Staff Dashboard</h1>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 class="text-lg font-bold text-navy-900 mb-4">Pending Handovers & Recovery Confirmation</h2>
        <div class="space-y-3">
          ${pendingHandovers.length ? pendingHandovers.map(m => {
            const lost = state.db.lost_items.find(l => l.id === m.lostItemId);
            const found = state.db.found_items.find(f => f.id === m.foundItemId);
            return `
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div class="font-bold text-navy-900">${lost ? lost.itemName : 'Item'}</div>
                  <div class="text-xs text-slate-600">Found at: ${found ? found.foundLocation : ''} • Status: ${m.status}</div>
                </div>
                <button onclick="staffConfirm('${m.id}')" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl">Confirm Physical Handover</button>
              </div>
            `;
          }).join('') : '<p class="text-sm text-slate-500">No pending handovers.</p>'}
        </div>
      </div>
    </div>
  `;
}

function staffConfirm(matchId) {
  AIEngine.confirmHandover(state.db, matchId, state.currentUser.id, 'ID verified at Student Union Desk');
  persist();
  showToast('Physical handover confirmed! Item marked Successfully Recovered.', 'success');
  render();
}

function render() {
  const app = document.getElementById('app');
  let content = '';
  if (!state.currentUser && state.currentPage !== 'landing') {
    state.currentPage = 'landing';
  }
  switch (state.currentPage) {
    case 'landing': content = renderLanding(); break;
    case 'dashboard': content = renderDashboard(); break;
    case 'report-lost': content = renderReportLost(); break;
    case 'report-found': content = renderReportFound(); break;
    case 'matches': content = renderMatches(); break;
    case 'verify': content = renderVerify(); break;
    case 'my-reports': content = renderMyReports(); break;
    case 'notifications': content = renderNotifications(); break;
    case 'admin': content = renderAdmin(); break;
    case 'staff': content = renderStaff(); break;
    default: content = renderLanding();
  }
  app.innerHTML = renderNavbar() + `<main class="flex-1">${content}</main>`;
}

render();
