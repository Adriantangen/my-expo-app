import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Personvernerklæring</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Sist oppdatert: Januar 2025</Text>

        <Text style={styles.sectionTitle}>1. Innledning</Text>
        <Text style={styles.paragraph}>
          Terapidagboken ("vi", "oss", "vår") respekterer ditt personvern og er forpliktet til å beskytte dine personopplysninger. Denne personvernerklæringen forklarer hvordan vi samler inn, bruker og beskytter informasjonen din når du bruker vår app.
        </Text>

        <Text style={styles.sectionTitle}>2. Informasjon vi samler inn</Text>
        <Text style={styles.paragraph}>
          Vi samler inn følgende typer informasjon:
        </Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Kontoinformasjon:</Text> E-postadresse, navn, og profilbilde når du oppretter en konto.</Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Dagbokinnlegg:</Text> Refleksjoner, tanker, følelser og andre notater du velger å lagre i appen.</Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Mål:</Text> Personlige mål du setter i appen.</Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Chat-historikk:</Text> Meldinger du sender til AI-veilederen.</Text>

        <Text style={styles.sectionTitle}>3. Hvordan vi bruker informasjonen</Text>
        <Text style={styles.paragraph}>
          Vi bruker informasjonen din til å:
        </Text>
        <Text style={styles.bulletPoint}>• Levere og forbedre tjenestene våre</Text>
        <Text style={styles.bulletPoint}>• Gi deg personlige AI-refleksjoner basert på dine innlegg</Text>
        <Text style={styles.bulletPoint}>• Lagre og synkronisere dataene dine på tvers av enheter</Text>
        <Text style={styles.bulletPoint}>• Sende viktige oppdateringer om tjenesten</Text>

        <Text style={styles.sectionTitle}>4. Datasikkerhet</Text>
        <Text style={styles.paragraph}>
          Vi tar datasikkerhet på alvor:
        </Text>
        <Text style={styles.bulletPoint}>• All data krypteres under overføring (HTTPS/TLS)</Text>
        <Text style={styles.bulletPoint}>• Passord lagres med sikker hashing</Text>
        <Text style={styles.bulletPoint}>• Vi bruker sikre skytjenester for datalagring</Text>
        <Text style={styles.bulletPoint}>• Kun autorisert personell har tilgang til systemer</Text>

        <Text style={styles.sectionTitle}>5. Deling av informasjon</Text>
        <Text style={styles.paragraph}>
          Vi selger eller deler <Text style={styles.bold}>aldri</Text> dine personlige dagbokinnlegg eller sensitive data med tredjeparter. Vi kan dele anonymisert, aggregert statistikk for å forbedre tjenesten.
        </Text>

        <Text style={styles.sectionTitle}>6. AI og databehandling</Text>
        <Text style={styles.paragraph}>
          Når du bruker AI-funksjoner, sendes teksten din til en AI-tjeneste for å generere refleksjoner. Denne informasjonen brukes kun til å gi deg svar og lagres ikke av AI-leverandøren.
        </Text>

        <Text style={styles.sectionTitle}>7. Dine rettigheter</Text>
        <Text style={styles.paragraph}>
          I henhold til GDPR har du rett til å:
        </Text>
        <Text style={styles.bulletPoint}>• Be om innsyn i dine personopplysninger</Text>
        <Text style={styles.bulletPoint}>• Rette unøyaktige opplysninger</Text>
        <Text style={styles.bulletPoint}>• Slette dine data ("retten til å bli glemt")</Text>
        <Text style={styles.bulletPoint}>• Eksportere dine data i et lesbart format</Text>
        <Text style={styles.bulletPoint}>• Trekke tilbake samtykke når som helst</Text>

        <Text style={styles.sectionTitle}>8. Lagring av data</Text>
        <Text style={styles.paragraph}>
          Vi lagrer dataene dine så lenge du har en aktiv konto. Du kan slette kontoen din når som helst, og alle tilknyttede data vil bli permanent slettet innen 30 dager.
        </Text>

        <Text style={styles.sectionTitle}>9. Barn</Text>
        <Text style={styles.paragraph}>
          Terapidagboken er ikke beregnet for barn under 16 år. Vi samler ikke bevisst inn personopplysninger fra barn under denne alderen.
        </Text>

        <Text style={styles.sectionTitle}>10. Endringer</Text>
        <Text style={styles.paragraph}>
          Vi kan oppdatere denne personvernerklæringen fra tid til annen. Vi vil varsle deg om vesentlige endringer via e-post eller i appen.
        </Text>

        <Text style={styles.sectionTitle}>11. Kontakt oss</Text>
        <Text style={styles.paragraph}>
          Hvis du har spørsmål om personvern, vennligst kontakt oss på:
        </Text>
        <Text style={styles.contactInfo}>personvern@terapidagboken.no</Text>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  lastUpdated: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  paragraph: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  bulletPoint: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.sm,
    paddingLeft: spacing.md,
  },
  bold: {
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  contactInfo: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium,
    marginTop: spacing.sm,
  },
  bottomPadding: {
    height: spacing['3xl'],
  },
});
