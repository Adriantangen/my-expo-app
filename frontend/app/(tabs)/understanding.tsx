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
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

interface Topic {
  id: string;
  key: string;
  icon: string;
  color: string;
  content: {
    title: string;
    sections: {
      heading: string;
      text: string;
    }[];
  };
}

const TOPICS: Topic[] = [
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
          text: 'Depresjon er en vanlig psykisk lidelse som påvirker humør, tanker og daglig funksjon. Det er mer enn bare å være trist - det er en vedvarende tilstand som kan vare i uker, måneder eller år.',
        },
        {
          heading: 'Vanlige symptomer',
          text: '• Vedvarende tristhet eller tomhetsfølelse\n• Tap av interesse for aktiviteter du pleide å like\n• Søvnproblemer (for mye eller for lite)\n• Energimangel og tretthet\n• Konsentrasjonsvansker\n• Endringer i appetitt\n• Følelse av verdiløshet eller skyld',
        },
        {
          heading: 'Viktig å vite',
          text: 'Depresjon er behandlingsbar. Med riktig støtte og behandling kan de fleste bli bedre. Det er ingen skam å søke hjelp - det er et tegn på styrke.',
        },
        {
          heading: 'Hva kan hjelpe?',
          text: '• Snakk med noen du stoler på\n• Oppretthold rutiner\n• Fysisk aktivitet, selv bare en kort tur\n• Nok søvn\n• Unngå alkohol\n• Profesjonell hjelp ved behov',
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
          text: 'Angst er kroppens naturlige respons på stress eller fare. Det blir et problem når det oppstår uten reell trussel, er overdrevent sterkt, eller hindrer daglig funksjon.',
        },
        {
          heading: 'Vanlige symptomer',
          text: '• Overdreven bekymring\n• Uro og rastløshet\n• Hjertebank\n• Svetting\n• Skjelving\n• Pustevansker\n• Unngåelsesadferd\n• Søvnproblemer',
        },
        {
          heading: 'Typer angst',
          text: '• Generalisert angstlidelse\n• Sosial angst\n• Panikklidelse\n• Spesifikke fobier\n• Helseangst',
        },
        {
          heading: 'Mestringsstrategier',
          text: '• Pusteøvelser (4-7-8 teknikken)\n• Grounding-teknikker\n• Gradvis eksponering\n• Utfordre katastrofetanker\n• Fysisk aktivitet\n• Mindfulness',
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
          text: 'Tankemønstre er automatiske måter vi tolker situasjoner på. Noen mønstre kan være uheldige og forsterke negative følelser.',
        },
        {
          heading: 'Vanlige tankefeller',
          text: '• Svart-hvitt tenkning: Alt er enten perfekt eller katastrofe\n• Katastrofetenkning: Forestille seg verste utfall\n• Tankelesning: Anta hva andre tenker\n• Personalisering: Ta skylden for alt\n• Filtrering: Kun fokusere på det negative\n• "Bør"-tanker: Strenge krav til seg selv',
        },
        {
          heading: 'Hvordan utfordre tanker',
          text: '1. Identifiser tanken\n2. Spør deg selv: Er dette fakta eller tolkning?\n3. Hva er bevisene for og imot?\n4. Hva ville du sagt til en venn?\n5. Er det en mer balansert måte å se dette på?',
        },
        {
          heading: 'Tips',
          text: 'Det tar tid å endre tankemønstre. Vær tålmodig med deg selv. Skriv ned tankene dine - det gjør dem lettere å jobbe med.',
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
          text: 'Mestring handler om hvordan vi håndterer stress, utfordringer og vanskelige følelser. Gode mestringsstrategier kan styrke mental helse.',
        },
        {
          heading: 'Sunne mestringsstrategier',
          text: '• Snakke med noen\n• Fysisk aktivitet\n• Kreative uttrykk (kunst, musikk, skriving)\n• Naturopplevelser\n• Pusteteknikker\n• Problemløsning\n• Sette grenser\n• Be om hjelp',
        },
        {
          heading: 'Usunne mestringsstrategier',
          text: 'Noen strategier føles bra i øyeblikket, men gjør ting verre over tid:\n• Unngåelse\n• Rusmidler\n• Overspising\n• Isolasjon\n• Selvskading',
        },
        {
          heading: 'Bygg din verktøykasse',
          text: 'Lag en liste over aktiviteter som hjelper deg. Ha den tilgjengelig for vanskelige øyeblikk. Prøv nye strategier - ulike ting fungerer for ulike mennesker.',
        },
      ],
    },
  },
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
          text: 'Selvfølelse handler om hvordan du verdsetter og oppfatter deg selv. Sunn selvfølelse betyr ikke perfeksjon - det betyr å akseptere deg selv med styrker og svakheter.',
        },
        {
          heading: 'Tegn på lav selvfølelse',
          text: '• Konstant selvkritikk\n• Vanskelig å ta imot komplimenter\n• Sammenligner seg negativt med andre\n• Unngår utfordringer av frykt for å mislykkes\n• Prioriterer alltid andres behov\n• Føler seg uverdig',
        },
        {
          heading: 'Bygge selvfølelse',
          text: '• Snakk til deg selv som til en god venn\n• Anerkjenn dine prestasjoner, store og små\n• Sett realistiske mål\n• Omgi deg med støttende mennesker\n• Lær av feil i stedet for å dømme deg selv\n• Praktiser selvmedfølelse',
        },
        {
          heading: 'Husk',
          text: 'Din verdi som menneske er ikke avhengig av prestasjoner eller andres mening. Du er verdifull akkurat som du er.',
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
          text: 'Stress er kroppens respons på krav og press. Litt stress kan være motiverende, men for mye over tid kan skade helsen.',
        },
        {
          heading: 'Fysiske tegn på stress',
          text: '• Hodepine\n• Muskelspenninger\n• Søvnproblemer\n• Tretthet\n• Mageproblemer\n• Svekket immunforsvar',
        },
        {
          heading: 'Mentale tegn',
          text: '• Irritabilitet\n• Konsentrasjonsvansker\n• Bekymring\n• Nedstemthet\n• Følelse av å miste kontroll',
        },
        {
          heading: 'Stresshåndtering',
          text: '• Identifiser stressfaktorer\n• Prioriter og deleger oppgaver\n• Ta pauser\n• Fysisk aktivitet\n• Avslapningsteknikker\n• Nok søvn\n• Si nei når nødvendig\n• Søk støtte',
        },
      ],
    },
  },
];

export default function UnderstandingScreen() {
  const { t } = useTranslation();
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
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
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
