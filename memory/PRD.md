# Mindary - Mental Health App PRD

## Original Problem Statement
Create a multi-lingual AI chat for the mental health app "Mindary" with support for Norwegian and multiple other languages.

## Core Features Implemented
- Multi-lingual AI chat with crisis detection (Anthropic Claude)
- Quiz feature with 50 questions per category in Norwegian and English
- Custom background images on home and category pages
- Local storage for user data and preferences
- 13 supported languages
- Diary with customization options (cover color, font, patterns, decorations)
- 3-step diary reset confirmation with irreversibility warning

## Architecture
- **Frontend**: React Native (Expo)
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (for backend), AsyncStorage (for local data)
- **AI**: Anthropic Claude Sonnet for chat

## Key Files
- `frontend/app/(tabs)/goals.tsx` - Goals page with background support
- `frontend/app/(tabs)/life.tsx` - Life areas page with background support  
- `frontend/app/(tabs)/understanding.tsx` - Understanding page with background support
- `frontend/app/(tabs)/diary.tsx` - Diary page with background support (calendar view)
- `frontend/app/(tabs)/chat.tsx` - Chat page with background support
- `frontend/app/(tabs)/settings.tsx` - Settings with background selection
- `frontend/src/data/gameQuestions.ts` - Quiz questions database
- `frontend/src/i18n/translations.ts` - All translations (13 languages)
- `frontend/src/storage/LocalStorage.ts` - Local storage utilities

## Changelog

### March 2026 (Latest Session)
- **COMPLETE Content Block Translations**: Added all 9 mental health article content blocks (selfEsteemContent, copingContent, thoughtPatternsContent, stressContent, mindfulnessContent, selfCareContent, gratitudePracticeContent, boundariesContent, shameContent) to all 13 languages
- **Translation Infrastructure**: Created automated translation scripts using GPT-5.2:
  - `/app/backend/scripts/generate_translations.py` - Generates translations for content blocks
  - `/app/backend/scripts/insert_translations.py` - Safely inserts translations into translations.ts
  - Generated translations stored in `/app/frontend/src/i18n/generated/`
- **File Growth**: translations.ts grew from ~24,683 to 27,150 lines (100% content coverage)

### December 2025
- **Removed Diary Reset Feature**: Removed "Nullstill dagbok" button and all related 3-step confirmation modals per user request
- **Added 3-Step Delete All Data**: Added 3-step confirmation for "Slett all data" in settings with escalating warnings (yellow → orange → red icons)
- **Complete Translation Coverage**: Added ~9,700 missing translations across all 11 non-Norwegian languages. All languages now have 1,800+ keys matching the Norwegian master
- **Added clearAllDiaryEntries function**: Added utility function in LocalStorage.ts (kept for potential future use)

### February 2026
- **Goals Page "Add Goal" Button Fix**: Fixed critical bug where users could not add more than one goal. Implemented a Floating Action Button (FAB) with absolute positioning (bottom: 100, right: 24, zIndex: 999) placed outside ScrollView. Changed condition from `activeGoals.length > 0` to `goals.length > 0` to ensure FAB shows when any goals exist (active or completed).

### December 2025
- **translations.ts Cleanup**: Removed 1321 duplicate keys, reduced file from 15935 to 14068 lines. Created backup at translations_backup.ts.
- **Chat & Diary Background Fix**: Fixed JSX structure issues preventing background from rendering on chat and diary pages. Added ImageBackground + LinearGradient to diary cover view.
- **Chat Background**: Added background image support to chat page
- **Diary Background**: Added background image support to diary calendar view
- **Background Image Fix**: Fixed bug where background images were not visible on category pages (Mål, Livet, Forståelse). Changed from opaque `View` overlay to transparent `LinearGradient` overlay.
- **Quiz Content**: Expanded to 50 questions per category for Norwegian and English
- **UI Update**: Removed progress/total count from quiz category selection
- **Background Options**: Added 9 new background image choices

## Known Issues (Backlog)
1. **P2 - Biometric Login (Face ID)**: Not working, needs debugging

## Completed Tasks (March 2, 2026)
1. ✅ **Complete Content Block Translations**: All 9 mental health article blocks translated to all 13 languages
2. ✅ **Quiz Question Translations - ALL COMPLETE**: 
   - **ALL 10 CATEGORIES NOW HAVE 13 LANGUAGES** (no, en, sv, da, de, es, fr, it, pl, ru, ar, nl, fi)
   - selfEsteem: 100 questions × 13 languages
   - coping: 50 questions × 13 languages
   - thoughtPatterns: 100 questions × 13 languages
   - stress: 91 questions × 13 languages
   - anxiety: 100 questions × 13 languages
   - depression: 100 questions × 13 languages
   - mindfulness: 50 questions × 13 languages ✅ NEW
   - selfCare: 49 questions × 13 languages ✅ NEW
   - gratitude: 50 questions × 13 languages ✅ NEW
   - boundaries: 49 questions × 13 languages ✅ NEW

## Pending Tasks
1. ~~**P2 - Fix Biometric Login**: Debug Face ID/Touch ID functionality~~ ✅ FIXED (March 2, 2026)

## Biometric Login Fix Details
- Added biometric toggle in Settings > Security section (only visible on mobile devices with biometric hardware)
- Fixed auto-trigger logic in lock.tsx - now waits for biometricEnabled flag
- Biometric button shows disabled state when feature is turned off
- Users can now enable/disable Face ID/Touch ID from settings

## Translation Scripts
- `/app/backend/translate_quizzes.py` - Generate quiz translations using GPT-4o
- `/app/backend/insert_quiz_translations.py` - Insert generated quiz translations into gameQuestions.ts
- Generated quiz files stored in `/app/frontend/src/data/generated_quiz/`

## File Stats
- `frontend/src/data/gameQuestions.ts`: 6,670 lines (10 categories × 13 languages)
- `frontend/src/i18n/translations.ts`: 27,150+ lines (complete 13-language coverage)

## Technical Notes
- Background implementation uses `ImageBackground` + `LinearGradient` from `expo-linear-gradient`
- Gradient colors: `['transparent', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.85)']`
- Background preference stored in AsyncStorage with key `backgroundSeason`
- Default diary cover color is brown (#5D4037) - explicitly saved to AsyncStorage during reset
