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
  // Acoustic Sweet - Relaxing piano music (NO COPYRIGHT)
  // ========================================
  {
    id: 'januar',
    nameKey: 'monthJanuary',
    icon: '❄️',
    descriptionKey: 'monthJanuaryDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'februar',
    nameKey: 'monthFebruary',
    icon: '💕',
    descriptionKey: 'monthFebruaryDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'mars',
    nameKey: 'monthMarch',
    icon: '🌸',
    descriptionKey: 'monthMarchDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'april',
    nameKey: 'monthApril',
    icon: '🌧️',
    descriptionKey: 'monthAprilDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'mai',
    nameKey: 'monthMay',
    icon: '🌷',
    descriptionKey: 'monthMayDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'juni',
    nameKey: 'monthJune',
    icon: '☀️',
    descriptionKey: 'monthJuneDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'juli',
    nameKey: 'monthJuly',
    icon: '🏖️',
    descriptionKey: 'monthJulyDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'august',
    nameKey: 'monthAugust',
    icon: '🌻',
    descriptionKey: 'monthAugustDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'september',
    nameKey: 'monthSeptember',
    icon: '🍁',
    descriptionKey: 'monthSeptemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'oktober',
    nameKey: 'monthOctober',
    icon: '🍄',
    descriptionKey: 'monthOctoberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'november',
    nameKey: 'monthNovember',
    icon: '🍂',
    descriptionKey: 'monthNovemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
  {
    id: 'desember',
    nameKey: 'monthDecember',
    icon: '🎄',
    descriptionKey: 'monthDecemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/n64h2wbh_Relaxing%20music%20%5BNO%20COPYRIGHT%5D%20Acoustic%20Sweet%20%F0%9F%8E%B5%F0%9F%8E%B6%20%5BOOVMEuMyOHI%5D.mp3',
  },
];
