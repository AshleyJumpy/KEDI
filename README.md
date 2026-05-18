# EduProgress – Application de Suivi de la Progression des Enseignants
**Institut Supérieur des Sciences Arts et Métiers (ISSAM)**
Année académique 2025-2026

---

## 📦 Structure du projet

```
progression-enseignants/
├── index.html          ← Page de connexion
├── dashboard.html      ← Application principale (tableau de bord)
├── css/
│   └── style.css       ← Styles (bleu & blanc, responsive)
├── js/
│   ├── auth.js         ← Gestion de la connexion
│   ├── data.js         ← Base de données en mémoire (Merise)
│   └── app.js          ← Logique principale de l'application
└── README.md
```

---

## 🚀 Comment lancer le projet

1. **Décompresser** le fichier ZIP
2. **Ouvrir** `index.html` dans un navigateur (Chrome, Firefox, Edge)
3. **Se connecter** avec un des comptes ci-dessous

> ⚠️ Aucune installation requise. Fonctionne directement dans le navigateur.

---

## 👤 Comptes de démonstration

| Rôle            | Identifiant   | Mot de passe |
|-----------------|---------------|--------------|
| Enseignant      | `enseignant`  | `1234`       |
| Enseignant 2    | `martin`      | `1234`       |
| Responsable Péd.| `responsable` | `resp`       |
| Administrateur  | `admin`       | `admin`      |

---

## ✅ Fonctionnalités implémentées

### Enseignant
- Tableau de bord personnel avec progression circulaire
- Saisie et historique des cours dispensés
- Saisie des leçons (mise à jour automatique de la progression)
- Vue détaillée de sa progression (leçons faites / restantes)
- Profil utilisateur

### Responsable / Administrateur
- Vue globale de la progression de tous les enseignants
- Gestion des enseignants (ajout, suppression)
- Gestion des matières (ajout, suppression)
- Rapports avec statistiques globales
- Export CSV des progressions

### Interface
- Design bleu & blanc professionnel
- Sidebar de navigation
- Tableaux de bord dynamiques
- Modals d'ajout/modification
- Notifications
- Barres de progression colorées (vert/orange/rouge)
- Cercle de progression animé
- Toasts de confirmation
- Export CSV

---

## 📐 Modélisation (Merise)

Entités implémentées :
- **Enseignant** (id, nom, prénom, email, matiere_id, statut)
- **Matière** (id, nom, total_lecons)
- **Cours** (id, enseignant_id, matiere_id, date_cours, contenu_cours)
- **Leçon** (id_lecon, enseignant_id, matiere_id, date_lecon, contenu)
- **Responsable** (id, nom, prénom)
- **Administrateur** (id, nom, prénom)
- **Progression** (enseignant_id, matiere_id, lecons_faites, commentaire)

---

*Rédigé par KEDI EPOY FLORENCE PAOLA – Sous l'encadrement de MR JEAN CLAUDE NOAH*
