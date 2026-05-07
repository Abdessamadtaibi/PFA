"""
============================================================
  PIPELINE DE NETTOYAGE DES DONNÉES - PFA MGSI ENSAO
  Fichier : synthetic_bloodwork.csv
  Colonnes : numorden | sexo | edad | nombre | textores | nombre2 | Date
============================================================
"""

import pandas as pd
import numpy as np
import re
from datetime import datetime

# ─────────────────────────────────────────────
# ÉTAPE 0 — CHARGEMENT DU FICHIER
# ─────────────────────────────────────────────
# On essaie plusieurs encodages courants pour éviter les erreurs
# avec les caractères accentués (é, è, ê, â...) présents dans les
# noms de services (ex: "RÉANIMATION", "PÉDIATRIE").

try:
    df = pd.read_csv("synthetic_bloodwork.csv", encoding="utf-8")
except UnicodeDecodeError:
    df = pd.read_csv("synthetic_bloodwork.csv", encoding="latin-1")

print(f"[CHARGEMENT] {len(df)} lignes chargées, {df.shape[1]} colonnes.")
print(df.head(3))


# ─────────────────────────────────────────────
# ÉTAPE 1 — RENOMMAGE & TYPAGE DES COLONNES
# ─────────────────────────────────────────────
# On renomme les colonnes vers des noms plus lisibles en français,
# puis on force chaque colonne vers son type attendu.

df.rename(columns={
    "numorden": "patient_id",
    "sexo":     "sexe",
    "edad":     "age",
    "nombre":   "test_nom",
    "textores": "resultat",
    "nombre2":  "service",
    "Date":     "date"
}, inplace=True)

# Conversion de la date : le format source est dd/mm/yyyy
df["date"] = pd.to_datetime(df["date"], format="%d/%m/%Y", errors="coerce")

# age → entier (arrondi si float comme "55.0")
df["age"] = pd.to_numeric(df["age"], errors="coerce").astype("Int64")

# resultat → float (certaines cellules contiennent "NON DÉTECTÉ" etc.)
# Les non-numériques seront d'abord isolés avant conversion
df["resultat_brut"] = df["resultat"]   # on garde la valeur brute pour traçabilité
df["resultat"] = pd.to_numeric(df["resultat"], errors="coerce")

print(f"\n[TYPAGE] Types après conversion :\n{df.dtypes}")


# ─────────────────────────────────────────────
# ÉTAPE 2 — GESTION DES VALEURS TEXTUELLES
#           DANS LA COLONNE RÉSULTAT
# ─────────────────────────────────────────────
# Certains résultats sont qualitatifs ("NON DÉTECTÉ", "POSITIF"...).
# On les identifie et on les isole dans une colonne séparée
# plutôt que de les supprimer, pour ne pas perdre d'information.

texte_patterns = ["NON DÉTECTÉ", "NON DETECTE", "POSITIF", "NÉGATIF",
                  "NEGATIF", "POSITIF FAIBLE", "TRACE", "<null>", "NULL"]

masque_texte = df["resultat_brut"].str.upper().str.strip().isin(
    [p.upper() for p in texte_patterns]
) | df["resultat"].isna() & df["resultat_brut"].notna()

df["resultat_qualitatif"] = np.where(masque_texte, df["resultat_brut"], np.nan)

n_texte = masque_texte.sum()
print(f"\n[RÉSULTATS TEXTUELS] {n_texte} résultats qualitatifs détectés et isolés.")
print(df[masque_texte][["patient_id", "test_nom", "resultat_brut", "resultat_qualitatif"]].head(5))


# ─────────────────────────────────────────────
# ÉTAPE 3 — GESTION DES VALEURS MANQUANTES
# ─────────────────────────────────────────────
# Stratégie par colonne :
#   - patient_id  → ligne inutilisable si manquant → suppression
#   - date        → ligne inutilisable si manquante → suppression
#   - test_nom    → ligne inutilisable si manquant  → suppression
#   - sexe        → on met "INCONNU" (pas critique)
#   - age         → on met la médiane globale
#   - service     → on met "NON RENSEIGNÉ"
#   - resultat    → on GARDE la ligne (valeur qualitative possible)

avant = len(df)

# Suppression des lignes sans identifiant patient, sans date ou sans test
df.dropna(subset=["patient_id", "date", "test_nom"], inplace=True)

apres = len(df)
print(f"\n[VALEURS MANQUANTES] {avant - apres} lignes supprimées (patient_id / date / test_nom manquants).")

# Remplacement des valeurs manquantes non critiques
df["sexe"].fillna("INCONNU", inplace=True)
df["service"].fillna("NON RENSEIGNÉ", inplace=True)

mediane_age = df["age"].median()
df["age"].fillna(mediane_age, inplace=True)
print(f"  → Âge médian utilisé pour imputation : {mediane_age}")

# Rapport des nulls restants
print("\n[NULLS RESTANTS]")
print(df.isnull().sum())


# ─────────────────────────────────────────────
# ÉTAPE 4 — DÉTECTION ET SUPPRESSION DES DOUBLONS
# ─────────────────────────────────────────────
# Un doublon réel = même patient + même test + même date + même valeur.
# On ne considère PAS qu'un même patient avec le même test à
# des dates différentes est un doublon (c'est du suivi normal).

avant = len(df)

df.drop_duplicates(
    subset=["patient_id", "test_nom", "date", "resultat"],
    keep="first",
    inplace=True
)

apres = len(df)
print(f"\n[DOUBLONS] {avant - apres} doublons exacts supprimés.")


# ─────────────────────────────────────────────
# ÉTAPE 5 — NORMALISATION DE LA COLONNE "test_nom"
# ─────────────────────────────────────────────
# Les noms de tests ont des variantes : majuscules/minuscules, accents,
# abréviations, espaces multiples... On les harmonise via :
#   1. Mise en majuscules + strip
#   2. Suppression des espaces multiples
#   3. Dictionnaire de correspondance pour les alias connus

def normaliser_texte(texte):
    """Nettoyage basique : majuscule, strip, espaces uniques."""
    if pd.isna(texte):
        return texte
    texte = str(texte).upper().strip()
    texte = re.sub(r'\s+', ' ', texte)       # espaces multiples → 1 espace
    texte = re.sub(r'[^\w\s%()]', '', texte) # retire ponctuations inutiles
    return texte

df["test_nom"] = df["test_nom"].apply(normaliser_texte)

# Dictionnaire de correspondance des alias (à enrichir selon vos données réelles)
DICTIONNAIRE_TESTS = {
    "GLYCÉMIE":              "GLUCOSE",
    "GLYCEMIE":              "GLUCOSE",
    "GLY":                   "GLUCOSE",
    "NA":                    "SODIUM SANGUIN",
    "NATRÉMIE":              "SODIUM SANGUIN",
    "NATREMIE":              "SODIUM SANGUIN",
    "K":                     "POTASSIUM SANGUIN",
    "KALIÉMIE":              "POTASSIUM SANGUIN",
    "KALIEME":               "POTASSIUM SANGUIN",
    "CRÉATININE":            "CREATININE",
    "CRÉAT":                 "CREATININE",
    "CREAT":                 "CREATININE",
    "PROTÉINES TOTALES":     "PROTEINES TOTALES",
    "PROTEINES TOTALE":      "PROTEINES TOTALES",
    "PROT TOT":              "PROTEINES TOTALES",
    "BILIRUBINE TOT":        "BILIRUBINE TOTALE",
    "BILI TOT":              "BILIRUBINE TOTALE",
    "RESERVE ALCALINE":      "RÉSERVE ALCALINE",
    "RÉSERVE ALK":           "RÉSERVE ALCALINE",
    "CK":                    "CK (CPK)",
    "CPK":                   "CK (CPK)",
    "LYMPHOCYTES":           "%LYMPHOCYTES",
    "PNN":                   "% PNN",
    "% POLYNUCLEAIRES":      "%POLYNUCLEAIRES",
    "POLYNUCLEAIRES":        "%POLYNUCLEAIRES",
    "MONONUCLEAIRES":        "%MONONUCLEAIRES",
    "CRP":                   "CRP",
    "PROTEINE C REACTIV":    "CRP",
    "PROTÉINE C RÉACTIVE":   "CRP",
    "URÉE":                  "URÉE SANGUIN",
    "UREE":                  "URÉE SANGUIN",
    "UREE SANGUIN":          "URÉE SANGUIN",
    "ACIDE URIQUE":          "ACIDE URIQUE",
    "AU":                    "ACIDE URIQUE",
}

df["test_nom"] = df["test_nom"].replace(DICTIONNAIRE_TESTS)

n_tests_uniques = df["test_nom"].nunique()
print(f"\n[NORMALISATION TESTS] {n_tests_uniques} tests uniques après normalisation.")
print(df["test_nom"].value_counts().head(10))


# ─────────────────────────────────────────────
# ÉTAPE 6 — NORMALISATION DE LA COLONNE "service"
# ─────────────────────────────────────────────
# Même logique : harmoniser les noms de services hospitaliers.

def normaliser_service(s):
    if pd.isna(s):
        return "NON RENSEIGNÉ"
    s = str(s).upper().strip()
    s = re.sub(r'\s+', ' ', s)
    return s

df["service"] = df["service"].apply(normaliser_service)

DICTIONNAIRE_SERVICES = {
    "RÉANI-PÉDIATRIQUE-GYNECO-OBSTETRIQUE": "RÉANIMATION PÉDIATRIQUE",
    "REANI-PEDIATRIQUE-GYNECO-OBSTETRIQUE": "RÉANIMATION PÉDIATRIQUE",
    "ANESTHESIE-REANIMATION A":             "ANESTHÉSIE-RÉANIMATION",
    "ANESTHÉSIE-RÉANIMATION A":             "ANESTHÉSIE-RÉANIMATION",
    "URGENCE SPÉCIALITÉ":                   "URGENCES SPÉCIALISÉES",
    "URGENCE SPECIALITE":                   "URGENCES SPÉCIALISÉES",
    "NEONATALOGIE ET RÉANIMATION NÉONATALE": "NÉONATALOGIE",
    "NEONATALOGIE ET REANIMATION NEONATALE": "NÉONATALOGIE",
    "MEDECINE INTERNE":                     "MÉDECINE INTERNE",
}

df["service"] = df["service"].replace(DICTIONNAIRE_SERVICES)

print(f"\n[NORMALISATION SERVICES] {df['service'].nunique()} services uniques.")
print(df["service"].value_counts())


# ─────────────────────────────────────────────
# ÉTAPE 7 — NORMALISATION DE LA COLONNE "sexe"
# ─────────────────────────────────────────────
# On s'assure que seules les valeurs "M", "F" ou "INCONNU" existent.

VALEURS_SEXE_VALIDES = {"M", "F"}

df["sexe"] = df["sexe"].str.upper().str.strip()
df["sexe"] = df["sexe"].apply(
    lambda x: x if x in VALEURS_SEXE_VALIDES else "INCONNU"
)

print(f"\n[SEXE] Distribution : \n{df['sexe'].value_counts()}")


# ─────────────────────────────────────────────
# ÉTAPE 8 — DÉTECTION DES VALEURS ABERRANTES
#           (OUTLIERS) SUR LES RÉSULTATS
# ─────────────────────────────────────────────
# Méthode IQR (Interquartile Range) par groupe de test :
# on signale les résultats qui sont < Q1 - 3*IQR ou > Q3 + 3*IQR.
# On NE supprime PAS automatiquement : en médecine, une valeur
# extrême est souvent cliniquement significative !
# On crée juste un flag booléen "est_aberrant".

def flag_outliers(groupe):
    q1 = groupe["resultat"].quantile(0.25)
    q3 = groupe["resultat"].quantile(0.75)
    iqr = q3 - q1
    borne_basse = q1 - 3 * iqr
    borne_haute = q3 + 3 * iqr
    return (groupe["resultat"] < borne_basse) | (groupe["resultat"] > borne_haute)

df["est_aberrant"] = False
df_numerique = df[df["resultat"].notna()].copy()

outlier_flags = df_numerique.groupby("test_nom", group_keys=False).apply(flag_outliers)
df.loc[outlier_flags.index, "est_aberrant"] = outlier_flags.values

n_outliers = df["est_aberrant"].sum()
print(f"\n[OUTLIERS] {n_outliers} valeurs aberrantes flagguées (non supprimées).")
print(df[df["est_aberrant"]][["patient_id", "test_nom", "resultat", "service"]].head(10))


# ─────────────────────────────────────────────
# ÉTAPE 9 — CONTRÔLES DE COHÉRENCE
# ─────────────────────────────────────────────
# Vérifications logiques simples :
#   a) âge doit être entre 0 et 120
#   b) date doit être dans une plage raisonnable (2000 → aujourd'hui)

# a) Âge incohérent
masque_age = ~df["age"].between(0, 120)
df.loc[masque_age, "age"] = np.nan  # on efface l'âge incohérent
print(f"\n[COHÉRENCE] {masque_age.sum()} âges incohérents mis à NaN.")

# b) Dates hors plage
date_min = pd.Timestamp("2000-01-01")
date_max = pd.Timestamp(datetime.today())
masque_date = ~df["date"].between(date_min, date_max)
print(f"[COHÉRENCE] {masque_date.sum()} dates hors plage détectées.")


# ─────────────────────────────────────────────
# ÉTAPE 10 — AJOUT DE COLONNES DÉRIVÉES UTILES
# ─────────────────────────────────────────────
# On enrichit le dataset avec des colonnes calculées pour faciliter
# l'analyse BI (regroupements temporels, tranches d'âge).

df["annee"]     = df["date"].dt.year
df["mois"]      = df["date"].dt.month
df["trimestre"] = df["date"].dt.quarter

# Tranche d'âge clinique
def tranche_age(age):
    if pd.isna(age):    return "INCONNU"
    if age < 18:        return "Pédiatrique (< 18)"
    if age < 40:        return "Jeune adulte (18-39)"
    if age < 65:        return "Adulte (40-64)"
    return "Senior (65+)"

df["tranche_age"] = df["age"].apply(tranche_age)

print(f"\n[COLONNES DÉRIVÉES] Colonnes ajoutées : annee, mois, trimestre, tranche_age")
print(df["tranche_age"].value_counts())


# ─────────────────────────────────────────────
# ÉTAPE 11 — SÉLECTION ET RÉORDONNANCEMENT FINAL
# ─────────────────────────────────────────────
# On retire la colonne brute temporaire et on réorganise proprement.

df.drop(columns=["resultat_brut"], inplace=True)

colonnes_finales = [
    "patient_id", "sexe", "age", "tranche_age",
    "test_nom", "resultat", "resultat_qualitatif", "est_aberrant",
    "service", "date", "annee", "mois", "trimestre"
]

df = df[colonnes_finales]


# ─────────────────────────────────────────────
# ÉTAPE 12 — EXPORT DU FICHIER NETTOYÉ
# ─────────────────────────────────────────────

output_path = "data/synthetic_bloodwork_clean.csv"
df.to_csv(output_path, index=False, encoding="utf-8-sig")  # utf-8-sig pour Excel

print(f"\n{'='*55}")
print(f"  NETTOYAGE TERMINÉ")
print(f"  Lignes finales : {len(df)}")
print(f"  Colonnes       : {list(df.columns)}")
print(f"  Fichier exporté : {output_path}")
print(f"{'='*55}")
print(df.head(5).to_string())