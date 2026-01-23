import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { 
  REFLECTION_RESPONSES, 
  REFLECTION_EXERCISES
} from '../../src/data/reflectionData';

// ==================== FORHÅNDSUTFYLTE REFLEKSJONER (100 stk) ====================
const REFLECTIONS_NO = [
  // Oppmuntring og støtte (20)
  "Det er modig av deg å ta deg tid til å reflektere over følelsene dine. Husk at alle følelser er gyldige.",
  "Du gjør en fantastisk jobb ved å være bevisst på dine egne tanker og følelser.",
  "Husk at det er helt normalt å ha blandede følelser. Du trenger ikke å ha alle svarene.",
  "Ta deg tid til å puste. Du håndterer mer enn du kanskje gir deg selv kreditt for.",
  "Dine følelser er verdifulle signaler. Takk for at du lytter til dem.",
  "Det tar mot å se innover. Du er sterkere enn du tror.",
  "Hvert øyeblikk av selvrefleksjon er et skritt mot bedre selvforståelse.",
  "Du fortjener å føle deg hørt - også av deg selv.",
  "Det er ok å ikke være ok. Det viktigste er at du er ærlig med deg selv.",
  "Din reise mot selvforståelse er verdifull. Fortsett å være nysgjerrig på deg selv.",
  "Følelser kommer og går som bølger. Du klarer å ri dem ut.",
  "Det er en styrke å anerkjenne hvordan du har det.",
  "Du er ikke alene med å føle dette. Mange har lignende opplevelser.",
  "Takk for at du deler dette med deg selv. Det er første skritt mot positiv endring.",
  "Husk at selvmedfølelse er like viktig som medfølelse for andre.",
  "Du har kommet deg gjennom vanskelige tider før, og du vil gjøre det igjen.",
  "Det er helt normalt å føle seg overveldet noen ganger.",
  "Din evne til å reflektere viser emosjonell intelligens.",
  "Vær tålmodig med deg selv. Vekst tar tid.",
  "Du gjør det beste du kan med det du har akkurat nå.",
  
  // Praktiske råd (20)
  "Prøv å ta tre dype åndedrag og kjenn etter hvordan kroppen din føles.",
  "Kanskje en kort spasertur kan hjelpe deg å sortere tankene?",
  "Vurder å skrive ned det som plager deg - det kan gi perspektiv.",
  "Husk å drikke vann og ta vare på de grunnleggende behovene dine.",
  "Noen ganger hjelper det å snakke med noen du stoler på.",
  "Prøv å fokusere på én ting om gangen i stedet for alt på en gang.",
  "Et varmt bad eller dusj kan hjelpe kroppen å slappe av.",
  "Musikk kan være en god måte å bearbeide følelser på.",
  "Vurder å ta en pause fra skjerm og sosiale medier.",
  "Å komme seg ut i naturen kan gi ro i sinnet.",
  "Prøv å legge deg til en fast tid for bedre søvnkvalitet.",
  "Enkle pusteøvelser kan gjøre stor forskjell i stressende øyeblikk.",
  "Husk at det er ok å si nei til ting som tapper deg for energi.",
  "Vurder å sette av tid til noe du liker å gjøre.",
  "Å hjelpe andre kan også hjelpe deg å føle deg bedre.",
  "Prøv å finne tre ting du er takknemlig for akkurat nå.",
  "Noen ganger trenger vi bare å akseptere at det er en vanskelig dag.",
  "Vurder å begrense koffein og sukker hvis du føler deg urolig.",
  "Å organisere omgivelsene dine kan gi en følelse av kontroll.",
  "Husk at perfeksjon ikke er målet - fremgang er.",
  
  // Bekreftelse og validering (20)
  "Det du føler er helt forståelig gitt situasjonen.",
  "Dine følelser gir mening. Ikke avvis dem.",
  "Det er menneskelig å føle seg slik du gjør nå.",
  "Du har lov til å ta plass med følelsene dine.",
  "Dine opplevelser og følelser er gyldige.",
  "Det er ok å trenge tid til å prosessere ting.",
  "Du trenger ikke å ha det bra hele tiden.",
  "Følelsene dine prøver å fortelle deg noe viktig.",
  "Det er modent av deg å anerkjenne disse følelsene.",
  "Ingen følelse varer evig - dette vil også passere.",
  "Du fortjener like mye omsorg som du gir til andre.",
  "Det er en styrke, ikke en svakhet, å kjenne på følelser.",
  "Dine reaksjoner er naturlige responser på det du opplever.",
  "Du gjør det riktige ved å være ærlig med deg selv.",
  "Det er ok å ikke vite hvorfor du føler som du gjør.",
  "Dine følelser er en del av det som gjør deg menneskelig.",
  "Du har lov til å prioritere din egen velvære.",
  "Det tar tid å hele, og det er helt ok.",
  "Dine grenser er gyldige og viktige.",
  "Du er verdt å lytte til.",
  
  // Perspektiv og innsikt (20)
  "Vanskelige følelser er ofte tegn på at noe er viktig for deg.",
  "Denne utfordringen kan være en mulighet for vekst.",
  "Husk at tanker ikke alltid er fakta.",
  "Det som føles overveldende nå, kan se annerledes ut i morgen.",
  "Dine følelser er informasjon, ikke instruksjoner.",
  "Noen ganger er det i de vanskelige periodene vi lærer mest om oss selv.",
  "Prøv å se på situasjonen fra et annet perspektiv.",
  "Det som føles permanent nå, er ofte midlertidig.",
  "Dine utfordringer definerer ikke hvem du er.",
  "Vekst skjer ofte utenfor komfortsonen.",
  "Det er i refleksjonen vi finner klarhet.",
  "Kanskje det som føles som et tilbakeslag faktisk er en omdirigering.",
  "Dine erfaringer, både gode og dårlige, former deg til den du er.",
  "Husk at alle har sine kamper, selv om de ikke alltid vises.",
  "Det tar mot å være sårbar, selv overfor deg selv.",
  "Noen ganger må vi føle smerten for å komme gjennom den.",
  "Dine følelser er en del av din visdom.",
  "Det som er vanskelig nå kan bli din styrke senere.",
  "Husk at du ser situasjonen med de øynene du har akkurat nå.",
  "Endring begynner med bevissthet, og du har tatt første skritt.",
  
  // Håp og motivasjon (20)
  "Hver dag er en ny mulighet til å begynne på nytt.",
  "Du har kraften i deg til å komme gjennom dette.",
  "Bedre dager kommer. Hold ut.",
  "Du er mer motstandsdyktig enn du tror.",
  "Små skritt fremover er fortsatt fremgang.",
  "Det finnes lys selv i de mørkeste stunder.",
  "Du har overlevd 100% av dine vanskelige dager så langt.",
  "Fremtiden er ikke skrevet ennå. Du kan påvirke den.",
  "Selv de minste positive endringene teller.",
  "Du er på vei mot noe bedre, selv om det ikke føles slik nå.",
  "Husk at etter regn kommer solskinn.",
  "Du har ressurser i deg som du kanskje ikke er klar over ennå.",
  "Hver utfordring du overvinner gjør deg sterkere.",
  "Det finnes alltid muligheter, selv når de er vanskelige å se.",
  "Du er ikke definert av dine verste øyeblikk.",
  "Håp er alltid tilgjengelig hvis du velger å se etter det.",
  "Du fortjener å være lykkelig.",
  "Dine drømmer er verdt å kjempe for.",
  "Det er aldri for sent å ta vare på deg selv.",
  "Du har alt du trenger for å begynne å bygge noe bedre.",
];

// ==================== AVSPENNINGSØVELSER (20 stk) ====================
const EXERCISES_NO = [
  {
    title: "4-7-8 Pusteøvelse",
    description: "Pust inn gjennom nesen i 4 sekunder. Hold pusten i 7 sekunder. Pust ut gjennom munnen i 8 sekunder. Gjenta 3-4 ganger. Denne teknikken aktiverer det parasympatiske nervesystemet og fremmer avslapning.",
    icon: "cloud-outline"
  },
  {
    title: "Kroppsskanning",
    description: "Lukk øynene og fokuser oppmerksomheten din fra tærne og oppover kroppen. Legg merke til spenninger og prøv å slappe av i hvert område. Bruk 5-10 minutter på denne øvelsen.",
    icon: "body-outline"
  },
  {
    title: "5-4-3-2-1 Grounding",
    description: "Nevn 5 ting du kan se, 4 du kan ta på, 3 du kan høre, 2 du kan lukte, og 1 du kan smake. Dette bringer deg tilbake til nåtiden og reduserer angst.",
    icon: "hand-left-outline"
  },
  {
    title: "Progressiv muskelavslapning",
    description: "Spenn musklene i føttene i 5 sekunder, så slapp av. Fortsett oppover kroppen: legger, lår, mage, hender, armer, skuldre, ansikt. Kjenn forskjellen mellom spent og avslappet.",
    icon: "fitness-outline"
  },
  {
    title: "Takknemlighetsøvelse",
    description: "Skriv ned eller tenk på tre ting du er takknemlig for akkurat nå. Det kan være små ting som en varm kopp te eller et smil fra noen. Fokuser på følelsen av takknemlighet.",
    icon: "heart-outline"
  },
  {
    title: "Mindful spasertur",
    description: "Ta en 10-minutters spasertur der du fokuserer på hvert skritt. Kjenn føttene mot bakken, luften mot huden, og lydene rundt deg. La tankene komme og gå uten å holde fast.",
    icon: "walk-outline"
  },
  {
    title: "Visualisering av trygt sted",
    description: "Lukk øynene og forestill deg et sted der du føler deg helt trygg og rolig. Det kan være en strand, en skog, eller et rom. Se detaljene, hør lydene, kjenn på følelsen av trygghet.",
    icon: "image-outline"
  },
  {
    title: "Boksepust",
    description: "Pust inn i 4 sekunder, hold i 4 sekunder, pust ut i 4 sekunder, hold i 4 sekunder. Gjenta 4-6 ganger. Forestill deg at du tegner en firkant med pusten din.",
    icon: "square-outline"
  },
  {
    title: "Selvmedfølelsespause",
    description: "Legg hånden på hjertet. Si til deg selv: 'Dette er vanskelig akkurat nå. Alle har det vanskelig noen ganger. Må jeg gi meg selv den omsorgen jeg trenger.'",
    icon: "heart-circle-outline"
  },
  {
    title: "Strekkeøvelser",
    description: "Stå oppreist og strekk armene over hodet. Bøy deg sakte til siden, hold i 15 sekunder på hver side. Rull skuldrene bakover 5 ganger. Drei hodet forsiktig fra side til side.",
    icon: "accessibility-outline"
  },
  {
    title: "Mindful te/kaffe",
    description: "Lag en kopp varm drikke. Fokuser på hele prosessen: lyden av vannet, duften, varmen fra koppen. Drikk sakte og vær helt til stede med hver slurk.",
    icon: "cafe-outline"
  },
  {
    title: "Journalskriving",
    description: "Skriv fritt i 5-10 minutter uten å stoppe. Ikke tenk på grammatikk eller mening. La tankene flyte ut på papiret. Dette hjelper med å bearbeide følelser.",
    icon: "create-outline"
  },
  {
    title: "Butterfly-hug",
    description: "Kryss armene over brystet så hendene hviler på skuldrene. Klapp vekselvis med hendene, sakte og rytmisk. Dette er en selvbetryggende teknikk som kan roe ned nervesystemet.",
    icon: "heart-half-outline"
  },
  {
    title: "Kald vann teknikk",
    description: "Hold kalde hender mot ansiktet eller håndleddene i 30 sekunder. Dette aktiverer dykkerrefleksen og kan raskt redusere hjertefrekvens og angst.",
    icon: "water-outline"
  },
  {
    title: "Positiv affirmering",
    description: "Velg en positiv setning som 'Jeg er trygg', 'Jeg klarer dette', eller 'Jeg er god nok'. Gjenta den stille for deg selv 10 ganger mens du puster rolig.",
    icon: "chatbubble-ellipses-outline"
  },
  {
    title: "Naturlyder",
    description: "Sett på lyder av regn, bølger, eller fugler i 5-10 minutter. Lukk øynene og la lydene fylle bevisstheten din. Fokuser bare på å lytte.",
    icon: "musical-notes-outline"
  },
  {
    title: "Smil-øvelse",
    description: "Prøv å smile forsiktig i 60 sekunder, selv om du ikke føler for det. Forskning viser at selve smilebevegelsen kan påvirke hjernen til å føle seg litt bedre.",
    icon: "happy-outline"
  },
  {
    title: "Telling bakover",
    description: "Tell sakte bakover fra 100 til 1. Fokuser helt på tallene. Hvis tankene vandrer, start fra det siste tallet du husker. Dette gir hjernen en pause fra bekymringer.",
    icon: "calculator-outline"
  },
  {
    title: "Håndmassasje",
    description: "Massér forsiktig den ene hånden med den andre. Press tommelen inn i håndflaten og jobb deg ut mot fingrene. Bytt hender etter 2 minutter.",
    icon: "hand-right-outline"
  },
  {
    title: "Magepust",
    description: "Legg hånden på magen. Pust inn så magen hever seg (ikke brystet). Pust ut sakte. Gjenta 10 ganger. Dyp magepust signaliserer til kroppen at det er trygt å slappe av.",
    icon: "resize-outline"
  },
];

// Expanded feelings list
// Følelser organisert etter kategorier for god psykisk helse
const FEELINGS = [
  // Positive følelser
  'happy', 'grateful', 'hopeful', 'calm', 'content', 'excited', 'proud', 'loved', 'relieved', 'peaceful',
  'inspired', 'curious', 'energized', 'connected', 'confident',
  // Utfordrende følelser (normale menneskelige følelser)
  'sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable',
  // Nøytrale/Kroppslige tilstander  
  'tired', 'restless', 'unfocused', 'drained', 'sensitive', 'reflective',
];

const FEELING_COLORS: Record<string, string> = {
  // Positive - varme og lyse farger
  happy: '#FFD93D', grateful: '#98D8AA', hopeful: '#F9C784', calm: '#7c9a92',
  content: '#88C9A1', excited: '#FFB347', proud: '#DDA0DD', loved: '#FFB6C1',
  relieved: '#98FB98', peaceful: '#B0E0E6', inspired: '#87CEEB', curious: '#DDA0DD',
  energized: '#FF6B6B', connected: '#FF8FAB', confident: '#4ECDC4',
  // Utfordrende - dempede farger
  sad: '#6B8E9F', worried: '#B8A9C9', frustrated: '#D4A574', lonely: '#A394B8', 
  overwhelmed: '#9B7EBD', confused: '#B4A5C9', irritated: '#E8A87C', 
  disappointed: '#BC8F8F', vulnerable: '#D5B4B4',
  // Nøytrale - grå/beige toner
  tired: '#A9A9A9', restless: '#C4B39A', unfocused: '#C0C0C0', 
  drained: '#B0B0B0', sensitive: '#D4C4B0', reflective: '#A8BDB9',
};

// Helper function to get random item
const getRandomItem = <T,>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

// Get reflection based on feelings (deterministic by day + feelings combination)
// Now uses the large dataset from reflectionData.ts (~1000 responses)
const getReflectionForFeelings = (feelings: string[]): string => {
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  const seed = today + feelingKey + Math.random().toString(); // Add randomness for variety
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  const index = Math.abs(hash) % REFLECTION_RESPONSES.length;
  return REFLECTION_RESPONSES[index];
};

// Get exercise based on feelings
// Now uses the large dataset from reflectionData.ts (~100 exercises)
const getExerciseForFeelings = (feelings: string[]): typeof REFLECTION_EXERCISES[0] => {
  const hasChallengingFeelings = feelings.some(f => 
    ['sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable', 'tired', 'drained'].includes(f)
  );
  
  // Filter exercises based on mood - prefer calming exercises for challenging emotions
  let suitableExercises = REFLECTION_EXERCISES;
  if (hasChallengingFeelings) {
    // Prioritize calming exercises: pust (breathing) and grounding categories
    const calmingExercises = REFLECTION_EXERCISES.filter(ex => 
      ex.category === 'pust' || ex.category === 'grounding' || ex.category === 'emosjonell'
    );
    if (calmingExercises.length > 0) {
      suitableExercises = calmingExercises;
    }
  }
  
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  const seed = today + feelingKey + 'exercise' + Math.random().toString(); // Add randomness for variety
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
  const [howAreYou, setHowAreYou] = useState('');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [thoughts, setThoughts] = useState('');
  const [bodySensations, setBodySensations] = useState('');
  const [whyFeelThisWay, setWhyFeelThisWay] = useState('');
  const [gratitude, setGratitude] = useState(''); // Ny: takknemlighet
  const [todayHighlight, setTodayHighlight] = useState(''); // Ny: dagens høydepunkt
  const [reflection, setReflection] = useState('');
  const [exercise, setExercise] = useState<typeof EXERCISES_NO[0] | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const totalSteps = 8; // Økt fra 6 til 8 med nye spørsmål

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
        return howAreYou.trim().length > 0;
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
      case 7:
        return true; // Dagens høydepunkt - valgfritt
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (step < 7) {
      setStep(step + 1);
    } else if (step === 7) {
      // Generate local reflection and exercise
      const newReflection = getReflectionForFeelings(selectedFeelings);
      const newExercise = getExerciseForFeelings(selectedFeelings);
      setReflection(newReflection);
      setExercise(newExercise);
      setStep(8);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Create daily reflection entry (separate from diary)
      const reflection: LocalStorage.DailyReflection = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        category: selectedCategory,
        gratitude: gratitude.trim() || undefined,
        highlight: todayHighlight.trim() || undefined,
        responses: {
          howAreYou,
          feelings: selectedFeelings.join(', '),
          thoughts,
        },
        createdAt: new Date().toISOString(),
      };

      await LocalStorage.saveDailyReflection(reflection);

      if (Platform.OS === 'web') {
        window.alert('Refleksjon lagret!');
        resetForm();
        router.replace('/(tabs)');
      } else {
        Alert.alert(
          'Lagret!', 
          'Din daglige refleksjon er nå lagret.',
          [
            {
              text: 'OK',
              onPress: () => {
                resetForm();
                router.replace('/(tabs)');
              },
            },
          ]
        );
      }
    } catch (e) {
      console.log('Failed to save entry:', e);
      Alert.alert('Feil', 'Kunne ikke lagre. Prøv igjen.');
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setStep(1);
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
            <Text style={styles.stepQuestion}>{t('howAreYouToday') || 'Hvordan har du det i dag?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('howAreYouPlaceholder') || 'Beskriv hvordan du har det akkurat nå...'}
              placeholderTextColor={colors.text.tertiary}
              value={howAreYou}
              onChangeText={setHowAreYou}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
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
            <Text style={styles.stepQuestion}>🙏 Hva er du takknemlig for i dag?</Text>
            <Text style={styles.stepSubtext}>Selv små ting teller - et smil, en god kopp kaffe, eller bare at du puster.</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Skriv ned 1-3 ting du setter pris på akkurat nå..."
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
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>✨ Hva var dagens høydepunkt?</Text>
            <Text style={styles.stepSubtext}>Det kan være noe stort eller noe helt vanlig som ga deg glede.</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Beskriv et øyeblikk som gjorde dagen din litt bedre..."
              placeholderTextColor={colors.text.tertiary}
              value={todayHighlight}
              onChangeText={setTodayHighlight}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        );
      case 8:
        return (
          <ScrollView style={styles.reflectionScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.stepContent}>
              {/* Summary */}
              <Text style={styles.reflectionTitle}>📝 Oppsummering</Text>
              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Følelser:</Text>
                  <View style={styles.feelingDotsRow}>
                    {selectedFeelings.map((f, i) => (
                      <View 
                        key={i} 
                        style={[styles.feelingDot, { backgroundColor: FEELING_COLORS[f] }]} 
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.summaryText} numberOfLines={3}>{howAreYou}</Text>
              </View>

              {/* Gratitude */}
              {gratitude.trim() && (
                <>
                  <Text style={styles.reflectionTitle}>🙏 Takknemlighet</Text>
                  <View style={styles.gratitudeCard}>
                    <Text style={styles.gratitudeText}>{gratitude}</Text>
                  </View>
                </>
              )}

              {/* Highlight */}
              {todayHighlight.trim() && (
                <>
                  <Text style={styles.reflectionTitle}>✨ Dagens høydepunkt</Text>
                  <View style={styles.highlightCard}>
                    <Text style={styles.highlightText}>{todayHighlight}</Text>
                  </View>
                </>
              )}

              {/* Reflection */}
              <Text style={styles.reflectionTitle}>💭 Refleksjon</Text>
              <View style={styles.reflectionCard}>
                <Text style={styles.reflectionText}>{reflection}</Text>
              </View>

              {/* Exercise */}
              <Text style={styles.reflectionTitle}>🧘 Avspenningsøvelse</Text>
              {exercise && (
                <View style={styles.exerciseCard}>
                  <View style={styles.exerciseHeader}>
                    <Ionicons name={exercise.icon as any} size={28} color={colors.accent.primary} />
                    <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                  </View>
                  <Text style={styles.exerciseText}>{exercise.description}</Text>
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
              Steg {step} av {totalSteps}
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
          {step < 8 ? (
            <>
              {(step === 4 || step === 5 || step === 6 || step === 7) && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={handleNext}
                >
                  <Text style={styles.skipButtonText}>Hopp over</Text>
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
                <Text style={styles.nextButtonText}>Neste</Text>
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
                {isSaving ? 'Lagrer...' : 'Lagre refleksjon'}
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
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  exerciseTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.accent.primary,
    marginLeft: spacing.sm,
  },
  exerciseText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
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
});
