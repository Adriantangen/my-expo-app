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

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Vilkår for bruk</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Sist oppdatert: Januar 2025</Text>

        <Text style={styles.sectionTitle}>1. Aksept av vilkår</Text>
        <Text style={styles.paragraph}>
          Ved å bruke Terapidagboken godtar du disse vilkårene for bruk. Hvis du ikke godtar vilkårene, ber vi deg om å ikke bruke appen.
        </Text>

        <Text style={styles.sectionTitle}>2. Beskrivelse av tjenesten</Text>
        <Text style={styles.paragraph}>
          Terapidagboken er en digital dagbok-app designet for selvrefleksjon og personlig utvikling. Appen tilbyr:
        </Text>
        <Text style={styles.bulletPoint}>• Veiledet dagbokskriving og refleksjon</Text>
        <Text style={styles.bulletPoint}>• AI-genererte refleksjoner og øvelser</Text>
        <Text style={styles.bulletPoint}>• Målsetting og sporing</Text>
        <Text style={styles.bulletPoint}>• Informasjon om mental helse</Text>

        <Text style={styles.sectionTitle}>3. Viktig medisinsk ansvarsfraskrivelse</Text>
        <View style={styles.warningBox}>
          <Ionicons name="warning" size={24} color={colors.accent.warm} />
          <Text style={styles.warningText}>
            Terapidagboken er <Text style={styles.bold}>IKKE</Text> en erstatning for profesjonell medisinsk, psykologisk eller psykiatrisk behandling. Appen gir ikke medisinske råd, diagnoser eller behandling.
          </Text>
        </View>
        <Text style={styles.paragraph}>
          Hvis du opplever alvorlige psykiske problemer, selvmordstanker eller andre akutte kriser, kontakt:
        </Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Nødtelefon:</Text> 113</Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Mental Helse:</Text> 116 123</Text>
        <Text style={styles.bulletPoint}>• <Text style={styles.bold}>Kirkens SOS:</Text> 22 40 00 40</Text>

        <Text style={styles.sectionTitle}>4. Brukerkonto</Text>
        <Text style={styles.paragraph}>
          For å bruke appen må du:
        </Text>
        <Text style={styles.bulletPoint}>• Være minst 16 år gammel</Text>
        <Text style={styles.bulletPoint}>• Oppgi korrekt informasjon ved registrering</Text>
        <Text style={styles.bulletPoint}>• Holde påloggingsinformasjonen din konfidensiell</Text>
        <Text style={styles.bulletPoint}>• Varsle oss umiddelbart ved uautorisert bruk</Text>

        <Text style={styles.sectionTitle}>5. Akseptabel bruk</Text>
        <Text style={styles.paragraph}>
          Du samtykker til å ikke:
        </Text>
        <Text style={styles.bulletPoint}>• Bruke appen til ulovlige formål</Text>
        <Text style={styles.bulletPoint}>• Forsøke å hacke eller forstyrre tjenesten</Text>
        <Text style={styles.bulletPoint}>• Dele kontoen din med andre</Text>
        <Text style={styles.bulletPoint}>• Bruke appen til å skade andre</Text>

        <Text style={styles.sectionTitle}>6. AI-funksjoner</Text>
        <Text style={styles.paragraph}>
          Appen bruker kunstig intelligens til å generere refleksjoner og øvelser. Disse AI-responsene:
        </Text>
        <Text style={styles.bulletPoint}>• Er ment som generell veiledning, ikke profesjonelle råd</Text>
        <Text style={styles.bulletPoint}>• Kan inneholde unøyaktigheter</Text>
        <Text style={styles.bulletPoint}>• Bør ikke erstatte fagpersoners vurdering</Text>

        <Text style={styles.sectionTitle}>7. Immaterielle rettigheter</Text>
        <Text style={styles.paragraph}>
          Alt innhold i appen, inkludert tekst, grafikk, logoer og programvare, er beskyttet av opphavsrett og tilhører Terapidagboken eller våre lisensgivere.
        </Text>

        <Text style={styles.sectionTitle}>8. Ditt innhold</Text>
        <Text style={styles.paragraph}>
          Du beholder alle rettigheter til innholdet du oppretter i appen. Ved å bruke tjenesten gir du oss tillatelse til å lagre og behandle innholdet for å levere tjenesten.
        </Text>

        <Text style={styles.sectionTitle}>9. Ansvarsfraskrivelse</Text>
        <Text style={styles.paragraph}>
          Tjenesten leveres "som den er" uten garantier av noe slag. Vi garanterer ikke at:
        </Text>
        <Text style={styles.bulletPoint}>• Tjenesten vil være uavbrutt eller feilfri</Text>
        <Text style={styles.bulletPoint}>• Innholdet er fullstendig eller nøyaktig</Text>
        <Text style={styles.bulletPoint}>• Tjenesten vil møte dine spesifikke behov</Text>

        <Text style={styles.sectionTitle}>10. Ansvarsbegrensning</Text>
        <Text style={styles.paragraph}>
          Vi er ikke ansvarlige for indirekte, tilfeldige eller følgeskader som oppstår fra bruk av appen, inkludert men ikke begrenset til tap av data eller fortjeneste.
        </Text>

        <Text style={styles.sectionTitle}>11. Endringer i vilkårene</Text>
        <Text style={styles.paragraph}>
          Vi forbeholder oss retten til å endre disse vilkårene. Vesentlige endringer vil bli varslet via e-post eller i appen. Fortsatt bruk etter endringer anses som aksept av de nye vilkårene.
        </Text>

        <Text style={styles.sectionTitle}>12. Oppsigelse</Text>
        <Text style={styles.paragraph}>
          Du kan når som helst slette kontoen din. Vi kan suspendere eller avslutte tilgangen din ved brudd på vilkårene.
        </Text>

        <Text style={styles.sectionTitle}>13. Lovvalg</Text>
        <Text style={styles.paragraph}>
          Disse vilkårene er underlagt norsk lov. Eventuelle tvister skal løses ved norske domstoler.
        </Text>

        <Text style={styles.sectionTitle}>14. Kontakt</Text>
        <Text style={styles.paragraph}>
          Spørsmål om vilkårene kan sendes til:
        </Text>
        <Text style={styles.contactInfo}>support@terapidagboken.no</Text>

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
  warningBox: {
    flexDirection: 'row',
    backgroundColor: colors.accent.warmLight,
    padding: spacing.base,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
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
