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
// Nøkkelord og svar-mønstre - SUPER UTVIDET versjon
const RESPONSE_PATTERNS: ResponsePattern[] = [
  // ============ TRISTHET OG SORG ============
  {
    keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'gråt', 'sorg', 'miste', 'mistet', 'dødsfall', 'død', 'tom', 'håpløs', 'melankolsk', 'vondt i hjertet', 'knust', 'ødelagt innvendig', 'gråte', 'tårer'],
    responses: [
      'Det høres ut som du har det vanskelig akkurat nå. Det er helt greit å føle seg trist. 💙',
      'Jeg hører deg. Tristhet er tungt å bære, men du trenger ikke bære det alene.',
      'Det tar mot å dele at du føler deg nedfor. Takk for at du stoler på meg.',
      'Noen dager er bare tunge. Det er lov å ikke være okay.',
      'Jeg skulle ønske jeg kunne gi deg en klem akkurat nå. 💙',
      'Det du føler er helt forståelig. Tristhet er en del av det å være menneske.',
      'Tårene dine er gyldige. De forteller at noe er viktig for deg.',
    ],
    reflectionQuestions: [
      'Hva tror du utløste denne følelsen?',
      'Hvis triststheten kunne snakke, hva ville den sagt?',
      'Hva pleier å trøste deg når du har det slik?',
      'Er det noen som vet hvordan du egentlig har det?',
      'Hva ville du sagt til en venn som følte det samme?',
    ],
    followUp: [
      'Hvordan føles det å snakke om det?',
      'Vil du fortelle mer om hva som skjedde?',
      'Har du følt deg slik lenge?',
    ],
  },
  // ============ SORG OG TAP (spesifikt) ============
  {
    keywords: ['mistet noen', 'døde', 'begravelse', 'savner', 'borte for alltid', 'aldri se igjen', 'sorgprosess', 'sørger', 'tomrom', 'hull i hjertet'],
    responses: [
      'Jeg er så lei meg for tapet ditt. Sorg er kjærlighetens pris, og det viser hvor mye denne personen betydde for deg. 💙',
      'Det finnes ingen riktig måte å sørge på. Ta den tiden du trenger.',
      'Tapet du føler er så virkelig. Det er ingen tidsfrist på sorg.',
      'Å miste noen vi er glad i er noe av det vanskeligste vi opplever. Jeg er her.',
      'Sorgen din viser dybden av kjærligheten du bar. Det er vakkert, selv om det er vondt.',
    ],
    reflectionQuestions: [
      'Vil du fortelle meg om personen du har mistet?',
      'Hva er det fineste minnet du har sammen?',
      'Hvordan hedrer du minnet deres i hverdagen?',
      'Hvem kan du snakke med om sorgen din?',
      'Hva tror du de ville sagt til deg nå?',
    ],
    followUp: [
      'Det høres ut som en fantastisk person. Fortell mer...',
      'Hvordan har du det i dag sammenlignet med for en uke siden?',
    ],
  },
  // ============ ANGST OG PANIKK ============
  {
    keywords: ['angst', 'panikk', 'panikkangst', 'panikanfall', 'redd', 'engstelig', 'nervøs', 'urolig', 'bekymret', 'hjertebank', 'hyperventilerer', 'svimmel', 'kvalm av angst', 'skjelver', 'frykt', 'skremt', 'redd for'],
    responses: [
      'Angst er så ubehagelig. Men husk - kroppen din prøver å beskytte deg, selv om det ikke føles slik.',
      'Pust med meg. Inn... 1, 2, 3, 4... Ut... 1, 2, 3, 4... Du er trygg akkurat nå.',
      'Jeg vet at angst kan føles overveldende. Den lyver ofte om hvor farlig ting er.',
      'Du er modig som deler dette. Angst er en av de tøffeste følelsene å håndtere.',
      'Det du kjenner i kroppen er ubehagelig, men det er ikke farlig. Det går over.',
      'Angsten føles enorm akkurat nå, men den er midlertidig. Prøv å observere den uten å kjempe.',
    ],
    reflectionQuestions: [
      'Kan du kjenne etter - hvor sitter angsten i kroppen din akkurat nå?',
      'Hva er det verste du er redd for skal skje? Og hvor sannsynlig er det egentlig?',
      'Hva har hjulpet deg gjennom angst før?',
      'Kan du nevne 5 ting du ser rundt deg akkurat nå? (grounding)',
      'Hva ville du sagt til deg selv om du så tilbake på dette om en uke?',
    ],
    followUp: [
      'Hvordan er pusten din nå?',
      'Føler du at angsten letter litt?',
      'Hva trenger du mest akkurat nå?',
    ],
  },
  // ============ BEKYMRING (kronisk) ============
  {
    keywords: ['bekymrer meg', 'bekymret for', 'tenker hele tiden', 'hva hvis', 'kan ikke slutte å tenke', 'grubler', 'overtenker', 'tankekjør', 'hodet stopper aldri', 'rundt og rundt'],
    responses: [
      'Å bekymre seg kan være så slitsomt. Hodet bare går og går, ikke sant?',
      'Det høres ut som tankene dine jobber overtid. Det må være utmattende.',
      'Bekymring er som å betale renter på en gjeld som kanskje aldri kommer. Slitsomt.',
      'Du er ikke tankene dine. Du er den som observerer dem. Det er en viktig forskjell.',
      'Tankekjør er ekstra ille om natten. Kjenner du deg igjen i det?',
    ],
    reflectionQuestions: [
      'Hva er den største bekymringen din akkurat nå?',
      'Hvis bekymringen var en person, hva prøver den å beskytte deg mot?',
      'Er det noe du faktisk kan gjøre med situasjonen, eller er det utenfor din kontroll?',
      'Hva ville skjedd om du lot tanken være der uten å følge den?',
      'Når på døgnet er tankekjøret verst?',
    ],
  },
  // ============ STRESS OG UTBRENTHET ============
  {
    keywords: ['stress', 'stresset', 'overveldet', 'mye å gjøre', 'sliten', 'utmattet', 'utbrent', 'kaos', 'rekker ikke', 'for mye', 'kollapse', 'går på tomgang', 'tom for energi', 'orker ikke mer', 'presset'],
    responses: [
      'Det høres ut som du bærer alt for mye akkurat nå. Det er ikke rart du er sliten.',
      'Stress over tid tærer på kropp og sinn. Du fortjener hvile.',
      'Du trenger ikke fikse alt i dag. Hva er det aller viktigste akkurat nå?',
      'Kroppen din roper på en pause. Hører du den?',
      'Utbrenthet er alvorlig. Det er ikke latskap å trenge hvile - det er nødvendighet.',
      'La meg minne deg på: Du er et menneske, ikke en maskin. 💚',
    ],
    reflectionQuestions: [
      'Hva kan du si nei til i dag? Hva må egentlig ikke gjøres?',
      'Når tok du sist en skikkelig pause - helt uten skjerm eller produktivitet?',
      'Hva gir deg energi? Og hva tapper deg?',
      'Hvis du kunne delegere én ting, hva ville det vært?',
      'Hva ville du gjort annerledes hvis du satte deg selv først?',
    ],
  },
  // ============ SINNE OG FRUSTRASJON ============
  {
    keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'drittlei', 'forbanna', 'hater', 'raseri', 'arg', 'provosert', 'eksplodere', 'koker', 'fly i flansen'],
    responses: [
      'Sinne er en viktig følelse. Det forteller deg at noe er galt eller urettferdig.',
      'Det høres ut som noe virkelig har truffet en nerve. Det er forståelig.',
      'Du har lov til å være sint. Følelsen er gyldig, selv om den er ubehagelig.',
      'Sinne er ofte beskyttelse for noe sårbart under overflaten. Hva tror du det er?',
      'Det tar mot å innrømme at man er rasende. Mange undertrykker det.',
    ],
    reflectionQuestions: [
      'Hva utløste dette sinnet? Hva skjedde egentlig?',
      'Hvis sinnet ditt hadde en stemme, hva ville det sagt?',
      'Er det en grense som har blitt krysset?',
      'Hva trenger du for å kjenne deg bedre - å lufte det, eller å få løst noe?',
      'Når du tenker tilbake om en time, hva tror du du vil føle da?',
    ],
  },
  // ============ ENSOMHET ============
  {
    keywords: ['ensom', 'alene', 'isolert', 'ingen venner', 'utenfor', 'forlatt', 'usynlig', 'ingen bryr seg', 'ekskludert', 'ingen å snakke med', 'helt alene', 'føler meg alene'],
    responses: [
      'Ensomhet er så smertefullt. Du fortjener å føle tilhørighet og nærhet.',
      'Å føle seg alene, selv i et rom fullt av folk, er en av de tøffeste følelsene.',
      'Du er ikke alene om å føle deg ensom. Ironisk nok er det vanligere enn vi tror.',
      'Jeg hører deg. Det å ikke føle seg sett er vondt på en helt egen måte.',
      'Ensomheten din sier ikke noe om hvor verdifull du er. Du er verdifull. 💙',
    ],
    reflectionQuestions: [
      'Hva slags forbindelse savner du mest - nærhet, forståelse, eller noe annet?',
      'Er det noen du kunne tatt kontakt med, selv om det føles skummelt?',
      'Hva gjør du for å ta vare på deg selv når du er alene?',
      'Når følte du deg sist virkelig sett og forstått av noen?',
      'Hva hindrer deg fra å koble med andre?',
    ],
  },
  // ============ SELVFØLELSE OG SELVKRITIKK ============
  {
    keywords: ['hater meg selv', 'er verdiløs', 'dum', 'stygg', 'flink nok', 'mislykket', 'taper', 'skammer meg', 'flau', 'ikke bra nok', 'dårlig', 'feil med meg', 'ubrukelig', 'ikke verdt'],
    responses: [
      'Den indre kritikeren din høres brutal ut. Du fortjener mer medfølelse fra deg selv. 💙',
      'Ville du sagt de samme tingene til en venn? Sannsynligvis ikke. Du fortjener samme vennlighet.',
      'De tankene du har om deg selv er ikke fakta - de er tanker. Viktig forskjell.',
      'Du er så mye mer enn det kritikeren forteller deg. Jeg ser det.',
      'Skam får oss til å gjemme oss. Men du trenger ikke gjemme deg her.',
    ],
    reflectionQuestions: [
      'Hvis en venn snakket om seg selv slik du gjør, hva ville du sagt til dem?',
      'Hvor tror du disse tankene om deg selv kommer fra?',
      'Kan du nevne én ting - bare én - som du gjør bra?',
      'Hva ville yngre deg tenkt om hvordan du snakker til deg selv?',
      'Er det en stemme fra fortiden som snakker når du kritiserer deg selv?',
    ],
  },
  // ============ SKAM OG SKYLD ============
  {
    keywords: ['skammer meg', 'føler meg skyldig', 'angrer', 'min feil', 'ødelagt alt', 'gjort noe galt', 'såret noen', 'dum ting', 'flau over', 'burde ikke'],
    responses: [
      'Skam er en av de tyngste følelsene. Men den definerer ikke hvem du er.',
      'Å føle skyld kan bety at du har en sterk moral. Men skyld skal ikke bo permanent.',
      'Alle gjør ting de angrer på. Det gjør deg menneskelig, ikke dårlig.',
      'Du fortjener tilgivelse - også fra deg selv.',
      'Skam vokser i mørket. Ved å snakke om det, tar du bort noe av kraften dens.',
    ],
    reflectionQuestions: [
      'Er det mulig å gjøre opp for det du angrer på?',
      'Hva har du lært av denne erfaringen?',
      'Hvis en venn fortalte deg om samme feil, hva ville du sagt?',
      'Er skyldfølelsen proporsjonal med det som faktisk skjedde?',
      'Hva trenger du for å kunne tilgi deg selv?',
    ],
  },
  // ============ SØVNPROBLEMER ============
  {
    keywords: ['kan ikke sove', 'søvnløs', 'insomni', 'våken', 'sover dårlig', 'mareritt', 'våkner', 'trøtt', 'utslitt', 'sover ikke', 'ligge våken'],
    responses: [
      'Søvnproblemer er så slitende. Hele dagen blir tyngre når nettene er dårlige.',
      'Å ligge våken med tankene på høygir er frustrerende. Jeg skjønner.',
      'Søvn er så grunnleggende viktig. Når den mangler, merkes det overalt.',
      'Har hodet ditt vanskelig for å skru seg av om kvelden?',
      'Dårlig søvn påvirker alt - humør, energi, tålmodighet. Du er ikke lat som er sliten.',
    ],
    reflectionQuestions: [
      'Hva holder deg våken - er det tanker, eller fysisk uro?',
      'Hvordan ser kvelden din ut før du legger deg?',
      'Hva hjelper deg vanligvis å roe ned?',
      'Er det noe som bekymrer deg som dukker opp akkurat når du skal sove?',
      'Har du prøvt å skrive ned tankene dine før sengetid?',
    ],
  },
  // ============ JOBB OG ARBEIDSLIV ============
  {
    keywords: ['jobben', 'jobb', 'arbeid', 'sjef', 'kollega', 'kollegaer', 'møte', 'deadline', 'oppsigelse', 'sparket', 'arbeidsledig', 'jobbsøking', 'karriere', 'lønning'],
    responses: [
      'Jobb tar så mye av tiden og energien vår. Det er ikke rart det påvirker deg.',
      'Arbeidslivet kan være krevende. Husk at du er mer enn jobben din.',
      'Det høres ut som jobbsituasjonen tynger deg. Vil du fortelle mer?',
      'Problemer på jobb kan føles altoppslukende. Men det finnes løsninger.',
      'Å føle seg mislykket på jobb betyr ikke at du er mislykket som person.',
    ],
    reflectionQuestions: [
      'Hva er det som tynger deg mest med jobben akkurat nå?',
      'Hva ville drømmejobben din sett ut?',
      'Er det noen på jobb du kan snakke med om dette?',
      'Hva er grensen mellom jobb og privatliv for deg?',
      'Hva gir deg energi i arbeidshverdagen? Og hva tapper deg?',
    ],
  },
  // ============ STUDIER OG SKOLE ============
  {
    keywords: ['skole', 'studier', 'eksamen', 'karakterer', 'lekser', 'studerer', 'universitet', 'student', 'fag', 'forelesning', 'prøve', 'test'],
    responses: [
      'Skolepress kan være enormt. Du er ikke alene om å kjenne på det.',
      'Karakterer måler ikke verdien din som menneske. Husk det.',
      'Det er mye press på unge i dag. Det er forståelig at du sliter.',
      'Studietiden kan være overveldende. Både faglig og sosialt.',
      'Du gjør så godt du kan. Noen ganger er det godt nok.',
    ],
    reflectionQuestions: [
      'Hva stresser deg mest med studiene akkurat nå?',
      'Hva ville skjedd hvis du ikke presterte perfekt?',
      'Tar du nok pauser, eller kjører du non-stop?',
      'Hvem kan du snakke med hvis ting blir for mye?',
      'Hva motiverte deg til å studere dette i utgangspunktet?',
    ],
  },
  // ============ KJÆRLIGHET OG PARFORHOLD ============
  {
    keywords: ['kjæreste', 'partner', 'samboer', 'forelsket', 'elsker', 'forhold', 'kjærlighet', 'dater', 'dating', 'eksen', 'brudd', 'slått opp', 'singel', 'utroskap', 'svik'],
    responses: [
      'Kjærlighet kan være det vakreste og det vondeste samtidig.',
      'Hjertesorg er en av de mest intense smertene vi kan føle. Jeg forstår.',
      'Relasjoner er kompliserte. Det er ikke alltid tydelig hva som er riktig.',
      'Å åpne seg for noen er sårbart. Det tar mot.',
      'Brudd er som en sorg. Gi deg selv tid til å heles.',
    ],
    reflectionQuestions: [
      'Hva er det du trenger mest fra forholdet ditt akkurat nå?',
      'Føler du deg sett og hørt av partneren din?',
      'Hva er du redd for i denne situasjonen?',
      'Hva ville du rådet en venn til i samme situasjon?',
      'Hva lærte du av dette forholdet, uansett utfall?',
    ],
  },
  // ============ FAMILIE ============
  {
    keywords: ['familie', 'foreldre', 'mamma', 'pappa', 'mor', 'far', 'søsken', 'bror', 'søster', 'barn', 'besteforeldre', 'familiefest', 'familieproblemer'],
    responses: [
      'Familie kan være komplisert. De kjenner knappene våre fordi de installerte dem.',
      'Familirelasjoner vekker sterke følelser - både gode og vanskelige.',
      'Det er ikke alltid lett å balansere egne behov med familiens forventninger.',
      'Noen familier er nærere enn andre. Det er greit å sette grenser.',
      'Familiebånd kan være både en styrke og en kilde til smerte.',
    ],
    reflectionQuestions: [
      'Hva er det vanskeligste i familierelasjonen akkurat nå?',
      'Hvilke grenser trenger du kanskje å sette?',
      'Hva ønsker du at familien din forsto bedre?',
      'Er det mønster fra barndommen som påvirker deg i dag?',
      'Hva verdsetter du mest ved familien din?',
    ],
  },
  // ============ VENNSKAP ============
  {
    keywords: ['venn', 'venner', 'vennskap', 'bestevenn', 'vennegjeng', 'føler meg utenfor', 'utelatt', 'sviktet av', 'mistet venner', 'vokst fra hverandre'],
    responses: [
      'Vennskap er viktig for oss. Det er vondt når de ikke fungerer.',
      'Å føle seg utenfor vennegruppen er smertefullt. Du fortjener bedre.',
      'Vennskap endrer seg over tid. Noen varer, andre gjør det ikke.',
      'Gode venner er vanskelige å finne. Det er normalt å slite med det.',
      'Du fortjener venner som ser deg og verdsetter deg.',
    ],
    reflectionQuestions: [
      'Hva slags venn ønsker du å ha i livet ditt?',
      'Hva kan du gjøre for å pleie vennskapene du har?',
      'Er det noen du har mistet kontakten med som du savner?',
      'Hva gjør deg til en god venn?',
      'Setter du grenser i vennskapene dine?',
    ],
  },
  // ============ KROPP OG HELSE ============
  {
    keywords: ['syk', 'vondt', 'smerte', 'kropp', 'helse', 'lege', 'sykdom', 'diagnose', 'medisin', 'hodepine', 'mage', 'kronisk', 'trening'],
    responses: [
      'Fysisk helse påvirker alt - humør, energi, tanker. Det henger sammen.',
      'Kroniske plager er utmattende. Det er tøft å leve med smerte.',
      'Kroppen din forteller deg noe. Lytter du til den?',
      'Det er frustrerende når kroppen ikke samarbeider.',
      'Helseutfordringer kan føles ensomt. Mange forstår ikke.',
    ],
    reflectionQuestions: [
      'Hvordan påvirker dette hverdagen din?',
      'Har du noen du kan snakke med om helsen din?',
      'Hva gjør du for å ta vare på kroppen din?',
      'Hva hjelper deg å håndtere ubehaget?',
      'Føler du deg hørt av helsevesenet?',
    ],
  },
  // ============ MOTIVASJON OG MENING ============
  {
    keywords: ['motivasjon', 'mening', 'poeng', 'formål', 'hvorfor', 'meningsløst', 'tomt', 'apatisk', 'likegyldig', 'gidder ikke', 'orker ikke', 'hva er vitsen'],
    responses: [
      'Mangel på motivasjon og mening er tyngre enn folk tror. Jeg hører deg.',
      'Det er normalt å miste gnisten noen ganger. Det betyr ikke at den er borte for alltid.',
      'Apati kan være et tegn på at noe i livet trenger å endre seg.',
      'Noen dager handler bare om å komme gjennom. Det er nok.',
      'Å lete etter mening er menneskelig. Du er ikke alene om det.',
    ],
    reflectionQuestions: [
      'Hva pleide å gi deg glede og energi?',
      'Er det noe lite du kunne gjort i dag som ville føles meningsfullt?',
      'Når følte du deg sist virkelig engasjert i noe?',
      'Hva drømte du om da du var yngre?',
      'Hva stopper deg fra å prøve noe nytt?',
    ],
  },
  // ============ ENDRING OG USIKKERHET ============
  {
    keywords: ['forandring', 'endring', 'usikker', 'vet ikke', 'forvirret', 'valg', 'beslutning', 'fremtid', 'veien videre', 'hva skal jeg gjøre', 'rådvill', 'lost', 'retning'],
    responses: [
      'Usikkerhet er ubehagelig. Vi liker å vite hva som kommer.',
      'Store valg er skumle. Det er greit å bruke tid på dem.',
      'Du trenger ikke ha alle svarene akkurat nå.',
      'Forvirring kan bety at du er i en viktig overgangsfase.',
      'Å ikke vite veien videre er tøft. Men det åpner også muligheter.',
    ],
    reflectionQuestions: [
      'Hva er du mest redd for ved denne situasjonen?',
      'Hvis du visste at du ikke kunne feile, hva ville du valgt?',
      'Hva sier magefølelsen din?',
      'Hvem kjenner deg godt nok til å gi deg råd?',
      'Hva ville fremtidige deg ønske at du gjorde nå?',
    ],
  },
  // ============ HVERDAGSLIGE HILSENER ============
  {
    keywords: ['hei', 'hallo', 'heisann', 'heia', 'god dag', 'god morgen', 'god kveld', 'morn', 'halla'],
    responses: [
      'Hei! 👋 Fint at du tar kontakt. Hvordan har du det i dag?',
      'Hei der! Jeg er her for deg. Hva tenker du på?',
      'Hallo! 😊 Hyggelig å høre fra deg. Hvordan går det?',
      'Hei! Hvordan har dagen din vært så langt?',
      'Heisann! Er det noe spesielt på hjertet ditt i dag?',
    ],
    reflectionQuestions: [
      'Hvordan vil du beskrive dagen din med tre ord?',
      'Er det noe du har lyst til å snakke om?',
      'Hva bringer deg hit akkurat nå?',
    ],
  },
  // ============ TAKKNEMLIGHET OG POSITIVE TING ============
  {
    keywords: ['takk', 'takknemlig', 'glad', 'lykkelig', 'bra', 'fantastisk', 'super', 'kjempebra', 'fint', 'bedre', 'fornøyd', 'heldig', 'positiv'],
    responses: [
      'Så fint å høre! 🌟 Det varmer å vite at du har det bra.',
      'Fantastisk! Positive øyeblikk fortjener å feires.',
      'Det gleder meg å høre! Hva er det som gjør deg glad?',
      'Herlig! Ta vare på den følelsen. 💛',
      'Så bra! Det er viktig å legge merke til de gode stundene.',
    ],
    reflectionQuestions: [
      'Hva er det som gjør deg glad akkurat nå?',
      'Hvordan kan du ta vare på denne følelsen?',
      'Hvem har du lyst til å dele gleden med?',
      'Hva er du mest takknemlig for i dag?',
    ],
  },
  // ============ HJELP OG STØTTE ============
  {
    keywords: ['hjelp', 'trenger hjelp', 'vet ikke hva jeg skal gjøre', 'desperat', 'må snakke', 'trenger noen', 'vær så snill'],
    responses: [
      'Jeg er her for deg. Du trenger ikke gå gjennom dette alene. 💙',
      'Det tar mot å be om hjelp. Jeg lytter.',
      'Fortell meg hva som skjer. Jeg er her.',
      'Du har kommet til riktig sted. La oss snakke om det.',
      'Jeg hører at du trenger støtte. Hva kan jeg hjelpe deg med?',
    ],
    reflectionQuestions: [
      'Hva er det viktigste du trenger hjelp med akkurat nå?',
      'Har du noen andre du kan snakke med om dette?',
      'Hva ville hjulpet deg mest akkurat nå?',
    ],
  },
  // ============ SELVSKADING (sensitiv) ============
  {
    keywords: ['kutter', 'selvskading', 'skader meg selv', 'gjør meg selv vondt', 'ris', 'brenner meg'],
    responses: [
      'Jeg hører deg, og jeg er glad du deler dette med meg. Det tar mot. 💙',
      'Selvskading er ofte en måte å håndtere overveldende følelser på. Du fortjener bedre mestringsstrategier.',
      'Du er ikke alene om dette, selv om det kan føles slik. Det finnes hjelp.',
      'Det du føler inni deg må være veldig vondt. Jeg skulle ønske du ikke trengte å skade deg selv.',
    ],
    reflectionQuestions: [
      'Hva trigger vanligvis denne impulsen?',
      'Er det noen du stoler på som du kan snakke med om dette?',
      'Hva kunne du gjort i stedet neste gang følelsen kommer?',
      'Har du vært i kontakt med noen profesjonelle om dette?',
    ],
  },
];

// Standardsvar når ingen nøkkelord matches - mer varierte og naturlige
const DEFAULT_RESPONSES = [
  'Takk for at du deler det med meg. Kan du fortelle litt mer?',
  'Jeg hører deg. Hvordan føles det å si det høyt?',
  'Det høres ut som det er mye på hjertet ditt. Jeg er her for deg.',
  'Kan du utdype litt? Jeg vil gjerne forstå bedre.',
  'Jeg lytter. Ta den tiden du trenger.',
  'Det er fint at du åpner deg. Fortsett gjerne.',
  'Mm, jeg forstår. Fortell meg mer.',
  'Det du deler er viktig. Hva ligger bak dette?',
  'Jeg setter pris på tilliten din. Hvordan påvirker dette deg?',
  'Ta tiden du trenger. Jeg går ingen steder.',
  'Det høres ut som noe som opptar deg mye. Hva tenker du mest på?',
  'Jeg er nysgjerrig på å forstå deg bedre. Kan du beskrive det nærmere?',
  'Det høres betydningsfullt ut. Vil du fortelle mer?',
  'Jeg merker at dette betyr mye for deg. Hva er det viktigste her?',
  'Tusen takk for at du deler. Hvordan har dette påvirket deg?',
];

const DEFAULT_QUESTIONS = [
  'Hva er det viktigste for deg akkurat nå?',
  'Hvordan har du det egentlig - helt ærlig?',
  'Hva ville hjulpet deg å føle deg bedre?',
  'Er det noe spesielt du har lyst til å snakke om?',
  'Hva trenger du mest akkurat nå?',
  'Hvis du kunne endre én ting i livet ditt, hva ville det vært?',
  'Hva gjør deg glad for tiden?',
  'Er det noe som holder deg våken om natten?',
  'Hva drømmer du om?',
  'Hvordan tar du vare på deg selv?',
  'Hva har gitt deg energi i det siste?',
  'Er det noe du har lyst til å si, men aldri har sagt til noen?',
  'Hva ville du ønsket at noen spurte deg om?',
  'Hvis denne følelsen kunne snakke, hva ville den sagt?',
  'Hva ville du fortalt deg selv for fem år siden?',
  'Hva er én ting du er stolt av ved deg selv?',
  'Hvordan ville den ideelle dagen din sett ut?',
  'Hva gjør deg... deg?',
];

// Empatiske responser som kan legges til
const EMPATHY_PHRASES = [
  'Det høres virkelig ut som...',
  'Jeg kan forstå at...',
  'Det gir mening at du føler...',
  'Det er helt forståelig at...',
  'Mange ville følt det samme i din situasjon.',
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
