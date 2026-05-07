-- ═══════════════════════════════════════════
-- LIVRABLE 2 : STAR SCHEMA
-- PFA MGSI - ENSAO
-- ═══════════════════════════════════════════

-- ─── DIMENSION : PATIENT ───
CREATE TABLE IF NOT EXISTS dim_patient (
    patient_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    code_patient    TEXT UNIQUE NOT NULL,
    sexe            TEXT CHECK(sexe IN ('M', 'F')),
    age             REAL,
    tranche_age     TEXT
);

-- ─── DIMENSION : TEST ───
CREATE TABLE IF NOT EXISTS dim_test (
    test_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nom_test        TEXT UNIQUE NOT NULL,
    categorie       TEXT,
    -- Bornes normales (référence médicale)
    borne_inf_ref   REAL,
    borne_sup_ref   REAL,
    unite           TEXT
);

-- ─── DIMENSION : SERVICE ───
CREATE TABLE IF NOT EXISTS dim_service (
    service_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nom_service     TEXT UNIQUE NOT NULL,
    pole            TEXT
);

-- ─── DIMENSION : DATE ───
CREATE TABLE IF NOT EXISTS dim_date (
    date_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    date_complete   DATE UNIQUE,
    jour            INTEGER,
    mois            INTEGER,
    annee           INTEGER,
    trimestre       INTEGER,
    nom_mois        TEXT,
    jour_semaine    INTEGER,
    nom_jour        TEXT
);

-- ─── TABLE DE FAITS : RÉSULTATS ───
CREATE TABLE IF NOT EXISTS fait_resultats (
    fait_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id      INTEGER REFERENCES dim_patient(patient_id),
    test_id         INTEGER REFERENCES dim_test(test_id),
    service_id      INTEGER REFERENCES dim_service(service_id),
    date_id         INTEGER REFERENCES dim_date(date_id),
    valeur_numerique REAL,
    textores_brut   TEXT,
    est_numerique   BOOLEAN,
    est_outlier     BOOLEAN
);

-- ─── INDEX POUR PERFORMANCE ───
CREATE INDEX idx_fait_patient ON fait_resultats(patient_id);
CREATE INDEX idx_fait_test ON fait_resultats(test_id);
CREATE INDEX idx_fait_service ON fait_resultats(service_id);
CREATE INDEX idx_fait_date ON fait_resultats(date_id);