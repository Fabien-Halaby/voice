# VoiceDesk · Espace entreprise (web)

Tableau de bord web des entreprises, en **Next.js**, avec le même style que l'appli mobile. Il utilise la même API Go que l'appli.

| Page | Contenu |
|---|---|
| `/login` | Connexion (comptes entreprise seulement) |
| `/` | Appels du jour, résolution IA, alertes (à rappeler, rendez-vous, nouveaux appels) |
| `/appels` | Appels vocaux et discussions écrites, filtres, détail avec résumé et transcription |
| `/agenda` | Horaires d'ouverture, durée des rendez-vous, rendez-vous à venir et annulation |
| `/agent` | Réglages et connaissances de l'agent IA |

## Lancer en local

```bash
cd web
cp .env.example .env.local   # adresse de l'API Go
npm ci
npm run dev                  # http://localhost:3000
```

Le serveur Go doit tourner (par défaut sur `http://localhost:8080`).

| Variable | Défaut | Rôle |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Adresse de l'API Go |

Aucune mise en ligne n'est configurée pour l'instant.
