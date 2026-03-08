import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { 
  getReflectionResponses, 
  getReflectionExercises,
  ReflectionExercise
} from '../../src/data/reflectionData';

// Feelings list (kept locally for display purposes)
// Følelser organisert etter kategorier for god psykisk helse
const FEELINGS = [
  // Positive følelser
  'happy', 'grateful', 'hopeful', 'calm', 'content', 'excited', 'proud', 'loved', 'relieved', 'peaceful',
  'inspired', 'curious', 'energized', 'connected', 'confident',
  // Utfordrende følelser (normale menneskelige følelser)
  'sad', 'angry', 'anxious', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable',
  'jealous', 'ashamed', 'guilty', 'scared', 'hurt',
  // Nøytrale/Kroppslige tilstander  
  'tired', 'restless', 'unfocused', 'drained', 'sensitive', 'reflective', 'numb', 'bored',
];

const FEELING_COLORS: Record<string, string> = {
  // Positive - varme og lyse farger
  happy: '#FFD93D', grateful: '#98D8AA', hopeful: '#F9C784', calm: '#7c9a92',
  content: '#88C9A1', excited: '#FFB347', proud: '#DDA0DD', loved: '#FFB6C1',
  relieved: '#98FB98', peaceful: '#B0E0E6', inspired: '#87CEEB', curious: '#DDA0DD',
  energized: '#FF6B6B', connected: '#FF8FAB', confident: '#4ECDC4',
  // Utfordrende - dempede farger
  sad: '#6B8E9F', angry: '#E85D5D', anxious: '#C97B84', worried: '#B8A9C9', 
  frustrated: '#D4A574', lonely: '#A394B8', overwhelmed: '#9B7EBD', confused: '#B4A5C9', 
  irritated: '#E8A87C', disappointed: '#BC8F8F', vulnerable: '#D5B4B4',
  jealous: '#9ACD32', ashamed: '#CD853F', guilty: '#DEB887', scared: '#DA70D6', hurt: '#DB7093',
  // Nøytrale - grå/beige toner
  tired: '#A9A9A9', restless: '#C4B39A', unfocused: '#C0C0C0', 
  drained: '#B0B0B0', sensitive: '#D4C4B0', reflective: '#A8BDB9', numb: '#808080', bored: '#BDB76B',
};

// Get reflection based on feelings (with randomness for variety)
// Now uses the large multilingual dataset from reflectionData.ts
// Returns multiple paragraphs for richer, longer reflections
const getReflectionForFeelings = (feelings: string[], lang: string): string => {
  const responses = getReflectionResponses(lang);
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  
  // Get 2-3 different reflections and combine them
  const reflections: string[] = [];
  for (let i = 0; i < 3; i++) {
    const seed = today + feelingKey + i.toString() + Math.random().toString();
    let hash = 0;
    for (let j = 0; j < seed.length; j++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(j);
      hash = hash & hash;
    }
    const index = Math.abs(hash) % responses.length;
    const reflection = responses[index];
    // Avoid duplicates
    if (!reflections.includes(reflection)) {
      reflections.push(reflection);
    }
  }
  
  // Add a personalized closing based on feelings
  const hasPositive = feelings.some(f => 
    ['happy', 'grateful', 'hopeful', 'calm', 'content', 'excited', 'proud', 'loved', 'relieved', 'peaceful', 'inspired', 'confident'].includes(f)
  );
  const hasChallenging = feelings.some(f => 
    ['sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable'].includes(f)
  );
  
  let closing = '';
  if (lang === 'no' || lang === 'nb' || lang === 'nn') {
    if (hasPositive && !hasChallenging) {
      closing = '\n\nDet er fint å se at du har positive følelser i dag. Hold fast ved dem og la dem gi deg styrke videre.';
    } else if (hasChallenging && !hasPositive) {
      closing = '\n\nDet er helt normalt å ha utfordrende følelser. Husk at dette er midlertidig, og at du fortjener omsorg og forståelse - både fra andre og fra deg selv.';
    } else if (hasPositive && hasChallenging) {
      closing = '\n\nDu opplever en blanding av følelser, og det er helt menneskelig. La de positive følelsene gi deg styrke, mens du anerkjenner de utfordrende uten å dømme dem.';
    } else {
      closing = '\n\nTa med deg denne refleksjonen videre i dagen, og vær snill mot deg selv.';
    }
  } else {
    if (hasPositive && !hasChallenging) {
      closing = '\n\nIt\'s wonderful to see you experiencing positive emotions today. Hold onto them and let them give you strength.';
    } else if (hasChallenging && !hasPositive) {
      closing = '\n\nIt\'s completely normal to have challenging feelings. Remember this is temporary, and you deserve care and understanding - from others and from yourself.';
    } else if (hasPositive && hasChallenging) {
      closing = '\n\nYou\'re experiencing a mix of emotions, and that\'s completely human. Let the positive feelings give you strength while acknowledging the challenging ones without judgment.';
    } else {
      closing = '\n\nCarry this reflection with you through the day, and be kind to yourself.';
    }
  }
  
  return reflections.join('\n\n') + closing;
};

// Get exercise based on feelings
// Now uses the large multilingual dataset from reflectionData.ts
const getExerciseForFeelings = (feelings: string[], lang: string): ReflectionExercise => {
  const allExercises = getReflectionExercises(lang);
  const hasChallengingFeelings = feelings.some(f => 
    ['sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable', 'tired', 'drained'].includes(f)
  );
  
  // Filter exercises based on mood - prefer calming exercises for challenging emotions
  let suitableExercises = allExercises;
  if (hasChallengingFeelings) {
    // Prioritize calming exercises: breathing, grounding, emotional categories
    const calmingCategories = ['pust', 'breathing', 'atmung', 'respiration', 'respiración', 'andning', 'vejrtrækning', 
                               'grounding', 'erdung', 'ancrage', 'anclaje', 'jordning',
                               'emosjonell', 'emotional', 'émotionnel', 'emocional', 'emotionell', 'emotionel'];
    const calmingExercises = allExercises.filter(ex => 
      calmingCategories.some(cat => ex.category?.toLowerCase().includes(cat))
    );
    if (calmingExercises.length > 0) {
      suitableExercises = calmingExercises;
    }
  }
  
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  const seed = today + feelingKey + 'exercise' + Math.random().toString();
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  const index = Math.abs(hash) % suitableExercises.length;
  return suitableExercises[index];
};

export default function SessionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useLocalAuth();
  const { language } = useLanguage();

  const [step, setStep] = useState(1);
  const [moodRating, setMoodRating] = useState<number>(5); // 1-10 scale
  const [moodHistory, setMoodHistory] = useState<{ date: string; rating: number }[]>([]);
  const [howAreYou, setHowAreYou] = useState('');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [thoughts, setThoughts] = useState('');
  const [bodySensations, setBodySensations] = useState('');
  const [whyFeelThisWay, setWhyFeelThisWay] = useState('');
  const [gratitude, setGratitude] = useState(''); // Ny: takknemlighet
  const [reflection, setReflection] = useState('');
  const [aiReflection, setAiReflection] = useState<{
    validation: string;
    support: string;
    exerciseTitle: string;
    exerciseDescription: string;
  } | null>(null); // AI-generert strukturert oppsummering
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [exercise, setExercise] = useState<ReflectionExercise | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

  const totalSteps = 7; // 6 spørsmål + 1 oppsummering
  const screenWidth = Dimensions.get('window').width;

  // Load mood history on mount
  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    const history = await LocalStorage.getMoodHistoryForChart();
    setMoodHistory(history);
  };

  // Generate AI reflection based on user's input
  const generateAiReflection = async () => {
    setIsLoadingAi(true);
    try {
      const feelingsText = selectedFeelings.map(f => t(f) || f).join(', ');
      
      // Check for crisis keywords
      const crisisKeywords = ['dø', 'død', 'selvmord', 'ta livet', 'ende det', 'gi opp', 'ikke orke', 'die', 'suicide', 'kill myself', 'end it', 'give up', 'sterben', 'suizid', 'mourir', 'morir', 'morire'];
      const allText = `${thoughts} ${bodySensations} ${whyFeelThisWay}`.toLowerCase();
      const isCrisis = crisisKeywords.some(keyword => allText.includes(keyword));
      
      // Crisis helpline info by language
      const crisisInfo: Record<string, string> = {
        'no': '\\n\\nVIKTIG: Hvis du har tanker om å skade deg selv, vennligst kontakt Mental Helse Hjelpetelefonen: 116 123 (døgnåpen).',
        'en': '\\n\\nIMPORTANT: If you have thoughts of harming yourself, please contact a crisis helpline in your area.',
        'de': '\\n\\nWICHTIG: Wenn du Gedanken hast, dir selbst zu schaden, kontaktiere bitte die Telefonseelsorge: 0800 111 0 111.',
        'fr': '\\n\\nIMPORTANT: Si tu as des pensées de te faire du mal, contacte SOS Amitié: 09 72 39 40 50.',
        'es': '\\n\\nIMPORTANTE: Si tienes pensamientos de hacerte daño, contacta el Teléfono de la Esperanza: 717 003 717.',
        'sv': '\\n\\nVIKTIGT: Om du har tankar på att skada dig själv, kontakta Mind Självmordslinjen: 90101.',
        'da': '\\n\\nVIGTIGT: Hvis du har tanker om at skade dig selv, kontakt Livslinien: 70 201 201.',
        'it': '\\n\\nIMPORTANTE: Se hai pensieri di farti del male, contatta Telefono Amico: 02 2327 2327.',
        'nl': '\\n\\nBELANGRIJK: Als je gedachten hebt om jezelf pijn te doen, neem contact op met 113 Zelfmoordpreventie: 0900-0113.',
        'pl': '\\n\\nWAŻNE: Jeśli masz myśli o skrzywdzeniu siebie, skontaktuj się z Telefonem Zaufania: 116 123.',
        'fi': '\\n\\nTÄRKEÄÄ: Jos sinulla on ajatuksia vahingoittaa itseäsi, ota yhteyttä kriisipuhelimeen: 09 2525 0111.',
        'ru': '\\n\\nВАЖНО: Если у тебя есть мысли о причинении себе вреда, позвони на линию доверия: 8-800-2000-122.',
        'ar': '\\n\\nمهم: إذا كانت لديك أفكار بإيذاء نفسك، يرجى الاتصال بخط مساعدة الأزمات في منطقتك.',
      };
      
      // Language-specific prompts for AI summary
      const prompts: Record<string, string> = {
        'no': `Du er en varm, støttende mental helse-veileder. En bruker har nettopp fullført sin daglige refleksjon. Her er det de delte:

Humør: ${moodRating}/10
Følelser: ${feelingsText}
Tanker: ${thoughts}
${bodySensations ? `Kroppslige fornemmelser: ${bodySensations}` : ''}
${whyFeelThisWay ? `Hvorfor de føler det slik: ${whyFeelThisWay}` : ''}
${gratitude ? `Takknemlig for: ${gratitude}` : ''}

VIKTIGE REGLER:
- ALDRI bruk ord som: sykdom, symptomer, diagnose, behandling, terapi, medisin, lidelse, forstyrrelse
- Fokuser på følelser, opplevelser og hverdagslige mestringsstrategier
- Vær varm og støttende, ikke klinisk
${isCrisis ? '- VIKTIG: Brukeren har nevnt noe bekymringsfullt. Inkluder hjelpetelefon-info i support-feltet.' : ''}

Svar i JSON-format med følgende struktur:
{
  "validation": "2-3 setninger som bekrefter og validerer følelsene deres på en varm måte.",
  "support": "2-3 setninger med støttende tanker basert på det de har delt.${isCrisis ? crisisInfo['no'] : ''}",
  "exerciseTitle": "Kort tittel på øvelsen (3-5 ord)",
  "exerciseDescription": "Beskrivelse av én enkel øvelse de kan gjøre akkurat nå (2-5 minutter)."
}

Returner KUN gyldig JSON, ingen annen tekst.`,

        'de': `Du bist ein warmherziger, unterstützender Mental-Health-Begleiter. Ein Benutzer hat gerade seine tägliche Reflexion abgeschlossen. Hier ist, was er geteilt hat:

Stimmung: ${moodRating}/10
Gefühle: ${feelingsText}
Gedanken: ${thoughts}
${bodySensations ? `Körperempfindungen: ${bodySensations}` : ''}
${whyFeelThisWay ? `Warum sie sich so fühlen: ${whyFeelThisWay}` : ''}
${gratitude ? `Dankbar für: ${gratitude}` : ''}

WICHTIGE REGELN:
- Verwende NIEMALS Wörter wie: Krankheit, Symptome, Diagnose, Behandlung, Therapie, Medizin, Störung
- Konzentriere dich auf Gefühle, Erfahrungen und alltägliche Bewältigungsstrategien
- Sei warm und unterstützend, nicht klinisch
${isCrisis ? '- WICHTIG: Der Benutzer hat etwas Besorgniserregendes erwähnt. Füge Krisenhotline-Info im support-Feld hinzu.' : ''}

Antworte im JSON-Format:
{
  "validation": "2-3 Sätze, die ihre Gefühle warm bestätigen.",
  "support": "2-3 Sätze mit unterstützenden Gedanken.${isCrisis ? crisisInfo['de'] : ''}",
  "exerciseTitle": "Kurzer Übungstitel (3-5 Wörter)",
  "exerciseDescription": "Beschreibung einer einfachen Übung für jetzt (2-5 Minuten)."
}

Gib NUR gültiges JSON zurück.`,

        'fr': `Tu es un guide de santé mentale chaleureux et bienveillant. Un utilisateur vient de terminer sa réflexion quotidienne. Voici ce qu'il a partagé:

Humeur: ${moodRating}/10
Sentiments: ${feelingsText}
Pensées: ${thoughts}
${bodySensations ? `Sensations corporelles: ${bodySensations}` : ''}
${whyFeelThisWay ? `Pourquoi il se sent ainsi: ${whyFeelThisWay}` : ''}
${gratitude ? `Reconnaissant pour: ${gratitude}` : ''}

RÈGLES IMPORTANTES:
- N'utilise JAMAIS de mots comme: maladie, symptômes, diagnostic, traitement, thérapie, médicament, trouble
- Concentre-toi sur les sentiments, les expériences et les stratégies d'adaptation quotidiennes
- Sois chaleureux et bienveillant, pas clinique
${isCrisis ? "- IMPORTANT: L'utilisateur a mentionné quelque chose d'inquiétant. Inclus les infos de ligne de crise dans le champ support." : ''}

Réponds au format JSON:
{
  "validation": "2-3 phrases validant chaleureusement ses sentiments.",
  "support": "2-3 phrases de soutien basées sur ce qu'il a partagé.${isCrisis ? crisisInfo['fr'] : ''}",
  "exerciseTitle": "Titre court de l'exercice (3-5 mots)",
  "exerciseDescription": "Description d'un exercice simple à faire maintenant (2-5 minutes)."
}

Retourne UNIQUEMENT du JSON valide.`,

        'es': `Eres un guía de salud mental cálido y comprensivo. Un usuario acaba de completar su reflexión diaria. Esto es lo que compartió:

Estado de ánimo: ${moodRating}/10
Sentimientos: ${feelingsText}
Pensamientos: ${thoughts}
${bodySensations ? `Sensaciones corporales: ${bodySensations}` : ''}
${whyFeelThisWay ? `Por qué se siente así: ${whyFeelThisWay}` : ''}
${gratitude ? `Agradecido por: ${gratitude}` : ''}

REGLAS IMPORTANTES:
- NUNCA uses palabras como: enfermedad, síntomas, diagnóstico, tratamiento, terapia, medicamento, trastorno
- Concéntrate en sentimientos, experiencias y estrategias de afrontamiento cotidianas
- Sé cálido y comprensivo, no clínico
${isCrisis ? '- IMPORTANTE: El usuario mencionó algo preocupante. Incluye info de línea de crisis en el campo support.' : ''}

Responde en formato JSON:
{
  "validation": "2-3 oraciones validando cálidamente sus sentimientos.",
  "support": "2-3 oraciones de apoyo basadas en lo que compartió.${isCrisis ? crisisInfo['es'] : ''}",
  "exerciseTitle": "Título corto del ejercicio (3-5 palabras)",
  "exerciseDescription": "Descripción de un ejercicio simple para hacer ahora (2-5 minutos)."
}

Devuelve SOLO JSON válido.`,

        'it': `Sei una guida di salute mentale calorosa e comprensiva. Un utente ha appena completato la sua riflessione quotidiana. Ecco cosa ha condiviso:

Umore: ${moodRating}/10
Sentimenti: ${feelingsText}
Pensieri: ${thoughts}
${bodySensations ? `Sensazioni corporee: ${bodySensations}` : ''}
${whyFeelThisWay ? `Perché si sente così: ${whyFeelThisWay}` : ''}
${gratitude ? `Grato per: ${gratitude}` : ''}

REGOLE IMPORTANTI:
- NON usare MAI parole come: malattia, sintomi, diagnosi, trattamento, terapia, farmaco, disturbo
- Concentrati su sentimenti, esperienze e strategie di coping quotidiane
- Sii caloroso e comprensivo, non clinico
${isCrisis ? "- IMPORTANTE: L'utente ha menzionato qualcosa di preoccupante. Includi info linea di crisi nel campo support." : ''}

Rispondi in formato JSON:
{
  "validation": "2-3 frasi che convalidano calorosamente i suoi sentimenti.",
  "support": "2-3 frasi di supporto basate su ciò che ha condiviso.${isCrisis ? crisisInfo['it'] : ''}",
  "exerciseTitle": "Titolo breve dell'esercizio (3-5 parole)",
  "exerciseDescription": "Descrizione di un esercizio semplice da fare ora (2-5 minuti)."
}

Restituisci SOLO JSON valido.`,

        'ru': `Ты тёплый, поддерживающий наставник по ментальному здоровью. Пользователь только что завершил ежедневную рефлексию. Вот чем он поделился:

Настроение: ${moodRating}/10
Чувства: ${feelingsText}
Мысли: ${thoughts}
${bodySensations ? `Телесные ощущения: ${bodySensations}` : ''}
${whyFeelThisWay ? `Почему он так себя чувствует: ${whyFeelThisWay}` : ''}
${gratitude ? `Благодарен за: ${gratitude}` : ''}

ВАЖНЫЕ ПРАВИЛА:
- НИКОГДА не используй слова: болезнь, симптомы, диагноз, лечение, терапия, лекарство, расстройство
- Сосредоточься на чувствах, опыте и повседневных стратегиях преодоления
- Будь тёплым и поддерживающим, не клиническим
${isCrisis ? '- ВАЖНО: Пользователь упомянул что-то тревожное. Включи инфо линии кризиса в поле support.' : ''}

Ответь в формате JSON:
{
  "validation": "2-3 предложения, тепло подтверждающие его чувства.",
  "support": "2-3 предложения поддержки на основе того, чем он поделился.${isCrisis ? crisisInfo['ru'] : ''}",
  "exerciseTitle": "Короткое название упражнения (3-5 слов)",
  "exerciseDescription": "Описание простого упражнения на сейчас (2-5 минут)."
}

Верни ТОЛЬКО валидный JSON.`,

        'ar': `أنت مرشد صحة نفسية دافئ وداعم. أكمل المستخدم للتو تأمله اليومي. إليك ما شاركه:

المزاج: ${moodRating}/10
المشاعر: ${feelingsText}
الأفكار: ${thoughts}
${bodySensations ? `الأحاسيس الجسدية: ${bodySensations}` : ''}
${whyFeelThisWay ? `لماذا يشعر بهذه الطريقة: ${whyFeelThisWay}` : ''}
${gratitude ? `ممتن لـ: ${gratitude}` : ''}

أجب بتنسيق JSON:
{
  "validation": "2-3 جمل تؤكد مشاعره بدفء.",
  "support": "2-3 جمل داعمة بناءً على ما شاركه.",
  "exerciseTitle": "عنوان قصير للتمرين (3-5 كلمات)",
  "exerciseDescription": "وصف تمرين بسيط للقيام به الآن (2-5 دقائق)."
}

أعد JSON صالح فقط.`,

        'pl': `Jesteś ciepłym, wspierającym przewodnikiem zdrowia psychicznego. Użytkownik właśnie zakończył codzienną refleksję. Oto co udostępnił:

Nastrój: ${moodRating}/10
Uczucia: ${feelingsText}
Myśli: ${thoughts}
${bodySensations ? `Odczucia cielesne: ${bodySensations}` : ''}
${whyFeelThisWay ? `Dlaczego tak się czuje: ${whyFeelThisWay}` : ''}
${gratitude ? `Wdzięczny za: ${gratitude}` : ''}

Odpowiedz w formacie JSON:
{
  "validation": "2-3 zdania ciepło potwierdzające jego uczucia.",
  "support": "2-3 zdania wsparcia na podstawie tego, co udostępnił.",
  "exerciseTitle": "Krótki tytuł ćwiczenia (3-5 słów)",
  "exerciseDescription": "Opis prostego ćwiczenia do wykonania teraz (2-5 minut)."
}

Zwróć TYLKO prawidłowy JSON.`,

        'sv': `Du är en varm, stödjande mental hälsa-guide. En användare har just avslutat sin dagliga reflektion. Här är vad de delade:

Humör: ${moodRating}/10
Känslor: ${feelingsText}
Tankar: ${thoughts}
${bodySensations ? `Kroppsliga förnimmelser: ${bodySensations}` : ''}
${whyFeelThisWay ? `Varför de känner så: ${whyFeelThisWay}` : ''}
${gratitude ? `Tacksam för: ${gratitude}` : ''}

Svara i JSON-format:
{
  "validation": "2-3 meningar som varmt bekräftar deras känslor.",
  "support": "2-3 meningar med stöd baserat på vad de delat.",
  "exerciseTitle": "Kort övningstitel (3-5 ord)",
  "exerciseDescription": "Beskrivning av en enkel övning att göra nu (2-5 minuter)."
}

Returnera ENDAST giltig JSON.`,

        'da': `Du er en varm, støttende mental sundhedsguide. En bruger har lige afsluttet sin daglige refleksion. Her er hvad de delte:

Humør: ${moodRating}/10
Følelser: ${feelingsText}
Tanker: ${thoughts}
${bodySensations ? `Kropslige fornemmelser: ${bodySensations}` : ''}
${whyFeelThisWay ? `Hvorfor de føler sådan: ${whyFeelThisWay}` : ''}
${gratitude ? `Taknemmelig for: ${gratitude}` : ''}

Svar i JSON-format:
{
  "validation": "2-3 sætninger der varmt bekræfter deres følelser.",
  "support": "2-3 sætninger med støtte baseret på hvad de delte.",
  "exerciseTitle": "Kort øvelsestitel (3-5 ord)",
  "exerciseDescription": "Beskrivelse af en enkel øvelse at lave nu (2-5 minutter)."
}

Returner KUN gyldig JSON.`,

        'fi': `Olet lämmin, tukeva mielenterveyden opas. Käyttäjä on juuri suorittanut päivittäisen pohdintansa. Tässä mitä hän jakoi:

Mieliala: ${moodRating}/10
Tunteet: ${feelingsText}
Ajatukset: ${thoughts}
${bodySensations ? `Keholliset tuntemukset: ${bodySensations}` : ''}
${whyFeelThisWay ? `Miksi hän tuntee näin: ${whyFeelThisWay}` : ''}
${gratitude ? `Kiitollinen: ${gratitude}` : ''}

Vastaa JSON-muodossa:
{
  "validation": "2-3 lausetta, jotka lämpimästi vahvistavat hänen tunteensa.",
  "support": "2-3 lausetta tukea perustuen siihen mitä hän jakoi.",
  "exerciseTitle": "Lyhyt harjoituksen otsikko (3-5 sanaa)",
  "exerciseDescription": "Kuvaus yksinkertaisesta harjoituksesta tehtäväksi nyt (2-5 minuuttia)."
}

Palauta VAIN kelvollinen JSON.`,

        'nl': `Je bent een warme, ondersteunende gids voor geestelijke gezondheid. Een gebruiker heeft zojuist zijn dagelijkse reflectie voltooid. Dit is wat hij deelde:

Stemming: ${moodRating}/10
Gevoelens: ${feelingsText}
Gedachten: ${thoughts}
${bodySensations ? `Lichamelijke gewaarwordingen: ${bodySensations}` : ''}
${whyFeelThisWay ? `Waarom hij zich zo voelt: ${whyFeelThisWay}` : ''}
${gratitude ? `Dankbaar voor: ${gratitude}` : ''}

Antwoord in JSON-formaat:
{
  "validation": "2-3 zinnen die warm zijn gevoelens bevestigen.",
  "support": "2-3 zinnen ondersteuning gebaseerd op wat hij deelde.",
  "exerciseTitle": "Korte oefeningstitel (3-5 woorden)",
  "exerciseDescription": "Beschrijving van een eenvoudige oefening om nu te doen (2-5 minuten)."
}

Geef ALLEEN geldige JSON terug.`
      };

      // Default to English if language not found
      const summaryPrompt = prompts[language] || `You are a warm, supportive mental health guide. A user just completed their daily reflection. Here's what they shared:

Mood: ${moodRating}/10
Feelings: ${feelingsText}
Thoughts: ${thoughts}
${bodySensations ? `Body sensations: ${bodySensations}` : ''}
${whyFeelThisWay ? `Why they feel this way: ${whyFeelThisWay}` : ''}
${gratitude ? `Grateful for: ${gratitude}` : ''}

IMPORTANT RULES:
- NEVER use words like: disease, symptoms, diagnosis, treatment, therapy, medication, disorder
- Focus on feelings, experiences and everyday coping strategies
- Be warm and supportive, not clinical
${isCrisis ? '- IMPORTANT: The user mentioned something concerning. Include crisis helpline info in the support field.' : ''}

Respond in JSON format with the following structure:
{
  "validation": "2-3 sentences validating their feelings in a warm way.",
  "support": "2-3 sentences with supportive thoughts based on what they shared.${isCrisis ? crisisInfo['en'] : ''}",
  "exerciseTitle": "Short title for the exercise (3-5 words)",
  "exerciseDescription": "Description of one simple exercise they can do right now (2-5 minutes)."
}

Return ONLY valid JSON, no other text.`;

      const response = await fetch(`${BACKEND_URL}/api/chat/anonymous`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: summaryPrompt,
          language: language,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        try {
          // Parse the JSON response from AI
          const parsed = JSON.parse(data.response);
          setAiReflection(parsed);
        } catch (parseError) {
          // If parsing fails, try to extract JSON from the response
          const jsonMatch = data.response.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              const parsed = JSON.parse(jsonMatch[0]);
              setAiReflection(parsed);
            } catch {
              console.log('Failed to parse AI response as JSON');
              setAiReflection(null);
            }
          } else {
            console.log('No JSON found in AI response');
            setAiReflection(null);
          }
        }
      }
    } catch (error) {
      console.log('Failed to generate AI reflection:', error);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const toggleFeeling = (feeling: string) => {
    setSelectedFeelings((prev) =>
      prev.includes(feeling)
        ? prev.filter((f) => f !== feeling)
        : [...prev, feeling]
    );
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return moodRating >= 1 && moodRating <= 10; // Mood rating is always valid
      case 2:
        return selectedFeelings.length > 0;
      case 3:
        return thoughts.trim().length > 0;
      case 4:
        return true; // Kropp - valgfritt
      case 5:
        return true; // Hvorfor - valgfritt
      case 6:
        return true; // Takknemlighet - valgfritt
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (step < 6) {
      setStep(step + 1);
    } else if (step === 6) {
      // Generate local reflection and exercise based on language
      const newReflection = getReflectionForFeelings(selectedFeelings, language);
      const newExercise = getExerciseForFeelings(selectedFeelings, language);
      setReflection(newReflection);
      setExercise(newExercise);
      
      // Generate AI reflection
      generateAiReflection();
      
      // Reload mood history to include any recent entries before showing chart
      loadMoodHistory();
      
      setStep(7);
    }
    // Step 7 shows the Save button directly, no need for handleNext
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save mood rating to history
      const moodEntry: LocalStorage.MoodEntry = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        rating: moodRating,
        createdAt: new Date().toISOString(),
      };
      await LocalStorage.saveMoodEntry(moodEntry);

      // Create daily reflection entry (separate from diary)
      const reflectionEntry: LocalStorage.DailyReflection = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        category: 'daily',
        gratitude: gratitude.trim() || undefined,
        responses: {
          moodRating: moodRating.toString(),
          howAreYou,
          feelings: selectedFeelings.join(', '),
          thoughts,
          bodySensations: bodySensations.trim() || '',
          whyFeelThisWay: whyFeelThisWay.trim() || '',
        },
        createdAt: new Date().toISOString(),
        aiSummary: aiReflection || undefined,
      };

      await LocalStorage.saveDailyReflection(reflectionEntry);

      // Reset form and navigate to home
      resetForm();
      
      // Use setTimeout to ensure state updates complete before navigation
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 100);
    } catch (e) {
      console.log('Failed to save entry:', e);
      Alert.alert(t('commonError'), t('sessionSaveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setMoodRating(5);
    setHowAreYou('');
    setSelectedFeelings([]);
    setThoughts('');
    setBodySensations('');
    setWhyFeelThisWay('');
    setGratitude('');
    setTodayHighlight('');
    setReflection('');
    setExercise(null);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('sessionMoodQuestion')}</Text>
            <Text style={styles.stepSubtext}>{t('sessionMoodScale')}</Text>
            
            {/* Mood Rating Display */}
            <View style={styles.moodDisplayContainer}>
              <Text style={styles.moodRatingNumber}>{moodRating}</Text>
              <Text style={styles.moodEmoji}>
                {moodRating <= 2 ? '😢' : 
                 moodRating <= 4 ? '😔' : 
                 moodRating <= 6 ? '😐' : 
                 moodRating <= 8 ? '🙂' : '😊'}
              </Text>
            </View>
            
            {/* Rating Buttons */}
            <View style={styles.ratingButtonsContainer}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.ratingButton,
                    moodRating === num && styles.ratingButtonSelected,
                    num <= 2 && styles.ratingButtonLow,
                    num >= 3 && num <= 4 && styles.ratingButtonMedLow,
                    num >= 5 && num <= 6 && styles.ratingButtonMed,
                    num >= 7 && num <= 8 && styles.ratingButtonMedHigh,
                    num >= 9 && styles.ratingButtonHigh,
                  ]}
                  onPress={() => setMoodRating(num)}
                >
                  <Text style={[
                    styles.ratingButtonText,
                    moodRating === num && styles.ratingButtonTextSelected
                  ]}>
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Mood Description */}
            <View style={styles.moodDescriptionContainer}>
              <Text style={styles.moodDescription}>
                {moodRating <= 2 ? t('sessionMoodDesc1') : 
                 moodRating <= 4 ? t('sessionMoodDesc2') : 
                 moodRating <= 6 ? t('sessionMoodDesc3') : 
                 moodRating <= 8 ? t('sessionMoodDesc4') : 
                 t('sessionMoodDesc5')}
              </Text>
            </View>
          </View>
        );
      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatDidYouFeel') || 'Hva føler du?'}</Text>
            <Text style={styles.stepSubtext}>{t('selectAllThatApply') || 'Velg alle som passer'}</Text>
            <ScrollView style={styles.feelingsScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.feelingsGrid}>
                {FEELINGS.map((feeling) => (
                  <TouchableOpacity
                    key={feeling}
                    style={[
                      styles.feelingChip,
                      selectedFeelings.includes(feeling) && {
                        backgroundColor: FEELING_COLORS[feeling],
                        borderColor: FEELING_COLORS[feeling],
                      },
                    ]}
                    onPress={() => toggleFeeling(feeling)}
                  >
                    <Text
                      style={[
                        styles.feelingText,
                        selectedFeelings.includes(feeling) && styles.feelingTextSelected,
                      ]}
                    >
                      {t(feeling) || feeling}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );
      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatThoughts') || 'Hvilke tanker har du?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whatThoughtsPlaceholder') || 'Beskriv tankene som går gjennom hodet ditt...'}
              placeholderTextColor={colors.text.tertiary}
              value={thoughts}
              onChangeText={setThoughts}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        );
      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('bodyFeeling') || 'Hvordan kjennes kroppen din?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('bodyFeelingPlaceholder') || 'F.eks. spent i skuldrene, sommerfugler i magen...'}
              placeholderTextColor={colors.text.tertiary}
              value={bodySensations}
              onChangeText={setBodySensations}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        );
      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whyDoYouFeelThisWay') || 'Hvorfor tror du at du føler det slik?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whyDoYouFeelPlaceholder') || 'Reflekter over hva som kan ha utløst disse følelsene...'}
              placeholderTextColor={colors.text.tertiary}
              value={whyFeelThisWay}
              onChangeText={setWhyFeelThisWay}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        );
      case 6:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('sessionGratitudeQuestion')}</Text>
            <Text style={styles.stepSubtext}>{t('sessionGratitudeSubtext')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('sessionGratitudePlaceholder')}
              placeholderTextColor={colors.text.tertiary}
              value={gratitude}
              onChangeText={setGratitude}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        );
      case 7:
        return (
          <ScrollView style={styles.reflectionScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.stepContent}>
              {/* AI-generert personlig refleksjon */}
              <View style={styles.aiReflectionHeader}>
                <Ionicons name="sparkles" size={32} color={colors.accent.primary} />
                <Text style={styles.aiReflectionTitle}>
                  {t('sessionYourSummary')}
                </Text>
              </View>
              
              {isLoadingAi ? (
                <View style={styles.aiReflectionMainCard}>
                  <View style={styles.aiLoadingContainerLarge}>
                    <Ionicons name="sparkles" size={40} color={colors.accent.primary} />
                    <Text style={styles.aiLoadingTextLarge}>
                      {t('sessionMindaryReading')}
                    </Text>
                    <Text style={styles.aiLoadingSubtext}>
                      {t('sessionCreatingFeedback')}
                    </Text>
                  </View>
                </View>
              ) : aiReflection ? (
                <>
                  {/* Validering og støtte kort */}
                  <View style={styles.summaryValidationCard}>
                    <View style={styles.summaryCardHeader}>
                      <Ionicons name="heart" size={20} color="#E57373" />
                      <Text style={styles.summaryCardTitle}>
                        {t('sessionForYou')}
                      </Text>
                    </View>
                    <Text style={styles.summaryCardText}>{aiReflection.validation}</Text>
                    <Text style={[styles.summaryCardText, { marginTop: 12 }]}>{aiReflection.support}</Text>
                  </View>
                  
                  {/* Øvelse kort */}
                  <View style={styles.summaryExerciseCard}>
                    <View style={styles.summaryCardHeader}>
                      <Ionicons name="fitness" size={20} color={colors.accent.primary} />
                      <Text style={styles.summaryCardTitle}>
                        {t('sessionTryExercise')}
                      </Text>
                    </View>
                    <Text style={styles.exerciseTitleText}>{aiReflection.exerciseTitle}</Text>
                    <Text style={styles.summaryCardText}>{aiReflection.exerciseDescription}</Text>
                  </View>
                </>
              ) : (
                <View style={styles.aiReflectionMainCard}>
                  <View style={styles.aiErrorContainer}>
                    <Ionicons name="cloud-offline-outline" size={40} color={colors.text.tertiary} />
                    <Text style={styles.aiErrorText}>
                      {t('sessionCouldNotGenerate')}
                    </Text>
                    <TouchableOpacity 
                      style={styles.retryButtonLarge}
                      onPress={generateAiReflection}
                    >
                      <Ionicons name="refresh" size={20} color="#fff" />
                      <Text style={styles.retryButtonLargeText}>
                        {t('sessionTryAgain')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.progress}>
            <Text style={styles.progressText}>
              {t('sessionStep')} {step} {t('of')} {totalSteps}
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]}
              />
            </View>
          </View>
          <View style={styles.placeholder} />
        </View>

        {renderStep()}

        <View style={styles.footer}>
          {step < 7 ? (
            <>
              {(step === 4 || step === 5 || step === 6) && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={handleNext}
                >
                  <Text style={styles.skipButtonText}>{t('sessionSkip')}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.nextButton,
                  !canProceed() && styles.nextButtonDisabled,
                ]}
                onPress={handleNext}
                disabled={!canProceed()}
              >
                <Text style={styles.nextButtonText}>{t('sessionNext')}</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.saveButton, isSaving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>
                {isSaving ? t('sessionSaving') : t('sessionSaveReflection')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    backgroundColor: colors.background.card,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progress: {
    flex: 1,
    alignItems: 'center',
  },
  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  progressBar: {
    width: '80%',
    height: 4,
    backgroundColor: colors.ui.divider,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 2,
  },
  placeholder: {
    width: 44,
  },
  stepContent: {
    flex: 1,
    padding: spacing.lg,
  },
  stepQuestion: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  stepSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  textArea: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
    minHeight: 150,
    textAlignVertical: 'top',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    ...shadows.sm,
  },
  feelingsScroll: {
    flex: 1,
  },
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  feelingChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: colors.ui.border,
    ...shadows.sm,
  },
  feelingText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium as any,
  },
  feelingTextSelected: {
    color: colors.text.primary,
    fontWeight: typography.weights.semibold as any,
  },
  reflectionScroll: {
    flex: 1,
  },
  reflectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
  },
  summaryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginRight: spacing.sm,
  },
  feelingDotsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  feelingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  summaryText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  reflectionCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent.primary,
    ...shadows.md,
  },
  reflectionText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  gratitudeCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB300',
    ...shadows.sm,
  },
  gratitudeText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  highlightCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    ...shadows.sm,
  },
  highlightText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  exerciseCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  exerciseTitleContainer: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  exerciseTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.accent.primary,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: 4,
  },
  durationText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  categoryBadge: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  categoryText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  exerciseText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  // Mood Rating Styles (Step 1)
  moodDisplayContainer: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  moodRatingNumber: {
    fontSize: 72,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
  },
  moodEmoji: {
    fontSize: 48,
    marginTop: spacing.sm,
  },
  ratingButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  ratingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: colors.ui.border,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  ratingButtonSelected: {
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  ratingButtonLow: {
    borderColor: '#E57373',
  },
  ratingButtonMedLow: {
    borderColor: '#FFB74D',
  },
  ratingButtonMed: {
    borderColor: '#FFD54F',
  },
  ratingButtonMedHigh: {
    borderColor: '#AED581',
  },
  ratingButtonHigh: {
    borderColor: '#81C784',
  },
  ratingButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.secondary,
  },
  ratingButtonTextSelected: {
    color: colors.text.primary,
    fontWeight: typography.weights.bold as any,
  },
  moodDescriptionContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    ...shadows.sm,
  },
  moodDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // Mood Summary Styles (Step 8)
  moodSectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
    textAlign: 'center',
  },
  moodSummaryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    ...shadows.sm,
  },
  moodSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  moodSummaryEmoji: {
    fontSize: 56,
    marginBottom: spacing.sm,
  },
  moodSummaryNumber: {
    fontSize: 48,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
    marginBottom: spacing.sm,
  },
  moodSummaryDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // Chart Styles
  chartContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  chartSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
  chartPlaceholder: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  chartPlaceholderText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background.card,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    gap: spacing.md,
  },
  skipButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  skipButtonText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium as any,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  // AI Reflection Styles
  aiReflectionCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent.primary,
  },
  aiLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  aiLoadingText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  aiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  aiLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.accent.primary,
  },
  aiReflectionText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    alignSelf: 'center',
  },
  retryButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium as any,
  },
  // New simplified AI reflection styles
  aiReflectionHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  aiReflectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
    textAlign: 'center',
  },
  aiReflectionMainCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    minHeight: 300,
    ...shadows.md,
  },
  aiLoadingContainerLarge: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  aiLoadingTextLarge: {
    fontSize: typography.sizes.lg,
    color: colors.text.primary,
    fontWeight: typography.weights.medium as any,
    textAlign: 'center',
  },
  aiLoadingSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  aiReflectionMainText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: 26,
  },
  aiErrorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  aiErrorText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  retryButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  retryButtonLargeText: {
    fontSize: typography.sizes.base,
    color: '#fff',
    fontWeight: typography.weights.semibold as any,
  },
  // New structured summary styles
  summaryValidationCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: '#E57373',
    ...shadows.sm,
  },
  summaryExerciseCard: {
    backgroundColor: '#F0F7F4',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent.primary,
    ...shadows.sm,
  },
  summaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  summaryCardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  summaryCardText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: 24,
  },
  exerciseTitleText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
    marginBottom: spacing.sm,
  },
});
