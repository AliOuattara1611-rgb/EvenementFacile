# Passer Événement Facile CI de SQLite à MariaDB (PyCharm, Windows)

Ce guide a été testé : migration d'une copie de ta vraie base (9 comptes, 7 profils, 6 annonces),
transfert vers MariaDB 10.11, puis essai des pages du site, du formulaire d'annonce et de l'administration.

## Ce qui change dans le projet

| Fichier | Changement |
|---|---|
| `marketplace/models.py` | Nouvelle table `Category` ; `Listing.category` devient une clé étrangère |
| `marketplace/migrations/0010`, `0011`, `0012` | Créent la table des catégories et rattachent chaque annonce existante à sa catégorie |
| `evenementfacile/settings.py` | La base par défaut devient MariaDB (réglée par variables d'environnement) |
| `requirements.txt` | Ajout de `mysqlclient` (le pilote MariaDB) |
| `forms.py`, `views.py`, `admin.py`, `seed_demo.py` | Adaptés à la table des catégories |
| 3 templates + `listing-form.js` | Adaptés à la table des catégories |

## Avant de commencer

1. **Sauvegarde** : copie tout le dossier du projet (surtout `db.sqlite3` et le dossier `media/` s'il existe).
2. Vérifie que **MariaDB est démarré** et note ton mot de passe `root`.
3. Vérifie la version : `SELECT VERSION();` doit donner **10.6 ou plus** (exigence de Django 5.2 et 6).

## Étapes

### 1. Copier les fichiers
Copie le dossier `EvenementFacileCI` de ce zip **par-dessus** celui de ton projet (même arborescence).
Accepte de remplacer les fichiers existants.

### 2. Installer le pilote (terminal PyCharm, environnement `.venv` actif)
```powershell
python -m pip install -r requirements.txt
```

### 3. Exporter les données de l'ancienne base SQLite
Cette étape applique d'abord les nouvelles migrations sur SQLite, puis exporte tout.
```powershell
$env:DB_ENGINE = "sqlite"
$env:PYTHONUTF8 = "1"
python manage.py migrate
python manage.py dumpdata --exclude contenttypes --exclude auth.permission --exclude admin.logentry --exclude sessions --indent 2 --output data.json
```
Tu dois voir apparaître un fichier `data.json` dans le projet.

### 4. Créer la base vide dans MariaDB
Dans HeidiSQL, DBeaver, l'outil Database de PyCharm ou la console MariaDB :
```sql
CREATE DATABASE evenement_facile_ci CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Ne crée aucune table : Django s'en charge à l'étape suivante.

### 5. Indiquer la connexion à MariaDB
```powershell
Remove-Item Env:DB_ENGINE
$env:DB_USER = "root"
$env:DB_PASSWORD = "TON_MOT_DE_PASSE"
```
Valeurs par défaut si tu ne les définis pas : `DB_NAME=evenement_facile_ci`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`.

### 6. Créer les tables et importer les données
```powershell
python manage.py migrate
python manage.py loaddata data.json
```

### 7. Lancer le site
```powershell
python manage.py runserver
```
Connecte-toi avec tes comptes habituels : les mots de passe sont conservés.
Les sessions ne sont pas transférées, donc tu devras te reconnecter une fois.

## Lancer le site depuis PyCharm (bouton Run) ou le fichier .bat

Les variables saisies dans le terminal ne valent que pour ce terminal.
- **PyCharm** : *Run > Edit Configurations* > ta configuration > *Environment variables* :
  `DB_USER=root;DB_PASSWORD=TON_MOT_DE_PASSE;PYTHONUTF8=1`
- **`Demarrer le site.bat`** : ajoute avant la ligne `python manage.py runserver` :
  `set DB_USER=root` et `set DB_PASSWORD=TON_MOT_DE_PASSE`
  (ne partage pas ce fichier après y avoir mis ton mot de passe).

## En cas de problème

| Message | Cause probable |
|---|---|
| `Access denied for user` | Mauvais `DB_USER` ou `DB_PASSWORD` |
| `Unknown database 'evenement_facile_ci'` | L'étape 4 n'a pas été faite |
| `Can't connect to server on '127.0.0.1'` | MariaDB n'est pas démarré, ou autre port |
| `Error installing mysqlclient` | Mets pip à jour : `python -m pip install --upgrade pip`, puis relance l'étape 2 |
| `MariaDB 10.x or later is required` | Ta version de MariaDB est trop ancienne |
| `UnicodeEncodeError` ou `UnicodeDecodeError` | Définis `$env:PYTHONUTF8 = "1"` avant l'export et l'import |

## Le script SQL `Evenement_Facile_CI_MariaDB.sql`

C'est le script de création demandé dans le cahier des charges. Il décrit **exactement la même structure**
que celle créée par Django (colonnes, types et valeurs obligatoires comparés : aucune différence).
Pour faire fonctionner le site, utilise la méthode Django ci-dessus (`migrate`).
**N'exécute pas les deux sur la même base** : le script ne ferait rien sur des tables déjà créées.
