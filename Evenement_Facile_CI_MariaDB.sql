-- =====================================================================
--  Événement Facile CI : script de création de la base MariaDB
--  SGBD : MariaDB 10.x   |   Encodage : utf8mb4   |   Moteur : InnoDB
--
--  Les noms de tables suivent ceux de Django (application "marketplace"),
--  pour que le site et la base restent compatibles.
--
--  Ce script ne contient AUCUN DROP et AUCUN DELETE :
--  il crée seulement ce qui n'existe pas (IF NOT EXISTS).
-- =====================================================================

CREATE DATABASE IF NOT EXISTS evenement_facile_ci
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE evenement_facile_ci;

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- 1. COMPTE UTILISATEUR (table fournie par Django : auth_user)
--    Si Django l'a déjà créée avec "migrate", cette instruction est ignorée.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auth_user (
  id            INT          NOT NULL AUTO_INCREMENT,
  password      VARCHAR(128) NOT NULL,
  last_login    DATETIME(6)  NULL,
  is_superuser  TINYINT(1)   NOT NULL,
  username      VARCHAR(150) NOT NULL,
  first_name    VARCHAR(150) NOT NULL,
  last_name     VARCHAR(150) NOT NULL,
  email         VARCHAR(254) NOT NULL,
  is_staff      TINYINT(1)   NOT NULL,
  is_active     TINYINT(1)   NOT NULL,
  date_joined   DATETIME(6)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_auth_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. CATÉGORIE (nouvelle table, exigée par le cahier des charges)
--    "code" reprend les valeurs déjà utilisées par le site (tents, sound...)
--    ce qui permet de rattacher les annonces existantes sans rien perdre.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketplace_category (
  id_categorie   BIGINT       NOT NULL AUTO_INCREMENT,
  code           VARCHAR(20)  NOT NULL,
  nom_categorie  VARCHAR(80)  NOT NULL,
  PRIMARY KEY (id_categorie),
  UNIQUE KEY uq_category_code (code),
  UNIQUE KEY uq_category_nom  (nom_categorie)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. LOUEUR (table existante marketplace_profile)
--    Relation 1-1 avec le compte Django : user_id UNIQUE + clé étrangère.
--    role = 'lender' pour un loueur, 'client' pour un simple compte client.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketplace_profile (
  id                      BIGINT       NOT NULL AUTO_INCREMENT,
  user_id                 INT          NOT NULL,
  role                    VARCHAR(12)  NOT NULL DEFAULT 'client',
  phone                   VARCHAR(24)  NOT NULL,
  business_name           VARCHAR(120) NOT NULL DEFAULT '',
  service_area            VARCHAR(120) NOT NULL DEFAULT '',
  email_verified          TINYINT(1)   NOT NULL DEFAULT 0,
  notify_new_bookings     TINYINT(1)   NOT NULL DEFAULT 1,
  notify_booking_updates  TINYINT(1)   NOT NULL DEFAULT 1,
  verification_status     VARCHAR(12)  NOT NULL DEFAULT 'pending',
  PRIMARY KEY (id),
  UNIQUE KEY uq_profile_user (user_id),
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id)
    REFERENCES auth_user (id) ON DELETE CASCADE,
  CONSTRAINT ck_profile_role   CHECK (role IN ('client','lender')),
  CONSTRAINT ck_profile_status CHECK (verification_status IN ('pending','approved','rejected'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. ANNONCE (table existante marketplace_listing)
--    lender_id  -> compte Django du loueur (comme dans le code actuel)
--    category_id -> nouvelle clé étrangère vers marketplace_category
--    ON DELETE RESTRICT : on ne peut pas supprimer un loueur ou une
--    catégorie tant qu'il reste des annonces (règle RG16).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketplace_listing (
  id                    BIGINT        NOT NULL AUTO_INCREMENT,
  lender_id             INT           NOT NULL,
  category_id           BIGINT        NOT NULL,
  title                 VARCHAR(160)  NOT NULL,
  custom_material_type  VARCHAR(120)  NOT NULL DEFAULT '',
  description           LONGTEXT      NOT NULL,
  price                 INT UNSIGNED  NOT NULL,
  price_unit            VARCHAR(12)   NOT NULL DEFAULT 'day',
  location              VARCHAR(120)  NOT NULL,
  stock                 INT UNSIGNED  NOT NULL DEFAULT 1,
  image_url             VARCHAR(200)  NOT NULL DEFAULT '',
  photo                 VARCHAR(100)  NOT NULL DEFAULT '',
  delivery_available    TINYINT(1)    NOT NULL DEFAULT 0,
  setup_available       TINYINT(1)    NOT NULL DEFAULT 0,
  active                TINYINT(1)    NOT NULL DEFAULT 1,
  review_status         VARCHAR(12)   NOT NULL DEFAULT 'pending',
  created_at            DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_listing_lender   (lender_id),
  KEY idx_listing_category (category_id),
  KEY idx_listing_public   (review_status, active),
  CONSTRAINT fk_listing_lender FOREIGN KEY (lender_id)
    REFERENCES auth_user (id) ON DELETE RESTRICT,
  CONSTRAINT fk_listing_category FOREIGN KEY (category_id)
    REFERENCES marketplace_category (id_categorie) ON DELETE RESTRICT,
  CONSTRAINT ck_listing_price  CHECK (price >= 1),
  CONSTRAINT ck_listing_stock  CHECK (stock >= 1),
  CONSTRAINT ck_listing_unit   CHECK (price_unit IN ('day','event','item_day')),
  CONSTRAINT ck_listing_status CHECK (review_status IN ('pending','approved','rejected'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. PÉRIODE D'INDISPONIBILITÉ (table existante, utilisée par le site)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketplace_unavailableperiod (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  listing_id  BIGINT       NOT NULL,
  start_date  DATE         NOT NULL,
  end_date    DATE         NOT NULL,
  note        VARCHAR(120) NOT NULL DEFAULT '',
  created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_period_listing (listing_id),
  CONSTRAINT fk_period_listing FOREIGN KEY (listing_id)
    REFERENCES marketplace_listing (id) ON DELETE CASCADE,
  CONSTRAINT ck_period_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
--  TABLES HÉRITÉES : le cahier des charges exclut réservation, favoris,
--  avis et notifications, mais elles existent déjà dans le projet.
--  On les conserve (aucune suppression sans votre accord).
-- =====================================================================
CREATE TABLE IF NOT EXISTS marketplace_bookingrequest (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  listing_id      BIGINT       NOT NULL,
  client_id       INT          NOT NULL,
  event_date      DATE         NOT NULL,
  end_date        DATE         NOT NULL,
  quantity        INT UNSIGNED NOT NULL,
  event_location  VARCHAR(160) NOT NULL,
  contact_phone   VARCHAR(24)  NOT NULL,
  message         LONGTEXT     NOT NULL,
  status          VARCHAR(12)  NOT NULL DEFAULT 'pending',
  created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_booking_listing (listing_id),
  KEY idx_booking_client  (client_id),
  CONSTRAINT fk_booking_listing FOREIGN KEY (listing_id)
    REFERENCES marketplace_listing (id) ON DELETE RESTRICT,
  CONSTRAINT fk_booking_client FOREIGN KEY (client_id)
    REFERENCES auth_user (id) ON DELETE CASCADE,
  CONSTRAINT ck_booking_qty CHECK (quantity >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marketplace_review (
  id          BIGINT            NOT NULL AUTO_INCREMENT,
  booking_id  BIGINT            NOT NULL,
  rating      SMALLINT UNSIGNED NOT NULL,
  comment     LONGTEXT          NOT NULL,
  created_at  DATETIME(6)       NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_booking (booking_id),
  CONSTRAINT fk_review_booking FOREIGN KEY (booking_id)
    REFERENCES marketplace_bookingrequest (id) ON DELETE CASCADE,
  CONSTRAINT ck_review_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marketplace_favorite (
  id          BIGINT      NOT NULL AUTO_INCREMENT,
  client_id   INT         NOT NULL,
  listing_id  BIGINT      NOT NULL,
  created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY unique_client_listing_favorite (client_id, listing_id),
  KEY idx_favorite_listing (listing_id),
  CONSTRAINT fk_favorite_client FOREIGN KEY (client_id)
    REFERENCES auth_user (id) ON DELETE CASCADE,
  CONSTRAINT fk_favorite_listing FOREIGN KEY (listing_id)
    REFERENCES marketplace_listing (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marketplace_notification (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  recipient_id  INT          NOT NULL,
  kind          VARCHAR(20)  NOT NULL,
  title         VARCHAR(120) NOT NULL,
  message       VARCHAR(255) NOT NULL,
  link          VARCHAR(255) NOT NULL DEFAULT '',
  is_read       TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_notification_recipient (recipient_id),
  CONSTRAINT fk_notification_recipient FOREIGN KEY (recipient_id)
    REFERENCES auth_user (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. DONNÉES DE RÉFÉRENCE : les 7 catégories actuelles du site
--    INSERT IGNORE : relancer le script ne crée pas de doublon.
-- ---------------------------------------------------------------------
INSERT IGNORE INTO marketplace_category (code, nom_categorie) VALUES
  ('tents',    'Tentes et bâches'),
  ('furniture','Tables et chaises'),
  ('sound',    'Sonorisation'),
  ('lighting', 'Éclairage et scène'),
  ('catering', 'Matériel de restauration'),
  ('decor',    'Décoration'),
  ('other',    'Autre matériel');
