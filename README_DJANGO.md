# Événement Facile CI — version Django

Cette version ajoute un vrai serveur Django au prototype HTML/JavaScript d'origine. Les anciennes pages restent dans le dossier, et le site Django est lancé avec `manage.py`.

## Lancer le projet sur Windows

Depuis le dossier `EvenementFacileCI`, ouvre un terminal et exécute :

```powershell
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py createsuperuser
python manage.py runserver
```

Ouvre ensuite `http://127.0.0.1:8000/` dans ton navigateur.

Après la première installation et la création de la base, tu peux aussi lancer le serveur en double-cliquant sur `Demarrer le site.bat`.

## Comptes de démonstration

- Client : `client_demo`
- Loueur : `loueur_demo`
- Mot de passe pour les deux : `Demo12345!`

Tu peux aussi créer un compte depuis la page **Créer un compte**. Pour devenir loueur, il faut renseigner le nom de l'activité et la ville/commune. L'administrateur doit approuver le profil avant que le loueur puisse créer des annonces. Chaque annonce doit aussi être approuvée avant d'apparaître dans le catalogue. Aucun justificatif d'activité n'est demandé.

## Vérifier les loueurs et les annonces

Connecte-toi à `/admin/` avec le compte créé par `createsuperuser`. Dans **Profiles**, filtre les profils « En attente de vérification », sélectionne les loueurs et choisis l'action d'approbation. Dans **Listings**, vérifie les annonces en attente et approuve-les séparément. Les comptes et annonces déjà présents dans la base passent en attente après la migration, afin qu'ils soient eux aussi examinés.

## Ce que fait cette version

- Recherche par matériel, catégorie, commune et quantité. La date est transmise comme critère de la demande, mais la disponibilité doit être confirmée par le loueur.
- Enregistrement des profils, annonces et demandes dans SQLite (`db.sqlite3`).
- Confirmation des adresses e-mail activable par lien valable 48 heures. Elle est désactivée par défaut pendant les essais locaux.
- Espace client et espace loueur avec demandes partagées par le serveur.
- Annonces avec photo téléversée (prise de photo possible sur téléphone) et précision du matériel quand la catégorie « Autre matériel » est choisie. En développement, les photos sont stockées dans le dossier `media/`.
- Pages Mon profil, Notifications et Paramètres (préférences, changement et réinitialisation du mot de passe).
- Notifications visibles dans le site lorsqu'une demande est créée ou qu'un loueur répond.
- Contact WhatsApp construit à partir du téléphone enregistré sur le profil.
- Les profils loueurs et leurs annonces doivent être approuvés dans l'administration avant d'être visibles ou publiables.
- Pas de paiement en ligne ni de service de livraison intégré.
- Feuille de style locale dans `static/marketplace/css/style.css`.

## Limite importante

Les identifiants et la clé secrète de `settings.py` conviennent uniquement au développement local. Avant tout hébergement public, il faut désactiver `DEBUG`, remplacer `SECRET_KEY`, définir `ALLOWED_HOSTS` et protéger les comptes et les données réelles.

## Confirmation des adresses e-mail

La confirmation est désactivée par défaut pour faciliter les essais : après inscription, l'utilisateur peut se connecter tout de suite. Pour l'activer, définis la variable `EMAIL_VERIFICATION_REQUIRED=true` avant de lancer le serveur. Le message de confirmation s'affichera alors dans le terminal local, sauf si un serveur SMTP est configuré.

Pour envoyer de vrais e-mails, configure les variables d'environnement SMTP `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS` et `DEFAULT_FROM_EMAIL` avant de démarrer le serveur. Ne mets pas le mot de passe SMTP dans le code source.

Quand cette option est activée, les comptes existants peuvent demander un lien sur `/renvoyer-confirmation/`, et l'administrateur exige alors la confirmation avant l'approbation du profil loueur.
