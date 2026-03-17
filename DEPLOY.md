# Deployment Guide – apple-coaching-classic

## Vercel Deployment (empfohlen)

### Voraussetzungen
- Node.js 22.x
- pnpm (`npm install -g pnpm`)
- Vercel CLI (`npm install -g vercel`) oder Vercel Dashboard

### Schritt 1: Umgebungsvariablen setzen
In Vercel Dashboard → Settings → Environment Variables:

| Variable | Wert |
|---|---|
| `OPENAI_API_KEY` | Dein OpenAI API Key (sk-...) |
| `NODE_ENV` | `production` |

### Schritt 2: Deployment via CLI

```bash
# Abhängigkeiten installieren
pnpm install

# Lokal testen
pnpm dev

# Auf Vercel deployen
vercel --prod
```

### Schritt 3: Deployment via GitHub (empfohlen)
1. Repo auf GitHub pushen
2. In Vercel Dashboard: "Add New Project" → GitHub Repo auswählen
3. Build Settings werden automatisch aus `vercel.json` gelesen
4. Umgebungsvariablen setzen (OPENAI_API_KEY)
5. Deploy klicken

---

## Lokale Entwicklung

```bash
pnpm install
pnpm dev
# App läuft auf http://localhost:3001
# API läuft auf http://localhost:3000
```

## Build

```bash
pnpm build
# Frontend → dist/public/
# Server  → dist/index.js
```

## Projektstruktur

```
apple-coaching-classic/
├── api/                    # Vercel Serverless Functions
│   ├── innerer-rat.js      # KI: Innerer Rat API
│   ├── zeitreise-brief.js  # KI: Zeitreise-Brief API
│   ├── glaubenssatz.js     # KI: Glaubenssatz-Dekonstruktor API
│   └── ego-dissolution.js  # KI: Ego-Dissolution API
├── client/src/             # React Frontend (TypeScript)
│   ├── pages/              # Alle Seiten/Übungen
│   ├── components/         # UI-Komponenten
│   └── contexts/           # Theme, BgColor etc.
├── server/                 # Express Server (für lokale Entwicklung)
│   └── index.ts
├── dist/                   # Build-Output (nicht committen)
├── vercel.json             # Vercel-Konfiguration
└── vite.config.ts          # Vite Build-Konfiguration
```

## Tech Stack

| Technologie | Version |
|---|---|
| React | 19 |
| TypeScript | 5.6 |
| Vite | 7 |
| TailwindCSS | 4 |
| shadcn/ui | latest |
| Express | 4 (lokal) |
| OpenAI SDK | 6 |
| Wouter | 3 (Routing) |
| Framer Motion | 12 (Animationen) |

## Wichtige Hinweise

- Die KI-Übungen (Innerer Rat, Zeitreise-Brief, Glaubenssatz, Ego-Dissolution) benötigen einen gültigen `OPENAI_API_KEY`
- Das Modell ist `gpt-4.1-mini` – kostengünstig und schnell
- Alle anderen Übungen (Körper-Scan, Werte-Kompass etc.) funktionieren ohne API-Key
