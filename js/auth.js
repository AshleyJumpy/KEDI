// auth.js – Gestion de la connexion

const USERS = [
  { id: 1, username: 'enseignant', password: '1234', role: 'enseignant', nom: 'Kedi Epoy', prenom: 'Florence', initiales: 'KE' },
  { id: 2, username: 'martin',     password: '1234', role: 'enseignant', nom: 'Martin',   prenom: 'Jacques',  initiales: 'MJ' },
  { id: 3, username: 'responsable',password: 'resp', role: 'responsable', nom: 'Responsable', prenom: 'Péd.', initiales: 'RP' },
  { id: 4, username: 'admin',      password: 'admin', role: 'administrateur', nom: 'Administrateur', prenom: 'Sys.', initiales: 'AS' },
];

function selectRole(btn, role) {
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('selectedRole').value = role;
}

function togglePwd() {
  const inp = document.getElementById('password');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const role     = document.getElementById('selectedRole').value;

  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) {
    alert('Identifiant ou mot de passe incorrect.');
    return;
  }

  localStorage.setItem('currentUser', JSON.stringify(user));
  window.location.href = 'dashboard.html';
}
