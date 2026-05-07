# 📋 Dictionnaire & Règles de Nettoyage

## 1. Dictionnaire des données

| Colonne           | Type     | Description                          | Exemple           |
|-------------------|----------|--------------------------------------|--------------------|
| numorden          | String   | Identifiant patient                  | U124355            |
| sexo              | String   | Sexe (M/F)                           | F                  |
| edad              | Float    | Âge en années                        | 55.0               |
| test_normalise    | String   | Nom du test (normalisé)              | SODIUM             |
| categorie_test    | String   | Catégorie du test                    | BIOCHIMIE          |
| valeur_numerique  | Float    | Résultat (numérique)                 | 299.14             |
| textores          | String   | Résultat brut (texte original)       | NON DÉTECTÉ        |
| est_numerique     | Boolean  | True si résultat numérique           | True               |
| service           | String   | Service demandeur (normalisé)        | CARDIOLOGIE        |
| date_prelevement  | DateTime | Date du prélèvement                  | 2024-05-13         |
| est_outlier       | Boolean  | True si valeur aberrante             | False              |

## 2. Règles de nettoyage

| Code | Règle                          | Détail                              |
|------|--------------------------------|--------------------------------------|
| R1   | Remplacement <null>            | "<null>" → NaN                       |
| R2   | Typage colonnes                | edad→float, textores→float, Date→dt  |
| R3   | Normalisation tests            | Via dictionnaire_tests.csv           |
| R4   | Normalisation services         | Via dictionnaire_services.csv        |
| R5   | Suppression doublons           | Clé: patient+test+date+résultat      |
| R6   | Détection outliers             | IQR × 3, par test, flaggés          |
| R7   | Contrôles cohérence            | Âge [0,120], Sexe {M,F}             |

## 3. Contraintes métier
- Un patient (numorden) apparaît sur plusieurs lignes
- Un même test peut être répété à des dates différentes
- Les outliers sont flaggés mais PAS supprimés (décision humaine)