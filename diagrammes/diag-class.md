```mermaid
classDiagram
    %% Auth Group
    class Utilisateur {
        - id: UUID
        - nom: String
        - email: String
        - motDePasse: String
        - role: RoleEnum
        + login(): Token
        + logout(): void
    }

    class Role {
        <<enumeration>>
        ADMIN
        MEDECIN
        ANALYSTE
    }

    class Session {
        - token: String (JWT)
        - dateExpiration: Date
        - ipOrigine: String
        + valider(): Boolean
        + revoquer(): void
    }

    %% Data Group
    class ResultatLaboratoire {
        - id: UUID
        - numorden: String
        - textores: Float
        - datePrelevement: Date
        - estDoublon: Boolean
        + detecterDoublon(): Boolean
        + validerCoherence(): Boolean
        + pseudonymiser(): void
        + getValeurNormalisée(): Float
        + exporterCSV(): String
    }

    class Patient {
        - numorden: String
        - sexo: SexeEnum
        - edad: Integer
        + getHistorique(): List
        + getProfilRisque(): String
    }

    class TestMedical {
        - nom: String
        - nomNormalisé: String
        - unité: String
        - seuilNormal: Range
        + normaliserNom(): String
        + estHorsNorme(): Boolean
    }

    class Service {
        - id: UUID
        - nom: String (nombre2)
        - type: String
        + getStatistiques(): Map
    }

    %% BI / LLM Group
    class TableauDeBord {
        - id: UUID
        - titre: String
        - type: TypeDashboard
        - dateCreation: Date
        + afficher(): void
        + filtrer(params): void
        + exporter(): File
    }

    class AssistantLLM {
        - modele: String
        - maxTokens: Integer
        - temperature: Float
        - promptTemplate: String
        + genererSynthese(): String
        + traduireQuestion(): Query
        + validerSortie(): Boolean
    }

    %% Relationships
    Utilisateur ..> ResultatLaboratoire : «accède»
    ResultatLaboratoire ..> TableauDeBord : «use»
    
    ResultatLaboratoire "*" *-- "1" Patient
    ResultatLaboratoire "*" ..> "1" TestMedical
    ResultatLaboratoire "*" ..> "1" Service
    
    Session "1" --> "0..*" Role
    Role ..> Utilisateur
    
    AssistantLLM --> TableauDeBord

    %% Hardcoded Styles (Guarantees colors in almost all viewers)
    style Utilisateur fill:#483D8B,stroke:#333,stroke-width:1px,color:#fff
    style Role fill:#483D8B,stroke:#333,stroke-width:1px,color:#fff
    style Session fill:#483D8B,stroke:#333,stroke-width:1px,color:#fff
    
    style ResultatLaboratoire fill:#176853,stroke:#333,stroke-width:1px,color:#fff
    style Patient fill:#176853,stroke:#333,stroke-width:1px,color:#fff
    style TestMedical fill:#176853,stroke:#333,stroke-width:1px,color:#fff
    style Service fill:#176853,stroke:#333,stroke-width:1px,color:#fff
    
    style TableauDeBord fill:#1C4E80,stroke:#333,stroke-width:1px,color:#fff
    style AssistantLLM fill:#1C4E80,stroke:#333,stroke-width:1px,color:#fff
    
    style PipelineETL fill:#7A431D,stroke:#333,stroke-width:1px,color:#fff
    style FichierDonnees fill:#7A431D,stroke:#333,stroke-width:1px,color:#fff
    ```