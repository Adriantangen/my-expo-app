/**
 * 🎵 LYDSPOR-KONFIGURASJON
 * 
 * Her kan du legge til dine egne spa- og bakgrunnsmusikk-spor!
 * 
 * HVORDAN LEGGE TIL NYE SPOR:
 * 1. Finn en MP3-fil på nett (f.eks. fra YouTube via en konverter, eller gratis musikksider)
 * 2. Kopier URL-en til MP3-filen
 * 3. Legg til et nytt objekt i listen nedenfor med:
 *    - id: En unik ID (f.eks. 'min-sang')
 *    - name: Navnet som vises i appen
 *    - icon: En emoji som representerer sporet
 *    - description: En kort beskrivelse
 *    - url: URL-en til MP3-filen
 * 
 * TIPS FOR Å FINNE GRATIS SPA-MUSIKK:
 * - YouTube: Søk etter "spa music no copyright" og bruk en YouTube-til-MP3 konverter
 * - Pixabay Music: https://pixabay.com/music/ (last ned og host selv)
 * - Free Music Archive: https://freemusicarchive.org/
 * - Uppbeat: https://uppbeat.io/
 * 
 * EKSEMPEL PÅ GODE SØKEORD:
 * - "spa music ocean waves"
 * - "pan flute relaxation"
 * - "nature sounds meditation"
 * - "piano with rain sounds"
 */

export interface AmbientTrack {
  id: string;
  name: string;
  icon: string;
  description: string;
  url: string;
}

export const AMBIENT_SOUNDS: AmbientTrack[] = [
  // ========================================
  // 🎹 PIANO OG MELODIER
  // ========================================
  {
    id: 'peaceful-piano',
    name: 'Rolig piano',
    icon: '🎹',
    description: 'Myk pianomelodi for avslapning',
    url: 'https://www.bensound.com/bensound-music/bensound-pianomoment.mp3',
  },
  {
    id: 'tenderness',
    name: 'Ømhet',
    icon: '💕',
    description: 'Varm og øm pianomelodi',
    url: 'https://www.bensound.com/bensound-music/bensound-tenderness.mp3',
  },
  {
    id: 'love',
    name: 'Kjærlighet',
    icon: '❤️',
    description: 'Vakker romantisk melodi',
    url: 'https://www.bensound.com/bensound-music/bensound-love.mp3',
  },
  
  // ========================================
  // 🧘 MEDITASJON OG AVSLAPNING
  // ========================================
  {
    id: 'slowmotion',
    name: 'Stille øyeblikk',
    icon: '🧘',
    description: 'Rolig og meditativ stemning',
    url: 'https://www.bensound.com/bensound-music/bensound-slowmotion.mp3',
  },
  {
    id: 'relaxing',
    name: 'Spa-avslapning',
    icon: '🛁',
    description: 'Klassisk spa-musikk',
    url: 'https://www.bensound.com/bensound-music/bensound-relaxing.mp3',
  },
  
  // ========================================
  // 🌿 NATUR OG AMBIENT
  // ========================================
  {
    id: 'november',
    name: 'November',
    icon: '🍂',
    description: 'Melankolsk høststemning',
    url: 'https://www.bensound.com/bensound-music/bensound-november.mp3',
  },
  {
    id: 'onceagain',
    name: 'Nok en gang',
    icon: '✨',
    description: 'Inspirerende pianomelodi',
    url: 'https://www.bensound.com/bensound-music/bensound-onceagain.mp3',
  },
  
  // ========================================
  // 🌊 LEGG TIL DINE EGNE SPOR HER!
  // ========================================
  {
    id: 'spa-nature-1',
    name: 'Spa-musikk 1',
    icon: '🌊',
    description: 'Rolig spa-musikk med naturlyder',
    url: 'https://customer-assets.emergentagent.com/job_4556edf0-c6cd-4bab-9099-0aec59c0bb3d/artifacts/ljtujfik_18_01_26_01_14_47.mp3',
  },
  // Eksempel (fjern kommentarene for å aktivere):
  //
  // {
  //   id: 'ocean-waves',
  //   name: 'Havbølger',
  //   icon: '🌊',
  //   description: 'Bølgeskvulp med rolig melodi',
  //   url: 'https://din-url-her.mp3',
  // },
  // {
  //   id: 'pan-flute',
  //   name: 'Panfløyte',
  //   icon: '🎋',
  //   description: 'Tradisjonell panfløyte-melodi',
  //   url: 'https://din-url-her.mp3',
  // },
  // {
  //   id: 'rain-piano',
  //   name: 'Regn og piano',
  //   icon: '🌧️',
  //   description: 'Regndråper med pianoakkompagnement',
  //   url: 'https://din-url-her.mp3',
  // },
];
