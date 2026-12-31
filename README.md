<div align="center">

<img src="mobile/assets/icons.png" alt="VoiceDesk AI" width="120" />

# VoiceDesk AI

**Un agent vocal IA qui répond aux clients de ton entreprise, 24 h sur 24.**

Pensé pour les PME d'Afrique francophone : l'entreprise configure son agent en quelques minutes, partage un lien ou un QR code, et ses clients l'appellent depuis l'appli.

[![Build](https://github.com/Fabien-Halaby/voice/actions/workflows/build.yml/badge.svg)](https://github.com/Fabien-Halaby/voice/actions/workflows/build.yml)
![Expo](https://img.shields.io/badge/Expo-54-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)
![Go](https://img.shields.io/badge/Go-Gin-00ADD8?logo=go&logoColor=white)
![Python](https://img.shields.io/badge/Python-LiveKit%20Agents-3776AB?logo=python&logoColor=white)
![LiveKit](https://img.shields.io/badge/LiveKit-temps%20réel-FF6B6B)
![Deepgram](https://img.shields.io/badge/Deepgram-STT%20%2B%20TTS-13EF93)
![Groq](https://img.shields.io/badge/Groq-LLaMA%203.3-F55036)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)

[Fonctionnalités](#-fonctionnalités) · [Architecture](#-architecture) · [Démarrage](#-démarrage-en-local) · [Variables](#-variables-denvironnement) · [APK](#-installer-lapk-android) · [Limites](#-limites-connues)

</div>

---

## ✨ Fonctionnalités

### 🏢 Côté entreprise
- 🤖 **Agent sur mesure** : nom, voix (féminine ou masculine), langue, personnalité, message d'accueil.
- 📚 **Base de connaissance** : FAQ, horaires, tarifs, services. L'agent ne répond qu'avec ces informations.
- 🔗 **Partage** par lien ou QR code.
- 📊 **Tableau de bord** : appels du jour, taux de résolution par l'IA, durée moyenne, appels escaladés.
- 🗂️ **Historique des appels** avec transcription, résumé, sujet et humeur du client.
- 🔔 **Alertes** dans l'appli à chaque nouvel appel et à chaque demande de rappel.

### 👤 Côté client
- 🔎 Recherche des entreprises disponibles.
- 📞 Appel vocal en un appui, depuis l'appli, sans numéro de téléphone.
- 🕘 Historique de ses propres appels.

### 🧠 Fin d'appel et passage à un humain
- 📝 **Résumé automatique** : à la fin de chaque appel, l'agent enregistre la transcription et un résumé (demande du client, sujet, humeur, nom, téléphone ou e-mail donnés pendant l'appel).
- 🙋 **Passage à un humain** : si le client demande une personne, ou si l'agent ne sait pas répondre, l'appel est marqué « à rappeler ». L'agent demande le nom et le numéro du client, et le patron reçoit une alerte.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Mobile["📱 Appli Expo / React Native"]
        C[Client]
        E[Entreprise]
    end

    subgraph Backend["⚙️ API Go (Gin)"]
        API[REST /api/v1]
    end

    subgraph Agent["🤖 Agent Python (LiveKit Agents)"]
        VA[Agent vocal]
        SUM[Résumé de fin d'appel]
    end

    LK[(LiveKit Cloud)]
    DB[(Supabase / PostgreSQL)]
    DG[Deepgram<br/>voix ⇄ texte]
    GQ[Groq<br/>LLaMA 3.3]

    C -- "démarrer un appel" --> API
    E -- "agent, appels, alertes" --> API
    API -- "room + jeton" --> LK
    API <--> DB
    C <-. "audio temps réel" .-> LK
    LK <-. "audio" .-> VA
    VA <--> DG
    VA <--> GQ
    SUM --> GQ
    VA --> SUM
    SUM -- "transcription, résumé, alerte" --> DB
```

| Dossier | Rôle | Technologies |
|---|---|---|
| [`mobile/`](mobile) | Appli des entreprises et des clients | Expo 54, React Native 0.81, Expo Router, LiveKit React Native |
| [`backend/`](backend) | API : comptes, agents, appels, analytics, notifications | Go, Gin, pgx, LiveKit server SDK, JWT |
| [`agent/`](agent) | Agent vocal qui rejoint chaque appel | Python, LiveKit Agents, Deepgram, Groq, Silero VAD, asyncpg |
| [`supabase/`](supabase) | Schéma de la base de données | PostgreSQL (Supabase en local) |
| [`docs/`](docs) | Vision du projet et notes de test | Markdown |

<details>
<summary><b>🔄 Déroulé d'un appel</b></summary>

1. Le client appuie sur **Appeler** : l'appli appelle `POST /api/v1/call/start-by-company`.
2. L'API crée une room LiveKit, enregistre l'appel en base et renvoie un jeton.
3. L'appli rejoint la room. LiveKit y envoie l'agent Python.
4. L'agent retrouve la configuration de l'entreprise grâce au nom de la room, puis salue le client.
5. Pendant l'appel : Deepgram transcrit, Groq répond, Deepgram lit la réponse à voix haute.
6. Si besoin, l'agent appelle l'outil `transfer_to_human` : l'appel est marqué escaladé.
7. À la fin, l'agent demande un résumé à Groq, l'enregistre dans `calls` et crée une notification pour l'entreprise.

</details>

---

## 🚀 Démarrage en local

### Prérequis

- [Node.js](https://nodejs.org) 22 et npm
- [Go](https://go.dev) (version indiquée dans `backend/go.mod`)
- [Python](https://www.python.org) 3.12
- [Supabase CLI](https://supabase.com/docs/guides/cli) et Docker, pour la base locale
- Un projet [LiveKit Cloud](https://cloud.livekit.io), une clé [Deepgram](https://deepgram.com) et une clé [Groq](https://console.groq.com)
- Pour l'appli : un téléphone Android, ou Android Studio pour un émulateur

<details>
<summary><b>🗄️ 1. Base de données (Supabase)</b></summary>

```bash
cd supabase
supabase start
```

Puis exécute [`supabase/001-init.sql`](supabase/001-init.sql) dans Supabase Studio (http://127.0.0.1:54323), onglet SQL.

Par défaut, la base locale écoute sur `127.0.0.1:54322` (utilisateur `postgres`), ce qui correspond aux valeurs par défaut du serveur et de l'agent.

</details>

<details>
<summary><b>⚙️ 2. Serveur Go</b></summary>

```bash
cd backend
# crée un fichier .env avec les variables listées plus bas
make dev     # rechargement automatique avec Air
# ou
make run     # compile puis lance le binaire
```

L'API répond sur `http://localhost:8080`. Test rapide : `curl http://localhost:8080/health`.

</details>

<details>
<summary><b>🤖 3. Agent vocal Python</b></summary>

```bash
cd agent
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
# crée un fichier .env avec les variables listées plus bas
make run     # mode développement
make test    # tests unitaires
```

Sans room trouvée en base (par exemple depuis le [LiveKit Agents Playground](https://agents-playground.livekit.io)), l'agent utilise une configuration de démonstration.

</details>

<details>
<summary><b>📱 4. Appli mobile</b></summary>

L'appli utilise des modules natifs (LiveKit, WebRTC), donc **Expo Go ne suffit pas** : il faut un build de développement ou l'APK.

```bash
cd mobile
npm ci
npx expo run:android      # build et installation sur un appareil branché
```

Avant, mets l'adresse de ton serveur dans [`mobile/constants/index.ts`](mobile/constants/index.ts) (`API_URL`). Pour un téléphone, l'API doit être joignable depuis Internet, par exemple avec [ngrok](https://ngrok.com) : `ngrok http 8080`.

</details>

---

## 🔐 Variables d'environnement

Chaque partie lit un fichier `.env` dans son dossier. Ces fichiers ne sont pas suivis par git.

### Serveur Go (`backend/.env`)

| Variable | Obligatoire | Défaut | Rôle |
|---|:---:|---|---|
| `PORT` | | `8080` | Port de l'API |
| `JWT_SECRET` | ✅ | | Clé de signature des jetons de connexion (change la valeur par défaut) |
| `DB_HOST` | | `127.0.0.1` | Hôte PostgreSQL |
| `DB_PORT` | | `54322` | Port PostgreSQL |
| `DB_USER` | | `postgres` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | | `postgres` | Mot de passe PostgreSQL |
| `DB_NAME` | | `postgres` | Base PostgreSQL |
| `LIVEKIT_URL` | ✅ | | URL du projet LiveKit (`wss://…`) |
| `LIVEKIT_API_KEY` | ✅ | | Clé API LiveKit |
| `LIVEKIT_API_SECRET` | ✅ | | Secret API LiveKit |

### Agent Python (`agent/.env`)

| Variable | Obligatoire | Défaut | Rôle |
|---|:---:|---|---|
| `LIVEKIT_URL` | ✅ | | URL du projet LiveKit |
| `LIVEKIT_API_KEY` | ✅ | | Clé API LiveKit |
| `LIVEKIT_API_SECRET` | ✅ | | Secret API LiveKit |
| `DEEPGRAM_API_KEY` | ✅ | | Transcription et voix |
| `GROQ_API_KEY` | ✅ | | Conversation et résumé de fin d'appel |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | | comme le serveur | Base PostgreSQL |
| `STT_PROVIDER` | | `deepgram` | Fournisseur voix → texte |
| `LLM_PROVIDER` | | `groq` | Fournisseur du modèle de langage |
| `TTS_PROVIDER` | | `deepgram` | Fournisseur texte → voix |
| `DEEPGRAM_TTS_MODEL` | | `aura-2-agathe-fr` | Voix utilisée |
| `GROQ_SUMMARY_MODEL` | | `llama-3.3-70b-versatile` | Modèle du résumé de fin d'appel |

---

## 📦 Installer l'APK Android

Une [GitHub Action](.github/workflows/build.yml) construit l'appli à chaque push sur `main` et à chaque demande de fusion. Elle vérifie aussi le serveur Go et l'agent Python. Aucun compte Expo n'est nécessaire.

1. Ouvre l'onglet [**Actions**](https://github.com/Fabien-Halaby/voice/actions/workflows/build.yml) et choisis le dernier passage réussi ✅.
2. En bas de la page, dans **Artifacts**, télécharge `voicedesk-android-apk` (il faut être connecté à GitHub).
3. Décompresse le zip sur ton téléphone et installe l'APK, en autorisant l'installation depuis cette source.

> [!NOTE]
> L'APK est signé avec la clé de debug d'Expo : parfait pour tester, mais pas pour le Play Store. Le bouton **Run workflow** relance une construction à la main.

---

## ⚠️ Limites connues

- 🌐 **Adresse du serveur écrite dans le code** : l'appli appelle l'adresse ngrok de [`mobile/constants/index.ts`](mobile/constants/index.ts). Si cette adresse change, il faut la modifier et reconstruire l'APK.
- ☎️ **Pas encore de vrai numéro de téléphone** : les clients appellent depuis l'appli. Un numéro demandera un service de téléphonie payant.
- 🙋 **Pas de transfert d'appel en direct** : le passage à un humain crée une demande de rappel pour l'entreprise.
- 📲 **Alertes dans l'appli uniquement** : pas encore de notification push ni d'e-mail.
- 🍎 **iOS** : non construit par la GitHub Action pour le moment.

---

<div align="center">

Fait par [Fabien-Halaby](https://github.com/Fabien-Halaby)

</div>
