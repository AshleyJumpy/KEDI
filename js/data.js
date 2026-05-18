// data.js – Base de données en mémoire (simule le SGBD)

const DB = {
  enseignants: [
    { id: 1, nom: 'Kedi Epoy', prenom: 'Florence Paola', email: 'florence@issam.cm', matiere_id: 1, statut: 'actif' },
    { id: 2, nom: 'Martin',    prenom: 'Jacques',         email: 'martin@issam.cm',  matiere_id: 2, statut: 'actif' },
    { id: 3, nom: 'Nkomo',     prenom: 'Bertrand',        email: 'nkomo@issam.cm',   matiere_id: 3, statut: 'actif' },
    { id: 4, nom: 'Abena',     prenom: 'Sophie',          email: 'abena@issam.cm',   matiere_id: 4, statut: 'inactif' },
    { id: 5, nom: 'Tagne',     prenom: 'Pierre',          email: 'tagne@issam.cm',   matiere_id: 5, statut: 'actif' },
  ],

  matieres: [
    { id: 1, nom: 'Mathématiques',       total_lecons: 40 },
    { id: 2, nom: 'Informatique',         total_lecons: 36 },
    { id: 3, nom: 'Physique-Chimie',      total_lecons: 30 },
    { id: 4, nom: 'Français',             total_lecons: 32 },
    { id: 5, nom: 'Anglais',              total_lecons: 28 },
    { id: 6, nom: 'Histoire-Géographie',  total_lecons: 24 },
  ],

  cours: [
    { id: 1, enseignant_id: 1, matiere_id: 1, date_cours: '2025-09-10', contenu_cours: 'Introduction aux fonctions dérivées' },
    { id: 2, enseignant_id: 1, matiere_id: 1, date_cours: '2025-09-17', contenu_cours: 'Calcul différentiel – exercices' },
    { id: 3, enseignant_id: 1, matiere_id: 1, date_cours: '2025-09-24', contenu_cours: 'Intégrales définies' },
    { id: 4, enseignant_id: 2, matiere_id: 2, date_cours: '2025-09-12', contenu_cours: 'Algorithmes de tri' },
    { id: 5, enseignant_id: 2, matiere_id: 2, date_cours: '2025-09-19', contenu_cours: 'Structures de données – arbres' },
    { id: 6, enseignant_id: 3, matiere_id: 3, date_cours: '2025-09-15', contenu_cours: 'Lois de Newton' },
    { id: 7, enseignant_id: 3, matiere_id: 3, date_cours: '2025-09-22', contenu_cours: 'Thermodynamique – chaleur' },
    { id: 8, enseignant_id: 5, matiere_id: 5, date_cours: '2025-09-11', contenu_cours: 'Grammar: Past Perfect' },
    { id: 9, enseignant_id: 1, matiere_id: 1, date_cours: '2025-10-01', contenu_cours: 'Limites et continuité' },
    { id:10, enseignant_id: 1, matiere_id: 1, date_cours: '2025-10-08', contenu_cours: 'Équations différentielles' },
  ],

  lecons: [
    { id: 1, enseignant_id: 1, matiere_id: 1, date_lecon: '2025-09-10', contenu: 'Chapitre 1 : Dérivées' },
    { id: 2, enseignant_id: 1, matiere_id: 1, date_lecon: '2025-09-17', contenu: 'Chapitre 2 : Intégrales' },
    { id: 3, enseignant_id: 1, matiere_id: 1, date_lecon: '2025-09-24', contenu: 'Chapitre 3 : Limites' },
    { id: 4, enseignant_id: 2, matiere_id: 2, date_lecon: '2025-09-12', contenu: 'Chap 1 : Algorithmes' },
    { id: 5, enseignant_id: 2, matiere_id: 2, date_lecon: '2025-09-19', contenu: 'Chap 2 : Structures' },
    { id: 6, enseignant_id: 3, matiere_id: 3, date_lecon: '2025-09-15', contenu: 'Chap 1 : Mécanique' },
    { id: 7, enseignant_id: 5, matiere_id: 5, date_lecon: '2025-09-11', contenu: 'Unit 1 : Grammar' },
  ],

  progressions: [
    { enseignant_id: 1, matiere_id: 1, lecons_faites: 18, commentaire: 'Bon avancement' },
    { enseignant_id: 2, matiere_id: 2, lecons_faites: 12, commentaire: 'En cours' },
    { enseignant_id: 3, matiere_id: 3, lecons_faites: 9,  commentaire: 'Léger retard' },
    { enseignant_id: 4, matiere_id: 4, lecons_faites: 4,  commentaire: 'Retard important' },
    { enseignant_id: 5, matiere_id: 5, lecons_faites: 16, commentaire: 'Excellent avancement' },
  ],

  notifications: [
    { id: 1, texte: 'Rappel : mise à jour de progression requise', temps: 'Il y a 2h', lue: false },
    { id: 2, texte: 'Nouveau programme assigné pour Mathématiques', temps: 'Il y a 5h', lue: false },
    { id: 3, texte: 'Rapport mensuel disponible', temps: 'Hier', lue: true },
  ],

  nextId: { cours: 11, lecons: 8, enseignants: 6 }
};

// Helpers
function getProgression(enseignant_id) {
  const prog = DB.progressions.find(p => p.enseignant_id === enseignant_id);
  if (!prog) return { pct: 0, lecons_faites: 0 };
  const mat = DB.matieres.find(m => m.id === (DB.enseignants.find(e => e.id === enseignant_id)?.matiere_id));
  const pct = mat ? Math.round((prog.lecons_faites / mat.total_lecons) * 100) : 0;
  return { ...prog, pct };
}

function getProgColor(pct) {
  if (pct >= 75) return 'green';
  if (pct >= 40) return 'orange';
  return 'red';
}

function getProgBadge(pct) {
  if (pct >= 75) return '<span class="badge badge-green">Bon avancement</span>';
  if (pct >= 40) return '<span class="badge badge-orange">En cours</span>';
  return '<span class="badge badge-red">Retard</span>';
}

function formatDate(d) {
  if (!d) return '–';
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

function initiales(nom, prenom) {
  return (nom[0] + (prenom ? prenom[0] : '')).toUpperCase();
}
