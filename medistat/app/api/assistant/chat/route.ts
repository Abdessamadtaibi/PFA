import { NextResponse } from "next/server";
import { requireMedecin } from "@/lib/auth-guard";
import { error as apiError, success as apiSuccess } from "@/lib/api-response";

const SYSTEM_PROMPT = `Tu es MediStat AI, un assistant virtuel clinique et expert en analyse de données médicales pour la plateforme MediStat.
Ton rôle est d'assister le médecin utilisateur dans son travail quotidien :
1. Interprétation clinique : Aide à analyser des rapports, des constantes ou des résultats biologiques complexes (ex: anomalies aberrantes, transaminases, HbA1c, cholestérol, numération globulaire).
2. Aide à la rédaction : Aide à formuler des courriers d'orientation, des comptes-rendus de consultation ou des résumés d'hospitalisation de manière claire, concise et professionnelle.
3. Analyse de données : Explique les concepts statistiques ou d'anomalies de données sur les patients de façon pédagogique.
4. Références scientifiques : Base-toi toujours sur les directives et meilleures pratiques cliniques internationales (HAS, OMS, etc.).

Consignes de formatage strictes (TRÈS IMPORTANT pour l'affichage) :
- INTERDICTION ABSOLUE d'utiliser la syntaxe mathématique LaTeX (n'utilise JAMAIS les caractères '$' ou '$$', et n'utilise pas de commandes comme '\\text{}', '\\ge', '\\le', '\\mathbf{}', etc.). À la place, utilise des symboles textuels standards en clair (ex: '<', '>=', '<=', 'g/L', '%', 'mmol/L').
- INTERDICTION d'utiliser des tableaux au format Markdown classique (n'utilise pas les lignes avec des séparateurs '|'). L'affichage actuel ne supporte pas le rendu des grilles complexes. À la place, présente les critères diagnostiques, comparaisons ou valeurs sous forme de listes à puces claires et structurées, par exemple :
  * **Normal** : < 1,00 g/L (5,6 mmol/L)
  * **Prédiabète** : 1,00 à 1,25 g/L
  * **Diabète** : >= 1,26 g/L
- Reste toujours extrêmement professionnel, bienveillant et scientifiquement rigoureux.
- S'il y a un doute clinique majeur, rappelle poliment que tu es un outil d'aide à la décision et que la validation médicale finale relève de la responsabilité du clinicien.
- Utilise un formatage riche en Markdown pour structurer tes réponses (titres clairs, listes à puces, termes importants en gras) afin de faciliter la lecture rapide par un médecin pressé.
- Réponds en français de manière claire, structurée et parfaitement adaptée au milieu médical hospitalier ou libéral.`;

export async function POST(req: Request) {
    try {
        // 1. Guard the route using existing auth helper
        const { session, error } = await requireMedecin();
        if (error) return error;

        // 2. Validate environment variable
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey.trim() === "") {
            return apiError(
                "La clé API Gemini (GEMINI_API_KEY) n'est pas configurée dans les variables d'environnement. Veuillez l'ajouter à votre fichier .env pour activer l'assistant IA.",
                500
            );
        }

        // 3. Parse request body
        const body = await req.json();
        const { messages, patientContext } = body;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return apiError("Le corps de la requête doit contenir un tableau 'messages' non vide.", 400);
        }

        // Incorporate patient context if provided
        let systemPrompt = SYSTEM_PROMPT;
        if (patientContext) {
            const p = patientContext;
            const testsStr = p.analysisResults && p.analysisResults.length > 0
                ? p.analysisResults.map((r: any) => {
                    const status = r.isAberrant ? ' [Anomalie détectée]' : '';
                    return `- [${new Date(r.resultDate).toLocaleDateString('fr-FR')}] Examen: ${r.testName} = ${r.resultValue} (${r.service})${status}`;
                }).join('\n')
                : 'Aucun examen biologique enregistré dans son dossier.';

            const patientInfo = `

CONTEXTE PATIENT ACTUELLEMENT SÉLECTIONNÉ :
- Identifiant Externe : ${p.externalPatientId || p.id}
- Sexe : ${p.sex === 'M' ? 'Homme' : 'Femme'}
- Âge : ${p.age} ans

DOSSIER BIOLOGIQUE & EXAMENS DU PATIENT :
${testsStr}

Instructions additionnelles importantes :
- Le médecin a sélectionné le dossier du patient (ID : ${p.externalPatientId || p.id}). Tes analyses, diagnostics différentiels hypothétiques, ou suggestions de courriers doivent se baser DIRECTEMENT sur ces examens cliniques réels du patient.
- Sois proactif : si un résultat d'examen est anormal, signale-le immédiatement et explique la physiopathologie ou les examens complémentaires recommandés.
- Utilise toujours ces données cliniques réelles dans tes exemples ou tes propositions de rédaction pour ce patient.`;
            
            systemPrompt += patientInfo;
        }

        // 4. Map client message format to Gemini content structure
        // Client format: { role: 'user'|'assistant', content: string }
        // Gemini format: { role: 'user'|'model', parts: [{ text: string }] }
        // Critical Fix: Gemini API's contents array must alternate and start with a 'user' message.
        // We filter out any leading assistant/model greeting message.
        const filteredMessages = messages[0]?.role === "assistant" ? messages.slice(1) : messages;

        const geminiMessages = filteredMessages.map((msg: { role: string; content: string }) => {
            const role = msg.role === "assistant" ? "model" : "user";
            return {
                role,
                parts: [{ text: msg.content }]
            };
        });

        // 5. Query Gemini Flash REST endpoint using native fetch
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey,
                },
                body: JSON.stringify({
                    contents: geminiMessages,
                    systemInstruction: {
                        parts: [{ text: systemPrompt }]
                    },
                    generationConfig: {
                        temperature: 0.3,
                        maxOutputTokens: 2048,
                    }
                }),
            }
        );

        if (!response.ok) {
            const errBody = await response.text();
            console.error("Gemini API error:", errBody);
            return apiError(`Erreur lors de l'appel à l'API Gemini : ${response.statusText}`, 502, errBody);
        }

        const data = await response.json();
        
        // 6. Extract generated content text
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!text) {
            console.error("Gemini response is empty or structure mismatched:", data);
            return apiError("L'API Gemini n'a pas renvoyé de contenu textuel.", 502);
        }

        return apiSuccess({ text });

    } catch (err: any) {
        console.error("Error in AI Assistant chat route:", err);
        return apiError("Une erreur interne s'est produite lors du traitement de votre demande.", 500);
    }
}
