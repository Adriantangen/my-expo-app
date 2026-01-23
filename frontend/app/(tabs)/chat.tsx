/**
 * Lokal refleksjonschat
 * En trygg plass å skrive fritt - alle meldinger slettes når du forlater
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  saved?: boolean;
}

interface ResponsePattern {
  keywords: string[];
  responses: string[];
  reflectionQuestions: string[];
  followUp?: string[]; // Oppfølgingssvar for dypere samtaler
}

// KRISE-nøkkelord som trigger hjelpetelefon-popup
const CRISIS_KEYWORDS = [
  'vil ikke leve', 'vil dø', 'ta livet mitt', 'ta mitt eget liv',
  'hater livet', 'vil ikke være her', 'vil forsvinne', 'selvmord',
  'suicid', 'ende livet', 'orker ikke mer', 'ingen vits', 'gir opp',
  'vil bare sove for alltid', 'ingen savner meg', 'bedre uten meg',
  'vil skade meg selv', 'kutte meg', 'skade meg', 'dø', 'ta mitt liv',
  'ikke orke', 'gi opp alt', 'avslutte alt', 'vil ikke våkne',
  'hvorfor leve', 'ingen grunn til å leve', 'slutte å eksistere',
  'ønske jeg var død', 'tenker på døden', 'vil bare at det skal stoppe',
];
  'dø',
  'ta mitt liv',
  'ikke orke',
  'gi opp alt',
  'avslutte alt',
];

// Nøkkelord og svar-mønstre - utvidet versjon
const RESPONSE_PATTERNS: ResponsePattern[] = [
  // TRISTHET OG SORG
  {
    keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'gråt', 'sorg', 'miste', 'mistet', 'dødsfall', 'død', 'tom', 'håpløs', 'melankolsk'],
    responses: [
      'Det høres ut som du har det vanskelig akkurat nå. Det er helt greit å føle seg trist. 💙',
      'Følelser av tristhet er en naturlig del av livet. Du er ikke alene om å føle dette.',
      'Det tar mot å dele at du føler deg nedfor. Jeg er her for å lytte til deg.',
      'Tristhet kan være tungt å bære. Husk at alle følelser er midlertidige, selv om det ikke føles slik nå.',
      'Jeg hører at du har det tungt. Det er lov å ikke ha det bra.',
      'Noen dager er tyngre enn andre. Du trenger ikke late som alt er greit.',
      'Det du føler er helt forståelig. Gi deg selv lov til å kjenne på det.',
    ],
    reflectionQuestions: [
      'Hva tror du utløste denne følelsen?',
      'Har du noen du kan snakke med om dette?',
      'Hva pleier å hjelpe deg når du føler deg slik?',
      'Kan du beskrive hvor i kroppen du kjenner denne følelsen?',
      'Hva ville du sagt til en venn som følte det samme?',
      'Er det noe som ville gjort denne stunden litt lettere?',
      'Hva trenger du mest akkurat nå - å snakke, å være stille, eller noe helt annet?',
    ],
  },
  // STRESS OG OVERVELDETHET
  {
    keywords: ['stress', 'presset', 'overveldet', 'mye å gjøre', 'sliten', 'utmattet', 'utbrent', 'kaos', 'rekker ikke', 'for mye', 'knust', 'kollapse'],
    responses: [
      'Det høres ut som du har mye på tallerkenen akkurat nå. Det er forståelig at du føler deg overveldet.',
      'Stress kan være veldig overveldende. Husk at det er viktig å ta pauser, selv små.',
      'Kroppen din forteller deg kanskje at du trenger å roe ned litt. Den er klok.',
      'Det er forståelig at du føler deg presset. La oss ta det ett steg om gangen.',
      'Du trenger ikke fikse alt på en gang. Noen ganger er det nok å bare puste.',
      'Det høres ut som du bærer mye. Det er menneskelig å bli sliten av det.',
      'Stress er kroppens måte å si fra på. Hva tror du den prøver å fortelle deg?',
    ],
    reflectionQuestions: [
      'Hva er den viktigste tingen du kan gjøre akkurat nå?',
      'Kan noe av det du stresser over vente til i morgen?',
      'Når tok du sist en ordentlig pause?',
      'Hva ville hjulpet deg å føle deg litt lettere akkurat nå?',
      'Er det noe du kan si nei til eller delegere?',
      'Hvis du kunne ta bort én ting fra listen din, hva ville det vært?',
      'Hva er én liten ting du kan gjøre for deg selv i dag?',
    ],
  },
  // ANGST OG FRYKT
  {
    keywords: ['redd', 'engstelig', 'nervøs', 'angst', 'bekymret', 'urolig', 'panikk', 'frykt', 'skummelt', 'skremt', 'hjertebank', 'hyperventilerer', 'svimmel'],
    responses: [
      'Det er helt normalt å føle seg engstelig noen ganger. Du er ikke alene om dette.',
      'Angst kan føles overveldende, men husk at den alltid går over til slutt.',
      'Du er modig som deler dette. Frykt er en naturlig følelse som alle opplever.',
      'Kroppen din prøver å beskytte deg, selv om det kan føles veldig ubehagelig.',
      'Det du beskriver høres virkelig utfordrende ut. Angst kan føles så ekte og skremmende.',
      'Pust. Du er trygg her. Angsten lyver ofte om hvor farlig ting egentlig er.',
      'Jeg forstår at dette er vanskelig. Angst er noe av det tøffeste å håndtere.',
    ],
    reflectionQuestions: [
      'Hva er det verste som kan skje, og hvor sannsynlig er det egentlig?',
      'Kan du ta tre dype pust akkurat nå? Inn... og ut...',
      'Hva har hjulpet deg med angst tidligere?',
      'Er det noe konkret du kan gjøre for å føle deg tryggere?',
      'Hva ville du fortalt deg selv om 5 år ser tilbake på dette?',
      'Merker du hvor i kroppen angsten sitter? Noen ganger hjelper det å kjenne etter.',
      'Hva er én ting du vet er sant, selv når angsten sier noe annet?',
    ],
  },
  // SINNE OG FRUSTRASJON
  {
    keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'oppgitt', 'lei', 'arg', 'provosert', 'trigger', 'eksplodere', 'hate'],
    responses: [
      'Sinne er en naturlig følelse. Det er helt greit å være frustrert.',
      'Det høres ut som noe virkelig har provosert deg. Det er forståelig.',
      'Å føle seg sint betyr ofte at noe viktig for deg er truet eller krenket.',
      'Det tar styrke å erkjenne sinne i stedet for å undertrykke det.',
      'Sinne kan være et tegn på at en grense har blitt krysset. Det er viktig informasjon.',
      'Det er lov å være sint. Følelsen er gyldig, selv om den er ubehagelig.',
      'Jeg hører at du er frustrert. Det er helt forståelig gitt situasjonen.',
    ],
    reflectionQuestions: [
      'Hva tror du ligger bak dette sinnet? Er det noe dypere?',
      'Hva trenger du akkurat nå for å føle deg bedre?',
      'Er det noe du kan gjøre for å slippe ut litt av frustrasjonen på en trygg måte?',
      'Hva ville vært en konstruktiv måte å håndtere dette på?',
      'Når du er roligere, hva tror du du vil tenke om situasjonen?',
      'Er det noe du egentlig vil si til noen, men ikke har sagt?',
      'Hva ville skjedd om du lot sinnet få plass uten å handle på det?',
    ],
  },
  // ENSOMHET
  {
    keywords: ['ensom', 'alene', 'isolert', 'ingen venner', 'utenfor', 'savner', 'forlatt', 'ingen bryr seg', 'usynlig', 'ekskludert'],
    responses: [
      'Ensomhet kan være veldig smertefullt. Du fortjener å føle tilhørighet.',
      'Det er vanligere å føle seg ensom enn mange tror. Du er ikke alene om denne følelsen.',
      'Å føle seg alene betyr ikke at du er alene i verden, selv om det kan føles slik.',
      'Det tar mot å innrømme at man føler seg ensom. Takk for at du deler det.',
      'Ensomhet sier ikke noe om din verdi som menneske. Du er verdifull uansett.',
      'Jeg hører deg. Å føle seg utenfor er en av de vanskeligste følelsene.',
      'Det er vondt å ikke føle seg sett. Du fortjener bedre.',
    ],
    reflectionQuestions: [
      'Er det noen du har lyst til å ta kontakt med, selv om det føles skummelt?',
      'Hva slags forbindelse savner du mest?',
      'Hva er én liten ting du kan gjøre for å føle mer tilhørighet?',
      'Hvilke aktiviteter gir deg følelse av fellesskap?',
      'Hvordan kan du være en god venn for deg selv akkurat nå?',
      'Når følte du deg sist virkelig sett og forstått?',
      'Hva hindrer deg fra å ta kontakt med andre?',
    ],
  },
  // GLEDE OG POSITIVE FØLELSER
  {
    keywords: ['glad', 'lykkelig', 'fornøyd', 'takknemlig', 'bra', 'fantastisk', 'kjempe', 'super', 'herlig', 'topp', 'fint', 'betre', 'bedre'],
    responses: [
      'Så fint å høre! Det er viktig å feire de gode stundene. 🌟',
      'Glede er verdifull. Ta deg tid til å virkelig kjenne på den.',
      'Det varmer å høre at du har det bra! Fortell meg mer!',
      'Fantastisk! Positive følelser fortjener oppmerksomhet og plass.',
      'Det gleder meg å høre! Slike øyeblikk er viktige å ta vare på.',
      'Herlig! Hva er det som gjør at du føler deg så bra?',
      'Så godt å høre noe positivt! Du fortjener gode dager.',
    ],
    reflectionQuestions: [
      'Hva er det som gjør deg glad akkurat nå?',
      'Hvordan kan du ta vare på denne følelsen?',
      'Hvem har du lyst til å dele denne gleden med?',
      'Hva kan du gjøre for å ha flere slike øyeblikk?',
      'Hva er du mest takknemlig for i dag?',
      'Hvordan kan du huske denne følelsen når tyngre dager kommer?',
    ],
  },
  // SØVN OG HVILE
  {
    keywords: ['søvn', 'sover', 'våken', 'insomni', 'trøtt', 'hvile', 'natt', 'mareritt', 'drømmer', 'kveld', 'morgen', 'sovne'],
    responses: [
      'Søvnproblemer kan påvirke hele livet. Det er viktig å ta det på alvor.',
      'Kroppen trenger hvile for å fungere optimalt. Det er ikke latskap å trenge søvn.',
      'Mange sliter med søvn. Du er absolutt ikke alene om dette.',
      'God søvnhygiene kan gjøre stor forskjell. Små endringer kan hjelpe mye.',
      'Netter uten søvn er utmattende. Jeg forstår at du sliter.',
      'Søvn er så grunnleggende viktig. Det er frustrerende når den ikke kommer.',
    ],
    reflectionQuestions: [
      'Har du en fast leggetidsrutine?',
      'Hva holder deg våken om natten - tanker eller fysisk uro?',
      'Hvordan er skjermbruken din før sengetid?',
      'Hva hjelper deg vanligvis med å roe ned?',
      'Har du prøvd avslapningsøvelser før du legger deg?',
      'Er det bekymringer som holder deg våken?',
      'Hvordan ser soverommet ditt ut - er det et godt sted å hvile?',
    ],
  },
  // JOBB OG STUDIER
  {
    keywords: ['jobb', 'arbeid', 'kollega', 'sjef', 'karriere', 'skole', 'studier', 'eksamen', 'karakterer', 'deadline', 'møte', 'prosjekt', 'oppsigelse', 'sparken'],
    responses: [
      'Jobb og studier kan være krevende. Det er viktig å finne balanse.',
      'Det er normalt å ha utfordringer på jobb eller skole. Du er ikke alene.',
      'Husk at du er mer enn jobben eller studiene dine. Du har verdi uansett.',
      'Alle har perioder med utfordringer i arbeidslivet. Det går over.',
      'Arbeidspress kan være tungt. Det er lov å synes det er vanskelig.',
      'Jeg hører at jobben/studiene tynger deg. Det er forståelig.',
    ],
    reflectionQuestions: [
      'Hva er den største utfordringen du står overfor akkurat nå?',
      'Hva gir deg energi i arbeidet/studiene dine?',
      'Har du satt grenser mellom jobb/studier og fritid?',
      'Hva ville hjulpet deg å føle mer mestring?',
      'Er det noen du kan snakke med om dette på jobb/skole?',
      'Hva ville du gjort annerledes hvis du ikke var redd for å feile?',
      'Hvordan tar du vare på deg selv utenfor jobb/studier?',
    ],
  },
  // RELASJONER OG FORHOLD
  {
    keywords: ['forhold', 'kjæreste', 'partner', 'ektefelle', 'familie', 'foreldre', 'barn', 'venn', 'venner', 'kjærligheit', 'brudd', 'skilsmisse', 'krangel', 'konflikt', 'svik', 'utroskap'],
    responses: [
      'Relasjoner kan være både givende og utfordrende. Det er helt normalt.',
      'Det er normalt å ha oppturer og nedturer i forhold til andre mennesker.',
      'Alle relasjoner krever arbeid og kommunikasjon. Det er ikke alltid lett.',
      'Det høres ut som dette er viktig for deg. Relasjoner betyr mye.',
      'Mennesker vi er glad i kan også såre oss mest. Det er smertefullt.',
      'Jeg hører at det er vanskelig i relasjonen. Det tar på kreftene.',
    ],
    reflectionQuestions: [
      'Hva trenger du mest fra denne relasjonen akkurat nå?',
      'Har du fortalt den andre personen hvordan du føler deg?',
      'Hva verdsetter du mest ved denne relasjonen?',
      'Er det noe du ønsker var annerledes?',
      'Hvordan kan du ta vare på deg selv i denne situasjonen?',
      'Hva ville du rådet en venn til å gjøre i samme situasjon?',
      'Er det grenser du trenger å sette?',
    ],
  },
  // SELVFØLELSE OG SELVVERD
  {
    keywords: ['selvfølelse', 'verdiløs', 'dårlig', 'flink nok', 'mislykket', 'skam', 'flau', 'dum', 'stygg', 'taper', 'feiling', 'perfekt', 'sammenligne'],
    responses: [
      'Dine følelser om deg selv er viktige, men de definerer ikke hvem du er.',
      'Alle har perioder med dårlig selvfølelse. Du er ikke alene om dette.',
      'Du fortjener å behandle deg selv med like mye vennlighet som du viser andre.',
      'Det vi forteller oss selv påvirker hvordan vi har det. Indre kritikk kan være brutal.',
      'Du er nok. Akkurat som du er. Det er ikke noe du må bevise.',
      'Den indre kritikeren kan være veldig hard. Du fortjener mer medfølelse.',
      'Skam er en tung følelse å bære. Du trenger ikke bære den alene.',
    ],
    reflectionQuestions: [
      'Hva ville du sagt til en venn som følte det samme?',
      'Kan du nevne tre ting du liker ved deg selv?',
      'Hvor kommer disse tankene fra? Er de virkelig dine egne?',
      'Hva har du oppnådd som du er stolt av?',
      'Hvordan kan du være snillere mot deg selv i dag?',
      'Sammenligner du deg med andres "utstillingsvindu"?',
      'Hva ville du si til deg selv som barn?',
    ],
  },
  // MOTIVASJON OG MENING
  {
    keywords: ['motivasjon', 'mening', 'formål', 'hensikt', 'hvorfor', 'poeng', 'orker ikke', 'gidder ikke', 'meningsløst', 'tom', 'apatisk', 'likegyldig'],
    responses: [
      'Det er helt normalt å miste motivasjonen noen ganger. Det betyr ikke at noe er galt med deg.',
      'Mangel på mening kan føles tungt. Det er en viktig følelse å utforske.',
      'Noen ganger trenger vi en pause for å finne tilbake til det som betyr noe.',
      'Det høres ut som du leter etter noe mer. Det er et viktig tegn.',
      'Apati kan være et tegn på at noe trenger å endre seg. Kroppen og sinnet snakker til deg.',
      'Det er lov å ha dager der ingenting føles meningsfullt. Det går over.',
    ],
    reflectionQuestions: [
      'Hva pleide å gi deg energi og glede?',
      'Er det noe lite du kunne gjort i dag som ville føles meningsfullt?',
      'Når følte du deg sist virkelig engasjert i noe?',
      'Hva drømte du om da du var yngre?',
      'Er det noe du har lyst til å prøve, men ikke har turt?',
      'Hva ville en meningsfull dag sett ut for deg?',
    ],
  },
  // SKYLD OG ANGER
  {
    keywords: ['skyldig', 'skyld', 'angrer', 'anger', 'beklager', 'feil', 'dummet meg ut', 'ødelagt', 'skadet', 'såret noen'],
    responses: [
      'Skyld kan være tung å bære. Det viser at du bryr deg om andre.',
      'Alle gjør feil. Det er en del av å være menneske.',
      'Anger kan være et tegn på at du har lært noe viktig.',
      'Det tar mot å innrømme når man har gjort noe galt.',
      'Å føle skyld kan være konstruktivt hvis det fører til endring, men ikke hvis det bare tærer på deg.',
      'Du fortjener tilgivelse - også fra deg selv.',
    ],
    reflectionQuestions: [
      'Er det noe du kan gjøre for å rette opp i situasjonen?',
      'Hva har du lært av denne erfaringen?',
      'Ville du tilgitt en venn som hadde gjort det samme?',
      'Hva trenger du for å kunne gå videre?',
      'Er skyldfølelsen proporsjonal med det som faktisk skjedde?',
      'Hvordan kan du behandle deg selv med mer medfølelse?',
    ],
  },
  // ENDRING OG USIKKERHET
  {
    keywords: ['forandring', 'endring', 'usikker', 'vet ikke', 'forvirret', 'valg', 'beslutning', 'fremtid', 'veien videre', 'hva skal jeg gjøre', 'rådvill', 'lost'],
    responses: [
      'Usikkerhet kan føles veldig ubehagelig. Det er helt naturlig.',
      'Store valg er vanskelige. Det er greit å bruke tid på dem.',
      'Forvirring kan være et tegn på at du er i en overgangsfase. Det er vekst.',
      'Du trenger ikke ha alle svarene akkurat nå.',
      'Det er modig å innrømme at man er usikker. Mange later som de vet alt.',
      'Noen ganger er det å ikke vite en del av reisen.',
    ],
    reflectionQuestions: [
      'Hva er du mest redd for ved denne situasjonen?',
      'Hvis du visste at du ikke kunne feile, hva ville du valgt?',
      'Hva sier magefølelsen din?',
      'Hva er det verste og beste utfallet?',
      'Hvem kjenner deg godt nok til å gi deg råd?',
      'Hva ville fremtidige deg ønske at du gjorde nå?',
    ],
  },
  // KROPP OG HELSE
  {
    keywords: ['kropp', 'syk', 'vondt', 'smerte', 'helse', 'lege', 'sykdom', 'diagnose', 'medisiner', 'vond', 'hodepine', 'kvalm'],
    responses: [
      'Fysisk ubehag påvirker hele oss. Kropp og sinn henger sammen.',
      'Det er viktig å lytte til kroppen din. Den forteller deg noe.',
      'Helseutfordringer kan være veldig belastende. Jeg forstår.',
      'Du fortjener å bli tatt på alvor med det du opplever.',
      'Kroniske plager er utmattende. Det er lov å synes det er tungt.',
    ],
    reflectionQuestions: [
      'Har du fått snakket med noen profesjonelle om dette?',
      'Hvordan påvirker dette hverdagen din?',
      'Hva hjelper deg å håndtere ubehaget?',
      'Tar du godt nok vare på deg selv?',
      'Er det noe jeg kan hjelpe deg med å tenke gjennom?',
    ],
  },
  // HVERDAGSLIGE TING
  {
    keywords: ['hei', 'hallo', 'hva skjer', 'god dag', 'morn', 'kveld', 'takk', 'fint', 'ok', 'greit'],
    responses: [
      'Hei! 👋 Hvordan har du det i dag?',
      'Hallo! Fint at du tar kontakt. Hva tenker du på?',
      'Hei der! Jeg er her hvis du vil prate om noe.',
      'God dag til deg også! Hvordan går det?',
      'Hyggelig å høre fra deg! Er det noe spesielt på hjertet?',
    ],
    reflectionQuestions: [
      'Hvordan har dagen din vært så langt?',
      'Er det noe du har lyst til å snakke om?',
      'Hva bringer deg hit i dag?',
    ],
  },
  // TANKER OG GRUBLING
  {
    keywords: ['tenker', 'tanker', 'grubler', 'overtenker', 'hodet', 'stopper ikke', 'rundt og rundt', 'kan ikke slutte', 'tankekjør'],
    responses: [
      'Tankekjør kan være veldig slitsomt. Hodet får liksom aldri fred.',
      'Det er frustrerende når tankene bare går og går.',
      'Overtenking er utmattende. Sinnet trenger også hvile.',
      'Noen ganger hjelper det å få tankene ut - å skrive dem ned eller snakke om dem.',
      'Du er ikke tankene dine. Du er den som observerer dem.',
    ],
    reflectionQuestions: [
      'Hva handler tankene mest om?',
      'Kan du observere tankene uten å følge dem?',
      'Hva ville skjedd om du lot tankene være der uten å kjempe mot dem?',
      'Er det en frykt eller bekymring som driver tankekjøret?',
      'Hva hjelper deg vanligvis å roe ned tankene?',
    ],
  },
];

// Standardsvar når ingen nøkkelord matches - mer varierte og naturlige
const DEFAULT_RESPONSES = [
  'Takk for at du deler. Kan du fortelle meg litt mer?',
  'Jeg hører deg. Hvordan føler du deg med dette?',
  'Det høres ut som det er mye på hjertet ditt. Jeg er her.',
  'Kan du utdype litt mer om hva du tenker på?',
  'Jeg er her for å lytte. Ta den tiden du trenger.',
  'Det er fint at du deler dette med meg. Fortsett gjerne.',
  'Mm, jeg forstår. Fortell meg mer om det.',
  'Det du deler er viktig. Hva mer ligger bak dette?',
  'Jeg setter pris på at du åpner deg. Hvordan påvirker dette deg?',
  'Ta den tiden du trenger. Jeg lytter.',
  'Det høres ut som noe som opptar deg. Hva tenker du mest på?',
  'Jeg er nysgjerrig på å forstå mer. Kan du beskrive det nærmere?',
];

const DEFAULT_QUESTIONS = [
  'Hva er det viktigste for deg akkurat nå?',
  'Hvordan har du det egentlig - helt ærlig?',
  'Hva ville hjulpet deg å føle deg bedre?',
  'Er det noe spesielt du vil snakke om?',
  'Hva trenger du mest akkurat nå?',
  'Hvis du kunne endre én ting i livet ditt, hva ville det vært?',
  'Hva gjør deg glad for tiden?',
  'Er det noe som holder deg våken om natten?',
  'Hva drømmer du om?',
  'Hvordan tar du vare på deg selv i hverdagen?',
  'Hva har gitt deg energi i det siste?',
  'Er det noe du har lyst til å si, men ikke har sagt til noen?',
  'Hva ville du ønsket at noen spurte deg om?',
  'Hvis denne følelsen kunne snakke, hva ville den sagt?',
];

// Velkomstmelding
const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  text: 'Hei! 👋 Jeg er her for å lytte og stille refleksjonsspørsmål. Du kan skrive fritt om det som er på hjertet ditt. Alt du skriver her slettes når du forlater chatten - dette er et trygt rom bare for deg.',
  isUser: false,
  timestamp: new Date(),
};

export default function ChatScreen() {
  const { t } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);

  // Auto-scroll til bunnen når nye meldinger kommer
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Sjekk om teksten inneholder krise-nøkkelord
  const checkForCrisis = (text: string): boolean => {
    const lowerText = text.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
  };

  const findMatchingPattern = (text: string): ResponsePattern | null => {
    const lowerText = text.toLowerCase();
    
    for (const pattern of RESPONSE_PATTERNS) {
      for (const keyword of pattern.keywords) {
        if (lowerText.includes(keyword)) {
          return pattern;
        }
      }
    }
    return null;
  };

  const getRandomItem = <T,>(array: T[]): T => {
    return array[Math.floor(Math.random() * array.length)];
  };

  const generateResponse = (userText: string): string => {
    const pattern = findMatchingPattern(userText);
    
    if (pattern) {
      const response = getRandomItem(pattern.responses);
      const question = getRandomItem(pattern.reflectionQuestions);
      return `${response}\n\n💭 ${question}`;
    } else {
      const response = getRandomItem(DEFAULT_RESPONSES);
      const question = getRandomItem(DEFAULT_QUESTIONS);
      return `${response}\n\n💭 ${question}`;
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Sjekk for krise-innhold FØR vi tømmer input
    const isCrisis = checkForCrisis(inputText);
    
    setInputText('');
    setIsTyping(true);

    // Vis krise-modal hvis nødvendig
    if (isCrisis) {
      setTimeout(() => {
        setShowCrisisModal(true);
        setIsTyping(false);
        
        // Legg til en støttende melding
        const crisisResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Jeg ser at du har det veldig vanskelig akkurat nå. Det er modige av deg å dele dette. Du fortjener hjelp og støtte. Vennligst snakk med noen som kan hjelpe deg. ❤️',
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, crisisResponse]);
      }, 500);
    } else {
      // Normal respons
      setTimeout(() => {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: generateResponse(userMessage.text),
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
      }, 1000 + Math.random() * 1000);
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      'Slett samtale',
      'Er du sikker på at du vil slette hele samtalen?',
      [
        { text: 'Avbryt', style: 'cancel' },
        { 
          text: 'Slett', 
          style: 'destructive',
          onPress: () => setMessages([WELCOME_MESSAGE])
        },
      ]
    );
  };

  const handleSaveMessage = async (message: Message) => {
    try {
      const savedMessage: LocalStorage.SavedChatMessage = {
        id: LocalStorage.generateId(),
        message: message.text,
        savedAt: new Date().toISOString(),
      };
      await LocalStorage.saveChatMessage(savedMessage);
      
      // Oppdater meldingen til å vise at den er lagret
      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, saved: true } : m
      ));
      
      Alert.alert(t('chatMessageSaved'), t('chatMessageSavedDesc'));
    } catch (error) {
      Alert.alert(t('commonError'), t('chatSaveError'));
    }
  };

  const handleCallHelpline = () => {
    Linking.openURL('tel:116123');
  };

  // Krise-modal med hjelpetelefon
  const renderCrisisModal = () => (
    <Modal
      visible={showCrisisModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowCrisisModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.crisisModal}>
          <View style={styles.crisisHeader}>
            <Ionicons name="heart" size={40} color="#E53935" />
            <Text style={styles.crisisTitle}>{t('crisisTitle')}</Text>
          </View>
          
          <Text style={styles.crisisText}>
            {t('crisisMessage')}
          </Text>
          
          <View style={styles.helplineBox}>
            <Text style={styles.helplineLabel}>{t('crisisHelpline')}</Text>
            <Text style={styles.helplineNumber}>{t('crisisHelplineNumber')}</Text>
            <Text style={styles.helplineInfo}>{t('crisisHelplineHours')}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.callButton}
            onPress={handleCallHelpline}
          >
            <Ionicons name="call" size={24} color="#FFF" />
            <Text style={styles.callButtonText}>{t('crisisCallNow')}</Text>
          </TouchableOpacity>
          
          <Text style={styles.otherResources}>Andre ressurser:</Text>
          <Text style={styles.resourceItem}>• Kirkens SOS: 22 40 00 40</Text>
          <Text style={styles.resourceItem}>• Røde Kors: 800 33 321</Text>
          <Text style={styles.resourceItem}>• Alarmtelefonen for barn: 116 111</Text>
          
          <TouchableOpacity 
            style={styles.closeModalButton}
            onPress={() => setShowCrisisModal(false)}
          >
            <Text style={styles.closeModalText}>Lukk</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Refleksjonschat</Text>
          <Text style={styles.headerSubtitle}>Trygt og privat</Text>
        </View>
        <TouchableOpacity onPress={handleClearChat} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={22} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Privacy notice */}
      <View style={styles.privacyNotice}>
        <Ionicons name="shield-checkmark" size={16} color="#4A7C59" />
        <Text style={styles.privacyText}>Meldingene dine lagres ikke og slettes når du forlater</Text>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.isUser ? styles.userBubble : styles.botBubble,
              ]}
            >
              {!message.isUser && (
                <View style={styles.botAvatar}>
                  <Ionicons name="leaf" size={20} color="#4A7C59" />
                </View>
              )}
              <View style={styles.messageWrapper}>
                <View style={[
                  styles.messageContent,
                  message.isUser ? styles.userContent : styles.botContent,
                ]}>
                  <Text style={[
                    styles.messageText,
                    message.isUser ? styles.userText : styles.botText,
                  ]}>
                    {message.text}
                  </Text>
                </View>
                {/* Lagre-knapp - vises ikke på velkomstmeldingen */}
                {message.id !== 'welcome' && (
                  <TouchableOpacity 
                    style={[
                      styles.saveButton,
                      message.saved && styles.saveButtonSaved,
                    ]}
                    onPress={() => !message.saved && handleSaveMessage(message)}
                    disabled={message.saved}
                  >
                    <Ionicons 
                      name={message.saved ? "bookmark" : "bookmark-outline"} 
                      size={16} 
                      color={message.saved ? "#4A7C59" : colors.text.tertiary} 
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
          
          {isTyping && (
            <View style={[styles.messageBubble, styles.botBubble]}>
              <View style={styles.botAvatar}>
                <Ionicons name="leaf" size={20} color="#4A7C59" />
              </View>
              <View style={[styles.messageContent, styles.botContent]}>
                <Text style={styles.typingText}>Skriver...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Skriv det som er på hjertet ditt..."
            placeholderTextColor={colors.text.tertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity 
            onPress={handleSend}
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            disabled={!inputText.trim()}
          >
            <Ionicons 
              name="send" 
              size={22} 
              color={inputText.trim() ? '#FFF' : colors.text.tertiary} 
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Crisis Modal */}
      {renderCrisisModal()}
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  clearButton: {
    padding: spacing.xs,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(74, 124, 89, 0.1)',
    gap: spacing.xs,
  },
  privacyText: {
    fontSize: typography.sizes.xs,
    color: '#4A7C59',
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-end',
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  botBubble: {
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  messageContent: {
    maxWidth: '80%',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  userContent: {
    backgroundColor: '#4A7C59',
    borderBottomRightRadius: 4,
    marginLeft: 'auto',
  },
  botContent: {
    backgroundColor: colors.background.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  messageText: {
    fontSize: typography.sizes.md,
    lineHeight: 22,
  },
  userText: {
    color: '#FFF',
  },
  botText: {
    color: colors.text.primary,
  },
  typingText: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    backgroundColor: colors.background.primary,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4A7C59',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.ui.border,
  },
  // Crisis modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  crisisModal: {
    backgroundColor: '#FFF',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  crisisHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  crisisTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
    marginTop: spacing.sm,
  },
  crisisText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  helplineBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: '#4A7C59',
  },
  helplineLabel: {
    fontSize: typography.sizes.sm,
    color: '#4A7C59',
    fontWeight: typography.weights.medium as any,
  },
  helplineNumber: {
    fontSize: 36,
    fontWeight: typography.weights.bold as any,
    color: '#2E7D32',
    marginVertical: spacing.xs,
  },
  helplineInfo: {
    fontSize: typography.sizes.sm,
    color: '#4A7C59',
  },
  callButton: {
    flexDirection: 'row',
    backgroundColor: '#4A7C59',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    width: '100%',
    justifyContent: 'center',
  },
  callButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  otherResources: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.semibold as any,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  resourceItem: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  closeModalButton: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  closeModalText: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
  },
  messageWrapper: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  saveButton: {
    padding: spacing.xs,
    marginTop: 4,
    opacity: 0.7,
  },
  saveButtonSaved: {
    opacity: 1,
  },
});
