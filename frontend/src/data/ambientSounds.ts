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
  // Last opp flere MP3-filer for å fylle ut månedene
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
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/g3z4l8sn_Spa%20Music%2C%20Chinese%20Instrumental%20to%20relax_%20FREE%20to%20use%2C%20NO%20Copyright.mp3',
  },
  {
    id: 'mars',
    nameKey: 'monthMarch',
    icon: '🌸',
    descriptionKey: 'monthMarchDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/pgdav0sm_Relaxing%20music%20spa%20%28No%20Copyright%29%20free%20download%20-%20full%20HD%20%2305.mp3',
  },
  {
    id: 'april',
    nameKey: 'monthApril',
    icon: '🌧️',
    descriptionKey: 'monthAprilDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/80fg3tae_No%20Copyright%20Relaxing%20Meditation%20Music%20528Hz%20-%205k%20Nature.mp3',
  },
  {
    id: 'mai',
    nameKey: 'monthMay',
    icon: '🌷',
    descriptionKey: 'monthMayDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/vpcem8i0_%28No%20Copyright%29%20Relaxing%20Music-Relaxing%20Jungle%20Sound%20With%20Birds%2C%20Nature%20-Meditation%20%26%20Stress%20Relief.mp3',
  },
  {
    id: 'juni',
    nameKey: 'monthJune',
    icon: '☀️',
    descriptionKey: 'monthJuneDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/rgdmc6yu_Relaxing%20spa%20music%28%20No%20copyright%29.mp3',
  },
  {
    id: 'juli',
    nameKey: 'monthJuly',
    icon: '🏖️',
    descriptionKey: 'monthJulyDesc',
    url: 'https://customer-assets.emergentagent.com/job_4556edf0-c6cd-4bab-9099-0aec59c0bb3d/artifacts/ljtujfik_18_01_26_01_14_47.mp3',
  },
  {
    id: 'august',
    nameKey: 'monthAugust',
    icon: '🌻',
    descriptionKey: 'monthAugustDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/9w0d43y2_No%20Copyright%20Relaxing%20Meditation%20Music%20%20%20Free%20Download%20Music%20Sea%20Sounds%20%20Copyright%20Free%20Music.mp3',
  },
  {
    id: 'september',
    nameKey: 'monthSeptember',
    icon: '🍁',
    descriptionKey: 'monthSeptemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/2631ix6z_Free%20Piano%20Music%20For%20YouTube%20-%20Purpose%20by%20Jonny%20Easton.mp3',
  },
  {
    id: 'oktober',
    nameKey: 'monthOctober',
    icon: '🍄',
    descriptionKey: 'monthOctoberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/k7n2r88g_Relaxing%20Music%20for%20Sleep%2C%20Meditation%20%28No%20Copyright%29%20%20Mood%20Videos.mp3',
  },
  {
    id: 'november',
    nameKey: 'monthNovember',
    icon: '🍂',
    descriptionKey: 'monthNovemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/4xrtu7g3_Hallelujah%20-%20Instrumental%20SoundItsFree%20-%20NoCopyright.mp3',
  },
  {
    id: 'desember',
    nameKey: 'monthDecember',
    icon: '🎄',
    descriptionKey: 'monthDecemberDesc',
    url: 'https://customer-assets.emergentagent.com/job_16156e42-0203-4fba-8a1f-caa04bf44ec4/artifacts/90703mip_Beautiful%20Soft%20Piano%20Music%20-%20Royalty%20Free%20-%20Warming%20Light.mp3',
  },
];
