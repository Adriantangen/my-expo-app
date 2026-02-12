/**
 * Lokal refleksjonschat
 * En trygg plass å skrive fritt - alle meldinger slettes når du forlater
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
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
import { getChatResponses, ChatResponsesType } from '../../src/data/chatResponses';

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
  'ikke leve lenger', 'leve lenger', 'ikke leve mer', 'ikke vil leve',
  'orker ikke leve', 'gidder ikke leve', 'vil ikke eksistere',
  'vil forsvinne for alltid', 'vil bort', 'vil vekk for alltid',
  'ta livet av meg', 'drepe meg', 'gjøre slutt', 'ende det hele',
  'ingen mening', 'meningsløst', 'tomt liv', 'ferdig med livet',
  'håpløst', 'gir opp livet', 'ikke verdt å leve', 'lyst til å dø',
];

// Nøkkelord og svar-mønstre - SUPER UTVIDET versjon
const RESPONSE_PATTERNS: ResponsePattern[] = [
  // ============ TRISTHET OG SORG ============
  {
    keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'gråt', 'sorg', 'miste', 'mistet', 'dødsfall', 'død', 'tom', 'håpløs', 'melankolsk', 'vondt i hjertet', 'knust', 'ødelagt innvendig', 'gråte', 'tårer', 'deppa', 'nede', 'i kjelleren', 'føler meg nede', 'tungt', 'tung', 'mørkt', 'nedenfor', 'lei av alt', 'lei livet', 'nedstemhet', 'nedstemthet', 'svart', 'grått', 'gledeløs', 'flat', 'emptyness', 'tomhet'],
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
    keywords: ['angst', 'panikk', 'panikkangst', 'panikanfall', 'redd', 'engstelig', 'nervøs', 'urolig', 'bekymret', 'hjertebank', 'hyperventilerer', 'svimmel', 'kvalm av angst', 'skjelver', 'frykt', 'skremt', 'redd for', 'stresset', 'stressa', 'stress', 'spent', 'anspent', 'på kanten', 'på bristepunktet', 'klump i halsen', 'klump i magen', 'sommerfugler', 'kribling', 'uro', 'rastløs', 'kan ikke slappe av', 'hvileløs', 'grubler', 'grubleri', 'tanker som spinner', 'tankekjør', 'katastrofetanker', 'worst case', 'hva hvis'],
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
    keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'drittlei', 'forbanna', 'hater', 'raseri', 'arg', 'provosert', 'eksplodere', 'koker', 'fly i flansen', 'gal', 'oppgitt', 'lei', 'lei av', 'fed up', 'sur', 'gretten', 'ergerlig', 'ergrer', 'muggen', 'tverr', 'i dårlig humør', 'bitter', 'aggressiv', 'wack', 'triggered', 'pisset', 'pissed'],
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
    keywords: ['ensom', 'alene', 'isolert', 'ingen venner', 'utenfor', 'forlatt', 'usynlig', 'ingen bryr seg', 'ekskludert', 'ingen å snakke med', 'helt alene', 'føler meg alene', 'sosialt', 'sosial angst', 'utstøtt', 'outcast', 'mobbet', 'mobbing', 'utestengt', 'ikke invitert', 'ignorert', 'oversett', 'glemt', 'ingen ser meg', 'ingen forstår', 'uønsket', 'unwanted', 'null venner', 'venneløs'],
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
    keywords: ['hater meg selv', 'er verdiløs', 'dum', 'stygg', 'flink nok', 'mislykket', 'taper', 'skammer meg', 'flau', 'ikke bra nok', 'feil med meg', 'ubrukelig', 'ikke verdt', 'hater kroppen', 'stygg kropp', 'udugelig', 'håpløs', 'inkompetent', 'feig', 'svak', 'patetisk', 'elendig', 'dust', 'idiot', 'klønete', 'klumsete', 'nerd', 'teit', 'rar', 'merkelig', 'annerledes', 'passer ikke inn', 'ingen liker meg', 'kjedelig', 'boring', 'verdiløs', 'mindreverdig', 'underlegen', 'ikke god nok', 'aldri god nok', 'fiasko', 'flopp', 'evig nummer to', 'alltid mislykkes'],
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
    keywords: ['jobb', 'arbeid', 'sjefen', 'kollega', 'karriere', 'oppsigelse', 'arbeidsledig', 'jobbsøking', 'lønning', 'forfremmelse', 'møte', 'deadline', 'prosjekt', 'jobbe', 'jobben', 'arbeidsplassen', 'kontoret', 'hjemmekontor', 'kollegaer', 'stress på jobb', 'dritt sjef', 'toxic arbeidsplass', 'overtid', 'underbetalt', 'spark', 'sparket', 'fyren', 'fyra', 'nedbemanning', 'permittering', 'permitert', 'konflikt på jobb', 'mobbing på jobb'],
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
  // ============ SKOLE OG STUDIER ============
  {
    keywords: ['skole', 'skolen', 'studier', 'studere', 'eksamen', 'prøve', 'tentamen', 'karakterer', 'lekser', 'oppgave', 'innlevering', 'universitet', 'høyskole', 'student', 'lærer', 'læreren', 'klassen', 'klasserom', 'medstudenter', 'pensum', 'forelesning', 'stryk', 'strøk', 'dumpet', 'bestått', 'ikke bestått', 'master', 'bachelor', 'doktorgrad', 'avhandling', 'thesis'],
    responses: [
      'Skole og studier kan være veldig stressende. Du er ikke alene om det.',
      'Presset med eksamener og karakterer er reelt. Det er lov å kjenne på det.',
      'Utdanning er viktig, men husk at det ikke definerer hvem du er.',
      'Det er mye press i skolesystemet. Husk å ta vare på deg selv også.',
      'Dårlige karakterer betyr ikke at du er dum. Systemet passer ikke alle likt.',
      'Det er lov å ta pauser fra lesingen. Hjernen trenger hvile for å lære.',
    ],
    reflectionQuestions: [
      'Hva stresser deg mest med studiene akkurat nå?',
      'Har du noen å studere sammen med?',
      'Hvordan tar du vare på deg selv i eksamensperioden?',
      'Hva motiverer deg til å fullføre utdanningen?',
      'Er det noe du kan gjøre annerledes for å redusere stresset?',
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
  // ============ HILSNINGER OG SMÅPRAT ============
  {
    keywords: ['hei', 'hallo', 'hey', 'heisann', 'heia', 'god dag', 'god morgen', 'god kveld', 'morn', 'halla', 'yo', 'heihei', 'hei hei', 'hi'],
    responses: [
      'Hei! 😊 Så fint at du er her. Hvordan har du det?',
      'Hei du! 👋 Så hyggelig å høre fra deg. Hvordan går det?',
      'Hei! Så bra at du tar deg tid til å reflektere. Hvordan har dagen vært?',
      'Hallo! 😊 Godt å se deg. Hvordan har du det i dag?',
      'Hei! Fint å se deg her. Hva tenker du på?',
      'Heisann! 🌟 Jeg er her for deg. Hvordan går det med deg?',
      'Hei! Så koselig at du stikker innom. Hvordan har du det?',
      'Hei du! Godt å høre fra deg. Hva har du på hjertet?',
      'Hallo der! 👋 Håper du har det bra. Hvordan er formen?',
      'Hei! 😊 Velkommen tilbake. Hvordan går dagen?',
      'Hei der! Så fint at du tar deg tid. Hvordan har du det?',
      'Heihei! 🌸 Godt å se deg. Hvordan står det til?',
      'Hei! 🌿 Fint du er her. Hvordan har du det?',
      'Hallo! Hyggelig å se deg. Hva fyller tankene dine i dag?',
    ],
    reflectionQuestions: [],
  },
  // ============ FORVIRRING / IKKE FORSTÅ ============
  {
    keywords: ['hæ', 'hva', 'skjønner ikke', 'forstår ikke', 'hva mener du', 'hva da', 'hvordan da', 'hm', 'øh', 'altså'],
    responses: [
      'Beklager hvis jeg var uklar! Hva lurer du på?',
      'Jeg skjønner at det kanskje var forvirrende. Hva tenker du på?',
      'Unnskyld, jeg formulerte meg kanskje rart. Hva har du på hjertet?',
      'Ah, la meg omformulere. Er det noe spesielt du vil snakke om?',
      'Godt poeng! Jeg var kanskje uklar. Hva har du på hjertet?',
      'Ingen stress - vi tar det i ditt tempo. Hva vil du snakke om?',
    ],
    reflectionQuestions: [
      'Er det noe du lurer på?',
      'Hva tenker du på akkurat nå?',
      'Hvordan har du det egentlig?',
    ],
  },
  // ============ KJIP DAG / DÅRLIG DAG ============
  {
    keywords: ['kjip dag', 'dårlig dag', 'tung dag', 'hard dag', 'vanskelig dag', 'slitsom dag', 'lang dag', 'trasig dag', 'drittdag', 'kjipt', 'dritt', 'elendig dag', 'forferdelig dag', 'grusom dag', 'tough dag', 'ræva dag', 'shitty', 'pyton', 'krise', 'katastrofe', 'helvete', 'jævlig', 'møkkadag', 'drittsekk dag', 'alt går galt', 'en av de dagene', 'ikke min dag', 'fæl dag', 'ille dag', 'horribel', 'forferdelig', 'tragisk', 'kaos'],
    responses: [
      'Å, det er kjipt å høre. Noen dager er bare tunge, og det er helt okay.',
      'Det høres ut som en skikkelig tøff dag. Du fortjener å bli hørt.',
      'Kjipe dager er det verste. Jeg er her hvis du vil snakke om det.',
      'Beklager at dagen har vært så tung. Det er lov å være sliten av det.',
      'Noen dager går bare ikke som man håper. Det er helt menneskelig.',
      'Det suger når dagene er sånn. Hvordan holder du ut?',
      'Uff, det høres virkelig slitsomt ut. Du trenger ikke late som alt er bra her.',
      'Kjipe dager føles uendelige, men de går over. Jeg er her nå.',
      'Det er lov å innrømme at dagen har vært dritt. Takk for at du deler.',
      'Noen dager er bare... nei. Og det er greit å si det høyt.',
    ],
    reflectionQuestions: [
      'Var det noe spesielt som gjorde dagen kjip?',
      'Hva hadde hjulpet deg akkurat nå?',
      'Har du fått tid til å puste i dag?',
      'Er det noe du kan gjøre for deg selv i kveld?',
      'Vil du fortelle mer om hva som skjedde?',
    ],
    followUp: [
      'Hvordan føles det å få det ut?',
      'Er det noe som kunne gjort resten av dagen litt bedre?',
    ],
  },
  // ============ SLITEN / UTMATTET ============
  {
    keywords: ['sliten', 'utmattet', 'trøtt', 'trett', 'energiløs', 'utslitt', 'utbrent', 'tom for energi', 'orker ikke', 'ingen energi', 'dødstrøtt', 'kjører på tomgang', 'tomt batteri', 'ferdig', 'helt ferdig', 'gidder ikke', 'orker ingenting', 'null energi', 'kraftløs', 'utladet', 'på felgen', 'på knærne', 'drukner', 'overveldet', 'for mye', 'klarer ikke mer', 'holder ikke ut', 'mye å gjøre', 'travel', 'hektisk', 'fullstappet', 'kaotisk'],
    responses: [
      'Det høres ut som du er skikkelig sliten. Det er tungt å gå på tomgang.',
      'Utmattelse er så drainende. Kroppen din prøver kanskje å si noe.',
      'Å være sliten påvirker alt. Du fortjener hvile.',
      'Det er lov å være tom. Du trenger ikke prestere hele tiden.',
      'Sliten er sliten - det trenger ingen unnskyldning.',
      'Kroppen din ber om en pause. Lytter du til den?',
      'Utmattelse er reelt og tungt. Jeg hører deg.',
      'Noen ganger er det eneste man kan gjøre å innrømme at man er sliten.',
    ],
    reflectionQuestions: [
      'Har du fått nok søvn i det siste?',
      'Hva tapper deg mest for energi om dagen?',
      'Når hviler du egentlig - helt ordentlig?',
      'Er det noe du kan si nei til for å spare krefter?',
    ],
  },
  // ============ SØVN OG SØVNPROBLEMER ============
  {
    keywords: ['søvn', 'sove', 'sover', 'sovet', 'våken', 'insomni', 'sovne', 'søvnløs', 'mareritt', 'drømmer', 'våkner', 'trøtt om morgenen', 'sover dårlig', 'dårlig søvn', 'lite søvn', 'ikke sovet'],
    responses: [
      'Søvnproblemer er så slitsomt. Det påvirker virkelig alt annet.',
      'Dårlig søvn er tungt. Kroppen og hodet trenger hvile.',
      'Søvn er så viktig, og det er frustrerende når den ikke kommer.',
      'Jeg forstår at det er slitsomt. Netter uten god søvn er harde.',
      'Søvnmangel gjør alt vanskeligere. Du er ikke lat - du er sliten.',
      'Det er tøft når nettene ikke gir den hvilen du trenger.',
      'Dårlig søvn påvirker humøret, energien og tankene. Det er reelt.',
      'Mange sliter med søvn. Du er ikke alene om dette.',
    ],
    reflectionQuestions: [
      'Har det vært noe spesielt som har holdt deg våken?',
      'Hvordan er kveldene dine før du legger deg?',
      'Er det bekymringer som holder deg våken?',
      'Har du prøvd noe for å forbedre søvnen?',
      'Hvor lenge har du slitt med dette?',
    ],
  },
  // ============ BRA DAG / POSITIV ============
  {
    keywords: ['bra dag', 'fin dag', 'god dag', 'flott dag', 'fantastisk dag', 'super dag', 'herlig dag', 'deilig dag', 'har det bra', 'har det fint', 'går bra', 'går fint', 'topp', 'strålende'],
    responses: [
      'Så fint å høre! Det varmer å vite at du har en god dag. 😊',
      'Herlig! Hva har gjort dagen bra?',
      'Det gleder meg å høre! Gode dager fortjener å feires.',
      'Så bra! Det er viktig å legge merke til de fine dagene også.',
      'Fantastisk! Hva har vært høydepunktet?',
      'Det er deilig å høre at ting går bra. 🌟',
      'Fine dager er gull verdt. Kos deg med den!',
      'Så flott! Håper resten av dagen blir like fin.',
    ],
    reflectionQuestions: [
      'Hva tror du bidro til at dagen ble så fin?',
      'Er det noe du vil ta med deg fra denne dagen?',
      'Hvem ville du delt denne gode følelsen med?',
    ],
  },
  // ============ IKKE HAR DET BRA ============
  {
    keywords: ['ikke har det bra', 'har det ikke bra', 'ikke så bra', 'ikke bra', 'har det dårlig', 'ikke så fint', 'ikke helt bra', 'kunne vært bedre', 'ikke topp', 'ikke så greit', 'sliter litt', 'tung periode', 'vanskelig periode', 'går ikke så bra', 'ikke videre', 'litt ned', 'litt nede', 'ikke på topp', 'under pari', 'ganske dårlig', 'føler meg ikke bra', 'ikke hundre', 'ikke helt hundre'],
    responses: [
      'Takk for at du deler dette. Vet du hva som gjør at du ikke har det bra?',
      'Det var ikke godt å høre. Vet du hvorfor du føler det sånn?',
      'Det er jeg lei for å høre. Vil du fortelle mer om hva som skjer?',
      'Takk for at du er ærlig med meg. Hva tror du det handler om?',
      'Det høres tungt ut. Har du noen tanker om hva som tynger deg?',
      'Jeg hører deg. Er det noe spesielt som har skjedd?',
      'Det er ikke alltid lett. Vet du hva som påvirker deg mest akkurat nå?',
    ],
    reflectionQuestions: [],
  },
  // ============ GREIT / NØYTRAL ============
  {
    keywords: ['greit', 'helt ok', 'okay', 'ok', 'sånn passe', 'middels', 'verken eller', 'ikke noe spesielt', 'som vanlig', 'det går', 'joa', 'joда', 'går greit'],
    responses: [
      'Noen dager er bare... helt greie. Og det er også helt greit.',
      'Okay-dager er også dager. Ikke alt trenger å være fantastisk.',
      'Det høres ut som en rolig dag. Noen ganger er det akkurat det man trenger.',
      'Greit er undervurdert. Det er lov å bare være.',
      'Ikke alle dager trenger å være minneverdig. Noen bare er.',
      'Høres ut som en dag uten de store opp- eller nedturene.',
    ],
    reflectionQuestions: [
      'Er det noe du har lyst til å snakke om likevel?',
      'Hva ville løftet dagen fra "greit" til "bra"?',
      'Er det noe på hjertet selv om dagen er okay?',
    ],
  },
  // ============ VET IKKE / USIKKER ============
  {
    keywords: ['vet ikke', 'usikker', 'aner ikke', 'ingen anelse', 'vet egentlig ikke', 'ikke sikker', 'vanskelig å si'],
    responses: [
      'Det er helt greit å ikke vite. Noen ganger er usikkerheten selve svaret.',
      'Helt ok å være usikker. Du trenger ikke ha alle svarene.',
      'Det er lov å ikke vite. Kanskje vi kan utforske det sammen?',
      'Usikkerhet er menneskelig. Ta den tiden du trenger.',
      'Noen ganger er "vet ikke" det mest ærlige svaret man kan gi.',
      'Det er greit. Ikke alt trenger et klart svar.',
      'Kanskje svaret kommer etter hvert. Ingen stress.',
      'Det er ok å sitte med usikkerheten en stund.',
    ],
    reflectionQuestions: [
      'Hva føler du i kroppen akkurat nå?',
      'Er det noe annet du har lyst til å snakke om?',
      'Hva er det første som dukker opp i tankene?',
      'Hvis du måtte gjette, hva ville du sagt?',
      'Er det noe som gjør det vanskelig å vite?',
    ],
  },
  // ============ VENNER OG SOSIALT ============
  {
    keywords: ['venninne', 'venn', 'venner', 'kompis', 'kamerat', 'bestevenn', 'vennskap', 'besøk', 'besøkt', 'hos', 'sammen med', 'hang med', 'møtte', 'traff'],
    responses: [
      'Så fint at du har vært sosial! Hvordan var det?',
      'Herlig! Det er godt å tilbringe tid med venner.',
      'Fint å høre! Hvordan har du det etter besøket?',
      'Så bra at du har folk rundt deg. Gjorde det godt?',
      'Venner er viktige. Hvordan var tiden sammen?',
      'Det høres hyggelig ut! Fortell gjerne mer.',
    ],
    reflectionQuestions: [
      'Hvordan føltes det å være sammen med dem?',
      'Hva gjorde dere sammen?',
      'Føler du deg ladet opp eller sliten etterpå?',
      'Er det noe dere snakket om som sitter igjen?',
    ],
  },
  // ============ KORTE SVAR / MINIMALE RESPONSER ============
  {
    keywords: ['ja', 'nei', 'jo', 'nope', 'jepp', 'jep', 'yep', 'nah', 'mhm', 'ok', 'okay', 'okei', 'greit', 'fint', 'joda', 'neida', 'sant', 'enig', 'stemmer'],
    responses: [
      'Greit! Vil du utdype litt mer?',
      'Ok. Er det noe mer du vil dele?',
      'Skjønner. Fortell gjerne mer hvis du vil.',
      'Mhm. Jeg lytter hvis du vil fortsette.',
      'Jeg hører deg. Ta den tiden du trenger.',
      'Ok! Er det noe annet på hjertet?',
    ],
    reflectionQuestions: [
      'Vil du fortelle mer om det?',
      'Hva tenker du på akkurat nå?',
    ],
  },
  // ============ AVSLUTTE SAMTALEN ============
  {
    keywords: [
      'snakkes', 'snakkes i morgen', 'vi snakkes', 'snakkes senere', 'snakkes snart',
      'ha det', 'ha det bra', 'hade', 'hade bansen', 'farvel', 'adjø', 'bye', 'bai',
      'takk for nå', 'takk for praten', 'takk for samtalen', 'det var godt å prate',
      'jeg må gå', 'må gå nå', 'må stikke', 'skal gå', 'går nå',
      'orker ikke mer nå', 'orker ikke prate mer', 'orker ikke snakke mer',
      'vil ikke snakke mer', 'vil ikke prate mer', 'ikke snakke mer',
      'trenger en pause', 'tar en pause', 'pause nå',
      'god natt', 'natta', 'sov godt', 'skal sove', 'legger meg',
      'vi ses', 'ses i morgen', 'sees', 'vi høres', 'høres senere',
      'det var alt', 'ferdig for nå', 'det holder for nå', 'nok for i dag',
      'slutter her', 'avslutter nå', 'det var det',
      'takk', 'tusen takk', 'takker', 'thank you',
    ],
    responses: [
      'Takk for at du delte med meg i dag! Ta vare på deg selv. 💚',
      'Det var fint å snakke med deg. Kom gjerne tilbake når du vil! 🌿',
      'Ha det bra! Husk at jeg er her når du trenger det. 😊',
      'Takk for praten! Håper du får en fin dag/kveld. ✨',
      'Vi snakkes! Ta vare på deg selv til neste gang. 💛',
      'Ha det fint! Du er alltid velkommen tilbake. 🌸',
      'Kos deg! Jeg er her hvis du vil snakke mer senere. 😊',
      'Takk for at du tok deg tid til å reflektere. Ha det bra! 🙏',
      'God natt! Sov godt og ta vare på deg selv. 🌙',
      'Det var hyggelig! Lykke til videre. 💚',
      'Ha en fin dag! Jeg er her når du trenger meg. 🌟',
      'Takk for samtalen. Husk at du er viktig! 💛',
    ],
    reflectionQuestions: [],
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
  text: '', // Will be set dynamically with translation
  isUser: false,
  timestamp: new Date(),
};

export default function ChatScreen() {
  const { t, i18n } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [userMessageCount, setUserMessageCount] = useState(0);
  const [hasOfferedBreak, setHasOfferedBreak] = useState(false);
  
  // Get chat responses for current language - use useMemo to update when language changes
  const chatData = useMemo(() => {
    return getChatResponses(i18n.language);
  }, [i18n.language]);

  // Initialize welcome message with translation - also update when language changes
  useEffect(() => {
    const welcomeMsg: Message = {
      id: 'welcome',
      text: t('chatWelcome'),
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
    // Reset conversation state when language changes
    setUserMessageCount(0);
    setHasOfferedBreak(false);
  }, [t, i18n.language]);

  // Auto-scroll til bunnen når nye meldinger kommer
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Sjekk om teksten inneholder krise-nøkkelord (bruker språk-spesifikke nøkkelord)
  const checkForCrisis = (text: string): boolean => {
    const lowerText = text.toLowerCase();
    return chatData.crisisKeywords.some(keyword => lowerText.includes(keyword));
  };

  // Negated phrases that indicate negative sentiment (multi-language)
  const NEGATION_PATTERNS = [
    // English negations
    /\b(not|don'?t|doesn'?t|didn'?t|won'?t|wasn'?t|weren'?t|isn'?t|aren'?t|haven'?t|hasn'?t|hadn'?t|can'?t|couldn'?t|shouldn'?t|wouldn'?t)\s+(?:very\s+)?(?:so\s+)?(good|great|happy|fine|well|okay|ok|wonderful|fantastic|amazing|excellent|awesome|brilliant)/i,
    // Norwegian negations
    /\b(ikke|ikkje)\s+(?:så\s+)?(?:veldig\s+)?(bra|fint|god|godt|glad|lykkelig|fornøyd|topp|strålende|super)/i,
    // German negations
    /\b(nicht|kein|keine)\s+(?:so\s+)?(?:sehr\s+)?(gut|super|toll|fantastisch|glücklich|wunderbar|großartig)/i,
    // French negations
    /\b(pas|ne\s+pas)\s+(?:très\s+)?(?:si\s+)?(bien|super|content|heureux|fantastique|génial)/i,
    // Spanish negations
    /\b(no|nunca)\s+(?:muy\s+)?(?:tan\s+)?(bien|genial|feliz|contento|fantástico|maravilloso)/i,
    // Swedish negations
    /\b(inte|ej)\s+(?:så\s+)?(?:väldigt\s+)?(bra|toppen|glad|lycklig|fantastiskt|underbart)/i,
    // Danish negations
    /\b(ikke)\s+(?:så\s+)?(?:meget\s+)?(godt|fint|glad|lykkelig|fantastisk|dejligt)/i,
    // Russian negations
    /\b(не|нет)\s+(?:очень\s+)?(?:так\s+)?(хорошо|отлично|рад|счастлив|замечательно|прекрасно)/i,
    // Polish negations
    /\b(nie)\s+(?:tak\s+)?(?:bardzo\s+)?(dobrze|super|szczęśliwy|zadowolony|fantastycznie)/i,
    // Italian negations
    /\b(non)\s+(?:così\s+)?(?:molto\s+)?(bene|benissimo|felice|contento|fantastico)/i,
    // Finnish negations
    /\b(ei|en)\s+(?:niin\s+)?(?:kovin\s+)?(hyvin|hyvä|onnellinen|tyytyväinen|mahtava)/i,
    // Dutch negations
    /\b(niet|geen)\s+(?:zo\s+)?(?:erg\s+)?(goed|super|blij|gelukkig|fantastisch)/i,
    // Arabic (simplified pattern)
    /\b(ليس|مش|مو)\s+(جيد|ممتاز|سعيد|فرحان|تمام)/i,
  ];

  const isNegatedPositive = (text: string): boolean => {
    return NEGATION_PATTERNS.some(pattern => pattern.test(text));
  };

  const findMatchingPattern = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // FIRST: Check if this is a negated positive statement
    // If someone says "not good", "not very happy", etc., treat as negative
    if (isNegatedPositive(text)) {
      // Find BAD DAY or SADNESS pattern
      for (const pattern of chatData.responsePatterns) {
        // Look for patterns with negative-related keywords
        const negativeKeywords = ['bad', 'sad', 'down', 'rough', 'tough', 'awful', 'terrible', 'unhappy', 
          'trist', 'nedfor', 'dårlig', 'kjip', 'lei', // Norwegian
          'traurig', 'schlecht', 'schlimm', // German
          'triste', 'mal', 'mauvais', // French/Spanish
          'ledsen', 'dålig', // Swedish
          'trist', 'dårlig', // Danish
          'грустно', 'плохо', // Russian
          'smutny', 'źle', // Polish
          'triste', 'male', // Italian
          'surullinen', 'huonosti', // Finnish
          'verdrietig', 'slecht', // Dutch
          'حزين', 'سيء' // Arabic
        ];
        
        if (pattern.keywords.some(kw => negativeKeywords.some(neg => kw.includes(neg)))) {
          return pattern;
        }
      }
    }
    
    // THEN: Normal keyword matching
    for (const pattern of chatData.responsePatterns) {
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
      
      // Sjekk om responsen allerede inneholder et spørsmål
      const hasQuestion = response.includes('?');
      
      // Hvis responsen allerede har spørsmål, returner den direkte
      if (hasQuestion) {
        return response;
      }
      
      // Hvis det finnes refleksjonsspørsmål, legg til ett
      if (pattern.reflectionQuestions && pattern.reflectionQuestions.length > 0) {
        const question = getRandomItem(pattern.reflectionQuestions);
        return `${response}\n\n💭 ${question}`;
      }
      
      // Hvis ingen refleksjonsspørsmål, returner bare responsen
      return response;
    } else {
      // Default - velg respons og fjern eventuelle spørsmål
      let response = getRandomItem(chatData.defaultResponses);
      const sentences = response.split(/(?<=[.!?])\s+/);
      const statementsOnly = sentences.filter(s => !s.trim().endsWith('?'));
      response = statementsOnly.join(' ').trim();
      
      // Velg ETT spørsmål
      const question = getRandomItem(chatData.defaultQuestions);
      
      if (response.length > 0) {
        return `${response}\n\n💭 ${question}`;
      } else {
        return `💭 ${question}`;
      }
    }
  };

  // Generer avslutningsmelding basert på språk - nå som et spørsmål
  const getClosingMessage = (): string => {
    const lang = i18n.language;
    const closingMessages: { [key: string]: string[] } = {
      nb: [
        'Vi har snakket en stund nå. 🌿 Ønsker du å avslutte samtalen slik at du får tid til å reflektere over det vi har snakket om?',
        'Det har vært fint å prate med deg. 💙 Har du lyst til å ta en pause her, så du kan la tankene synke inn?',
        'Vi har dekket mye i dag. 🌸 Føler du at det er et naturlig sted å runde av, eller er det noe mer du vil snakke om?',
        'Takk for at du har delt så mye med meg. 💙 Vil du gi deg selv litt tid til å fordøye dette, eller skal vi fortsette?',
      ],
      no: [
        'Vi har snakket en stund nå. 🌿 Ønsker du å avslutte samtalen slik at du får tid til å reflektere over det vi har snakket om?',
        'Det har vært fint å prate med deg. 💙 Har du lyst til å ta en pause her, så du kan la tankene synke inn?',
        'Vi har dekket mye i dag. 🌸 Føler du at det er et naturlig sted å runde av, eller er det noe mer du vil snakke om?',
        'Takk for at du har delt så mye med meg. 💙 Vil du gi deg selv litt tid til å fordøye dette, eller skal vi fortsette?',
      ],
      en: [
        'We\'ve been talking for a while now. 🌿 Would you like to end the conversation so you have time to reflect on what we\'ve discussed?',
        'It\'s been nice talking with you. 💙 Would you like to take a break here, so you can let your thoughts settle?',
        'We\'ve covered a lot today. 🌸 Do you feel this is a natural place to wrap up, or is there something more you\'d like to talk about?',
        'Thank you for sharing so much with me. 💙 Would you like to give yourself some time to process this, or shall we continue?',
      ],
      de: [
        'Wir haben jetzt eine Weile gesprochen. 🌿 Möchtest du das Gespräch beenden, damit du Zeit hast, über das Besprochene nachzudenken?',
        'Es war schön, mit dir zu sprechen. 💙 Möchtest du hier eine Pause machen, damit die Gedanken sich setzen können?',
        'Wir haben heute viel besprochen. 🌸 Fühlst du, dass dies ein natürlicher Punkt zum Abschluss ist, oder gibt es noch etwas?',
        'Danke, dass du so viel mit mir geteilt hast. 💙 Möchtest du dir Zeit geben, das zu verarbeiten, oder sollen wir weitermachen?',
      ],
      fr: [
        'Nous avons parlé un moment maintenant. 🌿 Souhaites-tu terminer la conversation pour avoir le temps de réfléchir à ce dont nous avons discuté?',
        'C\'était agréable de parler avec toi. 💙 Voudrais-tu faire une pause ici, pour laisser tes pensées se poser?',
        'Nous avons couvert beaucoup de choses aujourd\'hui. 🌸 Sens-tu que c\'est un endroit naturel pour conclure, ou y a-t-il autre chose dont tu veux parler?',
        'Merci d\'avoir partagé autant avec moi. 💙 Voudrais-tu te donner du temps pour digérer tout cela, ou on continue?',
      ],
      sv: [
        'Vi har pratat ett tag nu. 🌿 Vill du avsluta samtalet så att du får tid att reflektera över det vi har pratat om?',
        'Det har varit fint att prata med dig. 💙 Vill du ta en paus här, så att du kan låta tankarna sjunka in?',
        'Vi har täckt mycket idag. 🌸 Känns det som ett naturligt ställe att runda av, eller finns det något mer du vill prata om?',
        'Tack för att du har delat så mycket med mig. 💙 Vill du ge dig själv tid att bearbeta detta, eller ska vi fortsätta?',
      ],
      da: [
        'Vi har talt et stykke tid nu. 🌿 Vil du afslutte samtalen, så du får tid til at reflektere over det, vi har talt om?',
        'Det har været dejligt at tale med dig. 💙 Har du lyst til at tage en pause her, så tankerne kan synke ind?',
        'Vi har dækket meget i dag. 🌸 Føler du, det er et naturligt sted at runde af, eller er der noget mere, du vil tale om?',
        'Tak fordi du har delt så meget med mig. 💙 Vil du give dig selv tid til at fordøje dette, eller skal vi fortsætte?',
      ],
      es: [
        'Hemos estado hablando un rato. 🌿 ¿Te gustaría terminar la conversación para tener tiempo de reflexionar sobre lo que hemos hablado?',
        'Ha sido agradable hablar contigo. 💙 ¿Quieres tomar un descanso aquí, para dejar que tus pensamientos se asienten?',
        'Hemos cubierto mucho hoy. 🌸 ¿Sientes que este es un lugar natural para concluir, o hay algo más de lo que quieras hablar?',
        'Gracias por compartir tanto conmigo. 💙 ¿Quieres darte tiempo para procesar esto, o continuamos?',
      ],
      it: [
        'Abbiamo parlato per un po\'. 🌿 Vorresti terminare la conversazione per avere tempo di riflettere su quello di cui abbiamo discusso?',
        'È stato bello parlare con te. 💙 Vorresti fare una pausa qui, per lasciare che i tuoi pensieri si depositino?',
        'Abbiamo coperto molto oggi. 🌸 Senti che questo è un punto naturale per concludere, o c\'è qualcos\'altro di cui vorresti parlare?',
        'Grazie per aver condiviso così tanto con me. 💙 Vorresti darti del tempo per elaborare tutto questo, o continuiamo?',
      ],
      fi: [
        'Olemme puhuneet jo hetken. 🌿 Haluaisitko lopettaa keskustelun, jotta sinulla on aikaa pohtia sitä, mistä olemme puhuneet?',
        'On ollut mukava jutella kanssasi. 💙 Haluaisitko pitää tauon tässä, jotta ajatuksesi voivat asettua?',
        'Olemme käsitelleet paljon tänään. 🌸 Tuntuuko tämä luonnolliselta paikalta lopettaa, vai onko jotain muuta, mistä haluaisit puhua?',
        'Kiitos, että jaoit niin paljon kanssani. 💙 Haluaisitko antaa itsellesi aikaa käsitellä tätä, vai jatketaanko?',
      ],
      nl: [
        'We hebben nu een tijdje gepraat. 🌿 Wil je het gesprek beëindigen zodat je tijd hebt om na te denken over wat we hebben besproken?',
        'Het was fijn om met je te praten. 💙 Wil je hier een pauze nemen, zodat je gedachten kunnen bezinken?',
        'We hebben veel besproken vandaag. 🌸 Voel je dat dit een natuurlijk punt is om af te ronden, of is er iets anders waar je over wilt praten?',
        'Bedankt dat je zoveel met me hebt gedeeld. 💙 Wil je jezelf wat tijd geven om dit te verwerken, of gaan we verder?',
      ],
      pl: [
        'Rozmawiamy już jakiś czas. 🌿 Czy chciałbyś/chciałabyś zakończyć rozmowę, żeby mieć czas na przemyślenie tego, o czym rozmawialiśmy?',
        'Miło było z tobą porozmawiać. 💙 Czy chcesz zrobić tu przerwę, żeby myśli mogły się ułożyć?',
        'Omówiliśmy dziś wiele. 🌸 Czy czujesz, że to naturalne miejsce na zakończenie, czy jest coś jeszcze, o czym chcesz porozmawiać?',
        'Dziękuję, że tyle ze mną podzieliłeś/aś. 💙 Czy chcesz dać sobie czas na przetrawienie tego, czy kontynuujemy?',
      ],
      ru: [
        'Мы уже некоторое время разговариваем. 🌿 Хочешь ли ты завершить разговор, чтобы было время обдумать то, что мы обсудили?',
        'Было приятно с тобой поговорить. 💙 Хочешь сделать перерыв здесь, чтобы мысли улеглись?',
        'Мы многое обсудили сегодня. 🌸 Чувствуешь ли ты, что это естественное место для завершения, или есть что-то ещё, о чём хочешь поговорить?',
        'Спасибо, что поделился/поделилась так многим. 💙 Хочешь дать себе время переварить это, или продолжим?',
      ],
      ar: [
        'تحدثنا لفترة الآن. 🌿 هل تريد إنهاء المحادثة لتأخذ وقتاً للتفكير فيما ناقشناه؟',
        'كان من الجميل التحدث معك. 💙 هل تريد أخذ استراحة هنا، لتدع أفكارك تستقر؟',
        'غطينا الكثير اليوم. 🌸 هل تشعر أن هذا مكان طبيعي للختام، أم هناك شيء آخر تريد التحدث عنه؟',
        'شكراً لمشاركتك الكثير معي. 💙 هل تريد إعطاء نفسك وقتاً لاستيعاب هذا، أم نستمر؟',
      ],
    };
    
    const messages = closingMessages[lang] || closingMessages.en;
    return messages[Math.floor(Math.random() * messages.length)];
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
    const newMessageCount = userMessageCount + 1;
    setUserMessageCount(newMessageCount);
    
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
          text: t('crisisSupportMessage'),
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, crisisResponse]);
      }, 500);
    } else {
      // Normal respons
      setTimeout(() => {
        let responseText = generateResponse(userMessage.text);
        
        // Etter 10 meldinger, foreslå avslutning (men bare én gang)
        if (newMessageCount >= 10 && !hasOfferedBreak) {
          setHasOfferedBreak(true);
          responseText = getClosingMessage();
        }
        
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: responseText,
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
      t('chatDeleteConversation'),
      t('chatDeleteConfirm'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('delete'), 
          style: 'destructive',
          onPress: () => {
            setMessages([WELCOME_MESSAGE]);
            setUserMessageCount(0);
            setHasOfferedBreak(false);
          }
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
          
          <Text style={styles.otherResources}>{t('crisisOtherResources')}</Text>
          <Text style={styles.resourceItem}>• {t('crisisKirkensSOS')}</Text>
          <Text style={styles.resourceItem}>• {t('crisisRodeKors')}</Text>
          <Text style={styles.resourceItem}>• {t('crisisBarnetelefon')}</Text>
          
          <TouchableOpacity 
            style={styles.closeModalButton}
            onPress={() => setShowCrisisModal(false)}
          >
            <Text style={styles.closeModalText}>{t('crisisClose')}</Text>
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
          <Text style={styles.headerTitle}>{t('chatTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('chatSubtitle')}</Text>
        </View>
        <TouchableOpacity onPress={handleClearChat} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={22} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Privacy notice */}
      <View style={styles.privacyNotice}>
        <Ionicons name="shield-checkmark" size={16} color="#4A7C59" />
        <Text style={styles.privacyText}>{t('chatPrivacyNotice')}</Text>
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
                <Text style={styles.typingText}>{t('chatTyping')}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={t('chatPlaceholder')}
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
