import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';

interface Topic {
  id: string;
  key: string;
  icon: string;
  color: string;
}

interface TopicContent {
  title: string;
  sections: {
    heading: string;
    text: string;
  }[];
}

// Topic definitions (visual only - content comes from translations)
const TOPICS: Topic[] = [
  { id: 'selfEsteem', key: 'selfEsteem', icon: 'star', color: '#F5B041' },
  { id: 'coping', key: 'coping', icon: 'shield-checkmark', color: '#7B9E87' },
  { id: 'thoughtPatterns', key: 'thoughtPatterns', icon: 'git-branch', color: '#9B7EBD' },
  { id: 'stress', key: 'stress', icon: 'flash', color: '#CD853F' },
  { id: 'anxiety', key: 'anxiety', icon: 'pulse', color: '#C97B84' },
  { id: 'depression', key: 'depression', icon: 'rainy', color: '#6B8E9F' },
  { id: 'shame', key: 'shame', icon: 'eye-off', color: '#8B7355' },
];

// Function to get topic content from translations
const getTopicContent = (topicId: string, t: any): TopicContent => {
  const contentKey = `${topicId}Content`;
  const content = t(contentKey, { returnObjects: true });
  
  // Fallback if translation not found
  if (typeof content === 'string' || !content) {
    return {
      title: t(topicId),
      sections: [{ heading: '', text: t(`${topicId}Desc`) || '' }]
    };
  }
  
  return content as TopicContent;
};

// Rekkefølge: Selvfølelse → Mestring → Tankemønstre → Stress → Angst → Depresjon
const TOPICS: Topic[] = [
  {
    id: 'selfEsteem',
    key: 'selfEsteem',
    icon: 'star',
    color: '#F5B041',
    content: {
      title: 'Selvfølelse',
      sections: [
        {
          heading: 'Hva er selvfølelse?',
          text: 'Selvfølelse handler om den grunnleggende følelsen du har om deg selv - om du føler deg verdifull og god nok som menneske. Det er ikke det samme som selvtillit.\n\nSelvfølelse er den dype følelsen av å være verdt noe, uavhengig av hva du gjør eller presterer. Den handler om hvem du ER, ikke hva du GJØR.',
        },
        {
          heading: 'Forskjellen på selvfølelse og selvtillit',
          text: '🔹 SELVFØLELSE handler om din indre verdi:\n• "Jeg er god nok som menneske"\n• "Jeg fortjener kjærlighet og respekt"\n• Er stabil og uavhengig av prestasjoner\n\n🔹 SELVTILLIT handler om dine evner:\n• "Jeg klarer å holde denne presentasjonen"\n• "Jeg er flink til å tegne"\n• Varierer fra situasjon til situasjon\n\n💡 Eksempel: Du kan ha god selvtillit på jobb (tro på at du gjør jobben bra), men likevel slite med selvfølelsen (føle deg uviktig som person).',
        },
        {
          heading: 'Tegn på lav selvfølelse',
          text: '• Du er konstant kritisk til deg selv\n• Du har vanskelig for å ta imot komplimenter\n• Du sammenligner deg negativt med andre\n• Du unngår utfordringer av frykt for å mislykkes\n• Du setter alltid andres behov foran dine egne\n• Du føler deg uverdig eller "ikke god nok"',
        },
        {
          heading: 'Slik kan du bygge selvfølelse',
          text: '1. Snakk til deg selv som du ville snakket til en god venn\n2. Anerkjenn dine prestasjoner - også de små\n3. Aksepter at du har både styrker og svakheter\n4. Omgi deg med mennesker som heier på deg\n5. Lær av feil i stedet for å dømme deg selv\n6. Øv på å si "jeg er god nok" - selv når det føles rart',
        },
        {
          heading: 'Husk dette',
          text: 'Din verdi som menneske er ikke avhengig av prestasjoner, utseende eller andres mening om deg. Du er verdifull akkurat som du er - med alle dine styrker og svakheter. Å jobbe med selvfølelsen tar tid, og det er helt normalt å ha dager der det er vanskelig.',
        },
      ],
    },
  },
  {
    id: 'coping',
    key: 'coping',
    icon: 'shield-checkmark',
    color: '#7B9E87',
    content: {
      title: 'Mestring',
      sections: [
        {
          heading: 'Hva er mestring?',
          text: 'Mestring handler om hvordan du håndterer stress, utfordringer og vanskelige følelser i hverdagen. Alle mestrer på sin måte, og det finnes ingen "riktig" måte å gjøre det på.\n\nGode mestringsstrategier er verktøy du kan bruke når livet blir vanskelig. Jo flere verktøy du har, desto bedre rustet er du.',
        },
        {
          heading: 'Sunne mestringsstrategier',
          text: '💚 Sosial støtte:\n• Snakk med noen du stoler på\n• Be om hjelp når du trenger det\n• Del både gleder og sorger\n\n💚 Fysisk aktivitet:\n• En kort tur kan gjøre underverker\n• Bevegelse frigjør endorfiner\n• Trening trenger ikke være intens\n\n💚 Kreative uttrykk:\n• Skriving, tegning, musikk\n• Du trenger ikke være "flink"\n• Det handler om å uttrykke deg\n\n💚 Selvpleie:\n• Pusteteknikker og mindfulness\n• Tid i naturen\n• Aktiviteter som gir deg energi',
        },
        {
          heading: 'Usunne mestringsstrategier',
          text: 'Noen strategier føles bra i øyeblikket, men gjør ting verre over tid:\n\n⚠️ Unngåelse - å ikke ta tak i problemet\n⚠️ Rusmidler - alkohol, medikamenter\n⚠️ Overspising eller underspising\n⚠️ Isolering fra andre mennesker\n⚠️ Selvskading\n\nHvis du kjenner deg igjen i noen av disse, er det viktig å søke hjelp. Du fortjener støtte.',
        },
        {
          heading: 'Bygg din egen verktøykasse',
          text: 'Lag en personlig liste over ting som hjelper deg når du har det vanskelig:\n\n📝 Skriv ned 5 aktiviteter som gjør deg roligere\n📝 Hvem kan du ringe når du trenger å snakke?\n📝 Hva gir deg energi?\n📝 Hvilke steder føler du deg trygg?\n\nHa listen tilgjengelig - på telefonen eller et sted du lett finner den.',
        },
      ],
    },
  },
  {
    id: 'thoughtPatterns',
    key: 'thoughtPatterns',
    icon: 'git-branch',
    color: '#9B7EBD',
    content: {
      title: 'Tankemønstre',
      sections: [
        {
          heading: 'Hva er tankemønstre?',
          text: 'Tankemønstre er automatiske måter du tolker det som skjer rundt deg på. Vi tenker tusenvis av tanker hver dag, og mange av dem skjer helt automatisk uten at vi er klar over det.\n\nNoen tankemønstre er hjelpsomme, mens andre kan være "tankefeller" som forsterker vonde følelser.',
        },
        {
          heading: 'Vanlige tankefeller',
          text: '🔴 Svart-hvitt tenkning\n"Hvis jeg ikke er perfekt, er jeg mislykket"\n\n🔴 Katastrofetenkning\n"Dette kommer garantert til å gå galt"\n\n🔴 Tankelesning\n"Hun smilte ikke - hun liker meg nok ikke"\n\n🔴 Personalisering\n"Det er min feil at stemningen ble dårlig"\n\n🔴 Filtrering\n Kun fokusere på det negative, ignorere det positive\n\n🔴 "Bør"-tanker\n"Jeg burde klare dette uten hjelp"',
        },
        {
          heading: 'Hvordan utfordre tankene dine',
          text: '1️⃣ Identifiser tanken\nHva tenker du akkurat nå?\n\n2️⃣ Still spørsmål\n• Er dette fakta eller min tolkning?\n• Hva er bevisene for og imot?\n• Ville jeg sagt dette til en venn?\n\n3️⃣ Finn en mer balansert tanke\nHva er en mer rettferdig måte å se situasjonen på?',
        },
        {
          heading: 'Et eksempel',
          text: '❌ Automatisk tanke: "Jeg dummet meg ut på møtet. Alle synes jeg er inkompetent."\n\n✅ Mer balansert tanke: "Jeg svarte kanskje ikke perfekt på det spørsmålet, men jeg bidro også med gode ideer. De fleste tenker nok ikke så mye over det som jeg gjør."',
        },
        {
          heading: 'Tips',
          text: 'Det tar tid å endre tankemønstre - vær tålmodig med deg selv! Skriv ned tankene dine. Det gjør dem lettere å jobbe med og gir deg litt avstand til dem.',
        },
      ],
    },
  },
  {
    id: 'stress',
    key: 'stress',
    icon: 'flash',
    color: '#CD853F',
    content: {
      title: 'Stress',
      sections: [
        {
          heading: 'Hva er stress?',
          text: 'Stress er kroppens naturlige respons på krav og press. Litt stress kan faktisk være bra - det hjelper deg å være skjerpet og fokusert.\n\nProblemet oppstår når stresset blir for stort eller varer for lenge. Da kan det gå ut over både kropp og sinn.',
        },
        {
          heading: 'Fysiske tegn på stress',
          text: '• Hodepine og spenninger i nakke/skuldre\n• Muskelsmerter\n• Søvnproblemer\n• Konstant tretthet\n• Mageproblemer\n• Hyppigere forkjølelser\n• Hjertebank',
        },
        {
          heading: 'Mentale tegn på stress',
          text: '• Irritabilitet og kort lunte\n• Vansker med å konsentrere deg\n• Konstant bekymring\n• Føler deg overveldet\n• Nedstemthet\n• Følelse av å miste kontroll\n• Unngår ting du må gjøre',
        },
        {
          heading: 'Slik kan du håndtere stress',
          text: '✓ Identifiser stressfaktorene dine\nHva trigger stresset? Kan noe endres?\n\n✓ Prioriter og deleger\nDu trenger ikke gjøre alt selv\n\n✓ Ta pauser\nKorte pauser gir ny energi\n\n✓ Beveg deg\nFysisk aktivitet reduserer stresshormoner\n\n✓ Pust dypt\nSlapp av med rolige pust\n\n✓ Si nei\nDet er lov å sette grenser\n\n✓ Søk støtte\nSnakk med noen om hvordan du har det',
        },
      ],
    },
  },
  {
    id: 'anxiety',
    key: 'anxiety',
    icon: 'pulse',
    color: '#C97B84',
    content: {
      title: 'Angst',
      sections: [
        {
          heading: 'Hva er angst?',
          text: 'Angst er kroppens naturlige alarmsystem. Det har hjulpet mennesker å overleve i tusenvis av år ved å gjøre oss klare til å flykte fra fare.\n\nAngst blir et problem når:\n• Den oppstår uten reell trussel\n• Den er mye sterkere enn situasjonen tilsier\n• Den hindrer deg i daglige aktiviteter',
        },
        {
          heading: 'Hvordan angst føles i kroppen',
          text: 'Når angsten slår inn, gjør kroppen seg klar til "kamp eller flukt":\n\n• Hjertet slår fortere - pumper blod til musklene\n• Du puster raskere - får mer oksygen\n• Du svetter - kjøler ned kroppen\n• Magen blir urolig - fordøyelsen stopper\n• Du skjelver - musklene er spente\n\nDette er ubehagelig, men ikke farlig. Kroppen prøver å beskytte deg.',
        },
        {
          heading: 'Ulike typer angst',
          text: '• Generalisert angst - konstant bekymring om mange ting\n• Sosial angst - frykt for andres vurdering\n• Panikklidelse - plutselige, intense anfall\n• Spesifikke fobier - frykt for bestemte ting\n• Helseangst - overdreven bekymring for sykdom',
        },
        {
          heading: 'Hva kan hjelpe?',
          text: '🌬️ Pusteteknikk (4-7-8):\nPust inn i 4 sekunder\nHold pusten i 7 sekunder\nPust sakte ut i 8 sekunder\n\n🦶 Grounding (5-4-3-2-1):\nSe 5 ting, hør 4 ting, kjenn 3 ting, lukt 2 ting, smak 1 ting\n\n💪 Gradvis eksponering:\nMøt det du frykter i små steg\n\n🧠 Utfordre tanker:\n"Er dette virkelig så farlig?"\n\n🏃 Fysisk aktivitet:\nBrenner stresshormoner',
        },
      ],
    },
  },
  {
    id: 'depression',
    key: 'depression',
    icon: 'rainy',
    color: '#6B8E9F',
    content: {
      title: 'Depresjon',
      sections: [
        {
          heading: 'Hva er depresjon?',
          text: 'Depresjon er mer enn å være trist eller ha en dårlig dag. Det er en tilstand som påvirker hvordan du tenker, føler og fungerer i hverdagen.\n\nDepresjon kan variere fra mild til alvorlig, og den kan vare i uker, måneder eller lengre hvis den ikke behandles.',
        },
        {
          heading: 'Vanlige tegn på depresjon',
          text: '• Vedvarende tristhet eller tomhetsfølelse\n• Du har mistet interessen for ting du pleide å like\n• Søvnen er forstyrret - sover for mye eller for lite\n• Du føler deg konstant sliten og energiløs\n• Det er vanskelig å konsentrere deg\n• Appetitten har endret seg\n• Du føler deg verdiløs eller skyldtynget\n• Tanker om at det ikke er vits i noe',
        },
        {
          heading: 'Viktig å vite',
          text: '💚 Depresjon er IKKE din feil\nDet er en sykdom, ikke en svakhet\n\n💚 Depresjon kan BEHANDLES\nMed riktig hjelp blir de fleste bedre\n\n💚 Du er IKKE alene\nMange opplever depresjon i løpet av livet\n\n💚 Det ER håp\nSelvom det ikke føles sånn akkurat nå',
        },
        {
          heading: 'Hva kan hjelpe?',
          text: '• Snakk med noen du stoler på om hvordan du har det\n• Prøv å opprettholde daglige rutiner, selv enkle\n• Kom deg ut - selv en kort tur hjelper\n• Vær snill mot deg selv - du gjør så godt du kan\n• Unngå alkohol - det forverrer symptomene\n• Søk profesjonell hjelp hvis du sliter',
        },
        {
          heading: 'Når bør du søke hjelp?',
          text: 'Ta kontakt med lege eller psykolog hvis:\n• Symptomene varer mer enn to uker\n• Du har vanskelig for å fungere i hverdagen\n• Du har tanker om å skade deg selv\n\nDet er MODIGE å be om hjelp. Du fortjener å få støtte.',
        },
      ],
    },
  },
  {
    id: 'shame',
    key: 'shame',
    icon: 'eye-off',
    color: '#8B7355',
    content: {
      title: 'Skam',
      sections: [
        {
          heading: 'Hva er skam?',
          text: 'Skam er en av de mest smertefulle menneskelige følelsene. Mens skyld sier "jeg gjorde noe galt", sier skam "jeg ER galt".\n\nSkam handler om identitet - følelsen av å være fundamentalt feil, uverdig eller uakseptabel som menneske. Det er en følelse som får oss til å ville gjemme oss eller forsvinne.',
        },
        {
          heading: 'Forskjellen på skam og skyld',
          text: '🔴 SKYLD handler om handling:\n• "Jeg gjorde noe dumt"\n• "Jeg har oppført meg dårlig"\n• Kan repareres gjennom unnskyldning\n• Motiverer til å gjøre bedre\n\n🟤 SKAM handler om identitet:\n• "Jeg er dum"\n• "Det er noe galt med meg"\n• Føles som om hele selvet er defekt\n• Fører ofte til tilbaketrekning\n\n💡 Denne forskjellen er viktig: Skyld kan være konstruktiv, mens skam sjelden er det.',
        },
        {
          heading: 'Hvor kommer skam fra?',
          text: 'Skam utvikles ofte i barndommen gjennom:\n\n• Kritikk og nedverdigelse fra foreldre\n• Emosjonell neglekt - å bli oversett\n• Mobbing fra jevnaldrende\n• Å bli fortalt at du er "for mye" eller "ikke nok"\n• Traumer og overgrep\n• Kulturelle og religiøse budskap\n• Sammenligning med søsken eller andre\n\nBarn konkluderer ofte med at de er problemet, fordi de ikke kan forstå at voksne kan ta feil.',
        },
        {
          heading: 'Tegn på dyp skam',
          text: '• Du føler deg fundamentalt annerledes eller feil\n• Du unngår intimitet av frykt for å bli "avslørt"\n• Du strever med perfeksjonisme\n• Du har vanskelig for å ta imot ros\n• Du kritiserer deg selv konstant\n• Du føler deg uverdig til kjærlighet\n• Du isolerer deg fra andre\n• Du skammer deg over å føle skam',
        },
        {
          heading: 'Hvordan skam påvirker oss',
          text: '🔹 Relasjoner:\nSkam gjør det vanskelig å være sårbar og åpen\n\n🔹 Psykisk helse:\nSkam er knyttet til depresjon, angst og avhengighet\n\n🔹 Atferd:\nKan føre til perfeksjonisme, tilbaketrekning eller aggresjon\n\n🔹 Selvbilde:\nForsterker følelsen av å ikke være god nok\n\n🔹 Kropp:\nKan føre til kroppsskam og spiseforstyrrelser',
        },
        {
          heading: 'Hvordan håndtere skam',
          text: '1️⃣ Gjenkjenn skammen\nNavngi følelsen: "Dette er skam"\n\n2️⃣ Snakk om det\nSkam trives i hemmelighet - å dele reduserer dens makt\n\n3️⃣ Praktiser selvmedfølelse\nSnakk til deg selv som du ville snakket til en god venn\n\n4️⃣ Skill handling fra identitet\nÅ gjøre noe galt betyr ikke at DU er galt\n\n5️⃣ Søk støtte\nTermi med en trygg person kan være transformerende',
        },
        {
          heading: 'Brené Browns forskning',
          text: 'Forskeren Brené Brown har vist at:\n\n• Skam er universell - alle føler det\n• Skam trives i hemmelighet og taushet\n• Empati er motgiften mot skam\n• Sårbarhet er nøkkelen til tilhørighet\n\n"Skam kan ikke overleve å bli snakket om. Den kan ikke tåle å bli sett på med empati og forståelse." - Brené Brown',
        },
        {
          heading: 'Husk dette',
          text: 'Du er IKKE din skam. Følelsen av å være feil betyr ikke at du faktisk ER feil.\n\nSkam er en lært respons, og det som er lært kan avlæres. Med tid, støtte og arbeid kan skammens grep løsne.\n\nDet krever mot å konfrontere skam, men på den andre siden av skammen finnes frihet og autentisk tilhørighet.',
        },
      ],
    },
  },
];

export default function UnderstandingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('understanding')}</Text>
          <Text style={styles.subtitle}>{t('learnAboutMentalHealth')}</Text>
        </View>

        {/* Games Banner */}
        <TouchableOpacity 
          style={styles.gamesBanner}
          onPress={() => router.push('/games')}
          activeOpacity={0.8}
        >
          <View style={styles.gamesIcon}>
            <Text style={styles.gamesEmoji}>🎮</Text>
          </View>
          <View style={styles.gamesContent}>
            <Text style={styles.gamesTitle}>{t('learningGames') || 'Lær og lek'}</Text>
            <Text style={styles.gamesDescription}>{t('learningGamesDesc') || 'Test kunnskapen din med morsomme quizer!'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.accent.primary} />
        </TouchableOpacity>

        {/* Topics Grid */}
        <View style={styles.topicsGrid}>
          {TOPICS.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={styles.topicCard}
              onPress={() => setSelectedTopic(topic)}
              activeOpacity={0.8}
            >
              <View style={[styles.topicIcon, { backgroundColor: `${topic.color}20` }]}>
                <Ionicons name={topic.icon as any} size={28} color={topic.color} />
              </View>
              <Text style={styles.topicName}>{t(topic.key)}</Text>
              <View style={styles.readMore}>
                <Text style={[styles.readMoreText, { color: topic.color }]}>{t('readMore')}</Text>
                <Ionicons name="chevron-forward" size={14} color={topic.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={colors.accent.primary} />
          <Text style={styles.infoText}>{t('understandingDisclaimer')}</Text>
        </View>
      </ScrollView>

      {/* Topic Detail Modal */}
      <Modal
        visible={selectedTopic !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedTopic(null)}
      >
        <SafeAreaView style={styles.modalContainer}>
          {selectedTopic && (
            <>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedTopic(null)}
                >
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <View style={[styles.modalIcon, { backgroundColor: `${selectedTopic.color}20` }]}>
                  <Ionicons name={selectedTopic.icon as any} size={24} color={selectedTopic.color} />
                </View>
                <Text style={styles.modalTitle}>{selectedTopic.content.title}</Text>
              </View>

              {/* Modal Content */}
              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalContent}
                showsVerticalScrollIndicator={false}
              >
                {selectedTopic.content.sections.map((section, index) => (
                  <View key={index} style={styles.section}>
                    <Text style={styles.sectionHeading}>{section.heading}</Text>
                    <Text style={styles.sectionText}>{section.text}</Text>
                  </View>
                ))}

                {/* Seek Help Reminder */}
                <View style={styles.helpReminder}>
                  <Ionicons name="heart" size={20} color="#E57373" />
                  <Text style={styles.helpReminderText}>{t('seekHelpIfNeeded')}</Text>
                </View>
              </ScrollView>
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
  },
  gamesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F6FF',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#B3E0FF',
  },
  gamesIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: '#B3E0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  gamesEmoji: {
    fontSize: 24,
  },
  gamesContent: {
    flex: 1,
  },
  gamesTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  gamesDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  topicCard: {
    width: '48%',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  topicIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  topicName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalHeader: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    backgroundColor: colors.background.card,
  },
  closeButton: {
    position: 'absolute',
    left: spacing.lg,
    top: spacing.lg,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeading: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  sectionText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  helpReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: '#E57373',
  },
  helpReminderText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
});
