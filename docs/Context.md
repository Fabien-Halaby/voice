# 🎙️ VoiceDesk AI — Document de Contexte Complet

> **Agent vocal IA pour le service client** — MVP 100% gratuit, stack moderne, marché africain francophone

---

## 📌 Vision du Projet

**VoiceDesk AI** est une plateforme SaaS qui permet à n'importe quelle entreprise de déployer un **agent vocal IA** disponible 24h/24 pour répondre à ses clients — sans agent humain, sans téléphonie classique, à coût quasi nul.

L'entreprise configure son agent en 5 minutes, partage un QR code ou un lien, et ses clients peuvent immédiatement appeler et parler à un assistant IA naturel et intelligent.

### Pourquoi ce projet ?

- Le service client coûte cher (agents humains, call centers)
- Les solutions existantes (Twilio, Intercom) sont trop chères pour les PME
- Le marché africain francophone est quasi vierge sur ce segment
- La stack LiveKit + Groq + Deepgram permet de construire ça à 0$ au départ
- Le ROI pour le client est immédiat et mesurable

---

## 👥 Les 3 Acteurs du Système

### 🏢 L'Entreprise (client payant)
Restaurant, boutique, clinique, agence, hôtel... Elle s'inscrit sur VoiceDesk, configure son agent IA avec ses informations (FAQ, horaires, services), et partage le lien à ses clients.

### 👤 Le Client Final (utilisateur de l'entreprise)
Le client du restaurant, de la boutique, etc. Il scanne le QR code ou ouvre le lien, crée un compte simple, et peut appeler l'agent IA vocal. Son historique d'appels est sauvegardé dans son profil.

### 🤖 L'Agent IA
Entité automatique côté serveur. Il rejoint les rooms LiveKit, écoute le client, transcrit en temps réel (Deepgram), génère une réponse (Groq/LLaMA), et parle naturellement (ElevenLabs).

---

## 🗺️ Parcours Utilisateur Complet

### Parcours Entreprise
```
1. Télécharge l'app VoiceDesk → s'inscrit (email + mdp, rôle "company")
2. Crée son profil entreprise (nom, secteur, description)
3. Configure son agent IA :
   - Nom de l'agent (Sara, Alex, Amina...)
   - Genre de la voix (masculin/féminin)
   - Langue principale (français, anglais, malgache...)
   - Personnalité (formel, amical, professionnel)
   - Message d'accueil personnalisé
   - Base de connaissance (FAQ, horaires, services, politiques...)
4. Teste l'agent directement depuis l'app
5. Récupère son QR code + lien unique
6. Partage à ses clients (WhatsApp, vitrine, site web)
7. Suit les appels et analytics en temps réel
8. Reçoit des alertes si un client est escaladé
```

### Parcours Client Final
```
1. Scanne le QR code ou ouvre le lien de l'entreprise
2. Arrive sur la page de l'entreprise (logo, nom de l'agent)
3. S'inscrit ou se connecte (email + mdp)
   → Première fois : inscription rapide
   → Déjà inscrit : connexion directe
4. Appuie sur "Appeler l'assistant"
5. Parle naturellement à l'agent IA en vocal
6. Fin d'appel → résumé de la conversation affiché
7. Retrouve tout son historique d'appels dans son profil
   → Toutes ses conversations avec toutes les entreprises
   → Transcriptions complètes + résumés
```

---

## 📱 Écrans de l'Application

### App Entreprise

```
Auth
├── Landing (présentation VoiceDesk)
├── Inscription (nom, email, mdp, rôle company)
└── Connexion

Onboarding (1ère connexion seulement)
├── Étape 1 : Infos entreprise (nom, secteur, logo)
├── Étape 2 : Configurer l'agent (nom, voix, langue, personnalité)
└── Étape 3 : Base de connaissance (coller les infos entreprise)

Dashboard (home)
├── Stats du jour (appels, taux résolution IA, satisfaction, économies)
├── Derniers appels (liste avec sentiment)
└── Alertes actives (escalades, clients frustrés)

Mon Agent
├── Paramètres identité (nom, voix, langue, personnalité)
├── Base de connaissance (éditeur texte)
├── Messages (accueil, fin d'appel)
└── Bouton "Tester maintenant"

Appels
├── Historique complet (filtrable par date, sentiment, escalade)
└── Détail d'un appel
    ├── Infos (durée, date, client)
    ├── Transcription complète
    ├── Résumé IA (3 lignes)
    └── Sentiment détecté

Analytics
├── Graphique appels/semaine
├── Top questions fréquentes
├── Heures de pointe
└── Taux résolution IA vs escalade

Partage
├── QR Code (téléchargeable)
├── Lien unique à copier
└── Instructions de partage
```

### App Client Final

```
Auth
├── Page entreprise (logo, nom agent, bouton appeler)
├── Inscription (nom, email, mdp)
└── Connexion

Home
├── Liste des entreprises déjà contactées
└── Bouton "Appeler" par entreprise

En Appel
├── Avatar animé de l'agent
├── Transcription en temps réel
├── Durée de l'appel
└── Bouton raccrocher

Fin d'appel
├── Résumé de la conversation
└── Bouton rappeler

Mon Historique
├── Tous mes appels (toutes entreprises)
└── Détail d'un appel (transcription + résumé)
```

---

## ⚙️ Fonctionnalités Détaillées

### 1. Configuration de l'Agent IA

L'entreprise configure son agent une seule fois via un formulaire simple :

- **Identité** : nom, genre de voix, langue principale, langues secondaires, ton (formel/amical/professionnel)
- **Base de connaissance** : zone de texte libre où l'entreprise colle toutes ses infos (FAQ, menu, horaires, politiques, tarifs...)
- **Comportement** : message d'accueil, message de fin, que faire si la question dépasse les connaissances
- **Mise à jour** : modifiable à tout moment, effet immédiat sur les prochains appels

### 2. L'Appel Vocal IA

Flux technique d'un appel :

```
Client appuie sur "Appeler"
→ Backend Go génère un token LiveKit et crée une room
→ App rejoint la room (WebRTC via LiveKit)
→ Agent Python rejoint automatiquement la même room
→ Agent dit le message d'accueil (ElevenLabs TTS)
→ Client parle → Deepgram transcrit en temps réel
→ Groq/LLaMA comprend et génère une réponse contextuelle
→ ElevenLabs convertit la réponse en voix naturelle
→ Client entend la réponse (~500ms de latence)
→ Conversation continue naturellement
→ Client raccroche → agent sauvegarde transcription + résumé
```

**Mémoire de session** : l'agent se souvient de tout ce qui a été dit dans l'appel en cours.

**Escalade intelligente** : si la question est trop complexe ou le client très frustré, l'agent dit poliment qu'il va transmettre et crée une alerte dans le dashboard entreprise.

### 3. Historique Client

Chaque client connecté voit dans son profil :
- Tous ses appels passés (avec toutes les entreprises)
- Date, durée, entreprise contactée
- Transcription complète de chaque appel
- Résumé IA de chaque conversation

### 4. Dashboard Entreprise

Après chaque appel, tout est automatiquement enregistré et affiché :

**Par appel** :
- Durée, date, client
- Transcription complète
- Résumé en 3 lignes (généré par Groq)
- Sujet principal détecté
- Sentiment du client (positif, neutre, négatif)
- Résolu par IA ou escaladé

**Statistiques globales** :
- Nombre d'appels par jour/semaine/mois
- Taux de résolution par l'IA
- Questions les plus fréquentes
- Heures de pointe
- Économies estimées vs agents humains

### 5. QR Code et Partage

Chaque entreprise reçoit automatiquement :
- **Un lien unique** : `voicedesk.app/call/nom-entreprise`
- **Un QR code** : imprimable, à afficher en boutique, sur les factures, réseaux sociaux
- **Widget HTML** : code à coller sur le site web de l'entreprise

---

## 🏗️ Architecture Technique

```
┌─────────────────────────────────────────────────────┐
│              React Native + Expo                    │
│        App Entreprise  +  App Client Final          │
│           (même codebase, rôles différents)         │
└───────────────────────┬─────────────────────────────┘
                        │ HTTPS / REST
┌───────────────────────▼─────────────────────────────┐
│                 Backend Golang (Gin)                │
│                                                     │
│  /auth/register     → inscription                   │
│  /auth/login        → connexion + JWT               │
│  /agent             → CRUD configuration agent      │
│  /agent/public/:slug→ infos publiques agent         │
│  /call/start        → génère token LiveKit          │
│  /call/end/:id      → clôture l'appel               │
│  /calls             → historique appels             │
│  /analytics         → stats dashboard               │
│  /share/qrcode/:id  → génère QR code               │
│  /notifications     → alertes entreprise            │
└────────┬────────────────────────┬───────────────────┘
         │                        │
┌────────▼────────┐   ┌───────────▼──────────────────┐
│  Supabase Local │   │       LiveKit Cloud           │
│                 │   │                               │
│  - Auth custom  │   │  - Rooms WebRTC               │
│  - PostgreSQL   │   │  - Gestion flux audio         │
│  - Storage      │   │  - Connexion agent IA         │
│  Studio local   │   └───────────┬──────────────────┘
└─────────────────┘               │
                      ┌───────────▼──────────────────┐
                      │     Agent IA (Python)         │
                      │                               │
                      │  Deepgram   → STT temps réel  │
                      │  Groq/LLaMA → compréhension   │
                      │  ElevenLabs → voix naturelle  │
                      │  Silero VAD → détection parole│
                      │  Supabase   → log + résumés   │
                      └──────────────────────────────┘
```

---

## 🗄️ Schéma Base de Données

```sql
-- Utilisateurs (entreprises ET clients)
users (
  id              UUID PRIMARY KEY,
  email           TEXT UNIQUE NOT NULL,
  full_name       TEXT,
  role            TEXT,  -- 'company' ou 'client'
  avatar_url      TEXT,
  created_at      TIMESTAMP
)

-- Profils entreprise
companies (
  id              UUID PRIMARY KEY,
  user_id         UUID → users.id,
  name            TEXT,
  sector          TEXT,  -- restaurant, clinique, boutique...
  logo_url        TEXT,
  description     TEXT,
  created_at      TIMESTAMP
)

-- Agents IA configurés par les entreprises
agents (
  id              UUID PRIMARY KEY,
  company_id      UUID → companies.id,
  name            TEXT,        -- "Sara", "Alex"
  voice_gender    TEXT,        -- 'male', 'female'
  language        TEXT,        -- 'fr', 'en', 'mg'
  personality     TEXT,        -- 'formal', 'friendly'
  greeting        TEXT,        -- message d'accueil
  farewell        TEXT,        -- message de fin
  knowledge_base  TEXT,        -- toutes les infos entreprise
  is_active       BOOLEAN,
  slug            TEXT UNIQUE, -- identifiant URL unique
  created_at      TIMESTAMP
)

-- Chaque appel effectué
calls (
  id              UUID PRIMARY KEY,
  agent_id        UUID → agents.id,
  client_id       UUID → users.id,
  company_id      UUID → companies.id,
  livekit_room    TEXT,        -- nom de la room LiveKit
  duration_sec    INTEGER,
  transcript      TEXT,        -- transcription complète
  summary         TEXT,        -- résumé IA en 3 lignes
  main_topic      TEXT,        -- sujet principal détecté
  sentiment       TEXT,        -- 'positive','neutral','negative'
  was_escalated   BOOLEAN,
  started_at      TIMESTAMP,
  ended_at        TIMESTAMP,
  created_at      TIMESTAMP
)

-- Stats agrégées par jour par entreprise
analytics_daily (
  id              UUID PRIMARY KEY,
  company_id      UUID → companies.id,
  date            DATE,
  total_calls     INTEGER,
  resolved_by_ai  INTEGER,
  escalated       INTEGER,
  avg_duration    INTEGER,
  top_questions   JSONB,
  UNIQUE(company_id, date)
)

-- Alertes pour les entreprises
notifications (
  id              UUID PRIMARY KEY,
  company_id      UUID → companies.id,
  call_id         UUID → calls.id,
  type            TEXT,    -- 'escalation', 'negative_sentiment'
  message         TEXT,
  is_read         BOOLEAN,
  created_at      TIMESTAMP
)
```

---

## 🛠️ Stack Technologique Complète

### Frontend — React Native + Expo

| Package | Version | Rôle |
|---|---|---|
| `expo` | SDK 52 | Toolchain mobile |
| `expo-router` | 4.x | Navigation par fichiers |
| `@livekit/react-native` | latest | Appels audio WebRTC |
| `@livekit/react-native-webrtc` | latest | WebRTC natif |
| `axios` | 1.x | Requêtes HTTP vers backend |
| `@react-native-async-storage/async-storage` | 2.x | Stockage local (token, user) |
| `react-native-screens` | latest | Navigation performante |
| `react-native-safe-area-context` | latest | Gestion safe areas |
| `expo-dev-client` | latest | Build natif (requis LiveKit) |
| `expo-notifications` | latest | Notifications push |
| `expo-av` | latest | Audio natif |

### Backend — Golang

| Package | Rôle |
|---|---|
| `github.com/gin-gonic/gin` | Framework HTTP |
| `github.com/gin-contrib/cors` | Middleware CORS |
| `github.com/livekit/server-sdk-go/v2` | SDK LiveKit |
| `github.com/livekit/protocol/auth` | Génération tokens LiveKit |
| `github.com/golang-jwt/jwt/v5` | Authentification JWT |
| `github.com/supabase-community/supabase-go` | Client Supabase |
| `github.com/joho/godotenv` | Chargement .env |
| `github.com/google/uuid` | Génération UUIDs |

### Agent IA — Python

| Package | Rôle |
|---|---|
| `livekit-agents` | Framework agent LiveKit |
| `livekit-plugins-deepgram` | STT — transcription temps réel |
| `livekit-plugins-groq` | LLM — compréhension et réponse |
| `livekit-plugins-elevenlabs` | TTS — voix naturelle |
| `livekit-plugins-silero` | VAD — détection de parole |
| `supabase` | Client DB pour logs |
| `python-dotenv` | Chargement .env |

### Infrastructure & Services Cloud

| Service | Rôle | Coût |
|---|---|---|
| **Supabase Local** | PostgreSQL + Auth + Storage | 0$ |
| **LiveKit Cloud** | Rooms WebRTC audio/vidéo | 0$ (50GB/mois) |
| **Deepgram** | Speech-to-Text | 0$ ($200 crédit offert) |
| **Groq** | LLM (LLaMA 3.3 70B) | 0$ (rate limité) |
| **ElevenLabs** | Text-to-Speech voix naturelle | 0$ (10k chars/mois) |
| **Railway** | Hébergement Go + Python | 0$ (free tier) |

---

## 📁 Structure du Projet

```
voicedesk/
│
├── backend/                    ← API Golang
│   ├── main.go
│   ├── .env
│   ├── go.mod
│   ├── config/
│   │   └── config.go
│   ├── middleware/
│   │   └── auth.go             ← vérification JWT
│   ├── handlers/
│   │   ├── auth.go             ← register, login
│   │   ├── agent.go            ← CRUD agent IA
│   │   ├── call.go             ← start/end appel + token LiveKit
│   │   ├── analytics.go        ← stats + notifications
│   │   └── share.go            ← QR code
│   ├── models/
│   │   ├── user.go
│   │   ├── agent.go
│   │   └── call.go
│   ├── services/
│   │   ├── livekit.go          ← génération tokens
│   │   └── supabase.go         ← client DB
│   └── routes/
│       └── routes.go
│
├── agent/                      ← Agent IA Python
│   ├── main.py                 ← point d'entrée CLI
│   ├── agent_worker.py         ← logique principale
│   ├── .env
│   └── requirements.txt
│
├── mobile/                     ← App React Native + Expo
│   ├── app/
│   │   ├── _layout.tsx         ← routing racine + auth check
│   │   ├── (auth)/
│   │   │   ├── landing.tsx
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── (company)/
│   │   │   ├── dashboard.tsx
│   │   │   ├── agent.tsx
│   │   │   ├── calls/
│   │   │   │   ├── index.tsx
│   │   │   │   └── [id].tsx
│   │   │   ├── analytics.tsx
│   │   │   └── share.tsx
│   │   └── (client)/
│   │       ├── home.tsx
│   │       ├── call.tsx
│   │       └── history.tsx
│   ├── components/
│   │   ├── CallScreen.tsx
│   │   ├── AgentAvatar.tsx
│   │   └── StatsCard.tsx
│   ├── services/
│   │   ├── api.ts              ← tous les appels backend
│   │   └── storage.ts          ← AsyncStorage helpers
│   ├── types/
│   │   └── index.ts            ← interfaces TypeScript
│   ├── .env
│   └── app.json
│
└── supabase/                   ← Config Supabase local
    ├── config.toml
    └── migrations/
        └── 001_create_tables.sql
```

---

## 🔑 Variables d'Environnement

### backend/.env
```env
PORT=8080
JWT_SECRET=voicedesk_super_secret_change_this_in_prod

# Supabase Local
SUPABASE_URL=http://localhost:54321
SUPABASE_KEY=<service_role key>

# LiveKit Cloud
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=<api key>
LIVEKIT_API_SECRET=<api secret>
```

### agent/.env
```env
# LiveKit Cloud
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=<api key>
LIVEKIT_API_SECRET=<api secret>

# IA Services
DEEPGRAM_API_KEY=<deepgram key>
GROQ_API_KEY=<groq key>
ELEVENLABS_API_KEY=<elevenlabs key>

# Supabase Local
SUPABASE_URL=http://localhost:54321
SUPABASE_KEY=<service_role key>
```

### mobile/.env
```env
# Backend (IP locale pour accès depuis téléphone)
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:8080

# LiveKit
EXPO_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
```

> ⚠️ **Important** : l'app mobile ne peut pas atteindre `localhost`. Utilise ton IP locale Ubuntu (`ip addr show`) pour que le téléphone puisse joindre le backend.

---

## 🌐 Comptes Cloud à Créer

| Service | URL | Gratuit | Ce qu'on note |
|---|---|---|---|
| **LiveKit Cloud** | cloud.livekit.io | ✅ 50GB/mois | URL + API Key + API Secret |
| **Deepgram** | deepgram.com | ✅ $200 crédit | API Key |
| **Groq** | console.groq.com | ✅ rate limité | API Key |
| **ElevenLabs** | elevenlabs.io | ✅ 10k chars/mois | API Key |
| **Supabase** | Local (déjà installé) | ✅ illimité | URL + anon key + service_role key |

---

## 📅 Plan de Développement — 5 Semaines

### Semaine 1 — Fondations
- Setup Supabase local + migration SQL (toutes les tables)
- Backend Go : structure projet, auth (register/login/JWT), routes de base
- App Expo : structure projet, écrans auth (landing, login, register), navigation
- Objectif : `register → login → dashboard vide` fonctionne end-to-end

### Semaine 2 — Configuration Agent + Appel de Base
- Backend Go : routes agent (CRUD), génération token LiveKit
- Agent Python : setup, connexion LiveKit, Deepgram + Groq + ElevenLabs fonctionnels
- App Expo : écran configuration agent, écran appel basique
- Objectif : un appel vocal IA de bout en bout fonctionne

### Semaine 3 — Historique et Dashboard
- Backend Go : routes historique appels (company + client), analytics
- Agent Python : sauvegarde transcription + génération résumé post-appel
- App Expo : historique client, dashboard entreprise avec stats réelles
- Objectif : tout l'historique est sauvegardé et affiché correctement

### Semaine 4 — QR Code, Partage et Notifications
- Backend Go : génération QR code, lien public agent, notifications
- App Expo : écran partage, page publique entreprise, notifications push
- Objectif : un client peut scanner un QR code et appeler sans lien direct

### Semaine 5 — Polish et Tests
- UI/UX : animations, transitions, états de chargement
- Gestion d'erreurs : réseau, micro, permissions
- Tests end-to-end sur téléphone physique
- Correction de bugs
- Objectif : MVP stable et présentable à de vrais clients

---

## ✅ Checklist Setup Initial

```
Outils système
□ Go 1.23+ installé (go version)
□ Node.js 18+ installé (node --version)
□ Python 3.11+ installé (python3 --version)
□ Docker installé et lancé (requis pour Supabase local)
□ Supabase CLI installé (supabase --version)

Comptes Cloud
□ LiveKit Cloud créé → URL + API Key + Secret notés
□ Deepgram créé → API Key notée
□ Groq créé → API Key notée
□ ElevenLabs créé → API Key notée

Supabase Local
□ supabase init dans le dossier voicedesk/
□ supabase start → fonctionne
□ Migration SQL appliquée → tables visibles dans Studio
□ Studio accessible → http://localhost:54323
□ anon key et service_role key notées
□ IP locale Ubuntu notée (ip addr show)

Backend Go
□ go mod init voicedesk-api
□ Toutes les dépendances installées (go mod tidy)
□ .env configuré avec les bonnes clés
□ go run main.go → démarre sans erreur
□ GET /health → répond {"status":"ok"}
□ POST /api/v1/auth/register → retourne un token JWT

Agent Python
□ python -m venv venv + activation
□ Toutes les dépendances installées
□ .env configuré avec les bonnes clés
□ python -c "from livekit.agents import Agent" → OK sans erreur
□ python main.py dev → agent connecté à LiveKit

App Expo
□ npx create-expo-app → projet créé
□ Toutes les dépendances installées
□ .env configuré (IP locale du backend)
□ npx expo start → QR code affiché
□ App s'ouvre sur le téléphone
□ Écran landing s'affiche correctement
```

---

## 💰 Modèle Économique (Phase Post-MVP)

### Tarification envisagée

| Plan | Prix | Appels inclus | Fonctionnalités |
|---|---|---|---|
| Starter | 29$/mois | 200 appels | 1 langue, FAQ basique |
| Business | 99$/mois | 1000 appels | 3 langues, analytics, intégrations |
| Enterprise | 299$/mois | Illimité | Multilingue, API, support dédié |

### Revenus projetés (conservateur)

```
Mois 1-3  : 3 clients pilotes gratuits → feedback + testimonials
Mois 4-6  : 5 clients payants → ~300$/mois
Mois 7-12 : 20 clients → ~1500$/mois
An 2      : 50 clients → ~4000$/mois
```

### Marchés prioritaires

- **Madagascar** : marché local, premier terrain de test
- **Afrique francophone** : Sénégal, Côte d'Ivoire, Cameroun, Madagascar
- **France** : marché secondaire, très compétitif mais large

---

## 🔄 Flux Technique Détaillé — Un Appel Complet

```
1. Client appuie sur "Appeler" dans l'app
   ↓
2. App envoie POST /api/v1/call/start { agent_id }
   ↓
3. Backend Go :
   - Crée une room LiveKit unique (UUID)
   - Génère un token JWT LiveKit pour le client
   - Insère l'appel en DB (status: started)
   - Retourne { room_name, token, livekit_url, call_id }
   ↓
4. App rejoint la room LiveKit avec le token (WebRTC)
   ↓
5. LiveKit Cloud notifie l'agent Python (webhook room_started)
   ↓
6. Agent Python rejoint la même room
   - Charge la config de l'agent depuis Supabase
   - Initialise Deepgram STT + Groq LLM + ElevenLabs TTS
   ↓
7. Agent dit le message d'accueil (ElevenLabs → audio → LiveKit)
   ↓
8. Boucle conversation :
   Client parle → Deepgram transcrit → Groq génère réponse
   → ElevenLabs convertit → Agent dit la réponse
   (latence ~500ms)
   ↓
9. Client raccroche → App envoie POST /api/v1/call/end/:id
   ↓
10. Agent Python :
    - Génère résumé de la conversation (Groq)
    - Détecte le sentiment global
    - Sauvegarde transcript + résumé en Supabase
    - Met à jour analytics_daily
    - Crée notification si escalade ou sentiment négatif
   ↓
11. Dashboard entreprise mis à jour en temps réel
12. Historique client mis à jour dans l'app client
```

---

*Document généré pour le projet VoiceDesk AI — Stack : React Native + Expo / Golang / Python / LiveKit / Supabase / Deepgram / Groq / ElevenLabs*