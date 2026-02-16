# Mindary - Mental Helse App PRD

## Original Problem Statement
Mindary er en norsk mental helse-app som hjelper brukere med refleksjon og selvutvikling. Brukeren ønsket å erstatte det knappbaserte chat-systemet med en AI-drevet fri-tekst chat ved bruk av Claude Sonnet. 

### Kritiske Sikkerhetskrav
- Chatten skal være anonym og ikke kreve innlogging
- Chathistorikk skal IKKE lagres permanent - kun i frontend-state for øktens varighet
- Krisedeteksjon: Hvis bruker skriver nøkkelord relatert til selvmord/selvskading, skal en hjelpelinje-popup vises
- AI-en skal IKKE gi diagnoser, terapi eller medisinske råd

## Core Requirements

### 1. AI Chat (FULLFØRT)
- [x] Claude Sonnet-integrert chat via emergentintegrations
- [x] Anonym backend-endepunkt `/api/chat/anonymous`
- [x] Ephemeral chathistorikk (kun i frontend-state)
- [x] Naturlig norsk språk uten anglisismer
- [x] Empatisk AI-systempromt med sikkerhetsbegrensninger

### 2. Krisedeteksjon (FULLFØRT)
- [x] `containsCrisisKeywords()` funksjon sjekker for nøkkelord
- [x] 20+ norske og engelske krisenøkkelord
- [x] CrisisModal popup med landsespesifikke hjelpetelefonlinjer:
  - **Norge**: Mental Helse (116 123), Kirkens SOS, Røde Kors, Alarmtelefon for barn
  - **USA/UK**: 988 Suicide & Crisis Lifeline, Crisis Text Line, Samaritans (UK)
  - **Tyskland**: Telefonseelsorge (0800 111 0 111), Kinder- und Jugendtelefon
  - **Frankrike**: SOS Amitié (09 72 39 40 50), Fil Santé Jeunes
  - **Spania**: Teléfono de la Esperanza (717 003 717), Línea 024
  - **Russland**: Телефон доверия (8-800-2000-122)
  - **Arabisk**: Landsespesifikke linjer (Egypt, Saudi Arabia, UAE)
  - **Polen**: Telefon zaufania (116 123)
  - **Sverige**: Mind självmordslinjen (90101), BRIS
  - **Danmark**: Livslinien (70 201 201), Børnetelefonen
  - **Italia**: Telefono Amico (02 2327 2327), Telefono Azzurro
  - **Finland**: Kriisipuhelin (09 2525 0111), Mieli
  - **Nederland**: 113 Zelfmoordpreventie, Kindertelefoon
- [x] Ring-knapp med `tel:` link
- [x] Oversettelser for alle 13 støttede språk

### 3. UI/UX
- [x] Moderne chat-UI med Mindary-branding
- [x] Send-knapp styling fikset
- [x] Input-felt blue outline bug fikset
- [x] Typing-indikator ved AI-svar
- [x] Responsiv design

## Known Issues

### Biometrisk Innlogging (P1 - IKKE STARTET)
Face ID / Touch ID fungerer ikke. Problemet ligger i `LocalAuthContext.tsx` og `local-auth/setup.tsx`.
- **Status**: Uløst, vedvarende problem
- **Debug-strategi**: Legg til console.log rundt LocalAuthentication API-kall

## Architecture

```
/app/
├── backend/
│   ├── server.py               # Hoved FastAPI app med chat-endpoints
│   └── routes/
│       └── ai_chat.py          # Alternativ chat-ruter (ikke i bruk)
└── frontend/
    ├── app/(tabs)/
    │   └── chat.tsx            # AI Chat med krisemodal
    └── src/i18n/
        └── translations.ts     # 13 språk med landsespesifikke krise-oversettelser
```

## API Endpoints

| Endpoint | Metode | Beskrivelse |
|----------|--------|-------------|
| `/api/chat/anonymous` | POST | AI-chat uten autentisering |
| `/api/chat/message` | POST | Chat med autentisering |
| `/api/chat/therapist-status` | GET | Sjekk terapeut-tilgjengelighet |

## Tech Stack
- **Frontend**: React Native / Expo
- **Backend**: FastAPI
- **Database**: MongoDB (kun for brukerdata, IKKE chat)
- **AI**: Claude Sonnet via emergentintegrations
- **Internasjonalisering**: i18next

## Changelog

### December 2025
- Implementert krisedeteksjonsmodal med hjelpelinje-info
- Lagt til landsespesifikke hjelpetelefonlinjer for alle 13 språk
- Oppdatert AI-systempromt med strengere sikkerhetsbegrensninger
- Lagt til 20+ krisenøkkelord (norsk og engelsk)
- Full testing av backend API (12/12 tester bestått)

## Backlog

### P1 (Neste prioritet)
- [ ] Fiks biometrisk innlogging (Face ID / Touch ID)

### P2 (Fremtidig)
- [ ] Importer ai_chat router i server.py for /api/chat/health endpoint
- [ ] E2E testing med mobile emulator
