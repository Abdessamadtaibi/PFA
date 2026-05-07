# 📊 Data Warehouse — Plateforme IA & BI pour Maladies Chroniques

> **Projet PFA — MGSI / ENSAO**
> Conception et implémentation du Data Warehouse pour le diagnostic précoce et la prise en charge thérapeutique personnalisée des maladies chroniques.

---

## 🧭 Table des matières

1. [Architecture & Choix de modélisation](#1-architecture--choix-de-modélisation)
2. [Modèle en étoile (Star Schema)](#2-modèle-en-étoile-star-schema)
3. [Création de la base de données](#3-création-de-la-base-de-données)
4. [Création des tables de dimensions](#4-création-des-tables-de-dimensions)
5. [Création de la table de faits](#5-création-de-la-table-de-faits)
6. [Création des index](#6-création-des-index)
7. [Vues analytiques (BI)](#7-vues-analytiques-bi)
8. [Procédure ETL (chargement)](#8-procédure-etl-chargement)
9. [Vérifications & Tests](#9-vérifications--tests)
10. [Déploiement Docker](#10-déploiement-docker)
11. [Module Assistant LLM](#11-module-assistant-llm)
12. [Dashboards BI](#12-dashboards-bi)

---

## 1. Architecture & Choix de modélisation

### Objectif
Stocker les résultats de laboratoire de manière **dénormalisée** et **optimisée pour la lecture analytique** (OLAP), afin de :
- Suivre les tendances temporelles (par mois, trimestre, année).
- Comparer les services / pôles médicaux.
- Détecter les valeurs aberrantes (`est_aberrant`).
- Segmenter par tranche d'âge et sexe.

### Choix : **Schéma en étoile (Star Schema)**
- **1 table de faits** : `fact_resultats_labo`
- **5 tables de dimensions** : `dim_patient`, `dim_test`, `dim_service`, `dim_date`, `dim_tranche_age`

### SGBD recommandé
- **PostgreSQL 15+** (recommandé pour les fonctions analytiques, partitionnement, et compatibilité BI).
- Compatible avec Power BI, Metabase, Superset, Tableau.

---

## 2. Modèle en étoile (Star Schema)

```
                    ┌──────────────────┐
                    │   dim_patient    │
                    │ patient_key (PK) │
                    │ patient_id       │
                    │ sexe             │
                    │ age              │
                    └────────┬─────────┘
                             │
┌──────────────────┐         │         ┌──────────────────┐
│    dim_test      │         │         │   dim_service    │
│ test_key (PK)    │         │         │ service_key (PK) │
│ test_nom         │◄────────┼────────►│ service_nom      │
└────────┬─────────┘         │         │ pole             │
         │                   │         └────────┬─────────┘
         │                   ▼                  │
         │      ┌────────────────────────┐      │
         └─────►│  fact_resultats_labo   │◄─────┘
                │  fact_id (PK)          │
                │  patient_key (FK)      │
                │  test_key (FK)         │
                │  service_key (FK)      │
                │  date_key (FK)         │
                │  tranche_age_key (FK)  │
                │  resultat              │
                │  est_aberrant          │
                └────────────┬───────────┘
                             │
            ┌────────────────┼────────────────┐
            ▼                                 ▼
   ┌──────────────────┐              ┌─────────────────────┐
   │    dim_date      │              │  dim_tranche_age    │
   │ date_key (PK)    │              │ tranche_age_key(PK) │
   │ date_complete    │              │ libelle             │
   │ jour, mois,      │              │ borne_min, max      │
   │ trimestre, annee │              └─────────────────────┘
   └──────────────────┘
```

---

## 3. Création de la base de données

```sql
-- =============================================
-- Étape 1 : Création de la base de données
-- =============================================
CREATE DATABASE dw_sante_chronique
    WITH ENCODING = 'UTF8'
         LC_COLLATE = 'fr_FR.UTF-8'
         LC_CTYPE = 'fr_FR.UTF-8'
         TEMPLATE = template0;

\c dw_sante_chronique;

-- Création d'un schéma dédié au DW
CREATE SCHEMA IF NOT EXISTS dw;
SET search_path TO dw, public;
```

---

## 4. Création des tables de dimensions

### 4.1 Dimension Patient

```sql
CREATE TABLE dw.dim_patient (
    patient_key      SERIAL PRIMARY KEY,
    patient_id       VARCHAR(20) NOT NULL UNIQUE,   -- numorden
    sexe             CHAR(1) CHECK (sexe IN ('M','F')),
    age              INTEGER CHECK (age >= 0 AND age <= 120),
    date_insertion   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  dw.dim_patient IS 'Dimension des patients (un identifiant unique par patient)';
COMMENT ON COLUMN dw.dim_patient.patient_id IS 'Identifiant métier (numorden) issu de la source';
```

### 4.2 Dimension Test

```sql
CREATE TABLE dw.dim_test (
    test_key         SERIAL PRIMARY KEY,
    test_nom         VARCHAR(100) NOT NULL UNIQUE,  -- nombre (normalisé)
    test_nom_brut    VARCHAR(150),                  -- libellé original
    categorie_test   VARCHAR(50),                   -- ex: BIOCHIMIE, HEMATOLOGIE
    unite            VARCHAR(20)
);

COMMENT ON TABLE dw.dim_test IS 'Dimension des tests / analyses de laboratoire';
```

### 4.3 Dimension Service / Pôle

```sql
CREATE TABLE dw.dim_service (
    service_key      SERIAL PRIMARY KEY,
    service_nom      VARCHAR(100) NOT NULL,         -- nombre2
    pole             VARCHAR(100),                  -- pole
    UNIQUE(service_nom, pole)
);

COMMENT ON TABLE dw.dim_service IS 'Dimension des services / pôles médicaux demandeurs';
```

### 4.4 Dimension Date

```sql
CREATE TABLE dw.dim_date (
    date_key         INTEGER PRIMARY KEY,           -- format YYYYMMDD
    date_complete    DATE NOT NULL UNIQUE,
    jour             INTEGER NOT NULL,
    mois             INTEGER NOT NULL,
    mois_libelle     VARCHAR(15),                   -- ex: 'April'
    trimestre        VARCHAR(10),                   -- ex: '2024-Q2'
    annee            INTEGER NOT NULL,
    jour_semaine     VARCHAR(15),
    est_weekend      BOOLEAN
);

COMMENT ON TABLE dw.dim_date IS 'Dimension temporelle (calendrier)';
```

### 4.5 Dimension Tranche d'âge

```sql
CREATE TABLE dw.dim_tranche_age (
    tranche_age_key  SERIAL PRIMARY KEY,
    libelle          VARCHAR(20) NOT NULL UNIQUE,   -- Enfant, Adulte, Senior...
    borne_min        INTEGER,
    borne_max        INTEGER
);

-- Insertion des valeurs de référence
INSERT INTO dw.dim_tranche_age (libelle, borne_min, borne_max) VALUES
    ('Enfant',     0,  17),
    ('Adulte',    18,  59),
    ('Senior',    60, 120);
```

---

## 5. Création de la table de faits

```sql
CREATE TABLE dw.fact_resultats_labo (
                                        fact_id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                                        patient_key       BIGINT UNSIGNED NOT NULL,
                                        test_key          BIGINT UNSIGNED NOT NULL,
                                        service_key       BIGINT UNSIGNED NOT NULL,
                                        date_key          INT NOT NULL,
                                        tranche_age_key   BIGINT UNSIGNED NOT NULL,

    -- Mesures
                                        resultat          NUMERIC(15,6) NOT NULL,
                                        est_aberrant      BOOLEAN DEFAULT FALSE,

    -- Métadonnées
                                        date_chargement   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Contraintes de clés étrangères
                                        CONSTRAINT fk_patient
                                            FOREIGN KEY (patient_key)     REFERENCES dw.dim_patient(patient_key),
                                        CONSTRAINT fk_test
                                            FOREIGN KEY (test_key)        REFERENCES dw.dim_test(test_key),
                                        CONSTRAINT fk_service
                                            FOREIGN KEY (service_key)     REFERENCES dw.dim_service(service_key),
                                        CONSTRAINT fk_date
                                            FOREIGN KEY (date_key)        REFERENCES dw.dim_date(date_key),
                                        CONSTRAINT fk_tranche_age
                                            FOREIGN KEY (tranche_age_key) REFERENCES dw.dim_tranche_age(tranche_age_key),

    -- Empêcher les doublons
                                        CONSTRAINT uq_resultat
                                            UNIQUE (patient_key, test_key, date_key, resultat)
);

COMMENT ON TABLE dw.fact_resultats_labo IS 'Table de faits : un résultat = une ligne (patient, test, date)';
```

---

## 6. Création des index

```sql
-- Index sur les clés étrangères de la table de faits
CREATE INDEX idx_fact_patient   ON dw.fact_resultats_labo(patient_key);
CREATE INDEX idx_fact_test      ON dw.fact_resultats_labo(test_key);
CREATE INDEX idx_fact_service   ON dw.fact_resultats_labo(service_key);
CREATE INDEX idx_fact_date      ON dw.fact_resultats_labo(date_key);
CREATE INDEX idx_fact_tranche   ON dw.fact_resultats_labo(tranche_age_key);

-- Index partiel sur les filtres analytiques fréquents
CREATE INDEX idx_fact_aberrant ON dw.fact_resultats_labo(est_aberrant);

-- Index composite pour les analyses temporelles par service
CREATE INDEX idx_fact_date_service
    ON dw.fact_resultats_labo(date_key, service_key);

-- Index sur la dimension date
CREATE INDEX idx_dim_date_annee     ON dw.dim_date(annee);
CREATE INDEX idx_dim_date_trimestre ON dw.dim_date(trimestre);
CREATE INDEX idx_dim_date_mois      ON dw.dim_date(annee, mois);

-- Index sur le pôle (filtre fréquent)
CREATE INDEX idx_dim_service_pole   ON dw.dim_service(pole);

-- Index sur sexe et tranche d'âge
CREATE INDEX idx_dim_patient_sexe   ON dw.dim_patient(sexe);
```

---

## 7. Vues analytiques (BI)

```sql
-- =============================================
-- Vue 1 : Tendance mensuelle des tests aberrants par pôle
-- =============================================
CREATE OR REPLACE VIEW dw.v_tendance_aberrants_pole AS
SELECT
    d.annee,
    d.mois,
    d.mois_libelle,
    s.pole,
    COUNT(*)                                AS nb_tests,
    SUM(CASE WHEN f.est_aberrant THEN 1 ELSE 0 END) AS nb_aberrants,
    ROUND(
        100.0 * SUM(CASE WHEN f.est_aberrant THEN 1 ELSE 0 END) / COUNT(*),
        2
    ) AS pct_aberrants
FROM dw.fact_resultats_labo f
JOIN dw.dim_date    d ON f.date_key    = d.date_key
JOIN dw.dim_service s ON f.service_key = s.service_key
GROUP BY d.annee, d.mois, d.mois_libelle, s.pole
ORDER BY d.annee, d.mois;

-- =============================================
-- Vue 2 : Distribution par sexe et tranche d'âge
-- =============================================
CREATE OR REPLACE VIEW dw.v_distribution_demographique AS
SELECT
    p.sexe,
    ta.libelle              AS tranche_age,
    t.test_nom,
    COUNT(*)                AS nb_resultats,
    AVG(f.resultat)         AS moyenne_resultat,
    MIN(f.resultat)         AS min_resultat,
    MAX(f.resultat)         AS max_resultat
FROM dw.fact_resultats_labo f
JOIN dw.dim_patient      p  ON f.patient_key     = p.patient_key
JOIN dw.dim_tranche_age  ta ON f.tranche_age_key = ta.tranche_age_key
JOIN dw.dim_test         t  ON f.test_key        = t.test_key
GROUP BY p.sexe, ta.libelle, t.test_nom;

-- =============================================
-- Vue 3 : Suivi longitudinal d'un patient
-- =============================================
CREATE OR REPLACE VIEW dw.v_suivi_patient AS
SELECT
    p.patient_id,
    p.sexe,
    p.age,
    t.test_nom,
    d.date_complete,
    f.resultat,
    f.est_aberrant,
    s.service_nom,
    s.pole
FROM dw.fact_resultats_labo f
JOIN dw.dim_patient p ON f.patient_key = p.patient_key
JOIN dw.dim_test    t ON f.test_key    = t.test_key
JOIN dw.dim_date    d ON f.date_key    = d.date_key
JOIN dw.dim_service s ON f.service_key = s.service_key
ORDER BY p.patient_id, d.date_complete;

-- =============================================
-- Vue 4 : KPI globaux (dashboard)
-- =============================================
CREATE OR REPLACE VIEW dw.v_kpi_globaux AS
SELECT
    (SELECT COUNT(*) FROM dw.dim_patient)                            AS nb_patients,
    (SELECT COUNT(*) FROM dw.fact_resultats_labo)                    AS nb_tests,
    (SELECT COUNT(*) FROM dw.fact_resultats_labo WHERE est_aberrant) AS nb_aberrants,
    (SELECT COUNT(DISTINCT pole) FROM dw.dim_service)                AS nb_poles,
    (SELECT COUNT(DISTINCT test_nom) FROM dw.dim_test)               AS nb_tests_distincts;
```
```sql
-- =============================================
ALTER TABLE dim_patient DROP CHECK dim_patient_chk_2;
ALTER TABLE dim_patient ADD CONSTRAINT chk_age_valid CHECK (age >= 0);

-- =============================================
    -- create an PRIVILEGE
-- =============================================
GRANT ALL PRIVILEGES ON dw.* TO 'warehouse_user'@'%';
FLUSH PRIVILEGES;
EXIT;

-- =============================================

```
---

## 8. Procédure ETL (chargement)

### 8.1 Génération de la dimension Date

```sql
-- Génération automatique du calendrier 2020-2030
INSERT INTO dw.dim_date (date_key, date_complete, jour, mois, mois_libelle,
                         trimestre, annee, jour_semaine, est_weekend)
SELECT
    TO_CHAR(d, 'YYYYMMDD')::INT     AS date_key,
    d                                AS date_complete,
    EXTRACT(DAY     FROM d)::INT     AS jour,
    EXTRACT(MONTH   FROM d)::INT     AS mois,
    TO_CHAR(d, 'Month')              AS mois_libelle,
    TO_CHAR(d, 'YYYY"-Q"Q')          AS trimestre,
    EXTRACT(YEAR    FROM d)::INT     AS annee,
    TO_CHAR(d, 'Day')                AS jour_semaine,
    EXTRACT(DOW FROM d) IN (0,6)     AS est_weekend
FROM generate_series('2020-01-01'::DATE, '2030-12-31'::DATE, '1 day') AS d;
```

### 8.2 Script Python — Chargement depuis le CSV nettoyé

```python
# etl_load_dw.py
from sqlalchemy import create_engine, text
import pandas as pd

# 1) Connexion à la base de données
engine = create_engine(
    "mysql+pymysql://warehouse_user:Abdou%402003@localhost:3307/dw"
)

# 2) Lecture du fichier nettoyé
df = pd.read_csv("synthetic_bloodwork_clean.csv", parse_dates=["date"])

# --- Nettoyage strict pour MySQL ---
# 1. Enlever les espaces invisibles et mettre en majuscule (M/F)
df["sexe"] = df["sexe"].astype(str).str.strip().str.upper()

# 2. Filtrer pour ne garder que M ou F strict
df = df[df["sexe"].isin(["M", "F"])]

# 3. Supprimer les lignes sans âge, convertir en entier (ex: 55.0 -> 55)
df = df.dropna(subset=["age"])
df["age"] = df["age"].astype(int)

# 4. S'assurer que l'âge est valide
df = df[df["age"] >= 0]

# 3) Chargement des dimensions
# --- DIM_PATIENT
patients = df[["patient_id", "sexe", "age"]].drop_duplicates(subset=["patient_id"])
patients.to_sql("dim_patient", engine, if_exists="append", index=False)

# --- DIM_TEST
tests = df[["test_nom"]].drop_duplicates()
tests.to_sql("dim_test", engine, if_exists="append", index=False)

# --- DIM_SERVICE
services = df[["service", "pole"]].drop_duplicates().rename(
    columns={"service": "service_nom"}
)
services.to_sql("dim_service", engine, if_exists="append", index=False)

# 4) Populate dim_tranche_age BEFORE reading the map
tranches_from_csv = (
    df[["tranche_age"]].drop_duplicates().dropna()
    .rename(columns={"tranche_age": "libelle"})
)

with engine.begin() as conn:
    # Insert fallback key 999 first
    conn.execute(text("""
        INSERT IGNORE INTO dim_tranche_age (tranche_age_key, libelle)
        VALUES (999, 'Inconnu')
    """))
    # Insert all tranche_age values found in the CSV
    for libelle in tranches_from_csv["libelle"]:
        conn.execute(text("""
            INSERT IGNORE INTO dim_tranche_age (libelle)
            VALUES (:libelle)
        """), {"libelle": libelle})

print("✅ dim_tranche_age peuplée avec succès.")

# 5) Lecture des maps de dimensions
with engine.begin() as conn:
    map_patient = pd.read_sql("SELECT patient_key, patient_id FROM dim_patient", conn)
    map_test    = pd.read_sql("SELECT test_key, test_nom FROM dim_test", conn)
    map_service = pd.read_sql("SELECT service_key, service_nom, pole FROM dim_service", conn)
    map_tranche = pd.read_sql("SELECT tranche_age_key, libelle FROM dim_tranche_age", conn)

print(f"dim_tranche_age contient {len(map_tranche)} entrées :")
print(map_tranche)

# 6) Merges
print(f"Lignes au début (après nettoyage) : {len(df)}")

df = df.merge(map_patient, on="patient_id")
print(f"Après merge patient : {len(df)}")

df = df.merge(map_test, on="test_nom")
print(f"Après merge test : {len(df)}")

df = df.merge(map_service, left_on=["service", "pole"], right_on=["service_nom", "pole"])
print(f"Après merge service : {len(df)}")

df = df.merge(map_tranche,
              how="left",
              left_on="tranche_age",
              right_on="libelle")
print(f"Après merge tranche_age (avec left join) : {len(df)}")

# 7) Remplir les clés manquantes avec 999 (Inconnu)
df["tranche_age_key"] = df["tranche_age_key"].fillna(999).astype(int)

# 8) Correction de la date_key
df["date_key"] = pd.to_datetime(df["date"]).dt.strftime("%Y%m%d").astype(int)

# 9) Vérification des clés orphelines avant insertion
with engine.begin() as conn:
    valid_keys = pd.read_sql(
        "SELECT tranche_age_key FROM dim_tranche_age", conn
    )["tranche_age_key"].tolist()

orphans = df[~df["tranche_age_key"].isin(valid_keys)]
if len(orphans) > 0:
    print(f"⚠️ {len(orphans)} lignes orphelines détectées → forcées à 999")
    df.loc[~df["tranche_age_key"].isin(valid_keys), "tranche_age_key"] = 999
else:
    print("✅ Toutes les clés tranche_age sont valides.")

# 10) Insertion dans la table de faits
fact = df[[
    "patient_key", "test_key", "service_key", "date_key",
    "tranche_age_key", "resultat", "est_aberrant"
]]

print("Insertion des faits en cours...")
fact.to_sql("fact_resultats_labo", engine, if_exists="append", index=False, chunksize=5000)

print(f"✅ Chargement terminé : {len(fact)} lignes insérées.")
```

---

## 9. Vérifications & Tests

```sql
-- Compter les enregistrements
SELECT 'dim_patient'          AS table_name, COUNT(*) FROM dw.dim_patient
UNION ALL SELECT 'dim_test',                  COUNT(*) FROM dw.dim_test
UNION ALL SELECT 'dim_service',               COUNT(*) FROM dw.dim_service
UNION ALL SELECT 'dim_date',                  COUNT(*) FROM dw.dim_date
UNION ALL SELECT 'dim_tranche_age',           COUNT(*) FROM dw.dim_tranche_age
UNION ALL SELECT 'fact_resultats_labo',       COUNT(*) FROM dw.fact_resultats_labo;

-- Vérifier l'intégrité référentielle
SELECT COUNT(*) AS orphelins
FROM dw.fact_resultats_labo f
LEFT JOIN dw.dim_patient p ON f.patient_key = p.patient_key
WHERE p.patient_key IS NULL;

-- Top 10 des tests les plus fréquents
SELECT t.test_nom, COUNT(*) AS nb
FROM dw.fact_resultats_labo f
JOIN dw.dim_test t ON f.test_key = t.test_key
GROUP BY t.test_nom
ORDER BY nb DESC
LIMIT 10;

-- % de résultats aberrants par pôle
SELECT s.pole,
       COUNT(*) AS total,
       SUM(CASE WHEN f.est_aberrant THEN 1 ELSE 0 END) AS aberrants,
       ROUND(100.0 * SUM(CASE WHEN f.est_aberrant THEN 1 ELSE 0 END)
             / COUNT(*), 2) AS pct
FROM dw.fact_resultats_labo f
JOIN dw.dim_service s ON f.service_key = s.service_key
GROUP BY s.pole
ORDER BY pct DESC;
```

---

## 10. Déploiement Docker

### 10.1 `docker-compose.yml`

```yaml
version: "3.9"

services:
  postgres:
    image: postgres:15
    container_name: dw_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: dw_user
      POSTGRES_PASSWORD: dw_password
      POSTGRES_DB: dw_sante_chronique
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data
      - ./sql:/docker-entrypoint-initdb.d   # scripts SQL au démarrage
    networks:
      - dw_net

  pgadmin:
    image: dpage/pgadmin4
    container_name: dw_pgadmin
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@dw.local
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"
    depends_on:
      - postgres
    networks:
      - dw_net

  metabase:
    image: metabase/metabase:latest
    container_name: dw_metabase
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      MB_DB_TYPE: postgres
      MB_DB_DBNAME: dw_sante_chronique
      MB_DB_PORT: 5432
      MB_DB_USER: dw_user
      MB_DB_PASS: dw_password
      MB_DB_HOST: postgres
    depends_on:
      - postgres
    networks:
      - dw_net

  llm_assistant:
    build: ./llm_assistant
    container_name: dw_llm
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      DB_URL: postgresql+psycopg2://dw_user:dw_password@postgres:5432/dw_sante_chronique
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    depends_on:
      - postgres
    networks:
      - dw_net

volumes:
  pg_data:

networks:
  dw_net:
    driver: bridge
```

### 10.2 Lancement

```bash
# Créer le dossier des scripts SQL
mkdir -p sql
# y placer : 01_create_db.sql, 02_dimensions.sql, 03_facts.sql, 04_indexes.sql, 05_views.sql

docker-compose up -d
```

| Service     | URL                       | Identifiants                |
|-------------|---------------------------|-----------------------------|
| PostgreSQL  | `localhost:5432`          | dw_user / dw_password       |
| pgAdmin     | http://localhost:5050     | admin@dw.local / admin      |
| Metabase    | http://localhost:3000     | (à créer au 1er démarrage)  |
| LLM API     | http://localhost:8000     | -                           |

---

## 11. Module Assistant LLM

### 11.1 Structure du dossier `llm_assistant/`

```
llm_assistant/
├── Dockerfile
├── requirements.txt
├── main.py
└── prompts/
    └── system_prompt.txt
```

### 11.2 `Dockerfile`

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 11.3 `requirements.txt`

```
fastapi==0.110.0
uvicorn==0.29.0
sqlalchemy==2.0.29
psycopg2-binary==2.9.9
langchain==0.1.16
langchain-openai==0.1.3
openai==1.23.6
pandas==2.2.2
python-dotenv==1.0.1
```

### 11.4 `main.py` — API FastAPI + LangChain

```python
import os
from fastapi import FastAPI
from pydantic import BaseModel
from sqlalchemy import create_engine, text
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate

app = FastAPI(title="Assistant LLM - DW Santé")

DB_URL = os.getenv("DB_URL")
engine = create_engine(DB_URL)

llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0,
    api_key=os.getenv("OPENAI_API_KEY")
)

# ---- Schéma exposé au LLM
SCHEMA_DESC = """
Tables disponibles (schema dw) :
- dim_patient(patient_key, patient_id, sexe, age)
- dim_test(test_key, test_nom, categorie_test, unite)
- dim_service(service_key, service_nom, pole)
- dim_date(date_key, date_complete, jour, mois, mois_libelle, trimestre, annee)
- dim_tranche_age(tranche_age_key, libelle, borne_min, borne_max)
- fact_resultats_labo(fact_id, patient_key, test_key, service_key,
                      date_key, tranche_age_key, resultat, est_aberrant)
"""

SYSTEM_PROMPT = f"""Tu es un assistant analytique expert en SQL PostgreSQL.
Tu génères UNIQUEMENT des requêtes SELECT (jamais de UPDATE/DELETE/DROP).
Schéma :
{SCHEMA_DESC}
Réponds en JSON : {{"sql": "...", "explication": "..."}}
"""

class Question(BaseModel):
    question: str

@app.post("/ask")
def ask(q: Question):
    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("user", "{question}")
    ])
    chain = prompt | llm
    response = chain.invoke({"question": q.question}).content

    # Extraction du SQL et exécution sécurisée
    import json, re
    try:
        data = json.loads(re.search(r"\{.*\}", response, re.S).group())
        sql = data["sql"]
        if not sql.strip().lower().startswith("select"):
            return {"error": "Seules les requêtes SELECT sont autorisées."}
        with engine.connect() as conn:
            rows = conn.execute(text(sql)).mappings().all()
        return {
            "sql": sql,
            "explication": data.get("explication", ""),
            "resultats": [dict(r) for r in rows][:100]
        }
    except Exception as e:
        return {"error": str(e), "raw": response}

@app.get("/health")
def health():
    return {"status": "ok"}
```

### 11.5 Exemple d'utilisation

```bash
curl -X POST http://localhost:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Quels sont les 5 pôles avec le plus de résultats aberrants en 2024 ?"}'
```

---

## 12. Dashboards BI

### 12.1 Dashboards Metabase recommandés

| Dashboard                          | KPI / Visualisations                                      |
|------------------------------------|-----------------------------------------------------------|
| **Vue d'ensemble**                 | Nb patients, Nb tests, % aberrants, Nb pôles              |
| **Tendances temporelles**          | Courbe mensuelle des tests / aberrants par pôle           |
| **Analyse démographique**          | Répartition Sexe × Tranche d'âge × Test                   |
| **Top tests anormaux**             | Bar chart des tests avec % aberrants le plus élevé        |
| **Suivi patient**                  | Filtre par `patient_id` → courbe longitudinale            |
| **Comparaison services / pôles**   | Heatmap services × tests                                  |

### 12.2 Requêtes prêtes à coller dans Metabase

```sql
-- 1) KPI globaux
SELECT * FROM dw.v_kpi_globaux;

-- 2) Évolution mensuelle des aberrants
SELECT annee, mois_libelle, pole, pct_aberrants
FROM dw.v_tendance_aberrants_pole
WHERE annee = 2024
ORDER BY mois;

-- 3) Distribution par sexe et âge
SELECT sexe, tranche_age, test_nom, moyenne_resultat
FROM dw.v_distribution_demographique
WHERE test_nom IN ('GLUCOSE','CALCIUM','CRP');

-- 4) Suivi d'un patient
SELECT * FROM dw.v_suivi_patient
WHERE patient_id = 'U003546'
ORDER BY date_complete;
```

### 12.3 Connexion Power BI

1. **Obtenir des données** → **PostgreSQL Database**
2. Serveur : `localhost:5432`  Base : `dw_sante_chronique`
3. Mode : **DirectQuery** (recommandé) ou **Import**
4. Sélectionner les tables du schéma `dw`
5. Créer les relations automatiquement (étoile détectée par les FK)

---

## 🛠️ Outils recommandés

| Étape                | Outil                                  |
|----------------------|----------------------------------------|
| SGBD                 | PostgreSQL 15+                         |
| ETL                  | Python (Pandas + SQLAlchemy)           |
| Visualisation BI     | Metabase / Power BI / Superset         |
| Assistant LLM        | OpenAI API + LangChain + FastAPI       |
| Conteneurisation     | Docker + Docker Compose                |
| Orchestration (opt.) | Apache Airflow                         |

---

## ✅ Résumé des livrables

- [x] Base de données `dw_sante_chronique`
- [x] 5 tables de dimensions + 1 table de faits
- [x] 10+ index de performance
- [x] 4 vues analytiques BI
- [x] Script ETL Python
- [x] `docker-compose.yml` (PostgreSQL + pgAdmin + Metabase + LLM API)
- [x] Module Assistant LLM (FastAPI + LangChain)
- [x] Dashboards Metabase / Power BI

---

**Auteur :** Projet PFA — MGSI / ENSAO
**Année :** 2025-2026