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

### December 2025 (Latest Session)
- **3-Step Diary Reset**: Implemented full 3-step confirmation for diary reset with escalating warnings (yellow → orange → red icons), final step warns that deletion is irreversible
- **Default Brown Diary Color Fix**: Fixed bug where diary showed green after reset. Now saves default brown (#5D4037) to AsyncStorage during reset to ensure persistence
- **Added clearAllDiaryEntries function**: Added utility function in LocalStorage.ts to properly clear diary entries
- **Translation Updates**: Added Norwegian and English translations for reset confirmation modals (resetDiary, resetConfirmTitle, secondResetTitle, finalResetTitle, dataCannotBeRecovered, etc.)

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

## Pending Tasks
1. **P1 - Finalize Quiz Content**: Review all quiz categories and ensure each has 50 relevant questions
2. **P2 - Translate Quiz Questions**: Translate 50 questions per category to remaining 11 languages

## Technical Notes
- Background implementation uses `ImageBackground` + `LinearGradient` from `expo-linear-gradient`
- Gradient colors: `['transparent', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.85)']`
- Background preference stored in AsyncStorage with key `backgroundSeason`
- Default diary cover color is brown (#5D4037) - explicitly saved to AsyncStorage during reset
