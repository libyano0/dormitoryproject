(function initTheme(){
  const savedTheme = localStorage.getItem('dms_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dms_theme', theme);
    const toggle = document.getElementById('themeToggle');
    if (toggle) toggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function mountThemeToggle(){
    if (document.getElementById('themeToggle')) return;
    const btn = document.createElement('button');
    btn.id = 'themeToggle';
    btn.className = 'theme-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle dark mode');
    btn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountThemeToggle);
  } else {
    mountThemeToggle();
  }
})();

'use strict';
/* =====================================================
   DORMHUB — UNIFIED JAVASCRIPT
   app.js  |  Single file for entire application
   ===================================================== */

/* ═══════════════════════════════════════════
   SECTION 1 — CORE DATA (DB + ENT_DB merged)
═══════════════════════════════════════════ */
const DB = {
  users: [
    { id:1, name:'Alex Johnson', email:'student@demo.com', phone:'555-0101', password:'demo1234', role:'student' },
    { id:2, name:'Sarah Chen',   email:'sarah@demo.com',   phone:'555-0102', password:'demo1234', role:'student' },
    { id:3, name:'Admin User',   email:'admin@demo.com',   phone:'555-0200', password:'admin1234', role:'admin' },
  ],
  rooms: [
    { id:1, number:'A-101', type:'Single', price:350, status:'available', capacity:1, floor:1 },
    { id:2, number:'A-102', type:'Single', price:350, status:'available', capacity:1, floor:1 },
    { id:3, number:'B-201', type:'Double', price:250, status:'available', capacity:2, floor:2 },
    { id:4, number:'B-202', type:'Double', price:250, status:'full',      capacity:2, floor:2 },
    { id:5, number:'C-301', type:'Suite',  price:550, status:'available', capacity:1, floor:3 },
    { id:6, number:'C-302', type:'Suite',  price:550, status:'full',      capacity:1, floor:3 },
    { id:7, number:'D-401', type:'Double', price:275, status:'available', capacity:2, floor:4 },
    { id:8, number:'D-402', type:'Single', price:380, status:'available', capacity:1, floor:4 },
  ],
  allocations: [
    { id:1, studentId:1, studentName:'Alex Johnson', roomId:3, roomNumber:'B-201', checkIn:'2025-01-15', checkOut:'2025-06-15', status:'active',  paymentId:1 },
    { id:2, studentId:2, studentName:'Sarah Chen',   roomId:4, roomNumber:'B-202', checkIn:'2025-01-10', checkOut:'2025-05-10', status:'active',  paymentId:2 },
    { id:3, studentId:1, studentName:'Alex Johnson', roomId:1, roomNumber:'A-101', checkIn:'2024-09-01', checkOut:'2024-12-31', status:'expired', paymentId:3 },
  ],
  payments: [
    { id:1, allocationId:1, studentId:1, studentName:'Alex Johnson', amount:1250, date:'2025-01-15', method:'Credit Card',  status:'paid' },
    { id:2, allocationId:2, studentId:2, studentName:'Sarah Chen',   amount:1000, date:'2025-01-10', method:'Bank Transfer', status:'paid' },
    { id:3, allocationId:3, studentId:1, studentName:'Alex Johnson', amount:1050, date:'2024-09-01', method:'Credit Card',  status:'paid' },
  ],
};

const ENT_DB = {
  userProfiles: [
    { userId:1, status:'active', joinDate:'2024-09-01', lastLogin:'2025-04-15', twoFA:false, loginAttempts:0 },
    { userId:2, status:'active', joinDate:'2024-09-05', lastLogin:'2025-04-14', twoFA:true,  loginAttempts:0 },
    { userId:3, status:'active', joinDate:'2024-01-01', lastLogin:'2025-04-16', twoFA:true,  loginAttempts:0 },
  ],
  roles: [
    { id:1, name:'Super Admin', slug:'super_admin', description:'Full system access',       userCount:1 },
    { id:2, name:'Admin',       slug:'admin',       description:'Manage dorm operations',   userCount:1 },
    { id:3, name:'Student',     slug:'student',     description:'Book and pay for rooms',   userCount:2 },
    { id:4, name:'Accountant',  slug:'accountant',  description:'Finance access only',      userCount:0 },
    { id:5, name:'Viewer',      slug:'viewer',      description:'Read-only access',         userCount:0 },
  ],
  permissions: [
    { id:1,  module:'Rooms',       action:'View',    slug:'rooms.view'    },
    { id:2,  module:'Rooms',       action:'Create',  slug:'rooms.create'  },
    { id:3,  module:'Rooms',       action:'Edit',    slug:'rooms.edit'    },
    { id:4,  module:'Rooms',       action:'Delete',  slug:'rooms.delete'  },
    { id:5,  module:'Allocations', action:'View',    slug:'alloc.view'    },
    { id:6,  module:'Allocations', action:'Create',  slug:'alloc.create'  },
    { id:7,  module:'Allocations', action:'Approve', slug:'alloc.approve' },
    { id:8,  module:'Payments',    action:'View',    slug:'pay.view'      },
    { id:9,  module:'Payments',    action:'Process', slug:'pay.process'   },
    { id:10, module:'Reports',     action:'View',    slug:'reports.view'  },
    { id:11, module:'Reports',     action:'Export',  slug:'reports.export'},
    { id:12, module:'System',      action:'Settings',slug:'sys.settings'  },
    { id:13, module:'Users',       action:'View',    slug:'users.view'    },
    { id:14, module:'Users',       action:'Manage',  slug:'users.manage'  },
    { id:15, module:'Audit',       action:'View',    slug:'audit.view'    },
  ],
  rolePermissions: {
    super_admin:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],
    admin:      [1,2,3,4,5,6,7,8,9,10,11,13],
    student:    [1,5,6,8,9],
    accountant: [8,9,10,11],
    viewer:     [1,5,8,10],
  },
  securityPolicy: {
    minPasswordLength:8, requireUppercase:true, requireNumbers:true,
    requireSpecialChar:false, sessionTimeout:30, maxLoginAttempts:5,
    twoFARequired:false, passwordExpiryDays:90,
  },
  notifications: [
    { id:1, type:'allocation', title:'Room Allocated',    body:'Alex Johnson booked room B-201.',       userId:3, read:false, channel:'in-app', date:'2025-04-16T09:15:00' },
    { id:2, type:'payment',    title:'Payment Received',  body:'Sarah Chen paid $1,000 for room B-202.',userId:3, read:false, channel:'in-app', date:'2025-04-15T14:22:00' },
    { id:3, type:'system',     title:'Backup Completed',  body:'Nightly backup finished successfully.', userId:3, read:true,  channel:'in-app', date:'2025-04-15T03:00:00' },
    { id:4, type:'alert',      title:'Login Attempt',     body:'Failed login from IP 192.168.1.99.',    userId:3, read:true,  channel:'in-app', date:'2025-04-14T22:11:00' },
    { id:5, type:'approval',   title:'Approval Required', body:'New allocation pending your approval.', userId:3, read:false, channel:'in-app', date:'2025-04-16T10:00:00' },
  ],
  notificationTemplates: [
    { id:1, event:'allocation_created', channels:['in-app','email'], subject:'Room Allocated — {{room}}',   body:'Dear {{name}}, your room {{room}} has been allocated.' },
    { id:2, event:'payment_received',   channels:['in-app','email'], subject:'Payment Confirmed — ${{amount}}', body:'Payment of ${{amount}} received for allocation #{{id}}.' },
    { id:3, event:'approval_required',  channels:['in-app'],         subject:'Action Required',             body:'A new {{type}} is pending your approval.' },
    { id:4, event:'password_expiry',    channels:['email'],           subject:'Password Expiry Warning',    body:'Your password expires in {{days}} days.' },
  ],
  documents: [
    { id:1, name:'Tenancy Agreement — Alex Johnson', type:'pdf',  size:'245 KB', uploadedBy:'Admin User', date:'2025-01-15', category:'contracts', studentId:1 },
    { id:2, name:'Tenancy Agreement — Sarah Chen',   type:'pdf',  size:'245 KB', uploadedBy:'Admin User', date:'2025-01-10', category:'contracts', studentId:2 },
    { id:3, name:'Room Inspection Report — B-201',   type:'docx', size:'120 KB', uploadedBy:'Admin User', date:'2025-01-16', category:'reports',   studentId:null },
    { id:4, name:'ID Scan — Alex Johnson',           type:'jpg',  size:'890 KB', uploadedBy:'Admin User', date:'2025-01-14', category:'identity',  studentId:1 },
    { id:5, name:'Payment Receipt — Jan 2025',       type:'pdf',  size:'55 KB',  uploadedBy:'System',     date:'2025-01-15', category:'finance',   studentId:1 },
    { id:6, name:'Dorm Rules Handbook v3',           type:'pdf',  size:'1.2 MB', uploadedBy:'Admin User', date:'2024-08-01', category:'policies',  studentId:null },
  ],
  budgets: [
    { id:1, category:'Maintenance',   allocated:15000, spent:9200,  year:2025 },
    { id:2, category:'Utilities',     allocated:8000,  spent:6800,  year:2025 },
    { id:3, category:'Cleaning',      allocated:5000,  spent:3100,  year:2025 },
    { id:4, category:'Security',      allocated:6000,  spent:4500,  year:2025 },
    { id:5, category:'Admin & Staff', allocated:24000, spent:16000, year:2025 },
  ],
  expenses: [
    { id:1, category:'Maintenance', description:'Plumbing repair — Floor 2', amount:450,  date:'2025-04-10', approvedBy:'Admin User', status:'approved' },
    { id:2, category:'Utilities',   description:'Electricity — April',       amount:1200, date:'2025-04-01', approvedBy:'Admin User', status:'approved' },
    { id:3, category:'Cleaning',    description:'Monthly cleaning service',  amount:800,  date:'2025-04-01', approvedBy:'Admin User', status:'approved' },
    { id:4, category:'Maintenance', description:'Elevator servicing',        amount:1100, date:'2025-04-12', approvedBy:null,          status:'pending'  },
    { id:5, category:'Security',    description:'CCTV system upgrade',       amount:2800, date:'2025-04-14', approvedBy:null,          status:'pending'  },
  ],
  incomeRecords: [
    { id:1, source:'Room Rent — Jan', amount:3300, date:'2025-01-15', type:'rent' },
    { id:2, source:'Room Rent — Feb', amount:3300, date:'2025-02-15', type:'rent' },
    { id:3, source:'Room Rent — Mar', amount:3300, date:'2025-03-15', type:'rent' },
    { id:4, source:'Late Fee',        amount:150,  date:'2025-03-20', type:'fee'  },
    { id:5, source:'Room Rent — Apr', amount:3300, date:'2025-04-15', type:'rent' },
  ],
  approvalWorkflows: [
    { id:1, type:'room_allocation', title:'Room Allocation — Alex Johnson', requester:'Alex Johnson', requestDate:'2025-04-16',
      steps:[
        { step:1, label:'Student Request', status:'done',    actor:'Alex Johnson', date:'2025-04-16' },
        { step:2, label:'Admin Review',    status:'current', actor:'Admin User',   date:null },
        { step:3, label:'Finance Check',   status:'pending', actor:'Accountant',   date:null },
        { step:4, label:'Final Approval',  status:'pending', actor:'Super Admin',  date:null },
      ], status:'in_progress', priority:'normal' },
    { id:2, type:'expense', title:'Expense — CCTV Upgrade $2,800', requester:'Admin User', requestDate:'2025-04-14',
      steps:[
        { step:1, label:'Request Raised', status:'done',    actor:'Admin User',  date:'2025-04-14' },
        { step:2, label:'Budget Check',   status:'done',    actor:'Accountant',  date:'2025-04-15' },
        { step:3, label:'Final Approval', status:'current', actor:'Super Admin', date:null },
      ], status:'in_progress', priority:'high' },
  ],
  auditLogs: [
    { id:1,  actor:'Admin User',   action:'CREATE', resource:'Room',       detail:'Added room D-402',            ip:'192.168.1.10', date:'2025-04-16T10:05:00', severity:'info'    },
    { id:2,  actor:'Alex Johnson', action:'CREATE', resource:'Allocation', detail:'Booked room B-201',           ip:'192.168.1.25', date:'2025-04-16T09:15:00', severity:'info'    },
    { id:3,  actor:'Sarah Chen',   action:'PAY',    resource:'Payment',    detail:'Paid $1,000 — Allocation #2', ip:'192.168.1.31', date:'2025-04-15T14:22:00', severity:'info'    },
    { id:4,  actor:'Unknown',      action:'LOGIN',  resource:'Auth',       detail:'Failed login — bad password', ip:'192.168.1.99', date:'2025-04-14T22:11:00', severity:'warning' },
    { id:5,  actor:'Admin User',   action:'DELETE', resource:'Room',       detail:'Deleted room X-999',          ip:'192.168.1.10', date:'2025-04-14T16:30:00', severity:'warning' },
    { id:6,  actor:'System',       action:'BACKUP', resource:'System',     detail:'Nightly backup completed',    ip:'localhost',    date:'2025-04-15T03:00:00', severity:'info'    },
    { id:7,  actor:'Admin User',   action:'UPDATE', resource:'Settings',   detail:'Changed session timeout',     ip:'192.168.1.10', date:'2025-04-13T11:00:00', severity:'info'    },
    { id:8,  actor:'Admin User',   action:'EXPORT', resource:'Report',     detail:'Exported Q1 payment report',  ip:'192.168.1.10', date:'2025-04-12T15:45:00', severity:'info'    },
    { id:9,  actor:'Alex Johnson', action:'LOGIN',  resource:'Auth',       detail:'Successful login',            ip:'192.168.1.25', date:'2025-04-15T08:02:00', severity:'info'    },
    { id:10, actor:'System',       action:'ALERT',  resource:'Security',   detail:'Session expired — user #2',   ip:'localhost',    date:'2025-04-16T07:30:00', severity:'info'    },
  ],
  apiIntegrations: [
    { id:1, name:'Payment Gateway', provider:'Stripe',   status:'connected', endpoint:'https://api.stripe.com/v1',      lastSync:'2025-04-16T09:00:00', key:'sk_live_****XnA2' },
    { id:2, name:'Email Service',   provider:'SendGrid', status:'connected', endpoint:'https://api.sendgrid.com/v3',    lastSync:'2025-04-16T08:00:00', key:'SG.****yP3Q' },
    { id:3, name:'SMS Gateway',     provider:'Twilio',   status:'connected', endpoint:'https://api.twilio.com/2010',    lastSync:'2025-04-15T14:00:00', key:'AC****0f8d' },
    { id:4, name:'Cloud Storage',   provider:'AWS S3',   status:'connected', endpoint:'https://s3.amazonaws.com',       lastSync:'2025-04-16T03:00:00', key:'AKIA****7K2L' },
    { id:5, name:'Google Calendar', provider:'Google',   status:'pending',   endpoint:'https://www.googleapis.com',     lastSync:null, key:'' },
    { id:6, name:'ID Verification', provider:'Jumio',    status:'inactive',  endpoint:'https://api.jumio.com',          lastSync:null, key:'' },
  ],
  webhooks: [
    { id:1, event:'payment.completed',   url:'https://yourapp.com/webhooks/payment',    status:'active',   deliveries:42 },
    { id:2, event:'allocation.approved', url:'https://yourapp.com/webhooks/allocation', status:'active',   deliveries:18 },
    { id:3, event:'user.registered',     url:'https://yourapp.com/webhooks/user',       status:'inactive', deliveries:0  },
  ],
  systemSettings: {
    general:  { siteName:'DormHub', timezone:'UTC+3', dateFormat:'MMM DD, YYYY', currency:'USD', language:'en', maintenanceMode:false },
    email:    { fromName:'DormHub System', fromEmail:'noreply@dormhub.com', smtpHost:'smtp.sendgrid.net', smtpPort:587, sendWelcome:true, sendReceipts:true },
    notifications: { inApp:true, email:true, sms:false, digest:'daily' },
    storage:  { provider:'AWS S3', maxFileSize:10, allowedTypes:['pdf','docx','jpg','png','xlsx'] },
  },
  backups: [
    { id:1, type:'full',        size:'24.3 MB', status:'success', date:'2025-04-16T03:00:00', duration:'2m 14s', location:'s3://dormhub-backups/2025-04-16-full.zip' },
    { id:2, type:'incremental', size:'3.1 MB',  status:'success', date:'2025-04-15T03:00:00', duration:'0m 28s', location:'s3://dormhub-backups/2025-04-15-incr.zip' },
    { id:3, type:'incremental', size:'2.8 MB',  status:'success', date:'2025-04-14T03:00:00', duration:'0m 25s', location:'s3://dormhub-backups/2025-04-14-incr.zip' },
    { id:4, type:'full',        size:'23.9 MB', status:'success', date:'2025-04-09T03:00:00', duration:'2m 08s', location:'s3://dormhub-backups/2025-04-09-full.zip' },
    { id:5, type:'incremental', size:'1.9 MB',  status:'failed',  date:'2025-04-08T03:00:00', duration:'—',      location:null },
  ],
};

/* ═══════════════════════════════════════════
   SECTION 2 — SESSION, ROUTER, EVENT BUS
═══════════════════════════════════════════ */
const Session = {
  get()       { try { return JSON.parse(sessionStorage.getItem('dms_user')); } catch { return null; } },
  set(user)   { sessionStorage.setItem('dms_user', JSON.stringify(user)); },
  clear()     { sessionStorage.removeItem('dms_user'); },
};

const Router = {
  go(page) { window.location.href = page; },
  protect(allowedRole) {
    const user = Session.get();
    if (!user)                { Router.go('login.html'); return false; }
    if (user.role !== allowedRole) {
      Router.go(user.role === 'admin' ? 'admin-dashboard.html' : 'student-dashboard.html');
      return false;
    }
    return true;
  },
};

const AppBus = {
  _l: {},
  on(e,fn)    { (this._l[e]=this._l[e]||[]).push(fn); },
  off(e,fn)   { this._l[e]=(this._l[e]||[]).filter(f=>f!==fn); },
  emit(e,d)   { (this._l[e]||[]).forEach(fn=>fn(d)); },
};

/* ═══════════════════════════════════════════
   SECTION 3 — SHARED UTILITIES
═══════════════════════════════════════════ */
const $   = (sel, ctx=document) => ctx.querySelector(sel);
const $$  = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
const fmt      = n => '$' + Number(n).toLocaleString();
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';
const fmtDT    = d => d ? new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
const pct      = (n,d) => d ? Math.round((n/d)*100) : 0;
const sleep    = ms => new Promise(r=>setTimeout(r,ms));
const setText  = (sel,val,ctx=document) => { const el=ctx.querySelector(sel); if(el) el.textContent=val; };

function showToast(msg, type='default') {
  let c = $('#toast-container');
  if (!c) { c=document.createElement('div'); c.id='toast-container'; c.className='toast-container'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type==='success'?'✓':type==='error'?'✕':'ℹ'}</span> ${msg}`;
  c.appendChild(t);
  setTimeout(()=>t.remove(), 3200);
}

function setLoading(btn, on) {
  if (on) { btn.dataset.orig=btn.innerHTML; btn.disabled=true; btn.innerHTML='<span class="spinner"></span> Loading…'; }
  else    { btn.disabled=false; btn.innerHTML=btn.dataset.orig||btn.innerHTML; }
}

function openModal(id)  { const el=$(id); if(el){el.style.display='flex'; document.body.style.overflow='hidden';} }
function closeModal(id) { const el=$(id); if(el){el.style.display='none'; document.body.style.overflow='';} }
function closeAllModals(){ $$('.modal-overlay').forEach(m=>{m.style.display='none';}); document.body.style.overflow=''; }

function showFieldError(id, msg) { const el=$('#'+id); if(el){el.textContent='⚠ '+msg; el.style.display='flex';} }
function clearErrors()   { $$('[id$="-error"]').forEach(el=>{el.textContent=''; el.style.display='none';}); }
function showAlert(id, msg, type) { const el=$('#'+id); if(!el)return; el.className=`alert alert-${type}`; el.textContent=msg; el.style.display='flex'; }

function addAuditLog(actor, action, resource, detail) {
  ENT_DB.auditLogs.unshift({ id:ENT_DB.auditLogs.length+1, actor, action, resource, detail, ip:'192.168.1.10', date:new Date().toISOString(), severity:action==='DELETE'?'warning':'info' });
  AppBus.emit('audit:new', ENT_DB.auditLogs[0]);
}
function addNotification(type, title, body, userId=3) {
  ENT_DB.notifications.unshift({ id:ENT_DB.notifications.length+1, type, title, body, userId, read:false, channel:'in-app', date:new Date().toISOString() });
  AppBus.emit('notification:new', ENT_DB.notifications[0]);
  updateNotifBell();
}

function fileIcon(type) { return {pdf:'📄',docx:'📝',xlsx:'📊',jpg:'🖼',png:'🖼'}[type]||'📁'; }
function fileBg(type)   { return {pdf:'var(--error-light)',docx:'var(--primary-light)',xlsx:'var(--secondary-light)',jpg:'var(--warning-light)',png:'var(--warning-light)'}[type]||'var(--bg-alt)'; }
function severityBadge(s){ return {info:'badge-indigo',warning:'badge-yellow',error:'badge-red'}[s]||'badge-gray'; }
function actionBadge(a)  { return {CREATE:'badge-green',UPDATE:'badge-indigo',DELETE:'badge-red',LOGIN:'badge-gray',PAY:'badge-green',BACKUP:'badge-teal',EXPORT:'badge-purple',ALERT:'badge-yellow'}[a]||'badge-gray'; }
function statusBadge(s)  { return {active:'badge-green',connected:'badge-green',success:'badge-green',approved:'badge-green',inactive:'badge-gray',failed:'badge-red',pending:'badge-yellow',in_progress:'badge-yellow'}[s]||'badge-gray'; }

/* ═══════════════════════════════════════════
   SECTION 4 — LAYOUT HELPERS (sidebar, nav, bell)
═══════════════════════════════════════════ */
function initSidebar() {
  const hbg=$('#hamburger'), sb=$('#sidebar'), ov=$('#sidebar-overlay');
  if (!hbg) return;
  hbg.addEventListener('click',()=>{ sb.classList.toggle('open'); if(ov)ov.classList.toggle('show'); });
  if (ov) ov.addEventListener('click',()=>{ sb.classList.remove('open'); ov.classList.remove('show'); });
}

function loadUserInfo() {
  const u=Session.get(); if(!u) return;
  setText('#user-name',     u.name);
  setText('#user-role',     u.role.charAt(0).toUpperCase()+u.role.slice(1));
  setText('#user-initials', u.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase());
}

function setActiveNav(id) { $$('.nav-item').forEach(el=>el.classList.toggle('active', el.dataset.section===id)); }

function logout() { Session.clear(); showToast('Logged out.'); setTimeout(()=>Router.go('login.html'),600); }

function initPasswordToggles() {
  $$('.input-group-action[data-target]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const inp=$(btn.dataset.target); if(!inp) return;
      inp.type = inp.type==='password' ? 'text' : 'password';
      btn.textContent = inp.type==='password' ? '👁' : '🙈';
    });
  });
}

/* Notification bell */
function updateNotifBell() {
  const bell=$('.notif-btn'); if(!bell) return;
  const unread = ENT_DB.notifications.filter(n=>!n.read).length;
  let badge = bell.querySelector('.dms-notif-badge');
  const dot  = bell.querySelector('.notif-dot');
  if (!badge) {
    badge=document.createElement('span'); badge.className='dms-notif-badge';
    badge.style.cssText='position:absolute;top:-6px;right:-6px;background:var(--error);color:#fff;font-size:.62rem;font-weight:700;min-width:16px;height:16px;border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0 4px;border:2px solid #fff;pointer-events:none;font-family:Plus Jakarta Sans,sans-serif;';
    bell.style.position='relative'; bell.appendChild(badge);
    if(dot) dot.style.display='none';
  }
  badge.textContent = unread>0?(unread>9?'9+':unread):'';
  badge.style.display = unread>0?'flex':'none';
}

function openNotifPanel() {
  const existing=document.getElementById('dms-notif-panel');
  if(existing){existing.remove();return;}
  const panel=document.createElement('div'); panel.id='dms-notif-panel';
  panel.style.cssText='position:fixed;top:68px;right:16px;width:360px;max-height:480px;background:#fff;border:1px solid #E5E7EB;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.15);z-index:9999;overflow:hidden;display:flex;flex-direction:column;animation:entPanelIn .2s ease;font-family:DM Sans,sans-serif;';
  const typeIcons={allocation:'🏠',payment:'💳',system:'⚙️',alert:'⚠️',approval:'✅'};
  const unread=ENT_DB.notifications.filter(n=>!n.read).length;
  panel.innerHTML=`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #E5E7EB;">
      <div style="display:flex;align-items:center;gap:8px;">
        <strong style="font-size:.95rem;font-family:Plus Jakarta Sans,sans-serif;">Notifications</strong>
        ${unread>0?`<span style="background:#4F46E5;color:#fff;font-size:.68rem;font-weight:700;padding:2px 7px;border-radius:20px;">${unread} new</span>`:''}
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button onclick="markAllNotifsRead()" style="font-size:.75rem;color:#4F46E5;background:none;border:none;cursor:pointer;font-weight:600;">Mark all read</button>
        <button onclick="document.getElementById('dms-notif-panel').remove()" style="background:#F3F4F6;border:none;border-radius:6px;width:24px;height:24px;cursor:pointer;">✕</button>
      </div>
    </div>
    <div style="overflow-y:auto;flex:1;" id="dms-notif-list">
      ${ENT_DB.notifications.slice(0,10).map(n=>`
        <div onclick="readNotif(${n.id})" style="display:flex;gap:10px;padding:12px 14px;cursor:pointer;background:${!n.read?'#EEF2FF':'#fff'};border-bottom:1px solid #F3F4F6;">
          <div style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0;background:${!n.read?'#E0E7FF':'#F3F4F6'};">${typeIcons[n.type]||'🔔'}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:.86rem;font-weight:${!n.read?700:500};margin-bottom:2px;">${n.title}</div>
            <div style="font-size:.78rem;color:#6B7280;line-height:1.4;">${n.body}</div>
            <div style="font-size:.7rem;color:#9CA3AF;margin-top:3px;">${fmtDT(n.date)} · ${n.channel}</div>
          </div>
          ${!n.read?'<div style="width:7px;height:7px;border-radius:50%;background:#4F46E5;flex-shrink:0;margin-top:5px;"></div>':''}
        </div>`).join('')}
      ${ENT_DB.notifications.length===0?'<div style="text-align:center;padding:32px;color:#9CA3AF;font-size:.88rem;"><div style="font-size:1.8rem;margin-bottom:8px;opacity:.4;">🔔</div>No notifications</div>':''}
    </div>
    <div style="padding:10px 14px;border-top:1px solid #E5E7EB;text-align:center;">
      <a href="sys-notifications.html" style="font-size:.82rem;color:#4F46E5;font-weight:600;">View all notifications →</a>
    </div>`;
  document.body.appendChild(panel);
  setTimeout(()=>{ document.addEventListener('click',function h(e){ if(!panel.contains(e.target)){panel.remove();document.removeEventListener('click',h);} }); },100);
}

window.readNotif      = (id) => { const n=ENT_DB.notifications.find(x=>x.id===id); if(n)n.read=true; updateNotifBell(); openNotifPanel(); openNotifPanel(); };
window.markAllNotifsRead = () => { ENT_DB.notifications.forEach(n=>n.read=true); updateNotifBell(); const p=document.getElementById('dms-notif-panel'); if(p){p.remove();openNotifPanel();} };

/* Enterprise launcher dropdown */
function openLauncherMenu(anchor) {
  const existing=document.getElementById('dms-launcher');
  if(existing){existing.remove();return;}
  const rect=anchor.getBoundingClientRect();
  const menu=document.createElement('div'); menu.id='dms-launcher';
  menu.style.cssText=`position:fixed;top:${rect.bottom+8}px;left:${Math.min(rect.left,window.innerWidth-460)}px;width:440px;background:#fff;border:1px solid #E5E7EB;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.14);z-index:9998;padding:14px;animation:entPanelIn .2s ease;font-family:DM Sans,sans-serif;`;
  const groups=[
    { label:'👤 User & Access', items:[{icon:'👥',label:'User Management',href:'sys-users.html'},{icon:'🔐',label:'Roles & Permissions',href:'sys-roles.html'},{icon:'🛡',label:'Security Policies',href:'sys-security.html'}] },
    { label:'💬 Communication', items:[{icon:'🔔',label:'Notifications',href:'sys-notifications.html'},{icon:'📁',label:'Documents',href:'sys-documents.html'}] },
    { label:'💰 Finance',       items:[{icon:'📊',label:'Budget & Finance',href:'sys-budget.html'},{icon:'💸',label:'Expenses & Income',href:'sys-expenses.html'},{icon:'📈',label:'Reports & Analytics',href:'sys-reports.html'}] },
    { label:'⚙️ System',        items:[{icon:'✅',label:'Approval Workflows',href:'sys-approvals.html'},{icon:'⚙️',label:'System Settings',href:'sys-settings.html'},{icon:'📜',label:'Audit Logs',href:'sys-audit.html'},{icon:'🔗',label:'API Integrations',href:'sys-api.html'},{icon:'💾',label:'Backup & Data',href:'sys-backup.html'}] },
  ];
  const title=document.createElement('div');
  title.style.cssText='font-size:.8rem;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-family:Plus Jakarta Sans,sans-serif;';
  title.textContent='⚡ Enterprise Modules'; menu.appendChild(title);
  const grid=document.createElement('div'); grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;';
  groups.forEach(g=>{
    const ge=document.createElement('div'); ge.style.cssText='background:#F9FAFB;border-radius:10px;padding:10px;';
    const gl=document.createElement('div'); gl.style.cssText='font-size:.74rem;font-weight:700;color:#6B7280;margin-bottom:6px;font-family:Plus Jakarta Sans,sans-serif;'; gl.textContent=g.label; ge.appendChild(gl);
    g.items.forEach(item=>{
      const link=document.createElement('div');
      link.style.cssText='display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:7px;cursor:pointer;font-size:.84rem;color:#111827;transition:background .15s;';
      link.innerHTML=`<span>${item.icon}</span><span>${item.label}</span>`;
      link.onmouseover=()=>link.style.background='#EEF2FF'; link.onmouseout=()=>link.style.background='';
      link.addEventListener('click',()=>Router.go(item.href));
      ge.appendChild(link);
    });
    grid.appendChild(ge);
  });
  menu.appendChild(grid); document.body.appendChild(menu);
  setTimeout(()=>{ document.addEventListener('click',function h(e){ if(!menu.contains(e.target)&&e.target!==anchor){menu.remove();document.removeEventListener('click',h);} }); },100);
}

/* Inject enterprise nav section into admin sidebars */
function injectEnterpriseSidebarSection() {
  const navEl = $('.sidebar-nav'); if(!navEl||navEl.querySelector('[data-ent]')) return;
  const label=document.createElement('div'); label.className='sidebar-section-label'; label.style.marginTop='10px'; label.innerHTML='⚡ Enterprise'; navEl.appendChild(label);
  const items=[
    {s:'sys-users',icon:'👥',label:'User Management'},{s:'sys-roles',icon:'🔐',label:'Roles & Permissions'},
    {s:'sys-security',icon:'🛡',label:'Security Policies'},{s:'sys-notifications',icon:'🔔',label:'Notifications'},
    {s:'sys-documents',icon:'📁',label:'Documents'},{s:'sys-budget',icon:'📊',label:'Budget & Finance'},
    {s:'sys-expenses',icon:'💸',label:'Expenses & Income'},{s:'sys-reports',icon:'📈',label:'Reports & Analytics'},
    {s:'sys-approvals',icon:'✅',label:'Approval Workflows'},{s:'sys-settings',icon:'⚙️',label:'System Settings'},
    {s:'sys-audit',icon:'📜',label:'Audit Logs'},{s:'sys-api',icon:'🔗',label:'API Integrations'},
    {s:'sys-backup',icon:'💾',label:'Backup & Data'},
  ];
  const page=document.body.dataset.page||'';
  items.forEach(item=>{
    const div=document.createElement('div'); div.className='nav-item'+(page===item.s?' active':'');
    div.setAttribute('data-ent',item.s); div.style.cursor='pointer';
    div.innerHTML=`<span class="nav-icon">${item.icon}</span> ${item.label}`;
    div.addEventListener('click',()=>Router.go(item.s+'.html'));
    navEl.appendChild(div);
  });
}

/* Build enterprise sidebar for sys-* pages */
function buildEnterpriseSidebar(activeSection) {
  const navEl=$('.sidebar-nav'); if(!navEl) return;
  const coreItems=[
    {s:'admin-dashboard',icon:'⊞',label:'Dashboard'},{s:'admin-rooms',icon:'🏠',label:'Manage Rooms'},
    {s:'admin-allocations',icon:'📋',label:'Allocations'},{s:'admin-payments',icon:'💰',label:'Payments'},
  ];
  const entItems=[
    {s:'sys-users',icon:'👥',label:'User Management'},{s:'sys-roles',icon:'🔐',label:'Roles & Permissions'},
    {s:'sys-security',icon:'🛡',label:'Security Policies'},{s:'sys-notifications',icon:'🔔',label:'Notifications'},
    {s:'sys-documents',icon:'📁',label:'Documents'},{s:'sys-budget',icon:'📊',label:'Budget & Finance'},
    {s:'sys-expenses',icon:'💸',label:'Expenses & Income'},{s:'sys-reports',icon:'📈',label:'Reports & Analytics'},
    {s:'sys-approvals',icon:'✅',label:'Approval Workflows'},{s:'sys-settings',icon:'⚙️',label:'System Settings'},
    {s:'sys-audit',icon:'📜',label:'Audit Logs'},{s:'sys-api',icon:'🔗',label:'API Integrations'},
    {s:'sys-backup',icon:'💾',label:'Backup & Data'},
  ];
  navEl.innerHTML = `<div class="sidebar-section-label">Core</div>`
    + coreItems.map(i=>`<div class="nav-item${activeSection===i.s?' active':''}" style="cursor:pointer;" onclick="Router.go('${i.s}.html')"><span class="nav-icon">${i.icon}</span> ${i.label}</div>`).join('')
    + `<div class="sidebar-section-label" style="margin-top:10px;">⚡ Enterprise</div>`
    + entItems.map(i=>`<div class="nav-item${activeSection===i.s?' active':''}" style="cursor:pointer;" onclick="Router.go('${i.s}.html')"><span class="nav-icon">${i.icon}</span> ${i.label}</div>`).join('');
}

/* Inject ⚡ Enterprise button into header */
function injectEnterpriseHeaderBtn() {
  const hr=$('.header-right'); if(!hr||hr.querySelector('#dms-ent-btn')) return;
  const btn=document.createElement('button'); btn.id='dms-ent-btn';
  btn.style.cssText='display:inline-flex;align-items:center;gap:6px;padding:7px 12px;background:linear-gradient(135deg,#4F46E5,#7C3AED);color:#fff;border:none;border-radius:8px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:Plus Jakarta Sans,sans-serif;box-shadow:0 2px 8px rgba(79,70,229,.3);transition:all .18s ease;white-space:nowrap;';
  btn.innerHTML='⚡ Enterprise';
  btn.onmouseover=()=>btn.style.transform='translateY(-1px)'; btn.onmouseout=()=>btn.style.transform='';
  btn.addEventListener('click',(e)=>{e.stopPropagation();openLauncherMenu(btn);});
  const notifBtn=hr.querySelector('.notif-btn');
  if(notifBtn) hr.insertBefore(btn,notifBtn); else hr.appendChild(btn);
}

/* ═══════════════════════════════════════════
   SECTION 5 — TABLE RENDERERS (shared)
═══════════════════════════════════════════ */
function renderStudentAllocationsTable(selector, allocations) {
  const tbody=$(selector); if(!tbody) return;
  tbody.innerHTML = allocations.map(a=>`<tr>
    <td><strong>${a.roomNumber}</strong></td>
    <td>${fmtDate(a.checkIn)}</td>
    <td>${fmtDate(a.checkOut)}</td>
    <td><span class="badge ${a.status==='active'?'badge-green':a.status==='pending'?'badge-yellow':'badge-gray'}">${a.status}</span></td>
  </tr>`).join('') || `<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-muted)">No allocations found.</td></tr>`;
}

function renderAdminAllocationsTable(selector, allocations) {
  const tbody=$(selector); if(!tbody) return;
  tbody.innerHTML = allocations.map(a=>`<tr>
    <td><strong>${a.studentName}</strong></td>
    <td>${a.roomNumber}</td>
    <td>${fmtDate(a.checkIn)} → ${fmtDate(a.checkOut)}</td>
    <td><span class="badge ${a.status==='active'?'badge-green':a.status==='pending'?'badge-yellow':'badge-gray'}">${a.status}</span></td>
    <td><button class="btn btn-secondary btn-sm view-alloc-btn" data-id="${a.id}">View</button></td>
  </tr>`).join('') || `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted)">No allocations found.</td></tr>`;
  $$('.view-alloc-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const alloc=DB.allocations.find(a=>a.id===parseInt(btn.dataset.id)); if(!alloc) return;
      const modal=$('#alloc-detail-modal');
      if(modal){ setText('#detail-student',alloc.studentName); setText('#detail-room',alloc.roomNumber); setText('#detail-checkin',fmtDate(alloc.checkIn)); setText('#detail-checkout',fmtDate(alloc.checkOut)); setText('#detail-status',alloc.status.charAt(0).toUpperCase()+alloc.status.slice(1)); openModal('#alloc-detail-modal'); }
    });
  });
}

/* ═══════════════════════════════════════════
   SECTION 6 — AUTH PAGES
═══════════════════════════════════════════ */
function initLoginPage() {
  let selectedRole='student';
  $$('.role-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ $$('.role-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); selectedRole=btn.dataset.role; }); });
  $$('.demo-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const r=btn.dataset.role; $('#login-email').value=r==='admin'?'admin@demo.com':'student@demo.com'; $('#login-password').value=r==='admin'?'admin1234':'demo1234'; $$('.role-btn').forEach(b=>b.classList.toggle('active',b.dataset.role===r)); selectedRole=r; }); });
  const form=$('#login-form'); if(!form) return;
  form.addEventListener('submit', async e=>{
    e.preventDefault(); clearErrors();
    const email=$('#login-email').value.trim(), password=$('#login-password').value.trim();
    let valid=true;
    if(!email)    { showFieldError('email-error','Email is required'); valid=false; }
    if(!password) { showFieldError('pass-error','Password is required'); valid=false; }
    if(!valid) return;
    const btn=$('#login-btn'); setLoading(btn,true); await sleep(800);
    const user=DB.users.find(u=>u.email===email&&u.password===password&&u.role===selectedRole);
    setLoading(btn,false);
    if(!user){ showAlert('login-alert','Invalid credentials or role mismatch.','error'); return; }
    Session.set(user);
    addAuditLog(user.name,'LOGIN','Auth','Successful login');
    showAlert('login-alert',`Welcome back, ${user.name}! Redirecting…`,'success');
    setTimeout(()=>Router.go(user.role==='admin'?'admin-dashboard.html':'student-dashboard.html'),900);
  });
  initPasswordToggles();
}

function initRegisterPage() {
  let selectedRole='student';
  $$('.role-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ $$('.role-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); selectedRole=btn.dataset.role; }); });
  const form=$('#register-form'); if(!form) return;
  form.addEventListener('submit', async e=>{
    e.preventDefault(); clearErrors();
    const name=$('#reg-name').value.trim(), email=$('#reg-email').value.trim(), phone=$('#reg-phone').value.trim(), password=$('#reg-password').value.trim(), confirm=$('#reg-confirm').value.trim();
    let valid=true;
    if(!name)                   { showFieldError('name-error','Full name is required'); valid=false; }
    if(!email||!email.includes('@')){ showFieldError('email-error','Valid email is required'); valid=false; }
    if(!phone)                  { showFieldError('phone-error','Phone number is required'); valid=false; }
    if(password.length<6)       { showFieldError('pass-error','Password must be at least 6 characters'); valid=false; }
    if(password!==confirm)      { showFieldError('confirm-error','Passwords do not match'); valid=false; }
    if(DB.users.find(u=>u.email===email)){ showFieldError('email-error','Email already registered'); valid=false; }
    if(!valid) return;
    const btn=$('#register-btn'); setLoading(btn,true); await sleep(900);
    const newUser={ id:DB.users.length+1, name, email, phone, password, role:selectedRole };
    DB.users.push(newUser);
    ENT_DB.userProfiles.push({ userId:newUser.id, status:'active', joinDate:new Date().toISOString().split('T')[0], lastLogin:null, twoFA:false, loginAttempts:0 });
    addAuditLog(name,'CREATE','User',`Registered new account: ${email}`);
    setLoading(btn,false);
    form.style.display='none';
    const success=$('#reg-success');
    if(success){ success.classList.remove('hidden'); setText('#success-name',name); }
  });
  initPasswordToggles();
}

/* ═══════════════════════════════════════════
   SECTION 7 — STUDENT PAGES
═══════════════════════════════════════════ */
function initStudentNav(active) {
  setActiveNav(active);
  $$('.nav-item[data-section]').forEach(item=>{ item.addEventListener('click',()=>{ const m={'dashboard':'student-dashboard.html','rooms':'student-rooms.html','allocations':'student-allocations.html','payments':'student-payments.html'}; const p=m[item.dataset.section]; if(p)Router.go(p); }); });
}

function initStudentDashboard() {
  if(!Router.protect('student')) return;
  loadUserInfo(); initSidebar();
  const user=Session.get();
  const myAllocs=DB.allocations.filter(a=>a.studentId===user.id);
  const activeAlloc=myAllocs.find(a=>a.status==='active');
  setText('#stat-active-room', activeAlloc?activeAlloc.roomNumber:'—');
  setText('#stat-total-allocs', myAllocs.length);
  setText('#stat-payment-status', activeAlloc?'Paid ✓':'None');
  renderStudentAllocationsTable('#recent-allocs-body', myAllocs.slice(0,3));
  initStudentNav('dashboard');
  $('#logout-btn')?.addEventListener('click',logout);
}

function initStudentRoomsPage() {
  if(!Router.protect('student')) return;
  loadUserInfo(); initSidebar(); initStudentNav('rooms');
  let filterType='all', filterStatus='all';
  renderRooms();
  $$('.filter-chip[data-type]').forEach(chip=>{ chip.addEventListener('click',()=>{ $$('.filter-chip[data-type]').forEach(c=>c.classList.remove('active')); chip.classList.add('active'); filterType=chip.dataset.type; renderRooms(); }); });
  $$('.filter-chip[data-status]').forEach(chip=>{ chip.addEventListener('click',()=>{ $$('.filter-chip[data-status]').forEach(c=>c.classList.remove('active')); chip.classList.add('active'); filterStatus=chip.dataset.status; renderRooms(); }); });
  function renderRooms() {
    const container=$('#rooms-container'); if(!container) return;
    let rooms=DB.rooms;
    if(filterType!=='all')   rooms=rooms.filter(r=>r.type.toLowerCase()===filterType);
    if(filterStatus!=='all') rooms=rooms.filter(r=>r.status===filterStatus);
    container.innerHTML='';
    if(!rooms.length){ container.innerHTML=`<div class="empty-state"><div class="empty-state-icon">🏠</div><h3>No rooms found</h3><p>Try adjusting your filters.</p></div>`; return; }
    rooms.forEach(room=>{
      const card=document.createElement('div'); card.className='room-card';
      card.innerHTML=`<div class="room-card-top"><div class="room-number">${room.number}</div><span class="badge ${room.status==='available'?'badge-green':'badge-red'}">${room.status==='available'?'Available':'Full'}</span></div>
      <div class="room-card-body"><div class="room-info-row"><span>Type</span><span>${room.type}</span></div><div class="room-info-row"><span>Floor</span><span>${room.floor}</span></div><div class="room-info-row"><span>Capacity</span><span>${room.capacity} person${room.capacity>1?'s':''}</span></div>
      <div class="room-price">${fmt(room.price)} <small>/month</small></div>
      ${room.status!=='full'?`<button class="btn btn-primary btn-full btn-sm" data-room-id="${room.id}">Select Room</button>`:`<button class="btn btn-secondary btn-full btn-sm" disabled>Room Full</button>`}</div>`;
      container.appendChild(card);
    });
    $$('.btn[data-room-id]').forEach(btn=>{ btn.addEventListener('click',()=>openAllocationModal(DB.rooms.find(r=>r.id===parseInt(btn.dataset.roomId)))); });
  }
  function openAllocationModal(room) {
    if(!room) return;
    setText('#modal-room-number',room.number); setText('#modal-room-type',room.type); setText('#modal-room-price',fmt(room.price)+'/month');
    $('#modal-room-id').value=room.id;
    const today=new Date().toISOString().split('T')[0]; $('#alloc-checkin').min=today; $('#alloc-checkout').min=today;
    openModal('#allocation-modal');
  }
  $('#close-allocation-modal')?.addEventListener('click',()=>closeModal('#allocation-modal'));
  $('#confirm-allocation-btn')?.addEventListener('click', async()=>{
    const roomId=parseInt($('#modal-room-id').value), checkIn=$('#alloc-checkin').value, checkOut=$('#alloc-checkout').value, user=Session.get();
    if(!checkIn||!checkOut){ showToast('Select check-in and check-out dates.','error'); return; }
    if(checkOut<=checkIn)  { showToast('Check-out must be after check-in.','error'); return; }
    const btn=$('#confirm-allocation-btn'); setLoading(btn,true); await sleep(900);
    const room=DB.rooms.find(r=>r.id===roomId);
    DB.allocations.push({ id:DB.allocations.length+1, studentId:user.id, studentName:user.name, roomId, roomNumber:room.number, checkIn, checkOut, status:'pending', paymentId:null });
    room.status='full';
    addAuditLog(user.name,'CREATE','Allocation',`Booked room ${room.number}`);
    addNotification('allocation','Room Allocated',`${user.name} booked room ${room.number}.`);
    setLoading(btn,false); closeModal('#allocation-modal');
    showToast('Room allocated! Proceed to payment.','success');
    setTimeout(()=>Router.go('student-payments.html'),1200);
  });
  $('#logout-btn')?.addEventListener('click',logout);
}

function initStudentAllocationsPage() {
  if(!Router.protect('student')) return;
  loadUserInfo(); initSidebar(); initStudentNav('allocations');
  const user=Session.get();
  renderStudentAllocationsTable('#allocs-tbody', DB.allocations.filter(a=>a.studentId===user.id));
  $('#logout-btn')?.addEventListener('click',logout);
}

function initStudentPaymentsPage() {
  if(!Router.protect('student')) return;
  loadUserInfo(); initSidebar(); initStudentNav('payments');
  const user=Session.get();
  const myPayments=DB.payments.filter(p=>p.studentId===user.id);
  const pendingAlloc=DB.allocations.find(a=>a.studentId===user.id&&a.status==='pending');
  const payForm=$('#pay-form-section'), noPending=$('#no-pending');
  if(pendingAlloc) {
    payForm?.classList.remove('hidden'); noPending?.classList.add('hidden');
    const room=DB.rooms.find(r=>r.id===pendingAlloc.roomId);
    const months=Math.ceil((new Date(pendingAlloc.checkOut)-new Date(pendingAlloc.checkIn))/(1000*60*60*24*30));
    const total=(room?.price||0)*Math.max(months,1);
    setText('#pay-room',pendingAlloc.roomNumber); setText('#pay-checkin',fmtDate(pendingAlloc.checkIn));
    setText('#pay-checkout',fmtDate(pendingAlloc.checkOut)); setText('#pay-monthly',fmt(room?.price||0)); setText('#pay-total',fmt(total));
    $('#pay-now-btn')?.addEventListener('click', async()=>{
      const method=$('#pay-method').value; if(!method){ showToast('Select a payment method.','error'); return; }
      const btn=$('#pay-now-btn'); setLoading(btn,true); await sleep(1200);
      const payment={ id:DB.payments.length+1, allocationId:pendingAlloc.id, studentId:user.id, studentName:user.name, amount:total, date:new Date().toISOString().split('T')[0], method, status:'paid' };
      DB.payments.push(payment); pendingAlloc.status='active'; pendingAlloc.paymentId=payment.id;
      addAuditLog(user.name,'PAY','Payment',`Paid ${fmt(total)} for allocation #${pendingAlloc.id}`);
      addNotification('payment','Payment Received',`${user.name} paid ${fmt(total)} for room ${pendingAlloc.roomNumber}.`);
      setLoading(btn,false); payForm?.classList.add('hidden');
      const successEl=$('#pay-success');
      if(successEl){ successEl.classList.remove('hidden'); setText('#success-amount',fmt(total)); setText('#success-method',method); }
      showToast('Payment successful!','success');
    });
  } else { payForm?.classList.add('hidden'); noPending?.classList.remove('hidden'); }
  const tbody=$('#pay-history-tbody');
  if(tbody) tbody.innerHTML=myPayments.map(p=>`<tr><td>${p.allocationId}</td><td>${fmt(p.amount)}</td><td>${fmtDate(p.date)}</td><td>${p.method}</td><td><span class="badge badge-green">Paid</span></td></tr>`).join('')||`<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--text-muted)">No payment history.</td></tr>`;
  $('#logout-btn')?.addEventListener('click',logout);
}

/* ═══════════════════════════════════════════
   SECTION 8 — ADMIN CORE PAGES
═══════════════════════════════════════════ */
function initAdminNav(active) {
  setActiveNav(active);
  $$('.nav-item[data-section]').forEach(item=>{ item.addEventListener('click',()=>{ const m={'dashboard':'admin-dashboard.html','rooms':'admin-rooms.html','allocations':'admin-allocations.html','payments':'admin-payments.html'}; const p=m[item.dataset.section]; if(p)Router.go(p); }); });
}

function initAdminDashboard() {
  if(!Router.protect('admin')) return;
  loadUserInfo(); initSidebar();
  setText('#stat-total-rooms',    DB.rooms.length);
  setText('#stat-occupied-rooms', DB.rooms.filter(r=>r.status==='full').length);
  setText('#stat-revenue',        fmt(DB.payments.reduce((s,p)=>s+p.amount,0)));
  setText('#stat-students',       DB.users.filter(u=>u.role==='student').length);
  renderAdminAllocationsTable('#recent-allocs-body', DB.allocations.slice(0,4));
  initAdminNav('dashboard');
  injectEnterpriseSidebarSection();
  injectEnterpriseHeaderBtn();
  updateNotifBell();
  $('#notif-btn, .notif-btn')?.addEventListener('click',(e)=>{e.stopPropagation();openNotifPanel();});
  $('#logout-btn')?.addEventListener('click',logout);
}

function initAdminRoomsPage() {
  if(!Router.protect('admin')) return;
  loadUserInfo(); initSidebar(); initAdminNav('rooms');
  injectEnterpriseSidebarSection(); injectEnterpriseHeaderBtn(); updateNotifBell();
  renderAdminRoomsTable();
  $('#add-room-btn')?.addEventListener('click',()=>{ resetRoomForm(); openModal('#room-modal'); });
  $('#close-room-modal')?.addEventListener('click',()=>closeModal('#room-modal'));
  $('#save-room-btn')?.addEventListener('click', async()=>{
    const num=$('#room-number-input').value.trim(), type=$('#room-type-input').value, price=parseFloat($('#room-price-input').value), status=$('#room-status-input').value;
    if(!num||!type||!price){ showToast('Fill all fields.','error'); return; }
    const btn=$('#save-room-btn'); setLoading(btn,true); await sleep(600);
    const editId=$('#room-edit-id').value;
    if(editId){ const r=DB.rooms.find(r=>r.id===parseInt(editId)); if(r){r.number=num;r.type=type;r.price=price;r.status=status;} addAuditLog('Admin User','UPDATE','Room',`Updated room ${num}`); }
    else       { DB.rooms.push({id:DB.rooms.length+1,number:num,type,price,status,capacity:type==='Single'?1:2,floor:1}); addAuditLog('Admin User','CREATE','Room',`Added room ${num}`); }
    setLoading(btn,false); closeModal('#room-modal'); renderAdminRoomsTable();
    showToast(editId?'Room updated!':'Room added!','success');
  });
  $('#close-delete-modal')?.addEventListener('click',()=>closeModal('#delete-modal'));
  $('#cancel-delete-btn')?.addEventListener('click',()=>closeModal('#delete-modal'));
  $('#confirm-delete-btn')?.addEventListener('click', async()=>{
    const btn=$('#confirm-delete-btn'); setLoading(btn,true); await sleep(600);
    const id=parseInt($('#delete-room-id').value), idx=DB.rooms.findIndex(r=>r.id===id);
    if(idx>-1){ addAuditLog('Admin User','DELETE','Room',`Deleted room ID ${id}`); DB.rooms.splice(idx,1); }
    setLoading(btn,false); closeModal('#delete-modal'); renderAdminRoomsTable(); showToast('Room deleted.','default');
  });
  $('#logout-btn')?.addEventListener('click',logout);
}

function renderAdminRoomsTable() {
  const tbody=$('#rooms-tbody'); if(!tbody) return;
  tbody.innerHTML=DB.rooms.map(r=>`<tr>
    <td><strong>${r.number}</strong></td><td>${r.type}</td><td>${fmt(r.price)}/mo</td>
    <td><span class="badge ${r.status==='available'?'badge-green':'badge-red'}">${r.status==='available'?'Available':'Full'}</span></td>
    <td><div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm edit-room-btn" data-id="${r.id}">✏ Edit</button><button class="btn btn-danger btn-sm del-room-btn" data-id="${r.id}">🗑 Delete</button></div></td>
  </tr>`).join('');
  $$('.edit-room-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const r=DB.rooms.find(x=>x.id===parseInt(btn.dataset.id)); if(!r) return; $('#room-number-input').value=r.number; $('#room-type-input').value=r.type; $('#room-price-input').value=r.price; $('#room-status-input').value=r.status; $('#room-edit-id').value=r.id; setText('#room-modal-title','Edit Room'); openModal('#room-modal'); }); });
  $$('.del-room-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ $('#delete-room-id').value=btn.dataset.id; openModal('#delete-modal'); }); });
}

function resetRoomForm() {
  $$('#room-number-input,#room-type-input,#room-price-input').forEach(el=>el.value='');
  $('#room-status-input').value='available'; $('#room-edit-id').value=''; setText('#room-modal-title','Add New Room');
}

function initAdminAllocationsPage() {
  if(!Router.protect('admin')) return;
  loadUserInfo(); initSidebar(); initAdminNav('allocations');
  injectEnterpriseSidebarSection(); injectEnterpriseHeaderBtn(); updateNotifBell();
  renderAdminAllocationsTable('#allocs-tbody', DB.allocations);
  $$('.filter-chip[data-status]').forEach(chip=>{ chip.addEventListener('click',()=>{ $$('.filter-chip[data-status]').forEach(c=>c.classList.remove('active')); chip.classList.add('active'); const f=chip.dataset.status; renderAdminAllocationsTable('#allocs-tbody', f==='all'?DB.allocations:DB.allocations.filter(a=>a.status===f)); }); });
  $('#close-alloc-modal')?.addEventListener('click',()=>closeModal('#alloc-detail-modal'));
  $('#logout-btn')?.addEventListener('click',logout);
}

function initAdminPaymentsPage() {
  if(!Router.protect('admin')) return;
  loadUserInfo(); initSidebar(); initAdminNav('payments');
  injectEnterpriseSidebarSection(); injectEnterpriseHeaderBtn(); updateNotifBell();
  const tbody=$('#payments-tbody');
  if(tbody) tbody.innerHTML=DB.payments.map(p=>`<tr><td><strong>${p.studentName}</strong></td><td>${fmt(p.amount)}</td><td>${fmtDate(p.date)}</td><td>${p.method}</td><td><span class="badge badge-green">Paid</span></td></tr>`).join('');
  setText('#total-revenue', fmt(DB.payments.reduce((s,p)=>s+p.amount,0)));
  $('#logout-btn')?.addEventListener('click',logout);
}

/* ═══════════════════════════════════════════
   SECTION 9 — ENTERPRISE PAGES
   All sys-* pages share one sidebar builder
═══════════════════════════════════════════ */
function entProtect() {
  const user=Session.get();
  if(!user){ Router.go('login.html'); return false; }
  if(user.role!=='admin'){ Router.go('student-dashboard.html'); return false; }
  return true;
}

function entInit(activeSection) {
  if(!entProtect()) return false;
  loadUserInfo(); initSidebar(); buildEnterpriseSidebar(activeSection);
  updateNotifBell();
  $('.notif-btn')?.addEventListener('click',(e)=>{e.stopPropagation();openNotifPanel();});
  $('#logout-btn')?.addEventListener('click',logout);
  $$('.modal-overlay').forEach(ov=>{ ov.addEventListener('click',e=>{ if(e.target===ov) closeAllModals(); }); });
  return true;
}

/* ── sys-users ── */
function initSysUsers() {
  if(!entInit('sys-users')) return;
  function getUsers(){ return DB.users.map(u=>({...u,...(ENT_DB.userProfiles.find(p=>p.userId===u.id)||{})})); }
  let allUsers=getUsers();
  function renderStats(){ setText('#stat-total-users',allUsers.length); setText('#stat-active-users',allUsers.filter(u=>u.status!=='suspended').length); setText('#stat-students',allUsers.filter(u=>u.role==='student').length); setText('#stat-admins',allUsers.filter(u=>u.role==='admin').length); }
  function renderTable(users) {
    setText('#user-count-badge',users.length+' users');
    const tbody=$('#users-tbody'); if(!tbody) return;
    tbody.innerHTML=users.map(u=>`<tr>
      <td><div style="display:flex;align-items:center;gap:8px;"><div class="user-avatar" style="width:30px;height:30px;font-size:.75rem;background:var(--purple-light);color:var(--purple);">${u.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}</div><span style="font-weight:600;">${u.name}</span></div></td>
      <td style="color:var(--text-muted);font-size:.85rem;">${u.email}</td>
      <td><span class="badge ${u.role==='admin'?'badge-indigo':'badge-gray'}">${u.role}</span></td>
      <td><span class="badge ${(u.status||'active')==='active'?'badge-green':'badge-red'}">${u.status||'active'}</span></td>
      <td style="font-size:.83rem;color:var(--text-muted);">${fmtDate(u.lastLogin)||'—'}</td>
      <td>${u.twoFA?'✅':'—'}</td>
      <td><div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm view-user-btn" data-id="${u.id}">View</button><button class="btn btn-secondary btn-sm edit-user-btn" data-id="${u.id}">Edit</button></div></td>
    </tr>`).join('')||`<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">No users found.</td></tr>`;
    $$('.view-user-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const u=allUsers.find(x=>x.id===parseInt(btn.dataset.id)); if(!u)return; const ini=u.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase(); setText('#detail-avatar',ini); setText('#detail-name',u.name); setText('#detail-email',u.email); setText('#detail-role',u.role); setText('#detail-status',u.status||'active'); setText('#detail-phone',u.phone||'—'); setText('#detail-last-login',fmtDate(u.lastLogin)||'—'); setText('#detail-2fa',u.twoFA?'Enabled':'Disabled'); setText('#detail-joined',fmtDate(u.joinDate)||'—'); $('#suspend-user-btn').dataset.id=u.id; openModal('#user-detail-modal'); }); });
    $$('.edit-user-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const u=allUsers.find(x=>x.id===parseInt(btn.dataset.id)); if(!u)return; $('#u-name').value=u.name; $('#u-email').value=u.email; $('#u-phone').value=u.phone||''; $('#u-role').value=u.role; $('#u-status').value=u.status||'active'; $('#user-edit-id').value=u.id; setText('#user-modal-title','Edit User'); openModal('#user-modal'); }); });
  }
  function applyFilters(){ const q=($('#user-search')?.value||'').toLowerCase(), role=$('#user-role-filter')?.value, status=$('#user-status-filter')?.value; return allUsers.filter(u=>(!q||u.name.toLowerCase().includes(q)||u.email.toLowerCase().includes(q))&&(role==='all'||u.role===role)&&(status==='all'||(u.status||'active')===status)); }
  ['#user-search','#user-role-filter','#user-status-filter'].forEach(s=>{ $('#users-tbody'); EntUtil?.$; const el=$(s); if(el){el.addEventListener('input',()=>renderTable(applyFilters())); el.addEventListener('change',()=>renderTable(applyFilters()));} });
  $('#suspend-user-btn')?.addEventListener('click',()=>{ const id=parseInt($('#suspend-user-btn').dataset.id); const p=ENT_DB.userProfiles.find(x=>x.userId===id); if(p)p.status='suspended'; allUsers=getUsers(); renderTable(applyFilters()); renderStats(); closeModal('#user-detail-modal'); addAuditLog('Admin User','UPDATE','User',`Suspended user ID ${id}`); showToast('User suspended.','default'); });
  $('#add-user-btn')?.addEventListener('click',()=>{ ['#u-name','#u-email','#u-phone','#u-password'].forEach(s=>{const el=$(s);if(el)el.value='';}); $('#u-role').value='student'; $('#u-status').value='active'; $('#user-edit-id').value=''; setText('#user-modal-title','Add New User'); openModal('#user-modal'); });
  $('#save-user-btn')?.addEventListener('click', async()=>{ const btn=$('#save-user-btn'); setLoading(btn,true); await sleep(700); const name=$('#u-name').value.trim(), email=$('#u-email').value.trim(); if(!name||!email){showToast('Name and email required.','error');setLoading(btn,false);return;} const editId=$('#user-edit-id').value; if(!editId){ ENT_DB.userProfiles.push({userId:DB.users.length+1,status:$('#u-status').value,joinDate:new Date().toISOString().split('T')[0],lastLogin:null,twoFA:false,loginAttempts:0}); DB.users.push({id:DB.users.length+1,name,email,phone:$('#u-phone').value,password:'temp1234',role:$('#u-role').value}); } addAuditLog('Admin User',editId?'UPDATE':'CREATE','User',`${editId?'Updated':'Created'} user ${name}`); allUsers=getUsers(); renderTable(applyFilters()); renderStats(); closeModal('#user-modal'); showToast(editId?'User updated!':'User added!','success'); setLoading(btn,false); });
  renderStats(); renderTable(allUsers);
}

/* ── sys-roles ── */
function initSysRoles() {
  if(!entInit('sys-roles')) return;
  let selectedSlug=null;
  function renderRoleList(){ const list=$('#roles-list'); if(!list)return; list.innerHTML=ENT_DB.roles.map(r=>`<div class="nav-item${selectedSlug===r.slug?' active':''}" data-role-slug="${r.slug}" style="cursor:pointer;margin:2px 8px;"><span class="nav-icon">🔐</span><div style="flex:1;"><div style="font-weight:600;font-size:.88rem;">${r.name}</div><div style="font-size:.75rem;color:var(--text-muted);">${r.userCount} user${r.userCount!==1?'s':''}</div></div></div>`).join(''); $$('[data-role-slug]').forEach(el=>{ el.addEventListener('click',()=>{ selectedSlug=el.dataset.roleSlug; renderRoleList(); renderMatrix(); }); }); }
  function renderMatrix(){ if(!selectedSlug)return; const role=ENT_DB.roles.find(r=>r.slug===selectedSlug); setText('#selected-role-name',role?.name||''); const saveBtn=$('#save-perms-btn'); if(saveBtn)saveBtn.classList.remove('hidden'); const grantedIds=ENT_DB.rolePermissions[selectedSlug]||[]; const modules=[...new Set(ENT_DB.permissions.map(p=>p.module))]; const actions=[...new Set(ENT_DB.permissions.map(p=>p.action))]; let html=`<div class="table-wrap"><table class="perm-matrix"><thead><tr><th>Module</th>${actions.map(a=>`<th>${a}</th>`).join('')}</tr></thead><tbody>`; modules.forEach(mod=>{ const permsInMod=ENT_DB.permissions.filter(p=>p.module===mod); html+=`<tr><td><strong>${mod}</strong></td>`; actions.forEach(action=>{ const perm=permsInMod.find(p=>p.action===action); if(perm){ const on=grantedIds.includes(perm.id); html+=`<td><button class="perm-toggle${on?' on':''}" data-perm-id="${perm.id}"></button></td>`; } else html+=`<td style="color:var(--text-light);font-size:.75rem;">—</td>`; }); html+=`</tr>`; }); html+=`</tbody></table></div>`; const container=$('#perm-matrix-container'); if(container){container.innerHTML=html; $$('.perm-toggle').forEach(btn=>btn.addEventListener('click',()=>btn.classList.toggle('on')));} }
  $('#save-perms-btn')?.addEventListener('click', async()=>{ const btn=$('#save-perms-btn'); btn.textContent='Saving…'; btn.disabled=true; await sleep(600); ENT_DB.rolePermissions[selectedSlug]=$$('.perm-toggle.on').map(b=>parseInt(b.dataset.permId)); addAuditLog('Admin User','UPDATE','Permissions',`Updated permissions for role: ${selectedSlug}`); showToast('Permissions saved!','success'); btn.textContent='Save Changes'; btn.disabled=false; });
  $('#add-role-btn')?.addEventListener('click',()=>openModal('#role-modal'));
  $('#save-role-btn')?.addEventListener('click', async()=>{ const name=$('#r-name').value.trim(), desc=$('#r-desc').value.trim(); if(!name){showToast('Role name required.','error');return;} ENT_DB.roles.push({id:ENT_DB.roles.length+1,name,slug:name.toLowerCase().replace(/\s+/g,'_'),description:desc,userCount:0}); ENT_DB.rolePermissions[name.toLowerCase().replace(/\s+/g,'_')]=[];  addAuditLog('Admin User','CREATE','Role',`Created role: ${name}`); closeModal('#role-modal'); renderRoleList(); showToast('Role created!','success'); });
  renderRoleList();
}

/* ── sys-security ── */
function initSysSecurity() {
  if(!entInit('sys-security')) return;
  const pol=ENT_DB.securityPolicy;
  const setVal=(id,v)=>{ const el=$(id); if(el)el.value=v; };
  setVal('#pol-min-len',pol.minPasswordLength); setVal('#pol-expiry',pol.passwordExpiryDays); setVal('#pol-timeout',pol.sessionTimeout); setVal('#pol-max-attempts',pol.maxLoginAttempts);
  function syncToggle(id, val){ const btn=$(id); if(!btn)return; if(val)btn.classList.add('on'); btn.addEventListener('click',()=>btn.classList.toggle('on')); }
  syncToggle('#pol-upper',pol.requireUppercase); syncToggle('#pol-numbers',pol.requireNumbers); syncToggle('#pol-special',pol.requireSpecialChar); syncToggle('#pol-2fa',pol.twoFARequired);
  const secEvents=ENT_DB.auditLogs.filter(l=>['LOGIN','ALERT'].includes(l.action)||l.severity==='warning').slice(0,6);
  const tbody=$('#security-events-tbody'); if(tbody) tbody.innerHTML=secEvents.map(e=>`<tr><td><strong>${e.action}</strong> — ${e.detail}</td><td>${e.actor}</td><td style="font-family:monospace;font-size:.82rem;">${e.ip}</td><td style="font-size:.82rem;color:var(--text-muted);">${fmtDT(e.date)}</td><td><span class="badge ${e.severity==='warning'?'badge-yellow':'badge-indigo'}">${e.severity}</span></td></tr>`).join('');
  $('#save-security-btn')?.addEventListener('click', async()=>{ const btn=$('#save-security-btn'); btn.textContent='Saving…'; btn.disabled=true; await sleep(700); pol.minPasswordLength=parseInt($('#pol-min-len').value)||8; pol.passwordExpiryDays=parseInt($('#pol-expiry').value)||90; pol.sessionTimeout=parseInt($('#pol-timeout').value)||30; pol.maxLoginAttempts=parseInt($('#pol-max-attempts').value)||5; pol.requireUppercase=$('#pol-upper').classList.contains('on'); pol.requireNumbers=$('#pol-numbers').classList.contains('on'); pol.requireSpecialChar=$('#pol-special').classList.contains('on'); pol.twoFARequired=$('#pol-2fa').classList.contains('on'); addAuditLog('Admin User','UPDATE','Settings','Updated security policies'); showToast('Security policies saved!','success'); btn.textContent='Save All Changes'; btn.disabled=false; });
}

/* ── sys-notifications ── */
function initSysNotifications() {
  if(!entInit('sys-notifications')) return;
  const typeIcons={allocation:'🏠',payment:'💳',system:'⚙️',alert:'⚠️',approval:'✅'};
  const typeBg={allocation:'var(--primary-light)',payment:'var(--secondary-light)',system:'var(--bg-alt)',alert:'var(--warning-light)',approval:'var(--teal-light)'};
  function renderStats(){ setText('#stat-total-notifs',ENT_DB.notifications.length); setText('#stat-unread',ENT_DB.notifications.filter(n=>!n.read).length); }
  function renderNotifications(){ const list=$('#notif-list'); if(!list)return; list.innerHTML=ENT_DB.notifications.map(n=>`<div class="notif-item${!n.read?' unread':''}" data-nid="${n.id}">${!n.read?'<div class="notif-dot-indicator"></div>':'<div style="width:8px;flex-shrink:0;"></div>'}<div class="notif-icon-box" style="background:${typeBg[n.type]||'var(--bg-alt)'};">${typeIcons[n.type]||'🔔'}</div><div class="notif-content"><div class="notif-title">${n.title}</div><div class="notif-body">${n.body}</div><div class="notif-time">${fmtDT(n.date)} · ${n.channel}</div></div><button class="btn-icon mark-read-btn" data-id="${n.id}" style="${n.read?'opacity:.3':''}">✓</button></div>`).join(''); $$('.mark-read-btn').forEach(btn=>{ btn.addEventListener('click',e=>{ e.stopPropagation(); const notif=ENT_DB.notifications.find(n=>n.id===parseInt(btn.dataset.id)); if(notif)notif.read=true; renderNotifications(); renderStats(); updateNotifBell(); }); }); }
  function renderTemplates(){ const tbody=$('#templates-tbody'); if(!tbody)return; tbody.innerHTML=ENT_DB.notificationTemplates.map(t=>`<tr><td><strong>${t.event}</strong></td><td>${t.channels.map(c=>`<span class="badge badge-gray" style="margin-right:4px;">${c}</span>`).join('')}</td><td style="font-size:.85rem;color:var(--text-muted);">${t.subject}</td><td><button class="btn btn-secondary btn-sm">Edit</button></td></tr>`).join(''); }
  $$('.tab[data-tab]').forEach(tab=>{ tab.addEventListener('click',()=>{ $$('.tab[data-tab]').forEach(t=>t.classList.remove('active')); tab.classList.add('active'); ['inbox','templates','channels'].forEach(t=>{ const el=$(`#tab-${t}`); if(el)el.classList.toggle('hidden',t!==tab.dataset.tab); }); }); });
  [['#ch-inapp','inApp'],['#ch-email','email'],['#ch-sms','sms'],['#ch-digest','digest']].forEach(([sel,key])=>{ const btn=$(sel); if(!btn)return; if(ENT_DB.systemSettings.notifications[key]===true)btn.classList.add('on'); btn.addEventListener('click',()=>btn.classList.toggle('on')); });
  $('#save-channels-btn')?.addEventListener('click', async()=>{ await sleep(500); addAuditLog('Admin User','UPDATE','Notifications','Updated channel settings'); showToast('Channel settings saved!','success'); });
  $('#mark-all-read-btn')?.addEventListener('click',()=>{ ENT_DB.notifications.forEach(n=>n.read=true); renderNotifications(); renderStats(); updateNotifBell(); showToast('All marked as read.','default'); });
  $('#send-notif-btn')?.addEventListener('click',()=>openModal('#send-notif-modal'));
  $('#confirm-send-btn')?.addEventListener('click', async()=>{ const title=$('#notif-title').value.trim(), body=$('#notif-body').value.trim(); if(!title||!body){showToast('Fill title and message.','error');return;} await sleep(700); addNotification('system',title,body); renderNotifications(); renderStats(); closeModal('#send-notif-modal'); showToast('Notification sent!','success'); });
  renderStats(); renderNotifications(); renderTemplates();
}

/* ── sys-documents ── */
function initSysDocuments() {
  if(!entInit('sys-documents')) return;
  let viewMode='grid';
  function getFiltered(){ const q=($('#doc-search')?.value||'').toLowerCase(), cat=$('#doc-cat-filter')?.value, typ=$('#doc-type-filter')?.value; return ENT_DB.documents.filter(d=>(!q||d.name.toLowerCase().includes(q))&&(cat==='all'||d.category===cat)&&(typ==='all'||d.type===typ)); }
  function renderStats(){ const docs=ENT_DB.documents; setText('#stat-docs',docs.length); setText('#stat-contracts',docs.filter(d=>d.category==='contracts').length); setText('#stat-identity',docs.filter(d=>d.category==='identity').length); setText('#stat-finance',docs.filter(d=>d.category==='finance').length); }
  function renderGrid(docs){ const c=$('#doc-grid'); if(!c)return; c.innerHTML=docs.map(d=>`<div class="doc-card"><div class="doc-icon" style="background:${fileBg(d.type)};">${fileIcon(d.type)}</div><div class="doc-name">${d.name}</div><div class="doc-meta">${d.size} · ${d.type.toUpperCase()}</div><div class="doc-meta"><span class="badge badge-gray" style="font-size:.7rem;">${d.category}</span></div><div class="doc-meta">${fmtDate(d.date)}</div><div class="doc-actions"><button class="btn btn-secondary btn-sm" style="flex:1;" onclick="showToast('Download simulated.','success')">⬇ Download</button><button class="btn btn-icon del-doc-btn" data-id="${d.id}">🗑</button></div></div>`).join('')||'<div class="empty-state"><div class="empty-state-icon">📁</div><h3>No documents</h3></div>'; bindDelBtns(); }
  function renderList(docs){ const tbody=$('#doc-list-tbody'); if(!tbody)return; tbody.innerHTML=docs.map(d=>`<tr><td>${fileIcon(d.type)} <strong>${d.name}</strong></td><td><span class="badge badge-gray">${d.category}</span></td><td>${d.type.toUpperCase()}</td><td>${d.size}</td><td>${d.uploadedBy}</td><td>${fmtDate(d.date)}</td><td><div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm" onclick="showToast('Download simulated.','success')">⬇</button><button class="btn btn-danger btn-sm del-doc-btn" data-id="${d.id}">🗑</button></div></td></tr>`).join('')||'<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">No documents.</td></tr>'; bindDelBtns(); }
  function bindDelBtns(){ $$('.del-doc-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const idx=ENT_DB.documents.findIndex(d=>d.id===parseInt(btn.dataset.id)); if(idx>-1)ENT_DB.documents.splice(idx,1); addAuditLog('Admin User','DELETE','Document','Deleted document ID '+btn.dataset.id); renderStats(); render(); showToast('Document deleted.','default'); }); }); }
  function render(){ const docs=getFiltered(); const dg=$('#doc-grid'), dl=$('#doc-list'); if(viewMode==='grid'){ dg?.classList.remove('hidden'); dl?.classList.add('hidden'); renderGrid(docs); } else { dg?.classList.add('hidden'); dl?.classList.remove('hidden'); renderList(docs); } }
  ['#doc-search','#doc-cat-filter','#doc-type-filter'].forEach(s=>{ const el=$(s); if(el){el.addEventListener('input',render);el.addEventListener('change',render);} });
  $('#view-grid-btn')?.addEventListener('click',()=>{ viewMode='grid'; $('#view-grid-btn')?.classList.add('active'); $('#view-list-btn')?.classList.remove('active'); render(); });
  $('#view-list-btn')?.addEventListener('click',()=>{ viewMode='list'; $('#view-list-btn')?.classList.add('active'); $('#view-grid-btn')?.classList.remove('active'); render(); });
  $('#upload-doc-btn')?.addEventListener('click',()=>openModal('#upload-modal'));
  $('#confirm-upload-btn')?.addEventListener('click', async()=>{ const name=$('#doc-name-input').value.trim(); if(!name){showToast('Document name required.','error');return;} const btn=$('#confirm-upload-btn'); setLoading(btn,true); await sleep(900); ENT_DB.documents.unshift({id:ENT_DB.documents.length+1,name,type:$('#doc-type-input').value,category:$('#doc-cat-input').value,size:'—',uploadedBy:'Admin User',date:new Date().toISOString().split('T')[0],studentId:null}); addAuditLog('Admin User','CREATE','Document',`Uploaded: ${name}`); renderStats(); render(); closeModal('#upload-modal'); showToast('Document uploaded!','success'); setLoading(btn,false); });
  renderStats(); render();
}

/* ── sys-budget ── */
function initSysBudget() {
  if(!entInit('sys-budget')) return;
  const colors=['var(--primary)','var(--secondary)','var(--teal)','var(--warning)','var(--purple)'];
  function renderStats(){ const totalA=ENT_DB.budgets.reduce((s,b)=>s+b.allocated,0), totalS=ENT_DB.budgets.reduce((s,b)=>s+b.spent,0); setText('#stat-total-budget',fmt(totalA)); setText('#stat-total-spent',fmt(totalS)); setText('#stat-remaining',fmt(totalA-totalS)); setText('#stat-utilization',pct(totalS,totalA)+'%'); }
  function renderBars(){ const c=$('#budget-bars'); if(!c)return; c.innerHTML=ENT_DB.budgets.map((b,i)=>{ const p2=pct(b.spent,b.allocated), color=p2>90?'var(--error)':p2>70?'var(--warning)':colors[i%colors.length]; return `<div class="budget-meter"><div class="budget-labels"><span style="font-weight:600;font-size:.88rem;">${b.category}</span><span>${fmt(b.spent)} / ${fmt(b.allocated)} <span style="color:${color};font-weight:700;">(${p2}%)</span></span></div><div class="budget-bar"><div class="budget-fill" style="width:${p2}%;background:${color};"></div></div></div>`; }).join(''); }
  function renderTable(){ const tbody=$('#budget-tbody'); if(!tbody)return; tbody.innerHTML=ENT_DB.budgets.map(b=>{ const rem=b.allocated-b.spent, p2=pct(b.spent,b.allocated), bc=p2>90?'badge-red':p2>70?'badge-yellow':'badge-green'; return `<tr><td><strong>${b.category}</strong></td><td>${fmt(b.allocated)}</td><td>${fmt(b.spent)}</td><td style="color:${rem<0?'var(--error)':'inherit'};font-weight:${rem<0?700:400};">${fmt(rem)}</td><td><span class="badge ${bc}">${p2}%</span></td><td><div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm edit-budget-btn" data-id="${b.id}">Edit</button><button class="btn btn-danger btn-sm del-budget-btn" data-id="${b.id}">Delete</button></div></td></tr>`; }).join(''); $$('.edit-budget-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const b=ENT_DB.budgets.find(x=>x.id===parseInt(btn.dataset.id)); if(!b)return; $('#bud-category').value=b.category; $('#bud-allocated').value=b.allocated; $('#bud-spent').value=b.spent; $('#budget-edit-id').value=b.id; setText('#budget-modal-title','Edit Budget Line'); openModal('#budget-modal'); }); }); $$('.del-budget-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const idx=ENT_DB.budgets.findIndex(x=>x.id===parseInt(btn.dataset.id)); if(idx>-1)ENT_DB.budgets.splice(idx,1); addAuditLog('Admin User','DELETE','Budget','Deleted budget line ID '+btn.dataset.id); render(); showToast('Budget line deleted.','default'); }); }); }
  function render(){ renderStats(); renderBars(); renderTable(); }
  $('#add-budget-btn')?.addEventListener('click',()=>{ ['#bud-category','#bud-allocated'].forEach(s=>{const el=$(s);if(el)el.value='';}); $('#bud-spent').value=0; $('#budget-edit-id').value=''; setText('#budget-modal-title','Add Budget Line'); openModal('#budget-modal'); });
  $('#save-budget-btn')?.addEventListener('click', async()=>{ const cat=$('#bud-category').value.trim(), alloc=parseFloat($('#bud-allocated').value)||0, spent=parseFloat($('#bud-spent').value)||0; if(!cat||!alloc){showToast('Category and amount required.','error');return;} const editId=$('#budget-edit-id').value; if(editId){ const b=ENT_DB.budgets.find(x=>x.id===parseInt(editId)); if(b){b.category=cat;b.allocated=alloc;b.spent=spent;} } else ENT_DB.budgets.push({id:ENT_DB.budgets.length+1,category:cat,allocated:alloc,spent,year:2025}); addAuditLog('Admin User',editId?'UPDATE':'CREATE','Budget',`${editId?'Updated':'Created'} budget: ${cat}`); closeModal('#budget-modal'); render(); showToast(editId?'Budget updated!':'Budget added!','success'); });
  render();
}

/* ── sys-expenses ── */
function initSysExpenses() {
  if(!entInit('sys-expenses')) return;
  function renderStats(){ const income=ENT_DB.incomeRecords.reduce((s,r)=>s+r.amount,0), expenses=ENT_DB.expenses.filter(e=>e.status==='approved').reduce((s,e)=>s+e.amount,0); setText('#stat-income',fmt(income)); setText('#stat-expenses',fmt(expenses)); setText('#stat-net',fmt(income-expenses)); setText('#stat-pending',ENT_DB.expenses.filter(e=>e.status==='pending').length); }
  function renderExpenses(){ const filter=$('#exp-status-filter')?.value||'all', rows=ENT_DB.expenses.filter(e=>filter==='all'||e.status===filter); const tbody=$('#expenses-tbody'); if(!tbody)return; tbody.innerHTML=rows.map(e=>`<tr><td><strong>${e.description}</strong></td><td>${e.category}</td><td style="font-weight:600;">${fmt(e.amount)}</td><td style="font-size:.83rem;color:var(--text-muted);">${fmtDate(e.date)}</td><td><span class="badge ${e.status==='approved'?'badge-green':'badge-yellow'}">${e.status}</span></td><td style="font-size:.83rem;">${e.approvedBy||'—'}</td><td>${e.status==='pending'?`<button class="btn btn-success btn-sm approve-exp-btn" data-id="${e.id}">Approve</button>`:'—'}</td></tr>`).join('')||'<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">No expenses found.</td></tr>'; $$('.approve-exp-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ const e=ENT_DB.expenses.find(x=>x.id===parseInt(btn.dataset.id)); if(e){e.status='approved';e.approvedBy='Admin User'; addAuditLog('Admin User','UPDATE','Expense',`Approved expense: ${e.description}`); } renderStats(); renderExpenses(); showToast('Expense approved!','success'); }); }); }
  function renderIncome(){ const tbody=$('#income-tbody'); if(!tbody)return; tbody.innerHTML=ENT_DB.incomeRecords.map(r=>`<tr><td><strong>${r.source}</strong></td><td><span class="badge badge-gray">${r.type}</span></td><td style="font-weight:600;color:var(--secondary);">${fmt(r.amount)}</td><td style="font-size:.83rem;color:var(--text-muted);">${fmtDate(r.date)}</td></tr>`).join(''); }
  $$('.tab[data-tab]').forEach(tab=>{ tab.addEventListener('click',()=>{ $$('.tab[data-tab]').forEach(t=>t.classList.remove('active')); tab.classList.add('active'); ['expenses','income'].forEach(t=>$(`#tab-${t}`)?.classList.toggle('hidden',t!==tab.dataset.tab)); }); });
  $('#exp-status-filter')?.addEventListener('change',renderExpenses);
  $('#add-expense-btn')?.addEventListener('click',()=>{ $('#exp-date').value=new Date().toISOString().split('T')[0]; openModal('#expense-modal'); });
  $('#save-expense-btn')?.addEventListener('click', async()=>{ const desc=$('#exp-desc').value.trim(), amount=parseFloat($('#exp-amount').value)||0; if(!desc||!amount){showToast('Fill all fields.','error');return;} ENT_DB.expenses.unshift({id:ENT_DB.expenses.length+1,category:$('#exp-cat').value,description:desc,amount,date:$('#exp-date').value,approvedBy:null,status:'pending'}); addAuditLog('Admin User','CREATE','Expense',`Submitted expense: ${desc}`); closeModal('#expense-modal'); renderStats(); renderExpenses(); showToast('Expense submitted.','success'); });
  $('#add-income-btn')?.addEventListener('click',()=>{ $('#inc-date').value=new Date().toISOString().split('T')[0]; openModal('#income-modal'); });
  $('#save-income-btn')?.addEventListener('click', async()=>{ const source=$('#inc-source').value.trim(), amount=parseFloat($('#inc-amount').value)||0; if(!source||!amount){showToast('Fill all fields.','error');return;} ENT_DB.incomeRecords.unshift({id:ENT_DB.incomeRecords.length+1,source,amount,date:$('#inc-date').value,type:$('#inc-type').value}); addAuditLog('Admin User','CREATE','Income',`Recorded income: ${source}`); closeModal('#income-modal'); renderStats(); renderIncome(); showToast('Income recorded!','success'); });
  renderStats(); renderExpenses(); renderIncome();
}

/* ── sys-reports ── */
function initSysReports() {
  if(!entInit('sys-reports')) return;
  const rooms=DB.rooms, payments=DB.payments;
  function renderKPIs(){ const occupied=rooms.filter(r=>r.status==='full').length, revenue=payments.reduce((s,p)=>s+p.amount,0)+ENT_DB.incomeRecords.reduce((s,r)=>s+r.amount,0), students=DB.users.filter(u=>u.role==='student').length, avgRate=rooms.length?Math.round(rooms.reduce((s,r)=>s+(r.price||350),0)/rooms.length):350; setText('#rpt-occupancy',pct(occupied,rooms.length)+'%'); setText('#rpt-revenue',fmt(revenue)); setText('#rpt-students',students); setText('#rpt-avg-rate',fmt(avgRate)+'/mo'); }
  function renderRevenueChart(){ const months=['Jan','Feb','Mar','Apr','May','Jun'], values=[3300,3300,3450,3300,3300,3600], max=Math.max(...values); const c=$('#revenue-chart'); if(!c)return; c.innerHTML=months.map((m,i)=>`<div class="chart-bar-wrap"><div class="chart-bar${i===3?' active':''}" style="height:${Math.round((values[i]/max)*120)}px;" title="${m}: ${fmt(values[i])}"></div><div class="chart-label">${m}</div></div>`).join(''); }
  function renderRoomDist(){ const types=['Single','Double','Suite'], colors=['var(--primary)','var(--secondary)','var(--purple)']; const c=$('#room-dist'); if(!c)return; c.innerHTML=types.map((t,i)=>{ const count=rooms.filter(r=>r.type===t).length, p2=pct(count,rooms.length); return `<div style="display:flex;align-items:center;gap:10px;"><div style="width:12px;height:12px;border-radius:3px;background:${colors[i]};flex-shrink:0;"></div><div style="flex:1;font-size:.88rem;font-weight:500;">${t}</div><div style="font-size:.82rem;color:var(--text-muted);">${count} rooms</div><div style="width:80px;"><div class="budget-bar"><div class="budget-fill" style="width:${p2}%;background:${colors[i]};"></div></div></div><div style="font-size:.82rem;font-weight:600;">${p2}%</div></div>`; }).join(''); }
  function renderPaymentMethods(){ const methods={}; payments.forEach(p=>{methods[p.method]=(methods[p.method]||0)+p.amount;}); const total=Object.values(methods).reduce((s,v)=>s+v,0)||1; const colors={'Credit Card':'var(--primary)','Bank Transfer':'var(--secondary)','Cash':'var(--warning)'}; const c=$('#payment-methods'); if(!c)return; c.innerHTML=Object.entries(methods).map(([m,a])=>`<div style="background:var(--bg);border-radius:var(--radius);padding:14px 18px;min-width:180px;flex:1;"><div style="font-weight:700;font-size:1.1rem;color:${colors[m]||'var(--primary)'};">${fmt(a)}</div><div style="font-size:.85rem;font-weight:600;margin:3px 0;">${m}</div><div class="budget-bar" style="margin-top:6px;"><div class="budget-fill" style="width:${pct(a,total)}%;background:${colors[m]||'var(--primary)'};"></div></div><div style="font-size:.76rem;color:var(--text-muted);margin-top:4px;">${pct(a,total)}% of total</div></div>`).join(''); }
  function renderMonthlyTable(){ const months=[{month:'January 2025',income:3300,expenses:2100,allocs:2,occ:63},{month:'February 2025',income:3300,expenses:1800,allocs:2,occ:63},{month:'March 2025',income:3450,expenses:2300,allocs:2,occ:63},{month:'April 2025',income:3300,expenses:4000,allocs:2,occ:63}]; const tbody=$('#monthly-tbody'); if(!tbody)return; tbody.innerHTML=months.map(m=>{ const net=m.income-m.expenses; return `<tr><td><strong>${m.month}</strong></td><td style="color:var(--secondary);font-weight:600;">${fmt(m.income)}</td><td style="color:var(--error);">${fmt(m.expenses)}</td><td style="font-weight:700;color:${net>=0?'var(--secondary)':'var(--error)'};">${fmt(net)}</td><td>${m.allocs}</td><td><span class="badge badge-green">${m.occ}%</span></td></tr>`; }).join(''); }
  $('#export-report-btn')?.addEventListener('click',()=>{ addAuditLog('Admin User','EXPORT','Report','Exported analytics report CSV'); showToast('Report exported! (simulated)','success'); });
  renderKPIs(); renderRevenueChart(); renderRoomDist(); renderPaymentMethods(); renderMonthlyTable();
}

/* ── sys-approvals ── */
function initSysApprovals() {
  if(!entInit('sys-approvals')) return;
  let activeWfId=null;
  const stepDotBg={done:'var(--secondary-light)',current:'var(--primary)',pending:'var(--bg-alt)'};
  const stepDotColor={done:'#166534',current:'#fff',pending:'var(--text-muted)'};
  function renderStats(){ setText('#stat-pending',ENT_DB.approvalWorkflows.filter(w=>w.status==='in_progress').length); setText('#stat-approved',ENT_DB.approvalWorkflows.filter(w=>w.status==='approved').length); setText('#stat-rejected',ENT_DB.approvalWorkflows.filter(w=>w.status==='rejected').length); }
  function renderWorkflows(){ const container=$('#workflows-container'); if(!container)return; container.innerHTML=ENT_DB.approvalWorkflows.map(wf=>{ const sb=wf.status==='in_progress'?'badge-yellow':wf.status==='approved'?'badge-green':'badge-red', pb=wf.priority==='high'?'badge-rose':'badge-gray'; const stepsHtml=wf.steps.map((s,i)=>`<div class="approval-step"><div class="approval-step-dot ${s.status}" style="background:${stepDotBg[s.status]};color:${stepDotColor[s.status]};">${s.step}</div><div class="approval-step-label">${s.label}</div>${i<wf.steps.length-1?`<div class="approval-connector${s.status==='done'?' done':''}"></div>`:''}</div>`).join(''); return `<div class="card"><div class="card-header"><div><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><span style="font-size:1rem;font-weight:700;">${wf.title}</span><span class="badge ${sb}">${wf.status.replace('_',' ')}</span><span class="badge ${pb}">${wf.priority} priority</span></div><div style="font-size:.82rem;color:var(--text-muted);">By ${wf.requester} · ${fmtDate(wf.requestDate)}</div></div>${wf.status==='in_progress'?`<button class="btn btn-purple btn-sm review-wf-btn" data-id="${wf.id}">Review</button>`:`<span class="badge ${sb}">${wf.status}</span>`}</div><div class="card-body" style="padding:14px 20px;"><div class="approval-steps">${stepsHtml}</div></div></div>`; }).join('')||'<div class="empty-state"><div class="empty-state-icon">✅</div><h3>No workflows</h3><p>All caught up!</p></div>'; $$('.review-wf-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ activeWfId=parseInt(btn.dataset.id); const wf=ENT_DB.approvalWorkflows.find(w=>w.id===activeWfId); if(!wf)return; setText('#wf-modal-title',wf.title); setText('#wf-requester',wf.requester); setText('#wf-date',fmtDate(wf.requestDate)); $('#wf-comment').value=''; const steps=$('#wf-steps'); if(steps) steps.innerHTML=wf.steps.map(s=>`<div class="timeline-item"><div class="timeline-dot" style="background:${stepDotBg[s.status]};color:${stepDotColor[s.status]};">${s.status==='done'?'✓':s.step}</div><div class="timeline-body"><div class="timeline-label">${s.label} <span class="badge ${s.status==='done'?'badge-green':s.status==='current'?'badge-indigo':'badge-gray'}" style="font-size:.7rem;">${s.status}</span></div><div class="timeline-desc">${s.actor}${s.date?' · '+fmtDate(s.date):''}</div></div></div>`).join(''); openModal('#workflow-modal'); }); }); }
  $('#approve-wf-btn')?.addEventListener('click', async()=>{ const wf=ENT_DB.approvalWorkflows.find(w=>w.id===activeWfId); if(!wf)return; const cur=wf.steps.find(s=>s.status==='current'); if(cur){cur.status='done';cur.date=new Date().toISOString().split('T')[0]; const next=wf.steps.find(s=>s.status==='pending'); if(next)next.status='current'; else wf.status='approved';} addAuditLog('Admin User','UPDATE','Workflow',`Approved step in: ${wf.title}`); addNotification('approval','Workflow Step Approved',`Step approved for: ${wf.title}`); closeModal('#workflow-modal'); renderStats(); renderWorkflows(); showToast('Step approved!','success'); });
  $('#reject-wf-btn')?.addEventListener('click', async()=>{ const wf=ENT_DB.approvalWorkflows.find(w=>w.id===activeWfId); if(!wf)return; wf.status='rejected'; addAuditLog('Admin User','UPDATE','Workflow',`Rejected: ${wf.title}`); closeModal('#workflow-modal'); renderStats(); renderWorkflows(); showToast('Workflow rejected.','default'); });
  renderStats(); renderWorkflows();
}

/* ── sys-settings ── */
function initSysSettings() {
  if(!entInit('sys-settings')) return;
  const g=ENT_DB.systemSettings.general, e=ENT_DB.systemSettings.email, s=ENT_DB.systemSettings.storage;
  const setV=(id,v)=>{ const el=$(id); if(el)el.value=v; };
  setV('#set-name',g.siteName); setV('#set-tz',g.timezone); setV('#set-currency',g.currency); setV('#set-date-fmt',g.dateFormat);
  setV('#set-from-name',e.fromName); setV('#set-from-email',e.fromEmail); setV('#set-smtp-host',e.smtpHost); setV('#set-smtp-port',e.smtpPort);
  setV('#set-storage',s.provider); setV('#set-max-size',s.maxFileSize); setV('#set-allowed-types',s.allowedTypes.join(', '));
  function syncToggle(id,val){ const btn=$(id); if(!btn)return; if(val)btn.classList.add('on'); btn.addEventListener('click',()=>btn.classList.toggle('on')); }
  syncToggle('#set-maintenance',g.maintenanceMode); syncToggle('#set-welcome',e.sendWelcome); syncToggle('#set-receipts',e.sendReceipts);
  $('#save-all-settings-btn')?.addEventListener('click', async()=>{ const btn=$('#save-all-settings-btn'); setLoading(btn,true); await sleep(700); g.siteName=$('#set-name').value; g.timezone=$('#set-tz').value; g.currency=$('#set-currency').value; g.dateFormat=$('#set-date-fmt').value; g.maintenanceMode=$('#set-maintenance').classList.contains('on'); e.fromName=$('#set-from-name').value; e.fromEmail=$('#set-from-email').value; e.smtpHost=$('#set-smtp-host').value; e.smtpPort=parseInt($('#set-smtp-port').value)||587; e.sendWelcome=$('#set-welcome').classList.contains('on'); e.sendReceipts=$('#set-receipts').classList.contains('on'); s.provider=$('#set-storage').value; s.maxFileSize=parseInt($('#set-max-size').value)||10; s.allowedTypes=$('#set-allowed-types').value.split(',').map(t=>t.trim()); addAuditLog('Admin User','UPDATE','Settings','Saved system settings'); showToast('Settings saved!','success'); setLoading(btn,false); });
  $('#wipe-btn')?.addEventListener('click',()=>{ addAuditLog('Admin User','DELETE','System','Wiped test data (simulated)'); showToast('Test data wiped. (simulated)','default'); });
}

/* ── sys-audit ── */
function initSysAudit() {
  if(!entInit('sys-audit')) return;
  let displayCount=10;
  function getFiltered(){ const q=($('#audit-search')?.value||'').toLowerCase(), act=$('#audit-action-filter')?.value, sev=$('#audit-severity-filter')?.value; return ENT_DB.auditLogs.filter(l=>(!q||(l.actor+l.action+l.detail+l.resource).toLowerCase().includes(q))&&(act==='all'||l.action===act)&&(sev==='all'||l.severity===sev)); }
  function renderStats(){ setText('#stat-total-logs',ENT_DB.auditLogs.length); setText('#stat-warnings',ENT_DB.auditLogs.filter(l=>l.severity==='warning').length); setText('#stat-info-events',ENT_DB.auditLogs.filter(l=>l.severity==='info').length); }
  function renderTable(){ const logs=getFiltered().slice(0,displayCount); setText('#audit-count-badge',getFiltered().length+' events'); const tbody=$('#audit-tbody'); if(!tbody)return; tbody.innerHTML=logs.map(l=>`<tr><td style="color:var(--text-muted);font-size:.78rem;">#${l.id}</td><td style="font-weight:600;font-size:.87rem;">${l.actor}</td><td><span class="badge ${actionBadge(l.action)}">${l.action}</span></td><td style="font-size:.85rem;">${l.resource}</td><td style="font-size:.83rem;color:var(--text-muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${l.detail}</td><td style="font-family:monospace;font-size:.78rem;">${l.ip}</td><td style="font-size:.8rem;color:var(--text-muted);">${fmtDT(l.date)}</td><td><span class="badge ${severityBadge(l.severity)}">${l.severity}</span></td></tr>`).join('')||'<tr><td colspan="8" style="text-align:center;padding:28px;color:var(--text-muted);">No logs found.</td></tr>'; }
  function renderTimeline(){ const dotColors={info:'var(--primary-light)',warning:'var(--warning-light)',error:'var(--error-light)'}; const dotText={info:'var(--primary)',warning:'var(--warning)',error:'var(--error)'}; const c=$('#audit-timeline'); if(!c)return; c.innerHTML=ENT_DB.auditLogs.slice(0,6).map(l=>`<div class="timeline-item"><div class="timeline-dot" style="background:${dotColors[l.severity]||'var(--bg-alt)'};color:${dotText[l.severity]||'var(--text-muted)'};">${l.action==='CREATE'?'➕':l.action==='DELETE'?'🗑':l.action==='LOGIN'?'🔑':l.action==='BACKUP'?'💾':'✏️'}</div><div class="timeline-body"><div class="timeline-label">${l.actor} · <span class="badge ${actionBadge(l.action)}" style="font-size:.7rem;">${l.action}</span></div><div class="timeline-desc">${l.detail}</div><div class="timeline-time">${fmtDT(l.date)} · ${l.resource} · ${l.ip}</div></div></div>`).join(''); }
  ['#audit-search','#audit-action-filter','#audit-severity-filter'].forEach(s=>{ const el=$(s); if(el){el.addEventListener('input',renderTable);el.addEventListener('change',renderTable);} });
  $('#load-more-btn')?.addEventListener('click',()=>{ displayCount+=10; renderTable(); if(displayCount>=getFiltered().length){ const btn=$('#load-more-btn'); if(btn)btn.textContent='All loaded'; } });
  $('#export-audit-btn')?.addEventListener('click',()=>{ addAuditLog('Admin User','EXPORT','Audit','Exported audit logs'); showToast('Audit log exported! (simulated)','success'); renderTable(); renderStats(); });
  AppBus.on('audit:new',()=>{ renderTable(); renderStats(); renderTimeline(); });
  renderStats(); renderTable(); renderTimeline();
}

/* ── sys-api ── */
function initSysApi() {
  if(!entInit('sys-api')) return;
  const providerEmoji={Stripe:'💳',SendGrid:'✉️',Twilio:'📱','AWS S3':'☁️',Google:'🔗',Jumio:'🪪'};
  function renderIntegrations(){ const grid=$('#integrations-grid'); if(!grid)return; grid.innerHTML=ENT_DB.apiIntegrations.map(api=>`<div class="card" style="display:flex;flex-direction:column;gap:12px;"><div style="display:flex;align-items:center;justify-content:space-between;"><div style="display:flex;align-items:center;gap:10px;"><div class="stat-icon sky" style="width:40px;height:40px;font-size:1.2rem;">${providerEmoji[api.provider]||'🔗'}</div><div><div style="font-weight:700;font-size:.95rem;">${api.name}</div><div style="font-size:.78rem;color:var(--text-muted);">${api.provider}</div></div></div><span class="badge ${statusBadge(api.status)}">${api.status}</span></div><div style="font-size:.78rem;color:var(--text-muted);word-break:break-all;">${api.endpoint}</div>${api.key?`<div class="api-key-box" style="padding:7px 10px;"><span class="api-key-value api-key-mask" style="font-size:.76rem;">${api.key}</span></div>`:''}<div style="font-size:.77rem;color:var(--text-muted);">${api.lastSync?`Last sync: ${fmtDT(api.lastSync)}`:'Not yet synced'}</div><div style="display:flex;gap:8px;"><button class="btn btn-secondary btn-sm" style="flex:1;" onclick="showToast('Testing… (simulated)','success')">Test</button>${api.status!=='connected'?`<button class="btn btn-purple btn-sm" style="flex:1;" onclick="connectApiIntegration(${api.id})">Connect</button>`:`<button class="btn btn-danger btn-sm" style="flex:1;" onclick="showToast('Disconnected.','default')">Disconnect</button>`}</div></div>`).join(''); }
  window.connectApiIntegration=(id)=>{ const api=ENT_DB.apiIntegrations.find(a=>a.id===id); if(api){api.status='connected';api.lastSync=new Date().toISOString();} addAuditLog('Admin User','UPDATE','API',`Connected integration: ${api?.name}`); renderIntegrations(); showToast('Integration connected!','success'); };
  function renderWebhooks(){ const tbody=$('#webhooks-tbody'); if(!tbody)return; tbody.innerHTML=ENT_DB.webhooks.map(w=>`<tr><td><code style="font-size:.82rem;">${w.event}</code></td><td style="font-size:.82rem;color:var(--text-muted);">${w.url}</td><td><span class="badge ${w.status==='active'?'badge-green':'badge-gray'}">${w.status}</span></td><td>${w.deliveries}</td><td><div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm" onclick="showToast('Webhook tested!','success')">Test</button><button class="btn btn-danger btn-sm" onclick="showToast('Webhook deleted.','default')">Delete</button></div></td></tr>`).join(''); }
  function renderDocs(){ const endpoints=[{method:'POST',path:'/auth/login',desc:'Authenticate user, receive JWT token.'},{method:'POST',path:'/auth/register',desc:'Register a new user account.'},{method:'GET',path:'/rooms',desc:'List all rooms with filters.'},{method:'POST',path:'/rooms',desc:'Create a new room. Admin only.'},{method:'PUT',path:'/rooms/:id',desc:'Update room details. Admin only.'},{method:'DELETE',path:'/rooms/:id',desc:'Delete a room. Admin only.'},{method:'GET',path:'/allocations',desc:'List all allocations or own.'},{method:'POST',path:'/allocations',desc:'Create a room allocation.'},{method:'GET',path:'/payments',desc:'List all payments or own.'},{method:'POST',path:'/payments',desc:'Process a payment.'},{method:'GET',path:'/reports/summary',desc:'Financial and occupancy summary.'},{method:'GET',path:'/audit-logs',desc:'Retrieve audit log entries.'}]; const mColor={GET:'var(--secondary)',POST:'var(--primary)',PUT:'var(--warning)',DELETE:'var(--error)'}; const c=$('#api-docs-list'); if(!c)return; c.innerHTML=endpoints.map(e=>`<div style="display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);"><span style="font-family:monospace;font-size:.78rem;font-weight:700;color:${mColor[e.method]||'var(--text-muted)'};min-width:52px;">${e.method}</span><code style="font-size:.82rem;color:var(--sky);flex:1;">/v1${e.path}</code><span style="font-size:.82rem;color:var(--text-muted);flex:2;">${e.desc}</span></div>`).join(''); }
  $$('.tab[data-tab]').forEach(tab=>{ tab.addEventListener('click',()=>{ $$('.tab[data-tab]').forEach(t=>t.classList.remove('active')); tab.classList.add('active'); ['integrations','webhooks','api-keys','docs'].forEach(t=>$(`#tab-${t}`)?.classList.toggle('hidden',t!==tab.dataset.tab)); }); });
  $('#add-integration-btn')?.addEventListener('click',()=>openModal('#integration-modal'));
  $('#save-integration-btn')?.addEventListener('click', async()=>{ const name=$('#int-name').value.trim(), provider=$('#int-provider').value.trim(); if(!name||!provider){showToast('Name and provider required.','error');return;} const btn=$('#save-integration-btn'); setLoading(btn,true); await sleep(1000); ENT_DB.apiIntegrations.push({id:ENT_DB.apiIntegrations.length+1,name,provider,status:'connected',endpoint:$('#int-endpoint').value,lastSync:new Date().toISOString(),key:$('#int-key').value.slice(0,12)+'***'}); addAuditLog('Admin User','CREATE','API',`Added integration: ${name}`); closeModal('#integration-modal'); renderIntegrations(); showToast('Integration added!','success'); setLoading(btn,false); });
  $('#gen-key-btn')?.addEventListener('click',()=>{ addAuditLog('Admin User','CREATE','API','Generated new API key'); showToast('New API key generated! (simulated)','success'); });
  renderIntegrations(); renderWebhooks(); renderDocs();
}

/* ── sys-backup ── */
function initSysBackup() {
  if(!entInit('sys-backup')) return;
  function renderStats(){ const b=ENT_DB.backups, sizeTotal=b.filter(x=>x.size!=='—').reduce((s,x)=>{ const m=x.size.match(/([\d.]+)\s*(MB|KB|GB)/i); if(!m)return s; const n=parseFloat(m[1]), u=m[2].toUpperCase(); return s+(u==='GB'?n*1024:u==='KB'?n/1024:n); },0); setText('#stat-success-count',b.filter(x=>x.status==='success').length); setText('#stat-failed-count',b.filter(x=>x.status==='failed').length); setText('#stat-total-size',sizeTotal.toFixed(1)+' MB'); }
  function renderStorageMeter(){ const used=56.3,total=100,p2=Math.round((used/total)*100),circumference=314.16,offset=circumference-(circumference*(p2/100)); const ring=$('#storage-ring'); if(ring)ring.style.strokeDashoffset=offset; setText('#storage-pct',p2+'%'); setText('#storage-label',`${used} GB of ${total} GB used`); const breakdown=[{label:'Backup Archives',gb:24.3,color:'var(--primary)'},{label:'Documents',gb:12.8,color:'var(--teal)'},{label:'System Logs',gb:8.2,color:'var(--warning)'},{label:'Database',gb:11.0,color:'var(--purple)'}]; const c=$('#storage-breakdown'); if(!c)return; c.innerHTML=breakdown.map(item=>`<div style="display:flex;align-items:center;gap:10px;"><div style="width:10px;height:10px;border-radius:2px;background:${item.color};flex-shrink:0;"></div><div style="flex:1;font-size:.83rem;">${item.label}</div><div style="font-size:.83rem;font-weight:600;">${item.gb} GB</div><div style="width:60px;"><div class="budget-bar"><div class="budget-fill" style="width:${Math.round(item.gb/56.3*100)}%;background:${item.color};"></div></div></div></div>`).join(''); }
  function renderBackupTable(){ const typeFilter=$('#backup-type-filter')?.value||'all', rows=ENT_DB.backups.filter(b=>typeFilter==='all'||b.type===typeFilter); const tbody=$('#backup-tbody'); if(!tbody)return; tbody.innerHTML=rows.map(b=>`<tr><td><span class="badge ${b.type==='full'?'badge-indigo':'badge-gray'}">${b.type}</span></td><td style="font-weight:600;">${b.size}</td><td><span class="badge ${statusBadge(b.status)}">${b.status}</span></td><td style="font-size:.83rem;color:var(--text-muted);">${b.duration}</td><td style="font-size:.76rem;font-family:monospace;color:var(--text-muted);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${b.location||'—'}</td><td style="font-size:.82rem;color:var(--text-muted);">${fmtDT(b.date)}</td><td><div style="display:flex;gap:6px;">${b.status==='success'?`<button class="btn btn-secondary btn-sm restore-btn" data-label="${b.type} · ${fmtDT(b.date)}">Restore</button>`:'—'}<button class="btn btn-secondary btn-sm" onclick="showToast('Download started (simulated).','success')">⬇</button></div></td></tr>`).join('')||'<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">No backups found.</td></tr>'; $$('.restore-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ setText('#restore-backup-name',btn.dataset.label); $('#restore-confirm-input').value=''; openModal('#restore-modal'); }); }); }
  $('#run-backup-btn')?.addEventListener('click', async()=>{
    openModal('#backup-running-modal');
    const steps=[{label:'Connecting to storage…',sub:'Authenticating with AWS S3',pct:15},{label:'Exporting database…',sub:'Serialising all tables',pct:35},{label:'Compressing files…',sub:'gzip compression',pct:60},{label:'Encrypting archive…',sub:'AES-256 encryption',pct:80},{label:'Uploading to S3…',sub:'Transferring 3.2 MB',pct:95},{label:'Backup complete!',sub:'Stored in s3://dormhub-backups/',pct:100}];
    for(const step of steps){ await sleep(700); setText('#backup-progress-label',step.label); setText('#backup-progress-sub',step.sub); const bar=$('#backup-progress-bar'); if(bar)bar.style.width=step.pct+'%'; }
    await sleep(800); closeModal('#backup-running-modal');
    ENT_DB.backups.unshift({id:ENT_DB.backups.length+1,type:'full',size:'3.2 MB',status:'success',date:new Date().toISOString(),duration:'0m 42s',location:'s3://dormhub-backups/manual.zip'});
    addAuditLog('Admin User','BACKUP','System','Manual full backup completed'); addNotification('system','Backup Completed','Manual full backup completed successfully.');
    renderStats(); renderBackupTable(); showToast('Backup completed!','success');
  });
  $('#confirm-restore-btn')?.addEventListener('click', async()=>{ if($('#restore-confirm-input')?.value!=='RESTORE'){showToast('Type RESTORE exactly.','error');return;} const btn=$('#confirm-restore-btn'); setLoading(btn,true); await sleep(1500); addAuditLog('Admin User','UPDATE','System','Restore from backup executed (simulated)'); closeModal('#restore-modal'); showToast('Restore complete! (simulated)','success'); setLoading(btn,false); });
  $('#save-schedule-btn')?.addEventListener('click', async()=>{ await sleep(400); addAuditLog('Admin User','UPDATE','Backup','Updated backup schedule'); showToast('Schedule saved!','success'); });
  $('#save-retention-btn')?.addEventListener('click', async()=>{ await sleep(400); addAuditLog('Admin User','UPDATE','Backup','Updated retention policy'); showToast('Retention policy saved!','success'); });
  $('#backup-type-filter')?.addEventListener('change',renderBackupTable);
  const autoT=$('#auto-backup-toggle'); if(autoT){autoT.classList.add('on');autoT.addEventListener('click',()=>autoT.classList.toggle('on'));}
  $('#auto-delete-toggle')?.addEventListener('click',function(){this.classList.toggle('on');});
  window.simulateExport=(type,format)=>{ addAuditLog('Admin User','EXPORT',type.charAt(0).toUpperCase()+type.slice(1),`Exported ${type} data as ${format}`); showToast(`${type} data exported as ${format}! (simulated)`,'success'); };
  renderStats(); renderStorageMeter(); renderBackupTable();
}

/* ═══════════════════════════════════════════
   SECTION 10 — AUTO-INIT
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  const initMap = {
    'login':               initLoginPage,
    'register':            initRegisterPage,
    'student-dashboard':   initStudentDashboard,
    'student-rooms':       initStudentRoomsPage,
    'student-allocations': initStudentAllocationsPage,
    'student-payments':    initStudentPaymentsPage,
    'admin-dashboard':     initAdminDashboard,
    'admin-rooms':         initAdminRoomsPage,
    'admin-allocations':   initAdminAllocationsPage,
    'admin-payments':      initAdminPaymentsPage,
    'sys-users':           initSysUsers,
    'sys-roles':           initSysRoles,
    'sys-security':        initSysSecurity,
    'sys-notifications':   initSysNotifications,
    'sys-documents':       initSysDocuments,
    'sys-budget':          initSysBudget,
    'sys-expenses':        initSysExpenses,
    'sys-reports':         initSysReports,
    'sys-approvals':       initSysApprovals,
    'sys-settings':        initSysSettings,
    'sys-audit':           initSysAudit,
    'sys-api':             initSysApi,
    'sys-backup':          initSysBackup,
  };
  if (page && initMap[page]) initMap[page]();

  // Wire notification bell on all dashboard pages
  const bell = $('.notif-btn');
  if (bell) {
    bell.addEventListener('click', (e) => { e.stopPropagation(); openNotifPanel(); });
    updateNotifBell();
  }

  // Close modals on overlay click
  $$('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeAllModals(); });
  });
});
