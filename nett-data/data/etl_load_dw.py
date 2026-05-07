# etl_load_dw.py
import pandas as pd
from sqlalchemy import create_engine

# 1) Connexion à MySQL (db_warehouse)
# Remplacez "user", "password", et "database_name" par les valeurs de votre .env
# Port 3307 correspond au port exposé pour db_warehouse dans docker-compose
engine = create_engine(
    "mysql+pymysql://warehouse_user:Abdou@2003@localhost:3307/dw"
)

# 2) Lecture du fichier nettoyé
df = pd.read_csv("synthetic_bloodwork_clean.csv", parse_dates=["date"])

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

# 4) Récupération des clés
# Note : Les préfixes "dw." ont été retirés car MySQL gère les schémas différemment
with engine.begin() as conn:
    map_patient = pd.read_sql(
        "SELECT patient_key, patient_id FROM dim_patient", conn)
    map_test = pd.read_sql(
        "SELECT test_key, test_nom FROM dim_test", conn)
    map_service = pd.read_sql(
        "SELECT service_key, service_nom, pole FROM dim_service", conn)
    # Assurez-vous que la table dim_tranche_age existe déjà et est pré-remplie
    map_tranche = pd.read_sql(
        "SELECT tranche_age_key, libelle FROM dim_tranche_age", conn)

# 5) Construction des clés
df = df.merge(map_patient, on="patient_id")
df = df.merge(map_test,    on="test_nom")
df = df.merge(map_service,
              left_on=["service", "pole"],
              right_on=["service_nom", "pole"])
df = df.merge(map_tranche,
              left_on="tranche_age",
              right_on="libelle")

df["date_key"] = df["date"].dt.strftime("%Y%m%d").astype(int)

# 6) Insertion dans la table de faits
fact = df[[
    "patient_key", "test_key", "service_key", "date_key",
    "tranche_age_key", "resultat", "est_aberrant"
]]
fact.to_sql("fact_resultats_labo", engine, if_exists="append", index=False, chunksize=5000)

print(f"✅ Chargement terminé : {len(fact)} lignes insérées.")