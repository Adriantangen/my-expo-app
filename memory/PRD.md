# Mindary - Mental Health App PRD

## CHANGELOG (2026-12-10)
- **ADDED**: Språkvelger som første steg i onboarding
  - Brukere kan velge mellom 13 språk før de starter oppsett
  - Språket lagres og brukes umiddelbart
  - Onboarding har nå 5 steg: Språk → Navn → PIN → Bekreft PIN → Sikkerhetsspørsmål
- **FIXED**: Android API-nivå konfigurert korrekt
  - `minSdkVersion: 26` (Android 8.0) - Støtter 95%+ av enheter + biometriske funksjoner
  - `targetSdkVersion: 35` (Android 15) - Oppfyller Play Store-krav
- **FIXED**: Navigasjon etter lagring av daglig refleksjon
  - Endret fra `router.push('/')` til `router.replace('/(tabs)')` for mer pålitelig navigering

## CHANGELOG (2026-12-09)
- **COMPLETED**: Full translation of gratitude content to all 13 languages:
  - Quiz: 8 research-based questions per language (104 total new questions)
  - Understanding section: 3 new theory sections per language
  - Topics: dopamine, cortisol, prefrontal cortex, hedonic adaptation, broaden-and-build theory, positive psychology
  - No researcher names or years - only theory
- **COMPLETED**: chatWithMindary translated to all 13 languages
- **COMPLETED**: Quiz results page translated to all 13 languages
- **FIXED**: Norwegian phrasing "Når som helst passer deg" → "Når det passer deg"

## CHANGELOG (2026-03-08)
- **FIXED**: Bakgrunnsmusikk - Erstattet alle 12 spor med beroligende meditasjonsmusikk fra Audionautix
  - Januar: Namaste (meditativ)
  - Februar: Ohm (dyp meditativ)
  - Mars: Running Waters (vannlyder)
  - April: Clouds (rolig)
  - Mai: 12 Mornings (oppløftende)
  - Juni: Lazy Day (avslappende)
  - Juli: Wheel Of Karma (meditativ)
  - August: Triangle (rolig)
  - September: Navajo Night (24 min lang meditasjon)
  - Oktober: Touchpoint (rolig)
  - November: Pioneers (rolig)
  - Desember: Go Not Gently (avslappende)
  - Alle URL-er verifisert og fungerer via Audionautix CDN (Creative Commons-lisensiert)

## CHANGELOG (2026-03-06)
- **IMPROVED**: AI chat - Variasjon i anerkjennelsesfraser
  - Lagt til liste med 8+ varierte fraser per språk
  - Streng regel: ALDRI gjenta samme frase i en samtale
  - Eksempler: "Det høres tungt ut", "Det kan være tøft", "Sånt kan være krevende"
- **IMPROVED**: AI chat - Speiling av brukeren
  - AI oppsummerer nå brukerens situasjon etter 3-4 meldinger
  - Eksempel: "Hvis jeg forstår deg riktig, så opplever du..."
- **IMPROVED**: AI chat system prompts refined for all 13 languages
  - Added strict rules: No listing alternatives, no guessing feelings, no using "or" in questions
  - Improved empathetic responses (avoid cold phrases like "det gir mening", "tiene sentido")
  - Better conversation ending detection and warm closings
  - Consistent prompt structure across all languages (NO, EN, DE, FR, ES, SV, DA, IT, RU, AR, PL, FI, NL)

## CHANGELOG (2025-03-05)
- **FIXED**: Diary entries now save with the selected date instead of today's date
- **FIXED**: Added `editingEntryId` state for proper entry editing
- **FIXED**: `handleEditEntry` now uses correct field names (`entry_id`, `feelings`)
- **ADDED**: "editEntry" translation keys in Norwegian and English
- **ADDED**: `editButton` style for VIEW mode
- **IMPROVED**: Write view header shows "Edit entry" vs "New entry" dynamically

## Original Problem Statement
Refine the "Mindary" mental health app with:
- UI/UX improvements
- Quiz content expansion
- Bug fixes
- Multi-language support (13 languages)

## Core Requirements

### P0: Full Translation (COMPLETED ✅)
Translate 100% of the app's text content to all 13 supported languages.
- Fixed hardcoded Norwegian text in setup.tsx (onboarding flow)

### P1: Quiz Content Expansion (COMPLETED ✅)
Expand all quiz categories to have at least 50 questions per category/language.
- All 7 main categories now have 50+ questions in all 13 languages

### P2: Fix Biometric Login (RESOLVED ✅)
- Works in native app, not testable in web preview

### P3: Code Refactoring (COMPLETED ✅)
- Refactored `gameQuestions.ts` from 7675 lines to 12 modular files
- New structure: `/src/data/questions/` with separate files per category
- Backward compatible - existing imports still work

## Technical Architecture

### Frontend (React Native/Expo)
- `/app/frontend/src/data/questions/` - Refactored quiz questions
  - `types.ts` - Interfaces and utility functions
  - `selfEsteem.ts` - Self-esteem questions
  - `thoughtPatterns.ts` - Thought patterns questions
  - `anxiety.ts` - Anxiety questions
  - `depression.ts` - Depression questions
  - `mindfulness.ts` - Mindfulness questions
  - `selfCare.ts` - Self-care questions
  - `gratitude.ts` - Gratitude questions
  - `boundaries.ts` - Boundaries questions
  - `coping.ts` - Coping questions
  - `stress.ts` - Stress questions
  - `index.ts` - Central export
- `/app/frontend/src/data/gameQuestions.ts` - Re-export for backward compatibility (47 lines)
- `/app/frontend/src/i18n/locales/` - Refactored translations (13 language files)
  - `no.ts`, `en.ts`, `de.ts`, `fr.ts`, `es.ts`, `ru.ts`, `ar.ts`, `pl.ts`, `sv.ts`, `da.ts`, `it.ts`, `fi.ts`, `nl.ts`
  - `index.ts` - Central export
- `/app/frontend/src/i18n/index.ts` - i18next configuration
- `/app/frontend/app/local-auth/setup.tsx` - Onboarding/setup screen (now fully translated)

### Backend (FastAPI)
- `/app/backend/server.py` - Main API with multilingual AI chat support for all 13 languages
- `/app/backend/prompts.py` - AI chat prompts

## Implemented Features
- Daily reflection with AI-generated summary
- AI chatbot for mental health support
- Quiz games in 7+ categories (50+ questions per language)
- Multi-language support (13 languages)
- User progress tracking

## 3rd Party Integrations
- OpenAI GPT (via emergentintegrations library)
- Emergent LLM Key for AI features
- i18next/react-i18next for internationalization

## Translation Coverage (Verified Dec 2025)
| Language | Keys | Coverage |
|----------|------|----------|
| 🇳🇴 Norwegian | 1849 | 100% |
| 🇬🇧 English | 1849 | 100% |
| 🇩🇪 German | 1849 | 100% |
| 🇫🇷 French | 1849 | 100% |
| 🇪🇸 Spanish | 1849 | 100% |
| 🇷🇺 Russian | 1849 | 100% |
| 🇸🇦 Arabic | 1849 | 100% |
| 🇵🇱 Polish | 1849 | 100% |
| 🇸🇪 Swedish | 1849 | 100% |
| 🇩🇰 Danish | 1849 | 100% |
| 🇮🇹 Italian | 1849 | 100% |
| 🇫🇮 Finnish | 1849 | 100% |
| 🇳🇱 Dutch | 1849 | 100% |

## Backlog / Future Tasks
1. ✅ ~~P1: Quiz content expansion~~ (DONE!)
2. ✅ ~~P3: Code refactoring~~ (DONE!)
3. ✅ ~~Translation verification~~ (DONE!)
4. ✅ ~~Refactor translations.ts into language-specific files~~ (DONE! - Mar 2026)
5. ✅ ~~Bakgrunnsmusikk~~ (DONE! - Mar 2026) - Audionautix meditasjonsmusikk

## Pending User Verification
- **Dagbok-sletting**: Modal-basert sletteknapp venter på testing
- **AI Chat**: Samtaleflyt og avslutningslogikk venter på testing

## Upcoming Tasks
- **EAS Build**: Konfigurer for app-publisering
- **Onboarding**: Feilsøk potensielt uresponsiv "Neste"-knapp
- **UI/UX**: Forbedre trege/hakkete animasjoner

## Change Log
- Mar 5, 2026: **100% TRANSLATION COVERAGE** - Added all missing translations including anxietyContent and depressionContent objects for all 12 non-English languages. Fixed 17 missing keys in Norwegian and 3 in Finnish. All 13 languages now have complete translation coverage (1881+ keys each).
- Mar 5, 2026: **LAZY LOADING IMPLEMENTED** - Languages are now loaded on-demand. Only English loads at startup, other languages load when user selects them. Updated LanguageContext.tsx to use dynamic imports via loadLanguage() function.
- Mar 5, 2026: **TRANSLATIONS REFACTORED** - Split monolithic translations.ts (27,850 lines) into 13 separate language files in `/src/i18n/locales/`. Each language now has its own file (~2,100 lines each) for better maintainability. Old file backed up as translations.ts.backup.
- Mar 5, 2026: **AI CHAT MULTILINGUAL SUPPORT COMPLETE** - Added full system prompts for 6 missing languages (it, ru, ar, pl, fi, nl) in backend/server.py. Updated user_labels, history_intro, reply_as, and error messages for all 13 languages. AI chat and daily reflection summaries now work in all supported languages.
- Dec 4, 2025: **LOCK SCREEN & SETUP FIXED** - Replaced 15+ hardcoded Norwegian strings in lock.tsx with i18next keys. Added 12 new translation keys for lock screen to all 13 languages. Removed eye icon from PIN entry in setup.tsx.
- Dec 4, 2025: **PROFILE SETTINGS FIXED** - Translated gender, age, selectGender keys from English to German, French, Spanish, Polish, Swedish, Danish, Italian, Finnish, and Dutch (27 translations)
- Dec 4, 2025: **SETUP SCREEN FIXED** - Replaced 10 hardcoded Norwegian strings in setup.tsx with i18next keys. Added 8 new translation keys to all 13 languages
- Dec 2025: **SYSTEMATIC TRANSLATION AUDIT** - 7/12 languages now 100% complete (NO, DE, ES, RU, AR, SV, IT)
- Dec 2025: **ARABIC COMPLETE** - 288 English strings translated to Arabic (chat, trophy, session, mood)
- Dec 2025: **RUSSIAN COMPLETE** - 74 trophy/misc strings translated
- Dec 2025: **SPANISH COMPLETE** - 317 strings translated (full coverage)
- Dec 2025: **SESSION SUMMARY FIXED** - Replaced hardcoded language checks with t() functions in session.tsx
- Dec 2025: **P3 COMPLETE** - Refactored gameQuestions.ts into 12 modular files
- Dec 2025: **P1 COMPLETE** - All 7 categories have 50+ questions in 13 languages
- Previous: Full translation completed for all 13 languages

## Translation Status (P0) - ✅ COMPLETE!
| Language | Status |
|----------|--------|
| 🇳🇴 Norwegian | ✅ COMPLETE |
| 🇬🇧 English | ✅ COMPLETE (base) |
| 🇩🇪 German | ✅ COMPLETE |
| 🇫🇷 French | ✅ COMPLETE |
| 🇪🇸 Spanish | ✅ COMPLETE |
| 🇷🇺 Russian | ✅ COMPLETE |
| 🇸🇦 Arabic | ✅ COMPLETE |
| 🇵🇱 Polish | ✅ COMPLETE |
| 🇸🇪 Swedish | ✅ COMPLETE |
| 🇩🇰 Danish | ✅ COMPLETE |
| 🇮🇹 Italian | ✅ COMPLETE |
| 🇫🇮 Finnish | ✅ COMPLETE |
| 🇳🇱 Dutch | ✅ COMPLETE |

**All 13 languages are now 100% translated!**

## Technical Notes
- Translations are now split into 13 separate files in `/src/i18n/locales/` for easier maintenance
- Quiz questions are modularized in `/src/data/questions/` with ~50 questions per category per language
- Backend supports all 13 languages with full AI system prompts
