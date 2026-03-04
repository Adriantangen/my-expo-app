# Mindary - Mental Health App PRD

## Original Problem Statement
Refine the "Mindary" mental health app with:
- UI/UX improvements
- Quiz content expansion
- Bug fixes
- Multi-language support (13 languages)

## Core Requirements

### P0: Full Translation (COMPLETED ✅)
Translate 100% of the app's text content to all 13 supported languages.
- Languages: Norwegian (no), English (en), Finnish (fi), Italian (it), Dutch (nl), Arabic (ar), Danish (da), German (de), French (fr), Spanish (es), Russian (ru), Polish (pl), Swedish (sv)

### P1: Quiz Content Expansion (IN PROGRESS)
Expand all quiz categories to have at least 50 questions per category/language.

#### Current Status (Dec 2025):
| Category | Status |
|----------|--------|
| Selvfølelse (Self-Esteem) | ✅ All 13 languages |
| Tankemønstre (Thought Patterns) | ⏳ Missing: de(40), es(20), ru(40), pl(40) |
| Angst (Anxiety) | ⏳ Missing: fr(40), ru(40), pl(40) |
| Depresjon (Depression) | ✅ All 13 languages |
| Mindfulness | ✅ All 13 languages |
| Selvpleie (Self-Care) | ✅ All 13 languages |
| Takknemlighet (Gratitude) | ✅ All 13 languages |

**Progress**: 5/7 categories complete (all languages have 50+ questions)

### P2: Fix Biometric Login (RESOLVED ✅)
- Issue: Face ID feature not working
- Resolution: Not a code bug - limitation of web preview environment (cannot access native device APIs)
- Status: Works in native app, not testable in web preview

## User Personas
- Primary: Norwegian-speaking users seeking mental health support
- Secondary: International users (13 language support)

## Technical Architecture

### Frontend (React Native/Expo)
- `/app/frontend/src/data/gameQuestions.ts` - Quiz questions (7395+ lines, all languages)
- `/app/frontend/src/i18n/translations.ts` - UI translations
- AsyncStorage for local state persistence

### Backend (FastAPI)
- `/app/backend/server.py` - Main API
- `/app/backend/prompts.py` - AI chat prompts
- OpenAI GPT integration via emergentintegrations

### Key Files
- `gameQuestions.ts` - Contains all quiz questions (~7000+ entries)
- `translations.ts` - UI text translations

## Implemented Features
- Daily reflection with AI-generated summary
- AI chatbot for mental health support
- Quiz games in 7 categories
- Multi-language support (13 languages)
- User progress tracking

## 3rd Party Integrations
- OpenAI GPT (via emergentintegrations library)
- Emergent LLM Key for AI features
- i18next/react-i18next for internationalization

## Known Limitations
- Biometric login only works in native app (not web preview)
- AI generation can be unstable - manual content creation is reliable fallback

## Backlog / Future Tasks
1. Complete P1 quiz expansion for remaining languages (de, es, ru, pl, fr)
2. Refactor gameQuestions.ts into language-specific files
3. Full regression testing of quiz functionality
4. Performance optimization for large translation files

## Change Log
- Dec 2025: Expanded quiz content for fi, it, nl to 50+ questions in all categories
- Dec 2025: Fixed selfCare category for no, ar, da, ru, sv to reach 50 questions
- Previous: Full translation completed for all 13 languages
