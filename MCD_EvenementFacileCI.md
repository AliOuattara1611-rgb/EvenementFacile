# MCD — Événement Facile CI

## 1. Périmètre retenu

Événement Facile CI est un site vitrine de location de matériel événementiel en Côte d’Ivoire. Les visiteurs consultent les annonces sans créer de compte et contactent directement le loueur par WhatsApp. Seuls les loueurs disposent d’un compte pour publier et gérer leurs annonces.

## 2. Diagramme conceptuel

```mermaid
erDiagram
    LOUEUR ||--o{ ANNONCE : publie
    ANNONCE ||--o{ PERIODE_INDISPONIBILITE : declare

    LOUEUR {
        int id_loueur PK
        string nom_utilisateur
        string prenom
        string nom
        string email
        string telephone_whatsapp
        string nom_activite
        string zone_activite
        string statut_verification
    }

    ANNONCE {
        int id_annonce PK
        string titre
        string description
        string categorie
        string precision_autre_materiel
        decimal prix_indicatif
        string unite_prix
        string ville_commune
        int quantite_indiquee
        string photo
        boolean livraison_possible
        boolean installation_possible
        string statut_validation
        boolean active
        datetime date_creation
    }

    PERIODE_INDISPONIBILITE {
        int id_periode PK
        date date_debut
        date date_fin
        string motif_facultatif
        datetime date_creation
    }
```

## 3. Entités et règles de gestion

### LOUEUR

Représente la personne ou l’activité qui possède un compte. Son compte doit être vérifié et approuvé avant la publication visible de ses annonces. Le téléphone enregistré sert à ouvrir la conversation WhatsApp depuis une annonce.

### ANNONCE

Décrit un matériel proposé à la location : catégorie, prix indicatif en FCFA, unité du prix, ville ou commune, quantité indiquée, photo et services possibles. Une annonce appartient à un seul loueur. Un loueur peut publier zéro, une ou plusieurs annonces.

### PERIODE_INDISPONIBILITE

Permet au loueur d’indiquer une période pendant laquelle un matériel n’est pas disponible. Une période concerne une seule annonce; une annonce peut ne pas avoir de période bloquée ou en avoir plusieurs. La date de fin doit être égale ou postérieure à la date de début.

## 4. Cardinalités

- **LOUEUR — publie — ANNONCE** : un loueur peut publier `0..N` annonces; chaque annonce est publiée par `1` seul loueur.
- **ANNONCE — déclare — PERIODE_INDISPONIBILITE** : une annonce peut avoir `0..N` périodes; chaque période concerne `1` seule annonce.

## 5. Éléments hors du MCD confirmé

- **Client/visiteur** : aucune entité client, car la consultation et le contact ne nécessitent pas de compte ni d’enregistrement sur le site.
- **Contact WhatsApp** : échange réalisé en dehors de l’application; le site ne crée pas de réservation et ne stocke pas de demande client.
- **Réservation, demande, annulation, favoris et notifications de demande** : exclus du fonctionnement cible. Les anciennes tables et données éventuellement présentes dans la base ne sont pas supprimées par ce document.
- **Notes et avis** : non représentés pour le moment. Leur fonctionnement reste à décider, car il n’y a plus de réservation enregistrée permettant de confirmer une location réalisée.
- **Catégorie, unité de prix et statuts** : valeurs contrôlées dans l’application; elles ne nécessitent pas d’entités séparées pour le périmètre actuel.

## 6. Correspondance avec Django

Dans le code, le compte du loueur est réparti entre l’utilisateur Django (`User`) et son profil (`Profile`). Les autres entités du diagramme correspondent aux modèles `Listing` et `UnavailablePeriod`. Le téléphone, la photo, les prix et les dates sont stockés dans leurs champs respectifs; une photo est un fichier référencé par son chemin, pas une image enregistrée directement dans la base.
