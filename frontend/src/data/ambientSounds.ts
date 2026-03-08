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
  nameKey: string;      // Translation key for name
  icon: string;
  descriptionKey: string; // Translation key for description
  url: string;
}

export const AMBIENT_SOUNDS: AmbientTrack[] = [
  // ========================================
  // 🎵 MÅNEDLIGE MELODIER / MONTHLY MELODIES
  // Beroligende meditasjonsmusikk fra Audionautix (Creative Commons)
  // ========================================
  {
    id: 'januar',
    nameKey: 'monthJanuary',
    icon: '❄️',
    descriptionKey: 'monthJanuaryDesc',
    url: 'https://audionautix.com/Music/Namaste.mp3',
  },
  {
    id: 'februar',
    nameKey: 'monthFebruary',
    icon: '💕',
    descriptionKey: 'monthFebruaryDesc',
    url: 'https://audionautix.com/Music/Ohm.mp3',
  },
  {
    id: 'mars',
    nameKey: 'monthMarch',
    icon: '🌸',
    descriptionKey: 'monthMarchDesc',
    url: 'https://audionautix.com/Music/RunningWaters.mp3',
  },
  {
    id: 'april',
    nameKey: 'monthApril',
    icon: '🌧️',
    descriptionKey: 'monthAprilDesc',
    url: 'https://audionautix.com/Music/Clouds.mp3',
  },
  {
    id: 'mai',
    nameKey: 'monthMay',
    icon: '🌷',
    descriptionKey: 'monthMayDesc',
    url: 'https://audionautix.com/Music/12Mornings.mp3',
  },
  {
    id: 'juni',
    nameKey: 'monthJune',
    icon: '☀️',
    descriptionKey: 'monthJuneDesc',
    url: 'https://audionautix.com/Music/LazyDay.mp3',
  },
  {
    id: 'juli',
    nameKey: 'monthJuly',
    icon: '🏖️',
    descriptionKey: 'monthJulyDesc',
    url: 'https://audionautix.com/Music/WheelOfKarma.mp3',
  },
  {
    id: 'august',
    nameKey: 'monthAugust',
    icon: '🌻',
    descriptionKey: 'monthAugustDesc',
    url: 'https://audionautix.com/Music/Triangle.mp3',
  },
  {
    id: 'september',
    nameKey: 'monthSeptember',
    icon: '🍁',
    descriptionKey: 'monthSeptemberDesc',
    url: 'https://audionautix.com/Music/NavajoNight.mp3',
  },
  {
    id: 'oktober',
    nameKey: 'monthOctober',
    icon: '🍄',
    descriptionKey: 'monthOctoberDesc',
    url: 'https://audionautix.com/Music/Touchpoint.mp3',
  },
  {
    id: 'november',
    nameKey: 'monthNovember',
    icon: '🍂',
    descriptionKey: 'monthNovemberDesc',
    url: 'https://audionautix.com/Music/Pioneers.mp3',
  },
  {
    id: 'desember',
    nameKey: 'monthDecember',
    icon: '🎄',
    descriptionKey: 'monthDecemberDesc',
    url: 'https://audionautix.com/Music/GoNotGently.mp3',
  },
];
