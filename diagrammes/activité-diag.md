
@startuml
<style>
    activity {
        RoundCorner 15
        FontColor white
        BorderColor #333333
    }
    arrow {
        Color white
        FontColor white
    }
    diamond {
        FontColor white
        BorderColor #333333
    }
    swimlane {
        TitleFontSize 16
        TitleFontColor white
        TitleBackground #222222
        BorderColor #888888
        Background #333333
    }
</style>
skinparam defaultFontColor white
skinparam swimlaneBorderColor #AAAAAA
skinparam ActivityBorderColor #AAAAAA
skinparam DiamondBorderColor #AAAAAA
skinparam ConditionEndStyle diamond
skinparam linetype ortho
header Activity diagram — full system workflow

|Utilisateur|
|Système Auth|
|Pipeline ETL|
|BI / LLM|
|Utilisateur|

start

' --- Boucle d'authentification ---
repeat
    |Utilisateur|
    :Saisir identifiants; <<#483D8B>>

    |Système Auth|
    :Vérifier credentials; <<#483D8B>>
repeat while (valide?) is (non) not (oui)

|Système Auth|
:Générer JWT + session; <<#483D8B>>

|Utilisateur|
:Accès accordé; <<#1C4E80>>

' --- Point de décision principal ---
if (action?) then (importer données\n& prédiction)

    ' --- Accès historique & sélection ---
    |Utilisateur|
    :Accéder à l'historique\ndes données; <<#6B4200>>
    :Parcourir & sélectionner\nles documents; <<#6B4200>>
    :Télécharger les documents\nsélectionnés; <<#6B4200>>

    ' --- Transmission directe au modèle ---
    |BI / LLM|
    :Charger le modèle\npré-entraîné; <<#176853>>
    :Préparer les données\npour la prédiction; <<#176853>>
    :Lancer la prédiction; <<#176853>>
    :Afficher les résultats\nde prédiction; <<#176853>>

else (consulter dashboard)

    ' --- Branche BI & IA ---
    |BI / LLM|
    :Appliquer filtres; <<#1C4E80>>
    :Calculer agrégats; <<#1C4E80>>
    :Afficher visualisations; <<#1C4E80>>

    if (LLM?) then (oui)
        :Anonymiser agrégats; <<#176853>>
        :Appeler API LLM; <<#176853>>
    else (non)
    endif

    :Afficher résultat; <<#1C4E80>>

endif

' --- Retour utilisateur & fin ---
|Utilisateur|
stop

@enduml
