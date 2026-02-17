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
- [x] 80+ krisenøkkelord på tvers av 13 språk
- [x] CrisisModal popup med landsespesifikke hjelpetelefonlinjer for alle støttede land
- [x] Ring-knapp med `tel:` link
- [x] Oversettelser for alle 13 støttede språk

### 3. Quiz-utvidelse (OPPDATERT)
- [x] Gratitude (Takknemlighet): 50 NO, 50 EN spørsmål ✅
- [x] Self-Care (Egenomsorg): 50 NO, 50 EN spørsmål ✅
- [x] Self-Esteem: ~100 NO, ~90 EN spørsmål ✅
- [x] Fjernet engelske fagord fra alle norske spørsmål:
  - "enmeshment" → "sammenblanding av identiteter"
  - "people-pleasing" → "overdreven tilpasning til andre"
  - "codependency" → "medavhengighet"
  - "grounding" → "forankring"
  - "autopilot" → "ubevisst modus"
  - "beginner's mind" → "nybegynnersinn"
  - "self-check-in" → "innsjekk med deg selv"
  - "decluttering" → "rydding"
  - "STOP-teknikken" → "STOPP-teknikken"
- [x] Fjernet total spørsmålstelling fra quiz-kategorimenyen
- [ ] Øvrige kategorier har allerede mange spørsmål (50-100+)

### 4. UI/UX
- [x] Moderne chat-UI med Mindary-branding
- [x] Responsiv design
- [x] Flerspråklig støtte
- [x] **12 bakgrunnsalternativer** med oversettelser for alle 13 språk:
  - Sommer, Høst, Vinter, Vår (sesongbaserte)
  - Fjell, Skog, Hav, Solnedgang, Natt, Eng, Innsjø, Skyer (naturmotiver)

## Known Issues

### Biometrisk Innlogging (P2 - IKKE STARTET)
Face ID / Touch ID fungerer ikke. Problemet ligger i `LocalAuthContext.tsx` og `local-auth/setup.tsx`.
- **Status**: Uløst, vedvarende problem
- **Debug-strategi**: Legg til console.log rundt LocalAuthentication API-kall

### translations.ts Duplikater (P0 - TEKNISK GJELD)
Filen inneholder hundrevis av duplikerte nøkler som forårsaker uforutsigbar oppførsel.
- **Status**: Uløst, risikabel å redigere
- **Anbefalt løsning**: Robust dedupliserings-script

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
    └── src/
        ├── data/
        │   └── gameQuestions.ts # Quiz-spørsmål for alle kategorier
        └── i18n/
            └── translations.ts  # 13 språk (PROBLEMATISK - duplikater)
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

### Februar 2026
- Utvidet Gratitude-kategorien til 50 spørsmål (NO/EN)
- Utvidet Self-Care-kategorien til 50 engelske spørsmål
- Fjernet alle engelske fagord fra norske quiz-spørsmål
- Fjernet visning av totalt antall besvarte spørsmål fra quiz-kategorimenyen
- Total quiz-spørsmål i appen: ~4096

### Desember 2025
- Implementert krisedeteksjonsmodal med hjelpelinje-info
- Lagt til landsespesifikke hjelpetelefonlinjer for alle 13 språk
- Full testing av backend API (12/12 tester bestått)

## Backlog

### P0 (Kritisk)
- [ ] Fortsett quiz-utvidelse for alle kategorier
- [ ] Fiks translations.ts duplikater (høy risiko)

### P1 (Neste prioritet)
- [ ] Fiks biometrisk innlogging (Face ID / Touch ID)

### P2 (Fremtidig)
- [ ] Utvid quiz til alle 13 språk
- [ ] E2E testing med mobile emulator
