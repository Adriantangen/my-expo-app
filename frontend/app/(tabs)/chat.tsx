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
      'Det er modighet i å innrømme at man er trist.',
      'Tristhet kommer i bølger. Denne bølgen vil også passere.',
      'Du er ikke svak fordi du føler deg nedfor. Du er menneskelig.',
      'Det er okay å ha dager der alt føles tungt.',
      'Kroppen din ber kanskje om litt ekstra omsorg akkurat nå.',
      'Noen ganger er det eneste man kan gjøre å la seg selv være trist en stund.',
      'Du fortjener medlidenhet - også fra deg selv.',
      'Det at du kjenner på tristhet viser at du er i kontakt med deg selv.',
    ],
    reflectionQuestions: [
      'Hva tror du utløste denne følelsen?',
      'Hvis tristheten kunne snakke, hva ville den sagt?',
      'Hva pleier å trøste deg når du har det slik?',
      'Er det noen som vet hvordan du egentlig har det?',
      'Hva ville du sagt til en venn som følte det samme?',
      'Når begynte du å føle deg slik?',
      'Hva trenger du mest akkurat nå?',
      'Er det noe du savner?',
      'Hva ville gjort denne dagen litt lettere?',
      'Hvem kunne du ringt akkurat nå?',
      'Hva er det vanskeligste med denne følelsen?',
      'Hvordan kjennes tristheten ut i kroppen din?',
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
      'Savnet etter noen vi har mistet blir aldri helt borte, men det blir bærbart med tiden.',
      'Det er helt normalt at sorgen kommer i bølger - noen dager hardere enn andre.',
      'Du trenger ikke "komme over det". Du lærer å leve med det.',
      'Sorgen din er unik, akkurat som forholdet ditt til den du har mistet.',
      'Det er lov å le og gråte på samme dag. Sorg er komplisert.',
    ],
    reflectionQuestions: [
      'Vil du fortelle meg om personen du har mistet?',
      'Hva er det fineste minnet du har sammen?',
      'Hvordan hedrer du minnet deres i hverdagen?',
      'Hvem kan du snakke med om sorgen din?',
      'Hva tror du de ville sagt til deg nå?',
      'Hva savner du mest?',
      'Er det noe du skulle ønske du hadde sagt?',
      'Hvordan tar du vare på deg selv i sorgen?',
      'Hva har hjulpet deg i de tunge stundene?',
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
      'Din angst er reell, selv om faren den varsler om kanskje ikke er det.',
      'Du har overlevd 100% av dine verste dager. Denne også.',
      'Angst er kroppens alarmsystem - noen ganger går det av uten grunn.',
      'Det er utrolig slitsomt å leve med angst. Jeg ser det.',
      'Du er ikke gal. Du har angst. Det er en viktig forskjell.',
      'Pusten er din ankerpunkt. Kom tilbake til den.',
    ],
    reflectionQuestions: [
      'Kan du kjenne etter - hvor sitter angsten i kroppen din akkurat nå?',
      'Hva er det verste du er redd for skal skje?',
      'Hva har hjulpet deg gjennom angst før?',
      'Kan du nevne 5 ting du ser rundt deg akkurat nå?',
      'Hva ville du sagt til deg selv om du så tilbake på dette om en uke?',
      'Hvordan puster du akkurat nå?',
      'Hva triggerte dette?',
      'Er du et trygt sted akkurat nå?',
      'Hva trenger du for å føle deg tryggere?',
      'Hvem kan du ringe hvis det blir for mye?',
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
      'Bekymring er som å betale renter på en gjeld som kanskje aldri kommer.',
      'Du er ikke tankene dine. Du er den som observerer dem.',
      'Tankekjør er ekstra ille om natten, ikke sant?',
      'Hjernen din prøver å beskytte deg ved å planlegge for alt som kan gå galt.',
      'Bekymring gir en illusjon av kontroll, men den stjeler nuet.',
      'Det er så slitsomt når tankene aldri gir seg.',
      'Mange av bekymringene våre handler om ting som aldri skjer.',
    ],
    reflectionQuestions: [
      'Hva er den største bekymringen din akkurat nå?',
      'Hvis bekymringen var en person, hva prøver den å beskytte deg mot?',
      'Er det noe du faktisk kan gjøre med situasjonen?',
      'Hva ville skjedd om du lot tanken være der uten å følge den?',
      'Når på døgnet er tankekjøret verst?',
      'Hva ville du sagt til en venn som bekymret seg like mye?',
      'Har denne bekymringen vært nyttig på noen måte?',
      'Hva er sannsynligheten for at det du frykter faktisk skjer?',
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
      'Ingen kan holde dette tempoet evig. Noe må gi.',
      'Du gjør allerede så mye. Gi deg selv litt kreditt.',
      'Stress er kroppens måte å si at noe må endres.',
      'Det er lov å be om hjelp. Det er faktisk styrke, ikke svakhet.',
      'Selv superhelter trenger pauser.',
    ],
    reflectionQuestions: [
      'Hva kan du si nei til i dag?',
      'Når tok du sist en skikkelig pause?',
      'Hva gir deg energi, og hva tapper deg?',
      'Hvis du kunne delegere én ting, hva ville det vært?',
      'Hva ville du gjort annerledes hvis du satte deg selv først?',
      'Hva er det viktigste av alt du må gjøre?',
      'Hva på listen din er egentlig ikke så viktig?',
      'Hvordan sover du om natten?',
      'Hvem kan hjelpe deg?',
    ],
  },
  // ============ SINNE OG FRUSTRASJON ============
  {
    keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'drittlei', 'forbanna', 'hater', 'raseri', 'arg', 'provosert', 'eksplodere', 'koker', 'fly i flansen'],
    responses: [
      'Sinne er en viktig følelse. Det forteller deg at noe er galt eller urettferdig.',
      'Det høres ut som noe virkelig har truffet en nerve. Det er forståelig.',
      'Du har lov til å være sint. Følelsen er gyldig, selv om den er ubehagelig.',
      'Sinne er ofte beskyttelse for noe sårbart under overflaten.',
      'Det tar mot å innrømme at man er rasende. Mange undertrykker det.',
      'Sinne er energi. Spørsmålet er hva du gjør med den energien.',
      'Det er lov å være forbanna. Noen situasjoner fortjener sinne.',
      'Sinne sier ofte noe viktig om grensene dine.',
      'Du trenger ikke smile når du er sint. Det er lov å være ekte.',
    ],
    reflectionQuestions: [
      'Hva utløste dette sinnet?',
      'Hvis sinnet ditt hadde en stemme, hva ville det sagt?',
      'Er det en grense som har blitt krysset?',
      'Hva trenger du for å kjenne deg bedre?',
      'Når du tenker tilbake om en time, hva tror du du vil føle da?',
      'Er det noe under sinnet - som tristhet eller skuffelse?',
      'Hva ville vært en konstruktiv måte å bruke denne energien på?',
      'Er det noen du trenger å konfrontere?',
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
      'Ensomhet er et signal om at du trenger forbindelse. Det er menneskelig.',
      'Det tar tid å bygge dype forbindelser. Du er på veien.',
      'Du fortjener mennesker som ser deg og verdsetter deg.',
      'Ensomhet kan føles som et tomrom som aldri fylles. Men det kan det.',
    ],
    reflectionQuestions: [
      'Hva slags forbindelse savner du mest?',
      'Er det noen du kunne tatt kontakt med?',
      'Hva gjør du for å ta vare på deg selv når du er alene?',
      'Når følte du deg sist virkelig sett og forstått?',
      'Hva hindrer deg fra å koble med andre?',
      'Hva ville du gjort hvis du hadde en god venn akkurat nå?',
      'Er det aktiviteter der du kunne møtt likesinnede?',
      'Hvordan kan du være en god venn for deg selv?',
    ],
  },
  // ============ SELVFØLELSE OG SELVKRITIKK ============
  {
    keywords: ['hater meg selv', 'er verdiløs', 'dum', 'stygg', 'flink nok', 'mislykket', 'taper', 'skammer meg', 'flau', 'ikke bra nok', 'dårlig', 'feil med meg', 'ubrukelig', 'ikke verdt'],
    responses: [
      'Den indre kritikeren din høres brutal ut. Du fortjener mer medfølelse fra deg selv. 💙',
      'Ville du sagt de samme tingene til en venn? Du fortjener samme vennlighet.',
      'De tankene du har om deg selv er ikke fakta - de er tanker.',
      'Du er så mye mer enn det kritikeren forteller deg.',
      'Skam får oss til å gjemme oss. Men du trenger ikke gjemme deg her.',
      'Den stemmen som kritiserer deg lærte du et sted. Den er ikke sannheten.',
      'Du er verdig akkurat som du er. Ingen perfeksjon nødvendig.',
      'Alle har en indre kritiker. Men din trenger ikke ha siste ordet.',
      'Du er ikke feilene dine. Du er mennesket som lærer av dem.',
    ],
    reflectionQuestions: [
      'Hvis en venn snakket om seg selv slik, hva ville du sagt?',
      'Hvor tror du disse tankene om deg selv kommer fra?',
      'Kan du nevne én ting du gjør bra?',
      'Hva ville yngre deg tenkt om hvordan du snakker til deg selv?',
      'Er det en stemme fra fortiden som snakker?',
      'Hva ville du sagt til deg selv hvis du elsket deg selv?',
      'Hva er tre ting kroppen din gjør for deg hver dag?',
      'Hvem i livet ditt verdsetter deg?',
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
      'Skam vokser i mørket. Ved å snakke om det, tar du bort noe av kraften.',
      'Feil er læring forkledd som smerte.',
      'Du kan ikke endre fortiden, men du kan forme fremtiden.',
      'Anger viser at du bryr deg. Det er bra tegn.',
    ],
    reflectionQuestions: [
      'Er det mulig å gjøre opp for det du angrer på?',
      'Hva har du lært av denne erfaringen?',
      'Hvis en venn fortalte deg om samme feil, hva ville du sagt?',
      'Er skyldfølelsen proporsjonal med det som faktisk skjedde?',
      'Hva trenger du for å kunne tilgi deg selv?',
      'Hva ville du gjort annerledes i dag?',
      'Hvordan kan du bruke denne lærdommen fremover?',
    ],
  },
  // ============ SØVNPROBLEMER ============
  {
    keywords: ['kan ikke sove', 'søvnløs', 'insomni', 'våken', 'sover dårlig', 'mareritt', 'våkner', 'trøtt', 'utslitt', 'sover ikke', 'ligge våken'],
    responses: [
      'Søvnproblemer er så slitende. Hele dagen blir tyngre når nettene er dårlige.',
      'Å ligge våken med tankene på høygir er frustrerende.',
      'Søvn er så grunnleggende viktig. Når den mangler, merkes det overalt.',
      'Dårlig søvn påvirker alt - humør, energi, tålmodighet.',
      'Du er ikke lat som er sliten. Kroppen din trenger hvile.',
      'Søvnmangel er som å gå på tom tank. Tungt.',
      'Nettene kan føles lange når søvnen ikke kommer.',
    ],
    reflectionQuestions: [
      'Hva holder deg våken - tanker eller fysisk uro?',
      'Hvordan ser kvelden din ut før du legger deg?',
      'Hva hjelper deg vanligvis å roe ned?',
      'Er det noe som bekymrer deg når du skal sove?',
      'Har du prøvt å skrive ned tankene før sengetid?',
      'Hvordan er rutinene dine rundt søvn?',
      'Hva tror du kroppen din prøver å si?',
    ],
  },
  // ============ FORHOLD OG RELASJONER ============
  {
    keywords: ['kjæreste', 'forhold', 'partner', 'eksen', 'brudd', 'slått opp', 'krangler', 'samboer', 'gift', 'sjalusi', 'utro', 'dating', 'singel', 'forelskelse', 'kjærlighet', 'kone', 'mann', 'sviktet'],
    responses: [
      'Relasjoner kan være det vakreste og vanskeligste vi opplever.',
      'Det høres ut som dette forholdet tar mye plass i hodet ditt.',
      'Kjærlighet er komplisert. Det er rom for mange følelser samtidig.',
      'Brudd gjør vondt, uansett omstendighetene.',
      'Det krever mot å være sårbar i et forhold.',
      'Ingen forhold er perfekte. Alle har sine utfordringer.',
      'Du fortjener et forhold der du føler deg sett og verdsatt.',
    ],
    reflectionQuestions: [
      'Hva trenger du mest fra dette forholdet?',
      'Føler du deg sett og hørt av partneren din?',
      'Hva var det som tiltrakk deg i begynnelsen?',
      'Hvordan kommuniserer dere når ting er vanskelig?',
      'Hva ville et ideelt forhold sett ut for deg?',
      'Hva er du villig til å jobbe med, og hva er deal-breakers?',
      'Hvordan tar du vare på deg selv i dette forholdet?',
    ],
  },
  // ============ FAMILIE ============
  {
    keywords: ['familie', 'foreldre', 'mor', 'far', 'søsken', 'bror', 'søster', 'barn', 'barndom', 'oppvekst', 'foreldre', 'mamma', 'pappa'],
    responses: [
      'Familiedynamikk kan være så komplisert.',
      'Vi velger ikke familien vår, men vi kan velge hvordan vi forholder oss til dem.',
      'Barndommen former oss, men den definerer oss ikke.',
      'Familierelasjoner har ofte mange lag.',
      'Det er lov å sette grenser, selv med familie.',
      'Noen sår fra barndommen tar lang tid å lege.',
    ],
    reflectionQuestions: [
      'Hvordan påvirker dette forholdet deg i hverdagen?',
      'Hva skulle du ønske var annerledes?',
      'Er det mulig å snakke åpent om dette med dem?',
      'Hvilke grenser trenger du å sette?',
      'Hva har du arvet fra familien din som du er glad for?',
      'Hva ville du gjort annerledes med dine egne barn?',
    ],
  },
  // ============ JOBB OG KARRIERE ============
  {
    keywords: ['jobb', 'arbeid', 'sjefen', 'kollega', 'karriere', 'oppsigelse', 'arbeidsledig', 'jobbsøking', 'lønning', 'forfremmelse', 'møte', 'deadline', 'prosjekt'],
    responses: [
      'Jobb tar så mye av tiden og energien vår. Det er naturlig at det påvirker oss.',
      'Arbeidslivet kan være utfordrende på så mange måter.',
      'Du er mer enn jobben din, selv om det ikke alltid føles slik.',
      'Jobbstress er noe av det vanligste folk sliter med.',
      'Det er lov å ikke elske jobben sin. De fleste gjør ikke det.',
    ],
    reflectionQuestions: [
      'Hva er det mest utfordrende med jobbsituasjonen?',
      'Hva ville gjort arbeidsdagen bedre?',
      'Føler du at jobben din gir mening?',
      'Hvordan er balansen mellom jobb og fritid?',
      'Hva drømmer du om karrieremessig?',
      'Er det noe du kan endre på jobben, eller er det tid for noe nytt?',
    ],
  },
  // ============ SELVSKADING OG KRISE ============
  {
    keywords: ['selvmord', 'ta livet mitt', 'vil dø', 'orker ikke leve', 'ende det', 'ingen vits', 'vil forsvinne', 'selvskading', 'kutter meg', 'skade meg selv'],
    responses: [
      '⚠️ Det du forteller meg er alvorlig, og jeg er glad du deler det. Du fortjener hjelp akkurat nå.',
      '⚠️ Jeg hører at du har det veldig vondt. Du er ikke alene, og det finnes hjelp.',
      '⚠️ Smerten du føler er reell, men den er midlertidig. Vennligst snakk med noen som kan hjelpe.',
    ],
    reflectionQuestions: [
      'Er du trygg akkurat nå?',
      'Hvem kan du ringe som kan være hos deg?',
      'Har du vurdert å ringe en hjelpetelefon?',
    ],
  },
  // ============ MESTRING OG HÅNDTERING ============
  {
    keywords: ['håndtere', 'takle', 'mestre', 'komme gjennom', 'overleve', 'klare det', 'holde ut', 'prøver', 'kjemper'],
    responses: [
      'Det at du prøver er det viktigste. Du gjør det bra.',
      'En dag om gangen. Noen ganger en time om gangen. Det er nok.',
      'Du er sterkere enn du tror. Se hvor langt du har kommet.',
      'Mestring handler ikke om perfeksjon. Det handler om å ikke gi opp.',
      'Du står fortsatt. Det er en prestasjon i seg selv.',
    ],
    reflectionQuestions: [
      'Hva hjelper deg å holde ut?',
      'Hva har du mestret før som du trodde var umulig?',
      'Hvem støtter deg i dette?',
      'Hva er ett lite steg du kan ta i dag?',
      'Hvordan kan du være snillere mot deg selv mens du kjemper?',
    ],
  },
  // ============ HÅP OG FREMTID ============
  {
    keywords: ['håp', 'fremtid', 'drømmer', 'mål', 'ønske', 'planlegger', 'gleder meg', 'ser frem til'],
    responses: [
      'Det er vakkert å ha drømmer og håp. De gir retning. ✨',
      'Fremtiden er ikke skrevet ennå. Du har makt til å forme den.',
      'Håp er ikke naivt. Det er modig.',
      'Drømmene dine sier noe viktig om hvem du er.',
      'Det er fint at du tenker fremover. Det er et godt tegn.',
    ],
    reflectionQuestions: [
      'Hva drømmer du om for fremtiden?',
      'Hva må til for å nå målet ditt?',
      'Hva holder deg motivert?',
      'Hvordan ser livet ut om fem år hvis alt går bra?',
      'Hva er det første steget mot drømmen din?',
    ],
  },
  // ============ SELVUTVIKLING ============
  {
    keywords: ['forandre meg', 'bli bedre', 'vokse', 'utvikle', 'lære', 'forbedre', 'jobbe med meg selv', 'terapi', 'selvhjelp'],
    responses: [
      'Det at du vil vokse og utvikle deg er beundringsverdig.',
      'Selvutvikling er en reise, ikke en destinasjon.',
      'Å erkjenne at man vil forandre noe er det første steget.',
      'Du investerer i deg selv. Det er det viktigste du kan gjøre.',
      'Endring tar tid. Vær tålmodig med deg selv.',
    ],
    reflectionQuestions: [
      'Hva vil du jobbe med å forbedre?',
      'Hva trigger ønsket om forandring?',
      'Hvordan vil livet se ut når du har nådd målet?',
      'Hva har du allerede lært om deg selv?',
      'Hvem støtter deg i denne prosessen?',
    ],
  },
  // ============ SUKSESS OG PRESTASJON ============
  {
    keywords: ['klarte det', 'lykkes', 'prestasjon', 'stolt', 'mestret', 'vant', 'oppnådde', 'fullførte'],
    responses: [
      'Gratulerer! 🎉 Det er virkelig noe å feire.',
      'Du fortjener å være stolt av deg selv!',
      'Se hva du har klart! Fantastisk!',
      'Dette er bevis på at du kan mer enn du tror.',
      'Feir dette! Du har jobbet hardt.',
    ],
    reflectionQuestions: [
      'Hvordan føles det å ha oppnådd dette?',
      'Hva lærte du underveis?',
      'Hvem vil du dele denne gleden med?',
      'Hva er neste mål?',
      'Hva gjorde at du lyktes denne gangen?',
    ],
  },
  // ============ TAKKNEMLIGHET OG REFLEKSJON ============
  {
    keywords: ['takknemlig for', 'heldig', 'sette pris på', 'verdsetter', 'god dag', 'fin opplevelse', 'noe fint', 'glad for'],
    responses: [
      'Så fint å høre! ✨ Takknemlighet er en superkraft for mental helse.',
      'Det at du legger merke til det gode, sier mye om deg.',
      'Positive øyeblikk fortjener å bli markert og husket.',
      'Herlig! Hold fast i den følelsen.',
      'Det gleder meg å høre! Fortell meg mer om det.',
      'Takknemlighet forandrer perspektivet. Fint at du praktiserer det.',
    ],
    reflectionQuestions: [
      'Hva var det som gjorde dette øyeblikket spesielt?',
      'Hvem vil du dele denne gleden med?',
      'Hvordan kan du skape flere slike øyeblikk?',
      'Hva lærer dette deg om hva som er viktig for deg?',
      'Hva er du ellers takknemlig for akkurat nå?',
    ],
  },
];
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
  // ============ SPESIFIKKE LIVSSITUASJONER ============
  // --- GRAVIDITET OG BABY ---
  {
    keywords: ['gravid', 'graviditet', 'baby', 'barn', 'fødsel', 'mor', 'mamma', 'ammende', 'fødseldepresjon', 'nybakt', 'spedbarn', 'svangerskapskvalme'],
    responses: [
      'Graviditet og den første tiden med baby er en enorm omveltning. Det er normalt å ha blandede følelser.',
      'Å bli forelder endrer alt. Det er lov å kjenne på både glede og overveldelse samtidig.',
      'Hormoner og søvnmangel gjør denne tiden ekstra intens. Du gjør så godt du kan.',
      'Mange nybakte mødre sliter i stillhet. Du er modig som snakker om det.',
      'Fødselsdepresjon er vanligere enn folk tror. Det er ikke din feil, og det finnes hjelp.',
    ],
    reflectionQuestions: [
      'Hvordan tar du vare på deg selv i alt dette?',
      'Har du noen som kan avlaste deg litt?',
      'Hva hadde du trengt mest akkurat nå - søvn, selskap, eller hjelp?',
      'Føler du at du kan være ærlig med noen om hvordan du egentlig har det?',
    ],
  },
  // --- MOBBING ---
  {
    keywords: ['mobbet', 'mobbing', 'plaget', 'ertet', 'utestengt', 'baksnakket', 'rykter', 'nettmobbing', 'hater meg', 'alle hater'],
    responses: [
      'Mobbing er aldri din feil. Det sier alt om dem som mobber, og ingenting om din verdi.',
      'Å bli mobbet er så vondt. Du fortjener å bli behandlet med respekt.',
      'Det du opplever er ikke greit. Ingen fortjener å bli behandlet slik.',
      'Mobbing kan etterlate dype sår. Det er forståelig at det påvirker deg.',
      'Du er ikke alene, selv om det kan føles sånn. Det finnes folk som bryr seg om deg.',
    ],
    reflectionQuestions: [
      'Har du fortalt noen voksne om dette?',
      'Hva gjør deg til en god person, uavhengig av hva mobberne sier?',
      'Er det noen trygge steder eller mennesker i livet ditt?',
      'Hvordan kan du beskytte deg selv fra dette?',
    ],
  },
  // --- ØKONOMI OG PENGER ---
  {
    keywords: ['penger', 'økonomi', 'fattig', 'gjeld', 'konkurs', 'regninger', 'råd til', 'ikke råd', 'lån', 'inkasso', 'pengeproblemer', 'økonomisk'],
    responses: [
      'Økonomisk stress påvirker hele livet. Det er tungt å bekymre seg for penger.',
      'Pengeproblemer kan føles skamfulle, men du er langt fra alene om dette.',
      'Økonomiske utfordringer er midlertidige, selv om det ikke føles slik nå.',
      'Det er modig å innrømme at økonomien er tøff. Det er første steg mot løsning.',
      'Stress rundt økonomi er noe av det mest belastende vi kan oppleve.',
    ],
    reflectionQuestions: [
      'Har du snakket med noen om situasjonen - bank, NAV, eller en rådgiver?',
      'Hva er den mest presserende regningen akkurat nå?',
      'Er det noen utgifter du kan kutte midlertidig?',
      'Hvordan påvirker dette hverdagen din og humøret ditt?',
    ],
  },
  // --- RUS OG AVHENGIGHET ---
  {
    keywords: ['drikker', 'alkohol', 'full', 'rus', 'narkotika', 'avhengig', 'avhengighet', 'piller', 'gambling', 'spill', 'spillavhengig', 'røyker', 'snuser'],
    responses: [
      'Avhengighet er en sykdom, ikke en svakhet. Du fortjener hjelp og støtte.',
      'Det tar enormt mot å innrømme at man sliter med rus eller avhengighet.',
      'Mange bruker rus for å døyve vanskelige følelser. Hva er det du prøver å flykte fra?',
      'Du er mer enn avhengigheten din. Den definerer ikke hvem du er.',
      'Å kjempe mot avhengighet er hardt. Små steg er fortsatt steg.',
    ],
    reflectionQuestions: [
      'Når begynte dette å bli et problem?',
      'Hva trigger lysten til å ruse deg / spille / osv?',
      'Har du vurdert å snakke med noen profesjonelle?',
      'Hva ville livet ditt sett ut uten denne avhengigheten?',
      'Er det noen som vet om dette?',
    ],
  },
  // --- TRAUMER OG OVERGREP ---
  {
    keywords: ['overgrep', 'voldtekt', 'misbruk', 'traume', 'traumatisert', 'ptsd', 'flashback', 'mareritt', 'vold', 'slått', 'skadet meg', 'tvunget'],
    responses: [
      'Det du har opplevd skulle aldri ha skjedd. Det var ikke din feil. 💙',
      'Traumer setter dype spor. Det er forståelig at du fortsatt påvirkes.',
      'Du overlevde noe forferdelig. Det vitner om en utrolig styrke.',
      'Å snakke om overgrep er utrolig modig. Du trenger ikke bære dette alene.',
      'Det som skjedde med deg var galt. Du fortjente det ikke.',
    ],
    reflectionQuestions: [
      'Har du fått profesjonell hjelp til å bearbeide dette?',
      'Føler du deg trygg nå?',
      'Hva hjelper deg når minnene kommer?',
      'Er det noen du stoler på som vet om dette?',
    ],
  },
  // --- SEKSUALITET OG IDENTITET ---
  {
    keywords: ['homofil', 'lesbisk', 'bifil', 'skeiv', 'trans', 'kjønnsidentitet', 'komme ut', 'skapet', 'legning', 'lhbt', 'pride', 'ikke normal'],
    responses: [
      'Din identitet er gyldig og verdifull, akkurat som du er. 🏳️‍🌈',
      'Å utforske hvem du er kan være både spennende og skremmende.',
      'Du fortjener å bli elsket og akseptert for den du er.',
      'Å komme ut er en personlig reise. Du bestemmer tempoet.',
      'Det finnes ingenting galt med deg. Du er perfekt som du er.',
    ],
    reflectionQuestions: [
      'Føler du deg trygg der du er nå?',
      'Har du noen du kan være helt deg selv med?',
      'Hva ville det bety for deg å bli fullt ut akseptert?',
      'Hva stopper deg fra å være åpen om hvem du er?',
    ],
  },
  // --- SPISEFORSTYRRELSER ---
  {
    keywords: ['spiser ikke', 'kaster opp', 'bulimi', 'anoreksi', 'overspising', 'mat', 'vekt', 'tykk', 'tynn', 'feit', 'kroppen min', 'hater kroppen', 'spiseforstyrrelse'],
    responses: [
      'Forholdet til mat og kropp kan være så komplisert. Du er ikke alene om dette.',
      'Spiseforstyrrelser handler sjelden om maten - det er følelsene under som trenger oppmerksomhet.',
      'Kroppen din fortjener kjærlighet og næring. Du fortjener det også.',
      'Det er modig å snakke om dette. Spiseforstyrrelser trives i hemmelighet.',
      'Du er så mye mer enn kroppen din eller hva du spiser.',
    ],
    reflectionQuestions: [
      'Når startet disse tankene om mat og kropp?',
      'Hva føler du når du tenker på å spise?',
      'Har du snakket med noen profesjonelle om dette?',
      'Hva sier du til deg selv når du ser deg i speilet?',
    ],
  },
  // --- PRESTASJONSANGST ---
  {
    keywords: ['nervøs for', 'redd for å feile', 'prestere', 'presentasjon', 'eksamen', 'jobbintervju', 'black out', 'fryser', 'ikke klarer', 'lammet'],
    responses: [
      'Prestasjonsangst kan være lammende. Det er en veldig vanlig opplevelse.',
      'Kroppen din prøver å forberede deg, selv om det føles som sabotasje.',
      'Du har klart ting før som du trodde du ikke skulle klare. Husk det.',
      'Perfeksjon er umulig. Godt nok er faktisk godt nok.',
      'Hva om du feiler? Verden går ikke under. Du er fortsatt verdifull.',
    ],
    reflectionQuestions: [
      'Hva er det verste som realistisk kan skje?',
      'Hva ville du sagt til en venn i samme situasjon?',
      'Hvordan har du mestret lignende situasjoner før?',
      'Hva kan du gjøre for å føle deg litt mer forberedt?',
    ],
  },
  // --- SJALUSI OG UTRYGGHET I FORHOLD ---
  {
    keywords: ['sjalu', 'sjalusi', 'mistenker', 'stoler ikke', 'kontrollerer', 'usikker i forhold', 'redd for å miste', 'klengete', 'trenger bekreftelse'],
    responses: [
      'Sjalusi handler ofte om egen usikkerhet mer enn partnerens oppførsel.',
      'Å føle seg utrygg i et forhold er vondt. Det spiser opp energien din.',
      'Behovet for bekreftelse er menneskelig. Men det er viktig å finne roen inni deg selv også.',
      'Sjalusi kan ødelegge det du prøver å beskytte. Det er et vanskelig paradoks.',
      'Tidligere erfaringer kan gjøre oss ekstra vaktsomme. Er det noe fra fortiden som spiller inn?',
    ],
    reflectionQuestions: [
      'Hva trigger sjalusien din konkret?',
      'Har du opplevd svik tidligere som kan påvirke deg nå?',
      'Hva trenger du fra partneren din for å føle deg tryggere?',
      'Hvordan kan du jobbe med egen selvfølelse uavhengig av forholdet?',
    ],
  },
  // --- PROKRASTINERING OG UTSETTELSE ---
  {
    keywords: ['utsetter', 'prokrastinerer', 'kommer ikke i gang', 'lat', 'umotivert', 'starter aldri', 'distrahert', 'fokus', 'konsentrasjon', 'adhd'],
    responses: [
      'Prokrastinering er sjelden latskap - det handler ofte om følelser som frykt eller overveldelse.',
      'Å komme i gang er ofte det vanskeligste. Kan du gjøre bare de første 5 minuttene?',
      'Når alt føles overveldende, er det naturlig å ville flykte.',
      'Du er ikke lat. Du er kanskje redd, overveldet, eller utmattet.',
      'Noen ganger er prokrastinering et tegn på at noe ikke føles riktig. Hva sier magefølelsen?',
    ],
    reflectionQuestions: [
      'Hva er det med denne oppgaven som gjør at du utsetter den?',
      'Hva er det minste steget du kunne tatt akkurat nå?',
      'Er du redd for å feile, eller redd for å lykkes?',
      'Hvordan snakker du til deg selv når du utsetter ting?',
    ],
  },
  // --- PERFEKSJONISME ---
  {
    keywords: ['perfekt', 'perfeksjonist', 'aldri bra nok', 'feil', 'må være best', 'kontroll', 'kan ikke slappe av', 'aldri fornøyd'],
    responses: [
      'Perfeksjonisme er ofte en forkledning for frykt. Frykt for å bli avslørt eller avvist.',
      'Du er allerede bra nok. Du trenger ikke bevise det for noen.',
      'Perfeksjon finnes ikke. Jakten på den er utmattende og ensom.',
      'Hva om 80% var godt nok? Tenk på all energien du ville spart.',
      'Perfeksjonisme stjeler gleden fra det du gjør bra.',
    ],
    reflectionQuestions: [
      'Hvem prøver du egentlig å imponere?',
      'Hva ville skjedd om du tillot deg selv å være middelmådig noen ganger?',
      'Hvor lærte du at du må være perfekt?',
      'Hva ville du gjort annerledes hvis ingen så på?',
    ],
  },
  // --- LIVSKRISER OG OVERGANGER ---
  {
    keywords: ['fyller år', 'bursdag', 'midtlivskrise', 'gammel', 'ung', 'starter på nytt', 'flytter', 'skilsmisse', 'separasjon', 'nytt kapittel', 'livet mitt'],
    responses: [
      'Store overganger i livet kan føles som å miste fotfeste. Det er normalt.',
      'Å starte på nytt er skummelt, men det er også en mulighet for vekst.',
      'Noen ganger må ting falle fra hverandre for at noe nytt kan bygges.',
      'Det er lov å sørge over det som var, samtidig som du ser fremover.',
      'Endring er ukomfortabelt. Men du har klart endringer før.',
    ],
    reflectionQuestions: [
      'Hva er du mest redd for med denne endringen?',
      'Hva håper du å finne på den andre siden?',
      'Hva vil du ta med deg videre, og hva vil du legge igjen?',
      'Hvem kan støtte deg gjennom denne overgangen?',
    ],
  },
  // --- NATUR OG EKSISTENSIELLE TANKER ---
  {
    keywords: ['meningen med livet', 'hvorfor er vi her', 'døden', 'hva skjer når vi dør', 'universet', 'alene i verden', 'eksistens', 'tomt', 'ingenting betyr noe'],
    responses: [
      'Eksistensielle spørsmål kan føles overveldende. Det er tegn på et reflektert sinn.',
      'Mange av historiens største tenkere har stilt de samme spørsmålene du gjør nå.',
      'Å søke mening er dypt menneskelig. Du er ikke alene om å lure.',
      'Noen ganger handler det ikke om å finne svaret, men om å leve godt med spørsmålet.',
      'Det at du tenker på disse tingene viser at du er engasjert i livet, selv når det føles meningsløst.',
    ],
    reflectionQuestions: [
      'Hva gir deg små glimt av mening i hverdagen?',
      'Hva ville gjort livet mer meningsfullt for deg?',
      'Hvordan vil du at andre skal huske deg?',
      'Hva er du nysgjerrig på i livet?',
    ],
  },
  // --- LENGSEL OG SAVN ---
  {
    keywords: ['savner', 'lengter', 'hjemlengsel', 'vil hjem', 'ensomhet', 'isolert', 'borte fra', 'langt unna', 'reist fra'],
    responses: [
      'Savn kan føles fysisk vondt. Det er kroppens måte å si at noen betyr noe.',
      'Å lengte etter noe eller noen er både vakkert og smertefullt.',
      'Hjemlengsel handler ofte om mer enn et sted - det handler om tilhørighet.',
      'Det er lov å savne det som var, selv om du valgte å gå videre.',
      'Lengsel viser at du har elsket dypt. Det er verdifullt.',
    ],
    reflectionQuestions: [
      'Hva er det du savner mest - en person, et sted, eller en følelse?',
      'Er det mulig å ta kontakt med det/den du savner?',
      'Hva kan gi deg en følelse av hjem akkurat her du er?',
      'Hva ville trøstet deg mest akkurat nå?',
    ],
  },
  // --- FYSISK AKTIVITET OG MOTIVASJON ---
  {
    keywords: ['trening', 'trener', 'slutter å trene', 'orker ikke trene', 'kropp', 'komme i form', 'gå ned i vekt', 'gå opp i vekt'],
    responses: [
      'Forholdet til trening kan være komplisert. Det skal være noe som gir, ikke tar.',
      'Kroppen din fortjener bevegelse som føles god, ikke straff.',
      'Motivasjon kommer og går. Rutiner bærer deg når motivasjonen svikter.',
      'Noen ganger handler det om å bare ta på seg treningstøyet. Resten følger ofte.',
      'Trening er ikke bare for utseende. Det handler om å ta vare på deg selv.',
    ],
    reflectionQuestions: [
      'Hva liker du egentlig å gjøre med kroppen din?',
      'Trener du for deg selv, eller for andres forventninger?',
      'Hva stopper deg fra å bevege deg mer?',
      'Hvordan føler du deg etter at du har beveget deg?',
    ],
  },
  // --- KREATIVITET OG BLOKKERING ---
  {
    keywords: ['kreativ', 'skrive', 'kunst', 'musikk', 'blokkert', 'inspirasjon', 'tom for ideer', 'skrivesperre', 'maler', 'tegner'],
    responses: [
      'Kreative blokkeringer er frustrerende. Men de er ofte midlertidige.',
      'Noen ganger trenger kreativiteten hvile for å komme tilbake sterkere.',
      'Perfeksjonisme er kreativitetens fiende. Tillat deg selv å lage noe "dårlig".',
      'Kreativitet handler ikke bare om resultat - prosessen har også verdi.',
      'Hva om du lekte litt uten forventninger? Bare for å leke?',
    ],
    reflectionQuestions: [
      'Hva inspirerte deg til å begynne med dette i utgangspunktet?',
      'Når følte du deg sist virkelig kreativ?',
      'Hva er du redd for at andre skal tenke om det du skaper?',
      'Kan du gi deg selv tillatelse til å lage noe "ufullkomment"?',
    ],
  },
  // --- HVERDAGSFRUSTRASJON ---
  {
    keywords: ['irriterende', 'masete', 'dritt', 'drittdag', 'alt går galt', 'murphy', 'stress', 'kaotisk', 'rotete', 'kjedelig', 'monotont'],
    responses: [
      'Noen dager er bare... dritt. Det er lov å innrømme det.',
      'Hverdagsfrustrasjon samler seg opp. Noen ganger trenger man bare å lufte.',
      'Når alt går galt på en gang, kan det føles uendelig. Men det går over.',
      'Det er helt normalt å ha dager der ingenting fungerer. Alle har det.',
      'Pust ut. Denne dagen tar også slutt.',
    ],
    reflectionQuestions: [
      'Hva var dråpen som fikk begeret til å renne over?',
      'Er det noe du kan gjøre for å redde resten av dagen?',
      'Hva ville gjort deg glad akkurat nå, selv om det er småting?',
      'Trenger du å skrike inn i en pute? Det hjelper faktisk noen ganger.',
    ],
  },
  // --- TAKKNEMLIGHET OG REFLEKSJON ---
  {
    keywords: ['takknemlig for', 'heldig', 'sette pris på', 'verdsetter', 'god dag', 'fin opplevelse', 'noe fint', 'glad for'],
    responses: [
      'Så fint å høre! ✨ Takknemlighet er en superkraft for mental helse.',
      'Det at du legger merke til det gode, sier mye om deg.',
      'Positive øyeblikk fortjener å bli markert og husket.',
      'Herlig! Hold fast i den følelsen.',
      'Det gleder meg å høre! Fortell meg mer om det.',
    ],
    reflectionQuestions: [
      'Hva var det som gjorde dette øyeblikket spesielt?',
      'Hvem vil du dele denne gleden med?',
      'Hvordan kan du skape flere slike øyeblikk?',
      'Hva lærer dette deg om hva som er viktig for deg?',
    ],
  },
];

// Standardsvar når ingen nøkkelord matches - mer varierte og naturlige
const DEFAULT_RESPONSES = [
  'Takk for at du deler det med meg.',
  'Jeg hører deg.',
  'Det høres ut som det er mye på hjertet ditt.',
  'Jeg lytter. Ta den tiden du trenger.',
  'Det er fint at du åpner deg.',
  'Det du deler er viktig.',
  'Jeg setter pris på tilliten din.',
  'Ta tiden du trenger. Jeg går ingen steder.',
  'Det høres ut som noe som opptar deg mye.',
  'Jeg er nysgjerrig på å forstå deg bedre.',
  'Det høres betydningsfullt ut.',
  'Jeg merker at dette betyr mye for deg.',
  'Tusen takk for at du deler.',
  'Det er modig av deg å sette ord på dette.',
  'Jeg er glad du stoler på meg med dette.',
  'Det du føler er helt gyldig.',
  'Du trenger ikke ha alle svarene.',
  'Noen ganger hjelper det bare å bli hørt.',
  'Jeg er her, uansett hva du vil snakke om.',
  'Det er ingen fasit på følelser.',
  'Du gjør det bra ved å reflektere over dette.',
  'Følelsene dine gir mening.',
  'Det er lov å ikke vite hva man føler.',
  'Bare det å sette ord på det er et stort steg.',
  'Jeg hører at dette er viktig for deg.',
  'Det krever mot å være så ærlig.',
  'Du er ikke alene med dette.',
  'Det er menneskelig å kjenne på dette.',
  'Takk for ærligheten din.',
  'Jeg verdsetter at du åpner deg slik.',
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
  'Hva gir livet ditt mening?',
  'Hvem er de viktigste personene i livet ditt?',
  'Hva er du mest takknemlig for akkurat nå?',
  'Hva har du lært om deg selv i det siste?',
  'Hva ville du gjort hvis du visste at du ikke kunne mislykkes?',
  'Hvordan behandler du deg selv når ting er vanskelig?',
  'Hva slags støtte ønsker du deg?',
  'Hva ville den beste versjonen av deg selv gjort nå?',
  'Hvilke verdier er viktigst for deg?',
  'Hva er du nysgjerrig på?',
  'Hva gir deg ro?',
  'Hva gjør deg levende?',
  'Hvem inspirerer deg?',
  'Hva vil du huske fra denne perioden i livet?',
  'Hva har overrasket deg i det siste?',
  'Hva skulle du ønske andre visste om deg?',
  'Hva er det modigste du har gjort?',
  'Hva betyr frihet for deg?',
  'Hva betyr kjærlighet for deg?',
  'Hvordan vet du at noen bryr seg om deg?',
  'Hva får deg til å føle deg trygg?',
  'Hva er du redd for å miste?',
  'Hva holder deg tilbake?',
  'Hva ville du gjort annerledes hvis du kunne starte på nytt?',
  'Hva er din største styrke?',
  'Hva er én liten ting som kunne gjort dagen bedre?',
  'Hva betyr suksess for deg?',
  'Hvordan feirer du deg selv?',
  'Hva har du glemt å verdsette?',
  'Hva fortjener mer oppmerksomhet i livet ditt?',
  'Hva vil du si ja til oftere?',
  'Hva vil du si nei til?',
  'Hvordan vil du bli husket?',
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
      // Velg en tilfeldig respons
      let response = getRandomItem(pattern.responses);
      
      // Fjern alle spørsmål fra responsen (tekst som ender med ?)
      // Split på setninger og behold kun de som IKKE er spørsmål
      const sentences = response.split(/(?<=[.!?])\s+/);
      const statementsOnly = sentences.filter(s => !s.trim().endsWith('?'));
      response = statementsOnly.join(' ').trim();
      
      // Velg ETT refleksjonsspørsmål
      const question = getRandomItem(pattern.reflectionQuestions);
      
      // Kombiner - respons først, deretter ETT spørsmål
      if (response.length > 0) {
        return `${response}\n\n💭 ${question}`;
      } else {
        return `💭 ${question}`;
      }
    } else {
      // Default - velg respons og fjern eventuelle spørsmål
      let response = getRandomItem(DEFAULT_RESPONSES);
      const sentences = response.split(/(?<=[.!?])\s+/);
      const statementsOnly = sentences.filter(s => !s.trim().endsWith('?'));
      response = statementsOnly.join(' ').trim();
      
      // Velg ETT spørsmål
      const question = getRandomItem(DEFAULT_QUESTIONS);
      
      if (response.length > 0) {
        return `${response}\n\n💭 ${question}`;
      } else {
        return `💭 ${question}`;
      }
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

      {/* Messages and Input */}
      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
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
            onChangeText={(text) => setInputText(text)}
            multiline={false}
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            autoCorrect={true}
            autoCapitalize="sentences"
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
    ...(Platform.OS === 'web' ? { maxWidth: 500, alignSelf: 'center' } : {}),
    width: '100%',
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
    overflow: 'hidden',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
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
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    backgroundColor: colors.background.primary,
    gap: spacing.sm,
    minHeight: 60,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16, // Må være minst 16px for å unngå zoom på iOS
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
