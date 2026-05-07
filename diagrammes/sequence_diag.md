```mermaid
sequenceDiagram
    %% Define Participants
    participant U as Utilisateur
    participant F as Frontend
    participant A as Auth API
    participant BI as BI Service
    participant LLM as LLM Service
    participant DB as DB

    %% Flow 1: Authentification
    alt [authentification]
        U->>F: 1. login(email, pwd)
        activate F
        F->>A: 2. verifyCredentials()
        activate A
        A->>DB: 3. SELECT user WHERE email=?
        activate DB
        DB-->>A: 4. userRecord
        deactivate DB
        A-->>F: 5. JWT token
        F-->>U: 6. authSuccess + token
        deactivate F
        A->>DB: 7. INSERT session(token, userId)
        activate DB
        deactivate DB
        deactivate A
    end

    %% Flow 2: Tableau de bord
    opt consulter tableau de bord
        U->>F: 8. GET /dashboard?service=X
        activate F
        F->>BI: 9. queryAggregates(filters)
        activate BI
        BI->>DB: 10. SELECT agrégats
        activate DB
        DB-->>BI: 11. résultats agrégés
        deactivate DB
        BI-->>F: 12. chartData JSON
        deactivate BI
        F-->>U: 13. render dashboard
        deactivate F
    end

    %% Flow 3: LLM
    opt interroger assistant LLM
        U->>F: 14. POST /llm/query
        activate F
        F->>BI: 15. getAggregatesForLLM()
        activate BI
        BI-->>F: 16. agrégats (sans identifiants)
        deactivate BI
        F->>LLM: 17. callLLM(prompt+agrégats)
        activate LLM
        LLM->>DB: 18. log query
        activate DB
        deactivate DB
        Note over LLM: «external API»<br/>LLM inference
        LLM-->>F: 19. synthèse textuelle
        deactivate LLM
        F-->>U: 20. afficher synthèse
        deactivate F
    end 
```
