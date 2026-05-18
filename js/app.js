// app.js – Logique principale de l'application EduProgress

let currentUser = null;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const stored = localStorage.getItem('currentUser');
  if (!stored) { window.location.href = 'index.html'; return; }
  currentUser = JSON.parse(stored);

  setupUser();
  setDate();
  renderNotifications();
  renderStats();
  renderDashboard();

  // Pages init
  renderCours();
  renderLecons();
  renderEnseignants();
  renderMatieres();
  renderRapports();
  renderProfil();
  renderProgressionPage();

  // Role-based visibility
  applyRoleVisibility();
});

function setupUser() {
  document.getElementById('sidebarNom').textContent  = currentUser.prenom + ' ' + currentUser.nom;
  document.getElementById('sidebarRole').textContent = capitalise(currentUser.role);
  document.getElementById('sidebarAvatar').textContent = currentUser.initiales || initiales(currentUser.nom, currentUser.prenom);
}

function setDate() {
  const now = new Date();
  document.getElementById('topbarDate').textContent =
    now.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

function capitalise(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function applyRoleVisibility() {
  const isAdmin = ['administrateur','responsable'].includes(currentUser.role);
  ['navEnseignants','navMatieres','navRapports','adminSection'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = isAdmin ? '' : 'none';
  });
  const allCard = document.getElementById('allTeachersCard');
  if (allCard) allCard.style.display = isAdmin ? '' : 'none';
}

// ===== NAVIGATION =====
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(btn => {
    if (btn.getAttribute('onclick') === `showPage('${name}')`) btn.classList.add('active');
  });
  document.getElementById('topbarTitle').textContent = pageTitles[name] || 'EduProgress';
}

const pageTitles = {
  dashboard: 'Tableau de Bord',
  progression: 'Ma Progression',
  cours: 'Cours Dispensés',
  lecons: 'Saisie des Leçons',
  enseignants: 'Gestion des Enseignants',
  matieres: 'Gestion des Matières',
  rapports: 'Rapports',
  profil: 'Mon Profil',
};

// ===== NOTIFICATIONS =====
function renderNotifications() {
  const unread = DB.notifications.filter(n => !n.lue);
  document.getElementById('notifDot').style.display = unread.length ? 'block' : 'none';
  const list = document.getElementById('notifList');
  list.innerHTML = DB.notifications.map(n => `
    <div class="notif-item">
      <div class="notif-dot-blue" style="${n.lue ? 'background:var(--gray-300)' : ''}"></div>
      <div>
        <div class="notif-text">${n.texte}</div>
        <div class="notif-time">${n.temps}</div>
      </div>
    </div>
  `).join('');
}

function toggleNotifs() {
  document.getElementById('notifPanel').classList.toggle('open');
  DB.notifications.forEach(n => n.lue = true);
  document.getElementById('notifDot').style.display = 'none';
}
document.addEventListener('click', e => {
  if (!e.target.closest('.topbar-actions')) {
    document.getElementById('notifPanel').classList.remove('open');
  }
});

// ===== STATS =====
function renderStats() {
  const myProg = getMyProg();
  const totalEns = DB.enseignants.filter(e => e.statut === 'actif').length;
  const totalCours = DB.cours.filter(c => c.enseignant_id === currentUser.id || currentUser.role !== 'enseignant').length;
  const avgPct = Math.round(DB.progressions.reduce((s, p) => {
    const e = DB.enseignants.find(en => en.id === p.enseignant_id);
    const m = DB.matieres.find(m => m.id === e?.matiere_id);
    return s + (m ? (p.lecons_faites / m.total_lecons) * 100 : 0);
  }, 0) / DB.progressions.length);

  const stats = currentUser.role === 'enseignant'
    ? [
        { label:'Ma Progression', value: myProg.pct + '%', icon: chartIcon(), cls:'blue', delta:'📈 Avancement global' },
        { label:'Cours Dispensés', value: DB.cours.filter(c => c.enseignant_id === currentUser.id).length, icon: bookIcon(), cls:'green', delta:'Total enregistrés' },
        { label:'Leçons Saisies',  value: DB.lecons.filter(l => l.enseignant_id === currentUser.id).length, icon: editIcon(), cls:'orange', delta:'Total leçons' },
        { label:'Leçons Restantes', value: myProg.total - myProg.faites, icon: clockIcon(), cls:'red', delta:'Avant fin du programme' },
      ]
    : [
        { label:'Enseignants Actifs', value: totalEns, icon: usersIcon(), cls:'blue', delta:DB.enseignants.length + ' au total' },
        { label:'Cours Enregistrés', value: DB.cours.length, icon: bookIcon(), cls:'green', delta:'Année en cours' },
        { label:'Progression Moy.', value: avgPct + '%', icon: chartIcon(), cls:'orange', delta:'Tous enseignants' },
        { label:'Matières', value: DB.matieres.length, icon: globeIcon(), cls:'red', delta:'Programmes actifs' },
      ];

  document.getElementById('statsGrid').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-icon ${s.cls}">${s.icon}</div>
      <div class="stat-info">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
        <div class="stat-delta">${s.delta}</div>
      </div>
    </div>
  `).join('');
}

function getMyProg() {
  const uid = currentUser.id;
  const ens = DB.enseignants.find(e => e.id === uid);
  if (!ens) return { pct: 0, faites: 0, total: 0 };
  const mat = DB.matieres.find(m => m.id === ens.matiere_id);
  const prog = DB.progressions.find(p => p.enseignant_id === uid);
  const faites = prog ? prog.lecons_faites : 0;
  const total = mat ? mat.total_lecons : 0;
  return { pct: total ? Math.round((faites / total) * 100) : 0, faites, total, mat, prog };
}

// ===== DASHBOARD =====
function renderDashboard() {
  renderMyProgressCard();
  renderRecentCours();
  renderAllTeachers();
}

function renderMyProgressCard() {
  const uid = currentUser.id;
  const { pct, faites, total, mat, prog } = getMyProg();
  const color = getProgColor(pct);
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const dash = (pct / 100) * circ;

  document.getElementById('myProgressCard').innerHTML = `
    <div style="display:flex;align-items:center;gap:32px">
      <div class="prog-circle">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="${radius}" fill="none" stroke="var(--gray-200)" stroke-width="12"/>
          <circle cx="70" cy="70" r="${radius}" fill="none"
            stroke="${color === 'green' ? 'var(--green)' : color === 'orange' ? 'var(--orange)' : 'var(--red)'}"
            stroke-width="12" stroke-linecap="round"
            stroke-dasharray="${dash} ${circ}" style="transition:stroke-dasharray 1s ease"/>
        </svg>
        <div class="prog-circle-text">${pct}%</div>
      </div>
      <div style="flex:1">
        <div style="font-size:13px;color:var(--gray-400);margin-bottom:4px">Matière principale</div>
        <div style="font-size:18px;font-weight:700;color:var(--blue-900);margin-bottom:16px">${mat ? mat.nom : '–'}</div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">
          <span style="color:var(--gray-600)">Leçons réalisées</span>
          <span style="font-weight:700;color:var(--blue-900)">${faites} / ${total}</span>
        </div>
        <div class="prog-bar-wrap">
          <div class="prog-bar-fill ${color}" style="width:${pct}%"></div>
        </div>
        <div style="margin-top:12px">${getProgBadge(pct)}</div>
        ${prog ? `<div style="font-size:12px;color:var(--gray-400);margin-top:8px">📝 ${prog.commentaire}</div>` : ''}
        <button class="btn btn-primary btn-sm" style="margin-top:16px" onclick="openUpdateProg()">
          Mettre à jour ma progression
        </button>
      </div>
    </div>
  `;
}

function renderRecentCours() {
  const uid = currentUser.id;
  const myCours = currentUser.role === 'enseignant'
    ? DB.cours.filter(c => c.enseignant_id === uid).slice(-5).reverse()
    : DB.cours.slice(-5).reverse();

  document.getElementById('recentCoursTable').innerHTML = `
    <thead><tr>
      <th>Date</th>
      <th>Cours</th>
      <th>Matière</th>
    </tr></thead>
    <tbody>
      ${myCours.map(c => {
        const mat = DB.matieres.find(m => m.id === c.matiere_id);
        return `<tr>
          <td>${formatDate(c.date_cours)}</td>
          <td>${c.contenu_cours}</td>
          <td><span class="badge badge-blue">${mat ? mat.nom : '–'}</span></td>
        </tr>`;
      }).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--gray-400);padding:24px">Aucun cours enregistré</td></tr>'}
    </tbody>
  `;
}

function renderAllTeachers() {
  if (currentUser.role === 'enseignant') return;
  const rows = DB.enseignants.map(e => {
    const prog = getProgression(e.id);
    const mat = DB.matieres.find(m => m.id === e.matiere_id);
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--blue-700),var(--blue-300));display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:700">${initiales(e.nom, e.prenom)}</div>
        <div><div style="font-weight:600">${e.prenom} ${e.nom}</div><div style="font-size:12px;color:var(--gray-400)">${e.email}</div></div>
      </div></td>
      <td>${mat ? mat.nom : '–'}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="flex:1;min-width:80px" class="prog-bar-wrap">
            <div class="prog-bar-fill ${getProgColor(prog.pct)}" style="width:${prog.pct}%"></div>
          </div>
          <span style="font-weight:700;font-size:13px;min-width:36px">${prog.pct}%</span>
        </div>
      </td>
      <td>${prog.lecons_faites} / ${DB.matieres.find(m=>m.id===e.matiere_id)?.total_lecons || '?'}</td>
      <td>${getProgBadge(prog.pct)}</td>
      <td><span class="badge ${e.statut==='actif'?'badge-green':'badge-red'}">${capitalise(e.statut)}</span></td>
    </tr>`;
  }).join('');

  document.getElementById('allTeachersTable').innerHTML = `
    <thead><tr>
      <th>Enseignant</th><th>Matière</th><th>Progression</th><th>Leçons</th><th>Statut Prog.</th><th>Statut</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  `;
}

// ===== PROGRESSION PAGE =====
function renderProgressionPage() {
  const uid = currentUser.id;
  const { pct, faites, total, mat } = getMyProg();
  const color = getProgColor(pct);

  document.getElementById('progressionDetail').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:24px">
      <div style="text-align:center;padding:20px;background:var(--blue-50);border-radius:12px">
        <div style="font-family:'Playfair Display',serif;font-size:36px;color:var(--blue-900)">${pct}%</div>
        <div style="font-size:13px;color:var(--gray-400)">Progression globale</div>
      </div>
      <div style="text-align:center;padding:20px;background:#F0FDF4;border-radius:12px">
        <div style="font-family:'Playfair Display',serif;font-size:36px;color:var(--green)">${faites}</div>
        <div style="font-size:13px;color:var(--gray-400)">Leçons réalisées</div>
      </div>
      <div style="text-align:center;padding:20px;background:#FFFBEB;border-radius:12px">
        <div style="font-family:'Playfair Display',serif;font-size:36px;color:var(--orange)">${total - faites}</div>
        <div style="font-size:13px;color:var(--gray-400)">Leçons restantes</div>
      </div>
    </div>
    <div style="margin-bottom:12px;display:flex;justify-content:space-between;font-size:14px">
      <span style="color:var(--gray-600)">Avancement global – <strong>${mat ? mat.nom : '–'}</strong></span>
      <span style="font-weight:700">${faites} / ${total} leçons</span>
    </div>
    <div class="prog-bar-wrap" style="height:14px;border-radius:8px">
      <div class="prog-bar-fill ${color}" style="width:${pct}%"></div>
    </div>
    <div style="margin-top:16px;display:flex;gap:12px">
      ${getProgBadge(pct)}
      <button class="btn btn-primary btn-sm" onclick="openUpdateProg()">Mettre à jour</button>
    </div>
  `;

  // Historique leçons de l'enseignant
  const myLecons = DB.lecons.filter(l => l.enseignant_id === uid);
  document.getElementById('myLeconsTable').innerHTML = `
    <thead><tr><th>#</th><th>Date</th><th>Contenu</th><th>Matière</th></tr></thead>
    <tbody>
      ${myLecons.map((l, i) => {
        const mat = DB.matieres.find(m => m.id === l.matiere_id);
        return `<tr>
          <td>${i + 1}</td>
          <td>${formatDate(l.date_lecon)}</td>
          <td>${l.contenu}</td>
          <td><span class="badge badge-blue">${mat ? mat.nom : '–'}</span></td>
        </tr>`;
      }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--gray-400);padding:24px">Aucune leçon enregistrée</td></tr>'}
    </tbody>
  `;
}

// Update progression modal (inline)
function openUpdateProg() {
  const uid = currentUser.id;
  const prog = DB.progressions.find(p => p.enseignant_id === uid);
  const val = prog ? prog.lecons_faites : 0;
  const mat = DB.matieres.find(m => m.id === DB.enseignants.find(e => e.id === uid)?.matiere_id);
  const total = mat ? mat.total_lecons : 40;
  const newVal = prompt(`Nombre de leçons réalisées (sur ${total}) :`, val);
  if (newVal === null) return;
  const n = parseInt(newVal);
  if (isNaN(n) || n < 0 || n > total) { showToast('Valeur invalide', 'error'); return; }
  if (prog) prog.lecons_faites = n;
  else DB.progressions.push({ enseignant_id: uid, matiere_id: mat.id, lecons_faites: n, commentaire: 'Mis à jour' });
  renderStats();
  renderDashboard();
  renderProgressionPage();
  showToast('Progression mise à jour avec succès !', 'success');
}

// ===== COURS =====
function renderCours() {
  const uid = currentUser.id;
  const list = currentUser.role === 'enseignant'
    ? DB.cours.filter(c => c.enseignant_id === uid)
    : DB.cours;

  document.getElementById('coursTable').innerHTML = `
    <thead><tr><th>#</th><th>Date</th><th>Cours / Contenu</th><th>Enseignant</th><th>Matière</th><th>Action</th></tr></thead>
    <tbody>
      ${list.map((c, i) => {
        const ens = DB.enseignants.find(e => e.id === c.enseignant_id);
        const mat = DB.matieres.find(m => m.id === c.matiere_id);
        return `<tr>
          <td>${i + 1}</td>
          <td>${formatDate(c.date_cours)}</td>
          <td>${c.contenu_cours}</td>
          <td>${ens ? ens.prenom + ' ' + ens.nom : '–'}</td>
          <td><span class="badge badge-blue">${mat ? mat.nom : '–'}</span></td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteCours(${c.id})">Supprimer</button></td>
        </tr>`;
      }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--gray-400);padding:24px">Aucun cours</td></tr>'}
    </tbody>
  `;
}

function deleteCours(id) {
  if (!confirm('Supprimer ce cours ?')) return;
  const idx = DB.cours.findIndex(c => c.id === id);
  if (idx !== -1) DB.cours.splice(idx, 1);
  renderCours();
  renderDashboard();
  renderStats();
  showToast('Cours supprimé', 'success');
}

// ===== LEÇONS =====
function renderLecons() {
  const uid = currentUser.id;
  const list = currentUser.role === 'enseignant'
    ? DB.lecons.filter(l => l.enseignant_id === uid)
    : DB.lecons;

  document.getElementById('leconsTable').innerHTML = `
    <thead><tr><th>#</th><th>Date</th><th>Contenu</th><th>Enseignant</th><th>Matière</th><th>Action</th></tr></thead>
    <tbody>
      ${list.map((l, i) => {
        const ens = DB.enseignants.find(e => e.id === l.enseignant_id);
        const mat = DB.matieres.find(m => m.id === l.matiere_id);
        return `<tr>
          <td>${i + 1}</td>
          <td>${formatDate(l.date_lecon)}</td>
          <td>${l.contenu}</td>
          <td>${ens ? ens.prenom + ' ' + ens.nom : '–'}</td>
          <td><span class="badge badge-blue">${mat ? mat.nom : '–'}</span></td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteLecon(${l.id})">Supprimer</button></td>
        </tr>`;
      }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--gray-400);padding:24px">Aucune leçon</td></tr>'}
    </tbody>
  `;
}

function deleteLecon(id) {
  if (!confirm('Supprimer cette leçon ?')) return;
  const idx = DB.lecons.findIndex(l => l.id === id);
  if (idx !== -1) DB.lecons.splice(idx, 1);
  renderLecons();
  showToast('Leçon supprimée', 'success');
}

// ===== ENSEIGNANTS =====
function renderEnseignants() {
  document.getElementById('enseignantsGrid').innerHTML = DB.enseignants.map(e => {
    const prog = getProgression(e.id);
    const mat = DB.matieres.find(m => m.id === e.matiere_id);
    const color = getProgColor(prog.pct);
    return `
      <div class="teacher-card">
        <div style="display:flex;align-items:center;gap:12px">
          <div class="teacher-avatar">${initiales(e.nom, e.prenom)}</div>
          <div>
            <div style="font-weight:700;font-size:15px">${e.prenom} ${e.nom}</div>
            <div style="font-size:12px;color:var(--gray-400)">${e.email}</div>
          </div>
        </div>
        <div>
          <div style="font-size:12px;color:var(--gray-400);margin-bottom:4px">Matière : <strong>${mat ? mat.nom : '–'}</strong></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
            <span>Progression</span><span style="font-weight:700">${prog.pct}%</span>
          </div>
          <div class="prog-bar-wrap">
            <div class="prog-bar-fill ${color}" style="width:${prog.pct}%"></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          ${getProgBadge(prog.pct)}
          <span class="badge ${e.statut==='actif'?'badge-green':'badge-red'}">${capitalise(e.statut)}</span>
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('navEnseignantsBadge').textContent = DB.enseignants.filter(e=>e.statut==='actif').length;
}

// ===== MATIÈRES =====
function renderMatieres() {
  document.getElementById('matieresTable').innerHTML = `
    <thead><tr><th>#</th><th>Nom de la Matière</th><th>Total Leçons Prévues</th><th>Enseignant Assigné</th><th>Action</th></tr></thead>
    <tbody>
      ${DB.matieres.map((m, i) => {
        const ens = DB.enseignants.find(e => e.matiere_id === m.id);
        return `<tr>
          <td>${i + 1}</td>
          <td><strong>${m.nom}</strong></td>
          <td>${m.total_lecons} leçons</td>
          <td>${ens ? ens.prenom + ' ' + ens.nom : '<span style="color:var(--gray-400)">Non assigné</span>'}</td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteMatiere(${m.id})">Supprimer</button></td>
        </tr>`;
      }).join('')}
    </tbody>
  `;
}

function deleteMatiere(id) {
  if (!confirm('Supprimer cette matière ?')) return;
  const idx = DB.matieres.findIndex(m => m.id === id);
  if (idx !== -1) DB.matieres.splice(idx, 1);
  renderMatieres();
  showToast('Matière supprimée', 'success');
}

// ===== RAPPORTS =====
function renderRapports() {
  const total = DB.enseignants.length;
  const enRetard = DB.progressions.filter(p => getProgression(p.enseignant_id).pct < 40).length;
  const bons = DB.progressions.filter(p => getProgression(p.enseignant_id).pct >= 75).length;
  const avgPct = Math.round(DB.progressions.reduce((s, p) => s + getProgression(p.enseignant_id).pct, 0) / DB.progressions.length);

  document.getElementById('rapportCards').innerHTML = `
    <div class="stat-card">
      <div class="stat-icon blue">${usersIcon()}</div>
      <div class="stat-info"><div class="stat-value">${total}</div><div class="stat-label">Enseignants au total</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon green">${chartIcon()}</div>
      <div class="stat-info"><div class="stat-value">${avgPct}%</div><div class="stat-label">Progression moyenne</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon orange">${editIcon()}</div>
      <div class="stat-info"><div class="stat-value">${bons}</div><div class="stat-label">En bon avancement (≥75%)</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon red">${clockIcon()}</div>
      <div class="stat-info"><div class="stat-value">${enRetard}</div><div class="stat-label">En retard (&lt;40%)</div></div>
    </div>
  `;

  document.getElementById('rapportTable').innerHTML = `
    <thead><tr><th>Matière</th><th>Enseignant</th><th>Leçons Faites</th><th>Total</th><th>Progression</th><th>Statut</th></tr></thead>
    <tbody>
      ${DB.matieres.map(m => {
        const ens = DB.enseignants.find(e => e.matiere_id === m.id);
        const prog = ens ? getProgression(ens.id) : { pct: 0, lecons_faites: 0 };
        return `<tr>
          <td><strong>${m.nom}</strong></td>
          <td>${ens ? ens.prenom + ' ' + ens.nom : '–'}</td>
          <td>${prog.lecons_faites}</td>
          <td>${m.total_lecons}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <div class="prog-bar-wrap" style="flex:1;min-width:80px">
                <div class="prog-bar-fill ${getProgColor(prog.pct)}" style="width:${prog.pct}%"></div>
              </div>
              <strong>${prog.pct}%</strong>
            </div>
          </td>
          <td>${getProgBadge(prog.pct)}</td>
        </tr>`;
      }).join('')}
    </tbody>
  `;
}

// ===== PROFIL =====
function renderProfil() {
  const u = currentUser;
  const ens = DB.enseignants.find(e => e.id === u.id);
  const mat = ens ? DB.matieres.find(m => m.id === ens.matiere_id) : null;
  const prog = ens ? getProgression(u.id) : null;

  document.getElementById('profilContent').innerHTML = `
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:28px">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,var(--blue-700),var(--blue-300));display:flex;align-items:center;justify-content:center;color:white;font-size:28px;font-weight:700">${u.initiales || '??'}</div>
      <div>
        <div style="font-family:'Playfair Display',serif;font-size:24px;color:var(--blue-900)">${u.prenom} ${u.nom}</div>
        <div style="color:var(--gray-400)">${capitalise(u.role)} – ISSAM</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div style="padding:16px;background:var(--gray-100);border-radius:10px">
        <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Identifiant</div>
        <div style="font-weight:600">${u.username}</div>
      </div>
      <div style="padding:16px;background:var(--gray-100);border-radius:10px">
        <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Rôle</div>
        <div style="font-weight:600">${capitalise(u.role)}</div>
      </div>
      ${ens ? `
      <div style="padding:16px;background:var(--gray-100);border-radius:10px">
        <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Email</div>
        <div style="font-weight:600">${ens.email}</div>
      </div>
      <div style="padding:16px;background:var(--blue-50);border-radius:10px;border:1px solid var(--blue-100)">
        <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Matière Principale</div>
        <div style="font-weight:600;color:var(--blue-700)">${mat ? mat.nom : '–'}</div>
      </div>
      ` : ''}
    </div>
    ${prog ? `
    <div style="margin-top:20px;padding:20px;background:var(--blue-50);border-radius:12px;border:1px solid var(--blue-100)">
      <div style="font-weight:700;color:var(--blue-900);margin-bottom:12px">Ma Progression Actuelle</div>
      <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px">
        <span>${prog.lecons_faites} leçons réalisées</span><span><strong>${prog.pct}%</strong></span>
      </div>
      <div class="prog-bar-wrap" style="height:10px">
        <div class="prog-bar-fill ${getProgColor(prog.pct)}" style="width:${prog.pct}%"></div>
      </div>
    </div>
    ` : ''}
  `;
}

// ===== MODALS =====
function openModalCours() {
  populateSelect('cEnseignant', DB.enseignants, e => `${e.prenom} ${e.nom}`);
  populateSelect('cMatiere', DB.matieres, m => m.nom);
  document.getElementById('cDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('cContenu').value = '';
  openModal('modalCours');
}

function saveCours() {
  const eid = parseInt(document.getElementById('cEnseignant').value);
  const mid = parseInt(document.getElementById('cMatiere').value);
  const date = document.getElementById('cDate').value;
  const contenu = document.getElementById('cContenu').value.trim();
  if (!contenu) { showToast('Veuillez saisir un contenu', 'error'); return; }
  DB.cours.push({ id: DB.nextId.cours++, enseignant_id: eid, matiere_id: mid, date_cours: date, contenu_cours: contenu });
  closeModal('modalCours');
  renderCours();
  renderDashboard();
  showToast('Cours enregistré avec succès !', 'success');
}

function openModalLecon() {
  populateSelect('lEnseignant', DB.enseignants, e => `${e.prenom} ${e.nom}`);
  populateSelect('lMatiere', DB.matieres, m => m.nom);
  document.getElementById('lDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('lContenu').value = '';
  openModal('modalLecon');
}

function saveLecon() {
  const eid = parseInt(document.getElementById('lEnseignant').value);
  const mid = parseInt(document.getElementById('lMatiere').value);
  const date = document.getElementById('lDate').value;
  const contenu = document.getElementById('lContenu').value.trim();
  if (!contenu) { showToast('Veuillez saisir un contenu', 'error'); return; }
  DB.lecons.push({ id: DB.nextId.lecons++, enseignant_id: eid, matiere_id: mid, date_lecon: date, contenu });

  // Auto-update progression
  const prog = DB.progressions.find(p => p.enseignant_id === eid);
  if (prog) prog.lecons_faites = Math.min(prog.lecons_faites + 1, DB.matieres.find(m=>m.id===mid)?.total_lecons || 999);
  else DB.progressions.push({ enseignant_id: eid, matiere_id: mid, lecons_faites: 1, commentaire: 'En cours' });

  closeModal('modalLecon');
  renderLecons();
  renderStats();
  renderProgressionPage();
  showToast('Leçon enregistrée et progression mise à jour !', 'success');
}

function openModalEnseignant() {
  document.getElementById('eNom').value = '';
  document.getElementById('ePrenom').value = '';
  document.getElementById('eEmail').value = '';
  populateSelect('eMatiere', DB.matieres, m => m.nom);
  openModal('modalEnseignant');
}

function saveEnseignant() {
  const nom = document.getElementById('eNom').value.trim();
  const prenom = document.getElementById('ePrenom').value.trim();
  const email = document.getElementById('eEmail').value.trim();
  const mid = parseInt(document.getElementById('eMatiere').value);
  if (!nom || !prenom) { showToast('Veuillez saisir le nom et prénom', 'error'); return; }
  DB.enseignants.push({ id: DB.nextId.enseignants++, nom, prenom, email, matiere_id: mid, statut: 'actif' });
  closeModal('modalEnseignant');
  renderEnseignants();
  renderStats();
  showToast('Enseignant ajouté avec succès !', 'success');
}

function openModalMatiere() {
  document.getElementById('mNom').value = '';
  document.getElementById('mTotal').value = '';
  openModal('modalMatiere');
}

function saveMatiere() {
  const nom = document.getElementById('mNom').value.trim();
  const total = parseInt(document.getElementById('mTotal').value);
  if (!nom || isNaN(total)) { showToast('Veuillez remplir tous les champs', 'error'); return; }
  DB.matieres.push({ id: DB.matieres.length + 1, nom, total_lecons: total });
  closeModal('modalMatiere');
  renderMatieres();
  showToast('Matière ajoutée avec succès !', 'success');
}

// ===== HELPERS =====
function populateSelect(id, items, labelFn) {
  document.getElementById(id).innerHTML = items.map(it => `<option value="${it.id}">${labelFn(it)}</option>`).join('');
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

function exportCSV() {
  const rows = [['Enseignant', 'Matière', 'Leçons Faites', 'Total', 'Progression %']];
  DB.enseignants.forEach(e => {
    const prog = getProgression(e.id);
    const mat = DB.matieres.find(m => m.id === e.matiere_id);
    rows.push([`${e.prenom} ${e.nom}`, mat ? mat.nom : '–', prog.lecons_faites, mat ? mat.total_lecons : 0, prog.pct]);
  });
  const csv = rows.map(r => r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'progression_enseignants.csv';
  a.click();
  showToast('Export CSV téléchargé !', 'success');
}

function logout() {
  if (confirm('Voulez-vous vous déconnecter ?')) {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }
}

// ===== SVG ICONS =====
const svgProps = 'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"';
function chartIcon()  { return `<svg ${svgProps}><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg>`; }
function bookIcon()   { return `<svg ${svgProps}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`; }
function editIcon()   { return `<svg ${svgProps}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`; }
function clockIcon()  { return `<svg ${svgProps}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`; }
function usersIcon()  { return `<svg ${svgProps}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`; }
function globeIcon()  { return `<svg ${svgProps}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`; }
