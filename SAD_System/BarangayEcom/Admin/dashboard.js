// Auth guard
const sessionUser = JSON.parse(localStorage.getItem('user'));
if (!sessionUser || sessionUser.role !== 'admin') {
  window.location.href = '../index.html';
}

// State
let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
let currentView = 'all';

function saveComplaints() {
  localStorage.setItem('complaints', JSON.stringify(complaints));
}
function fmt(dateStr) {
  return new Date(dateStr).toLocaleString();
}
function showToast(message, type='success') {
  const t = document.createElement('div');
  t.className = `toast ${type==='success'?'bg-green-500':'bg-red-500'} text-white`;
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),3000);
}

// Actions
function updateStatus(id, status) {
  const c = complaints.find(x => x.complaint_id === id);
  if (!c) return;
  c.status = status;
  c.last_update = new Date().toISOString();
  saveComplaints();
  showToast(`Status set to ${status}`);
  renderApp();
}
function deleteComplaint(id) {
  complaints = complaints.filter(x => x.complaint_id !== id);
  saveComplaints();
  showToast('Complaint deleted');
  renderApp();
}
function logout() {
  localStorage.removeItem('user');
  window.location.href = '../index.html';
}

// Views
function header() {
  return `
    <header class="gradient-bg shadow-md">
      <div class="max-w-7xl mx-auto px-4 py-6 flex items-center gap-4 justify-between">
        <div class="flex items-center gap-4">
          <div style="font-size: 40px;">🛠️</div>
          <div>
            <h1 class="text-white font-bold text-2xl">Admin • Taguig Barangay Complaints</h1>
            <p class="text-white opacity-80">Manage and update community reports</p>
          </div>
        </div>
        <div class="text-white">
          <span class="font-semibold">👤 ${sessionUser.username}</span>
          <button class="ml-4 bg-white/20 px-3 py-1 rounded" onclick="logout()">Logout</button>
        </div>
      </div>
    </header>
  `;
}
function nav() {
  const items = [
    { id:'all', label:'All Complaints', icon:'📚' },
    { id:'pending', label:'Pending', icon:'⏳' },
    { id:'progress', label:'In Progress', icon:'🔧' },
    { id:'resolved', label:'Resolved', icon:'✅' }
  ];
  return `
    <nav class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 flex overflow-x-auto">
        ${items.map(i=>`
          <button onclick="currentView='${i.id}'; renderApp();"
                  class="px-6 py-4 font-semibold ${currentView===i.id ? 'text-red-600 border-b-2 border-red-600':'text-gray-700'}">
            <span class="mr-2">${i.icon}</span>${i.label}
          </button>
        `).join('')}
      </div>
    </nav>
  `;
}
function list(filterFn) {
  const data = complaints.slice().sort((a,b)=> new Date(b.submitted_date)-new Date(a.submitted_date))
                         .filter(filterFn || (()=>true));
  if (data.length===0) {
    return `
      <div class="p-6">
        <div class="max-w-7xl mx-auto bg-white rounded-lg shadow p-10 text-center">
          <div class="text-6xl mb-4">📭</div>
          <p class="text-xl font-semibold">No complaints found</p>
        </div>
      </div>
    `;
  }
  return `
    <div class="p-6">
      <div class="max-w-7xl mx-auto grid gap-6 md:grid-cols-2">
        ${data.map(c=>`
          <div class="bg-white p-5 rounded-xl shadow">
            <div class="flex justify-between items-start mb-2">
              <h3 class="font-bold text-lg">${c.title}</h3>
              <span class="text-xs font-semibold px-3 py-1 rounded-full ${
                c.status==='Resolved' ? 'bg-green-100 text-green-700'
                : c.status==='In Progress' ? 'bg-blue-100 text-blue-700'
                : 'bg-yellow-100 text-yellow-700'
              }">${c.status}</span>
            </div>
            <p class="text-sm text-gray-700">${c.description}</p>
            <div class="text-xs text-gray-500 mt-2 flex gap-3 flex-wrap">
              <span>📂 ${c.category}</span><span>•</span><span>📍 ${c.location}</span><span>•</span>
              <span>👤 ${c.submitter_name}</span>
            </div>
            <div class="border-t mt-3 pt-2 text-xs text-gray-500">
              <div>ID: ${c.complaint_id}</div>
              <div>Submitted: ${fmt(c.submitted_date)}</div>
              <div>Last Update: ${fmt(c.last_update)}</div>
            </div>
            <div class="mt-4 flex gap-2">
              <button class="px-3 py-2 text-white bg-yellow-600 rounded" onclick="updateStatus('${c.complaint_id}','Pending')">Set Pending</button>
              <button class="px-3 py-2 text-white bg-blue-600 rounded" onclick="updateStatus('${c.complaint_id}','In Progress')">Set In Progress</button>
              <button class="px-3 py-2 text-white bg-green-600 rounded" onclick="updateStatus('${c.complaint_id}','Resolved')">Set Resolved</button>
              <button class="ml-auto px-3 py-2 text-white bg-red-600 rounded" onclick="deleteComplaint('${c.complaint_id}')">Delete</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// App
function content() {
  switch (currentView) {
    case 'all': return list();
    case 'pending': return list(c => c.status === 'Pending');
    case 'progress': return list(c => c.status === 'In Progress');
    case 'resolved': return list(c => c.status === 'Resolved');
    default: return list();
  }
}
function renderApp() {
  const app = document.getElementById('app');
  app.innerHTML = `${header()}${nav()}${content()}`;
}
renderApp();
