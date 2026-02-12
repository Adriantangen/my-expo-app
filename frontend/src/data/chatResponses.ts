/**
 * Internasjonaliserte chat-responser
 * Støtter alle 13 språk i appen
 */

export interface ResponsePattern {
  keywords: string[];
  responses: string[];
  reflectionQuestions: string[];
  followUp?: string[];
}

export interface ChatResponsesType {
  crisisKeywords: string[];
  responsePatterns: ResponsePattern[];
  defaultResponses: string[];
  defaultQuestions: string[];
}

// ==================== NORSK (nb) ====================
const nb: ChatResponsesType = {
  crisisKeywords: [
    'vil ikke leve', 'vil dø', 'ta livet mitt', 'ta mitt eget liv',
    'hater livet', 'vil ikke være her', 'vil forsvinne', 'selvmord',
    'suicid', 'ende livet', 'orker ikke mer', 'ingen vits', 'gir opp',
    'vil bare sove for alltid', 'ingen savner meg', 'bedre uten meg',
    'vil skade meg selv', 'kutte meg', 'skade meg', 'dø', 'ta mitt liv',
  ],
  responsePatterns: [
    // NEGATIVT SVAR PÅ SPØRSMÅL (må være først for å fange "nei", "tror ikke det", etc.)
    {
      keywords: ['nei det tror jeg ikke', 'nei tror ikke det', 'tror ikke det', 'tror jeg ikke', 'sikkert ikke', 'ikke egentlig', 'nei ikke egentlig', 'kanskje ikke', 'ingen vet', 'ingen som vet', 'ingen', 'nei', 'nope', 'dessverre ikke', 'dessverre nei', 'tror ikke'],
      responses: [
        'Det kan føles ensomt å ikke ha noen som virkelig vet hvordan du har det. 💙 Jeg er her for å lytte hvis du vil dele.',
        'Det er tøft når vi føler at ingen virkelig forstår hva vi går gjennom. Du er ikke alene om å føle det sånn.',
        'Mange føler det sånn noen ganger. Det krever mot å være ærlig om det. Vil du fortelle mer?',
        'Takk for at du er ærlig. Å ha noen å dele de ekte følelsene med kan gjøre så stor forskjell. Jeg er her for deg. 💙',
        'Det er noe mange sliter med - å finne noen som virkelig forstår dem. Hva ville det bety for deg å ha det?',
        'Det kan være vanskelig å åpne seg for andre. Noen ganger føles det tryggere å bearbeide ting alene. Men du fortjener å bli hørt.',
      ],
      reflectionQuestions: [
        'Hvordan ville det vært å ha noen som virkelig forstod hvordan du har det?',
        'Er det noe som holder deg tilbake fra å åpne deg for noen?',
        'Hva ville hjulpet deg å føle deg mer komfortabel med å dele følelsene dine?',
        'Har du noen gang hatt noen som virkelig forstod deg?',
      ],
    },
    // EMPATISKE SVAR (bruker uttrykker støtte/forståelse)
    {
      keywords: ['jeg er her for deg', 'her for deg', 'jeg forstår', 'jeg ville lyttet', 'jeg ville sagt', 'ville fortalt dem', 'si til dem', 'være der for', 'støtte dem', 'gi dem en klem', 'trøste dem', 'lytte til dem', 'at jeg bryr meg', 'at de ikke er alene'],
      responses: [
        'Det er et vakkert svar. 💙 At du ville tilbudt den typen støtte viser ekte empati.',
        'For en omsorgsfull ting å si. Du forstår tydelig hvor mye det betyr å føle seg hørt.',
        'Det er akkurat det noen som sliter trenger å høre. Du har et godt hjerte. 💙',
        'Å være der for noen er en av de kraftigste gavene vi kan gi. Du skjønner det.',
        'Det viser virkelig emosjonell intelligens. Verden trenger flere som deg.',
        'Medfølelsen din skinner gjennom. Hvordan føles det å forestille seg å være den støtten for noen?',
      ],
      reflectionQuestions: [
        'Har du noen som gir deg den samme typen støtte?',
        'Hva får deg til å føle deg støttet når du går gjennom vanskelige tider?',
        'Hvordan føles det når noen virkelig er der for deg?',
      ],
    },
    // HILSNINGER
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
      ],
      reflectionQuestions: [],
    },
    // TRISTHET
    {
      keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'sorg', 'tom', 'håpløs', 'deppa', 'nede'],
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
      ],
      reflectionQuestions: [
        'Hva tror du utløste denne følelsen?',
        'Hvis tristheten kunne snakke, hva ville den sagt?',
        'Hva pleier å trøste deg når du har det slik?',
        'Er det noen som vet hvordan du egentlig har det?',
        'Hva ville du sagt til en venn som følte det samme?',
      ],
    },
    // ANGST
    {
      keywords: ['angst', 'panikk', 'redd', 'engstelig', 'nervøs', 'urolig', 'bekymret', 'stresset', 'spent', 'anspent'],
      responses: [
        'Angst er så ubehagelig. Men husk - kroppen din prøver å beskytte deg, selv om det ikke føles slik.',
        'Pust med meg. Inn... 1, 2, 3, 4... Ut... 1, 2, 3, 4... Du er trygg akkurat nå.',
        'Jeg vet at angst kan føles overveldende. Den lyver ofte om hvor farlig ting er.',
        'Du er modig som deler dette. Angst er en av de tøffeste følelsene å håndtere.',
        'Det du kjenner i kroppen er ubehagelig, men det er ikke farlig. Det går over.',
        'Du har overlevd 100% av dine verste dager. Denne også.',
        'Angst er kroppens alarmsystem - noen ganger går det av uten grunn.',
        'Det er utrolig slitsomt å leve med angst. Jeg ser det.',
        'Pusten er din ankerpunkt. Kom tilbake til den.',
      ],
      reflectionQuestions: [
        'Kan du kjenne etter - hvor sitter angsten i kroppen din akkurat nå?',
        'Hva er det verste du er redd for skal skje?',
        'Hva har hjulpet deg gjennom angst før?',
        'Hvordan puster du akkurat nå?',
        'Hva trenger du for å føle deg tryggere?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'overveldet', 'mye å gjøre', 'sliten', 'utmattet', 'utbrent', 'kaos', 'presset', 'travel'],
      responses: [
        'Det høres ut som du bærer alt for mye akkurat nå. Det er ikke rart du er sliten.',
        'Stress over tid tærer på kropp og sinn. Du fortjener hvile.',
        'Du trenger ikke fikse alt i dag. Hva er det aller viktigste akkurat nå?',
        'Kroppen din roper på en pause. Hører du den?',
        'Utbrenthet er alvorlig. Det er ikke latskap å trenge hvile - det er nødvendighet.',
        'La meg minne deg på: Du er et menneske, ikke en maskin. 💚',
        'Ingen kan holde dette tempoet evig. Noe må gi.',
        'Du gjør allerede så mye. Gi deg selv litt kreditt.',
      ],
      reflectionQuestions: [
        'Hva kan du si nei til i dag?',
        'Når tok du sist en skikkelig pause?',
        'Hva gir deg energi, og hva tapper deg?',
        'Hvem kan hjelpe deg?',
      ],
    },
    // SINNE
    {
      keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'forbanna', 'hater', 'arg', 'oppgitt', 'lei'],
      responses: [
        'Sinne er en viktig følelse. Det forteller deg at noe er galt eller urettferdig.',
        'Det høres ut som noe virkelig har truffet en nerve. Det er forståelig.',
        'Du har lov til å være sint. Følelsen er gyldig, selv om den er ubehagelig.',
        'Sinne er ofte beskyttelse for noe sårbart under overflaten.',
        'Det tar mot å innrømme at man er rasende. Mange undertrykker det.',
        'Sinne er energi. Spørsmålet er hva du gjør med den energien.',
        'Det er lov å være forbanna. Noen situasjoner fortjener sinne.',
      ],
      reflectionQuestions: [
        'Hva utløste dette sinnet?',
        'Hvis sinnet ditt hadde en stemme, hva ville det sagt?',
        'Er det en grense som har blitt krysset?',
        'Hva trenger du for å kjenne deg bedre?',
      ],
    },
    // ENSOMHET
    {
      keywords: ['ensom', 'alene', 'isolert', 'ingen venner', 'utenfor', 'forlatt', 'ingen bryr seg', 'ekskludert'],
      responses: [
        'Ensomhet er så smertefullt. Du fortjener å føle tilhørighet og nærhet. 💙',
        'Jeg er her for deg, selv om det er digitalt. Du er ikke helt alene.',
        'Det tar mot å innrømme at man føler seg ensom. Mange skjuler det.',
        'Ensomhet sier ikke noe om hvem du er som person - bare at du er menneskelig.',
        'Selv i et rom fullt av folk kan man føle seg ensom. Den følelsen er reell.',
        'Du fortjener mennesker som ser deg og verdsetter deg.',
      ],
      reflectionQuestions: [
        'Når følte du deg sist virkelig sett av noen?',
        'Er det noen du kunne tatt kontakt med?',
        'Hva ville gjort deg mindre ensom akkurat nå?',
        'Hva hindrer deg fra å nå ut til noen?',
      ],
    },
    // INGEN Å SNAKKE MED (svar på spørsmål)
    {
      keywords: ['nei', 'ikke egentlig', 'har ingen', 'ingen å snakke med', 'ingen å prate med', 'ikke noen', 'dessverre ikke', 'nei det har jeg ikke', 'nope'],
      responses: [
        'Å ha noen å dele tankene med kan virkelig lette på trykket. 💙 Selv om du kanskje ikke har det akkurat nå, er jeg her for deg.',
        'Det kan være tungt å ikke ha noen å snakke med. Men husk - det å åpne seg for noen kan være starten på en forbindelse.',
        'Jeg forstår. Å føle at man mangler noen å prate med er vanskelig. Vet du at du kan snakke med meg om alt? 💙',
        'Takk for at du er ærlig. Det tar mot å innrømme det. Kanskje finnes det fellesskap eller grupper der du kan møte likesinnede?',
        'Det er tøft. Alle fortjener noen å dele tankene med. Jeg er her for å lytte, uansett hva du har på hjertet.',
        'Å prate med noen - selv en fremmed - kan lette byrden. Du har tatt et viktig skritt ved å dele dette med meg. 💙',
      ],
      reflectionQuestions: [
        'Hva ville du ønsket å dele med noen om du hadde muligheten?',
        'Er det noen situasjoner der du lettere kunne møtt nye mennesker?',
        'Hva stopper deg fra å ta kontakt med noen?',
        'Hvordan ville det føles å ha noen å prate med regelmessig?',
      ],
    },
    // VENNSKAP
    {
      keywords: ['venn', 'venner', 'vennskap', 'venninner', 'bestevenn', 'kompis', 'kamerater', 'vennegjeng', 'vennekrets', 'sosial', 'prate med venner', 'snakke med venner', 'liker venner'],
      responses: [
        'Vennskap er virkelig viktig! 💙 Gode venner beriker livet på så mange måter.',
        'Det er fint at du tenker på vennskap. Sterke bånd med andre er noe av det mest verdifulle vi har.',
        'Venner betyr mye, ikke sant? De menneskene som virkelig ser oss og aksepterer oss som vi er.',
        'Vennskap er som en have - det krever omsorg og tid for å blomstre. 🌱',
        'Det er så viktig å ha folk rundt seg som man kan dele livet med. Vennskap gir mening og glede.',
        'Gode vennskap er en av de største gavene i livet. De støtter oss gjennom både gode og vanskelige tider.',
      ],
      reflectionQuestions: [
        'Hvem er de viktigste vennene i livet ditt?',
        'Hva setter du mest pris på i et vennskap?',
        'Er det noen du har lyst til å bli bedre kjent med?',
        'Hvordan pleier du vennskapene dine?',
      ],
    },
    // FAMILIE
    {
      keywords: ['familie', 'foreldre', 'mor', 'far', 'søsken', 'bror', 'søster', 'barn', 'besteforeldre', 'bestemor', 'bestefar', 'slekt', 'familien min', 'hjemme'],
      responses: [
        'Familie er et viktig tema. 💙 Familieforhold kan være både givende og utfordrende.',
        'Det høres ut som familien betyr mye for deg. De båndene er ofte de sterkeste vi har.',
        'Familierelasjoner er komplekse og viktige. Det er fint at du reflekterer over dem.',
        'Familie kan være både en kilde til støtte og noen ganger utfordringer. Begge deler er helt normalt.',
        'De nærmeste relasjonene våre former oss på mange måter. Hva tenker du på rundt familie?',
      ],
      reflectionQuestions: [
        'Hvordan er forholdet ditt til familien din?',
        'Hva betyr familien din for deg?',
        'Er det noe du skulle ønske var annerledes i familien din?',
        'Hvem i familien føler du deg nærmest?',
      ],
    },
    // JOBB/KARRIERE
    {
      keywords: ['jobb', 'jobben', 'arbeid', 'karriere', 'kolleger', 'sjef', 'kontor', 'arbeidsplass', 'yrke', 'stilling', 'ansatt', 'jobbe', 'jobber'],
      responses: [
        'Jobb og arbeidsliv er en stor del av livet vårt. Det er naturlig at det opptar tankene.',
        'Karriere og arbeid betyr mye for mange. Hvordan har du det på jobb?',
        'Arbeidslivet kan være både givende og krevende. Det er viktig å finne balanse.',
        'Jobb handler ikke bare om inntekt - det handler også om mening, tilhørighet og utvikling.',
        'Det er fint at du tenker på jobbsituasjonen din. Hva er viktigst for deg i arbeidslivet?',
      ],
      reflectionQuestions: [
        'Hva liker du best med jobben din?',
        'Er det noe ved jobben som stresser deg?',
        'Føler du at jobben gir deg mening?',
        'Hvordan er balansen mellom jobb og fritid for deg?',
      ],
    },
    // HOBBYER/INTERESSER
    {
      keywords: ['hobby', 'hobbyer', 'interesse', 'interesser', 'fritid', 'liker å', 'elsker å', 'glad i', 'passion', 'lidenskap', 'aktivitet', 'spill', 'sport', 'musikk', 'kunst', 'trening', 'lese', 'gaming'],
      responses: [
        'Det er så viktig å ha ting man brenner for! 🌟 Hobbyer gir oss energi og glede.',
        'Interessene våre sier mye om hvem vi er. Det er fint at du har noe du liker å gjøre.',
        'Å ha hobbyer er viktig for mental helse. Det gir oss en pause fra hverdagens stress.',
        'Det høres ut som du har funnet noe som gir deg glede. Det er verdifullt!',
        'Fritidsaktiviteter er ikke bare tidsfordriv - de er en viktig del av å ta vare på seg selv.',
      ],
      reflectionQuestions: [
        'Hva er det med denne aktiviteten som gir deg glede?',
        'Får du nok tid til hobbyer og interesser?',
        'Er det noe nytt du har lyst til å prøve?',
        'Hvordan føler du deg når du holder på med det du liker?',
      ],
    },
    // KJÆRLIGHET/FORHOLD
    {
      keywords: ['kjæreste', 'kjærlighet', 'forhold', 'partner', 'samboer', 'ektefelle', 'dating', 'date', 'forelsket', 'singel', 'gift', 'mann', 'kone', 'romantikk'],
      responses: [
        'Kjærlighet og relasjoner er noe av det viktigste i livet. 💕 Det er naturlig å tenke mye på det.',
        'Romantiske forhold kan gi oss så mye glede, men også utfordringer. Begge deler er helt normalt.',
        'Det å ha noen å dele livet med - eller ønske seg det - er en grunnleggende menneskelig følelse.',
        'Kjærlighet kommer i mange former. Hva tenker du på rundt dette?',
        'Forhold krever arbeid og omsorg, men gir også så mye tilbake når de fungerer godt.',
      ],
      reflectionQuestions: [
        'Hva er viktig for deg i et forhold?',
        'Hvordan har du det i kjærlighetslivet akkurat nå?',
        'Hva drømmer du om når det gjelder kjærlighet?',
        'Føler du deg sett og verdsatt av partneren din?',
      ],
    },
    // FREMTID/DRØMMER
    {
      keywords: ['fremtid', 'drømmer', 'mål', 'planer', 'håp', 'ønsker', 'ambisjoner', 'vil bli', 'skal bli', 'en dag', 'fremover', 'planlegge'],
      responses: [
        'Det er spennende å tenke på fremtiden! 🌟 Drømmer og mål gir livet retning.',
        'Å ha håp og planer for fremtiden er så viktig. Hva drømmer du om?',
        'Fremtiden er full av muligheter. Det er fint at du tenker fremover.',
        'Mål og ambisjoner driver oss fremover. Samtidig er det viktig å nyte reisen.',
        'Hva vi ønsker for fremtiden sier mye om hva som er viktig for oss akkurat nå.',
      ],
      reflectionQuestions: [
        'Hva drømmer du mest om for fremtiden?',
        'Hva er det viktigste målet ditt akkurat nå?',
        'Hva hindrer deg fra å nå drømmene dine?',
        'Hvordan ser den ideelle fremtiden din ut?',
      ],
    },
    // SØVN
    {
      keywords: ['søvn', 'sove', 'sover', 'våken', 'trøtt', 'sliten', 'insomni', 'mareritt', 'drømmer', 'sovne', 'søvnløs', 'hvile', 'natt'],
      responses: [
        'Søvn er så viktig for hvordan vi har det. 🌙 Sliter du med å sove?',
        'Trøtthet påvirker alt - humør, energi, evne til å takle ting. Hvordan sover du for tiden?',
        'God søvn er en av de viktigste tingene for mental helse. Det er forståelig at du tenker på det.',
        'Å ikke få nok søvn er virkelig slitsomt. Kroppen og sinnet trenger hvile for å fungere.',
        'Søvnproblemer er utrolig vanlig, men det gjør det ikke mindre frustrerende.',
      ],
      reflectionQuestions: [
        'Hvordan er søvnen din for tiden?',
        'Hva tror du påvirker søvnen din?',
        'Har du noen rutiner før du legger deg?',
        'Hva hjelper deg vanligvis å slappe av før sengetid?',
      ],
    },
    // HELSE/KROPP
    {
      keywords: ['helse', 'syk', 'vondt', 'smerte', 'kropp', 'hodepine', 'kvalm', 'energi', 'lege', 'medisin', 'trening', 'vekt', 'mat', 'spise'],
      responses: [
        'Fysisk og mental helse henger så tett sammen. 💚 Hvordan har du det med kroppen din?',
        'Det er viktig å lytte til kroppen sin. Den forteller oss ofte noe viktig.',
        'Helse er grunnlaget for alt annet. Det er fint at du er oppmerksom på det.',
        'Kropp og sinn påvirker hverandre hele tiden. Hvordan føler du deg fysisk?',
        'Å ta vare på helsen sin er en form for selvkjærlighet. Du fortjener å ha det bra.',
      ],
      reflectionQuestions: [
        'Hvordan tar du vare på helsen din?',
        'Er det noe med kroppen din som bekymrer deg?',
        'Hva gir deg energi?',
        'Føler du at du lytter til kroppens signaler?',
      ],
    },
    // SELVTILLIT/SELVBILDE
    {
      keywords: ['selvtillit', 'selvbilde', 'usikker', 'flink nok', 'god nok', 'verdiløs', 'mislykket', 'dum', 'stygg', 'feit', 'taper', 'skam', 'flau', 'pinlig'],
      responses: [
        'Selvtillit er noe mange sliter med. Du er mer verdifull enn du kanskje føler akkurat nå. 💙',
        'De tankene vi har om oss selv er ikke alltid sannheten. Du er god nok akkurat som du er.',
        'Å tvile på seg selv er menneskelig, men husk at du har styrker selv om du ikke ser dem nå.',
        'Negativt selvsnakk kan være så ødeleggende. Hva ville du sagt til en venn som følte det samme?',
        'Du fortjener den samme vennligheten du ville gitt til andre. Vær snill med deg selv. 💙',
      ],
      reflectionQuestions: [
        'Hvor kommer disse tankene fra?',
        'Hva ville du sagt til en venn som tenkte dette om seg selv?',
        'Hva er du faktisk flink til?',
        'Når føler du deg mest trygg på deg selv?',
      ],
    },
    // SKOLE/STUDIER
    {
      keywords: ['skole', 'studie', 'studier', 'eksamen', 'prøve', 'lekser', 'karakter', 'lærer', 'student', 'universitet', 'høyskole', 'fag', 'pensum'],
      responses: [
        'Skole og studier kan være både spennende og stressende. Hvordan går det med deg?',
        'Utdanning er viktig, men det er også viktig å ta vare på seg selv underveis.',
        'Press fra skolen kan være tungt. Husk at karakterer ikke definerer verdien din.',
        'Det er normalt å føle seg overveldet av skolearbeid noen ganger. Du er ikke alene om det.',
        'Å lære nye ting er en gave, selv om det kan være krevende. Hvordan har du det med skolen?',
      ],
      reflectionQuestions: [
        'Hva liker du best med å studere?',
        'Er det noe fag eller tema som stresser deg?',
        'Hvordan er balansen mellom skole og fritid?',
        'Hva motiverer deg til å fortsette?',
      ],
    },
    // TAKKNEMLIGHET
    {
      keywords: ['takknemlig', 'takk', 'heldig', 'velsignet', 'sette pris på', 'glad for', 'verdsetter', 'privilegert'],
      responses: [
        'Takknemlighet er så kraftfullt! 🙏 Det er fint at du legger merke til de gode tingene.',
        'Å være takknemlig forandrer perspektivet vårt. Hva er du takknemlig for?',
        'Det er vakkert at du ser det positive. Takknemlighet gjør livet rikere.',
        'Å verdsette det man har er en superkraft. Det betyr ikke at alt er perfekt, men at du ser det gode.',
        'Takknemlighet er som en muskel - jo mer du bruker den, jo sterkere blir den. 💛',
      ],
      reflectionQuestions: [
        'Hva er du mest takknemlig for akkurat nå?',
        'Hvem i livet ditt setter du mest pris på?',
        'Hva er en liten ting du ofte tar for gitt?',
        'Hvordan kan du vise takknemlighet til andre?',
      ],
    },
    // MOTIVASJON
    {
      keywords: ['motivasjon', 'motivert', 'umotivert', 'orker ikke', 'gidder ikke', 'energi', 'drivkraft', 'inspirasjon', 'lat', 'prokrastinere'],
      responses: [
        'Motivasjon kommer og går - det er helt normalt. Noen dager er tyngre enn andre.',
        'Å mangle motivasjon er ikke latskap. Kropp og sinn trenger noen ganger pause.',
        'Hva pleier vanligvis å motivere deg? Noen ganger hjelper det å tenke tilbake på det.',
        'Små skritt er også skritt. Du trenger ikke gjøre alt på en gang.',
        'Vær tålmodig med deg selv. Motivasjon er ikke konstant - den bølger frem og tilbake.',
      ],
      reflectionQuestions: [
        'Hva pleier å gi deg energi og motivasjon?',
        'Er det noe spesielt som tapper deg for krefter?',
        'Hva er det minste skrittet du kunne tatt akkurat nå?',
        'Når var sist du følte deg virkelig motivert?',
      ],
    },
    // MESTRING/SUKSESS
    {
      keywords: ['klarte', 'mestret', 'lyktes', 'fikk til', 'stolt', 'achievement', 'prestasjon', 'suksess', 'vant', 'bragd', 'gjennombrudd'],
      responses: [
        'Så flott! 🎉 Det er viktig å feire det man mestrer, både stort og smått!',
        'Gratulerer! Du har grunn til å være stolt av deg selv.',
        'Det er fantastisk å høre! Hva følte du da du klarte det?',
        'Mestring bygger selvtillit. Hvert lille steg fremover teller!',
        'Nyt dette øyeblikket! Du fortjener å anerkjenne innsatsen din. 🌟',
      ],
      reflectionQuestions: [
        'Hvordan føles det å ha mestret dette?',
        'Hva hjalp deg å lykkes?',
        'Hvem vil du dele denne gleden med?',
        'Hva er neste mål du vil jobbe mot?',
      ],
    },
    // ENDRING
    {
      keywords: ['forandring', 'endring', 'nytt', 'annerledes', 'forandre', 'endre', 'overgang', 'skifte', 'flytte', 'ny jobb', 'ny skole', 'nytt liv'],
      responses: [
        'Endring kan være både spennende og skremmende. Begge følelsene er helt normale. 🦋',
        'Store overganger er krevende. Det tar tid å tilpasse seg noe nytt.',
        'Selv positive endringer kan være stressende. Gi deg selv tid til å omstille deg.',
        'Forandring er den eneste konstanten i livet. Du tilpasser deg mer enn du kanskje tror.',
        'Nye kapitler kan føles usikre, men de bringer også nye muligheter.',
      ],
      reflectionQuestions: [
        'Hva føler du rundt denne endringen?',
        'Hva er du redd for å miste?',
        'Hva ser du frem til med det nye?',
        'Hvem kan støtte deg gjennom denne overgangen?',
      ],
    },
    // ENSOMHET POSITIVT (alenetid)
    {
      keywords: ['alene tid', 'alenetid', 'meg selv', 'egen tid', 'introvert', 'lade opp', 'fred og ro', 'stille', 'ro'],
      responses: [
        'Alenetid er så viktig for mange! 🌿 Det er helt greit å trenge tid for seg selv.',
        'Å lade opp alene er en styrke, ikke en svakhet. Du kjenner deg selv best.',
        'Fred og ro er undervurdert. Noen ganger trenger vi stillhet for å høre våre egne tanker.',
        'Det er fint å sette pris på sitt eget selskap. Det viser at du er komfortabel med deg selv.',
        'Introverte kvaliteter er verdifulle. Verden trenger også de som lytter og reflekterer.',
      ],
      reflectionQuestions: [
        'Hva liker du å gjøre når du har tid for deg selv?',
        'Føler du at du får nok alenetid?',
        'Hva gir deg mest ro?',
        'Hvordan vet du når du trenger å være alene?',
      ],
    },
    // SJALUSI
    {
      keywords: ['sjalu', 'sjalusi', 'misunnelig', 'misunnelse', 'sammenligner', 'andre har', 'urettferdig'],
      responses: [
        'Sjalusi er en følelse de fleste kjenner på. Den forteller oss noe om hva vi ønsker oss. 💙',
        'Å sammenligne seg med andre er så naturlig, men det kan også være slitsomt. Du er på din egen reise.',
        'Misunnelse kan være ubehagelig, men den kan også vise oss hva vi drømmer om.',
        'Det er menneskelig å føle sjalusi. Prøv å se det som informasjon, ikke som en dom over deg selv.',
        'Andres suksess tar ikke fra din verdi. Det er plass til alle.',
      ],
      reflectionQuestions: [
        'Hva er det egentlig du ønsker deg som denne følelsen peker på?',
        'Hvordan ville livet ditt sett ut hvis du hadde det de har?',
        'Hva har du som andre kanskje misunner deg?',
        'Hvordan kan du jobbe mot det du ønsker uten å sammenligne?',
      ],
    },
    // SKYLD
    {
      keywords: ['skyld', 'skyldig', 'skyldfølelse', 'angrer', 'anger', 'burde', 'skulle ha', 'min feil', 'dårlig samvittighet'],
      responses: [
        'Skyldfølelse kan være så tung å bære. 💙 Men husk - vi gjør alle feil.',
        'Anger viser at du har en god moral og bryr deg. Men ikke la den spise deg opp.',
        'Det du føler skyld for - har du prøvd å tilgi deg selv for det?',
        'Noen ganger er skyldfølelse berettiget, andre ganger er vi for strenge med oss selv.',
        'Du kan ikke endre fortiden, men du kan velge hvordan du går videre.',
      ],
      reflectionQuestions: [
        'Hva er det du føler skyld for?',
        'Ville du dømt en venn like hardt for det samme?',
        'Er det noe du kan gjøre for å rette opp situasjonen?',
        'Hva ville det ta for deg å tilgi deg selv?',
      ],
    },
    // SKUFFELSE
    {
      keywords: ['skuffet', 'skuffelse', 'nedtur', 'forventet', 'håpet', 'lei meg', 'skuffer', 'sviktet'],
      responses: [
        'Skuffelse er en av de tyngste følelsene. Det er greit å sørge over det som ikke ble som du håpet.',
        'Når forventninger ikke innfris, gjør det vondt. Din skuffelse er helt forståelig. 💙',
        'Det er tungt når ting ikke går som planlagt. Gi deg selv lov til å føle det.',
        'Skuffelse viser at du hadde håp og drømmer. Det er ikke en svakhet.',
        'Noen ganger svikter livet oss. Det er ok å være lei deg for det.',
      ],
      reflectionQuestions: [
        'Hva hadde du håpet på som ikke skjedde?',
        'Hvordan kan du bearbeide denne skuffelsen?',
        'Er det noe positivt som kan komme ut av denne situasjonen?',
        'Hva trenger du akkurat nå for å føle deg bedre?',
      ],
    },
    // KJEDSOMHET
    {
      keywords: ['kjeder', 'kjedelig', 'kjedsomhet', 'ingenting å gjøre', 'rastløs', 'understimulert', 'mangler noe'],
      responses: [
        'Kjedsomhet kan faktisk være et signal om at du trenger noe nytt eller meningsfullt.',
        'Rastløshet og kjedsomhet kan være ubehagelig, men de kan også drive oss mot forandring.',
        'Noen ganger trenger hjernen bare en pause. Andre ganger søker den stimulering. Hva tror du det er?',
        'Kjedsomhet er ikke nødvendigvis noe negativt - det kan være plass til kreativitet å vokse.',
        'Det er interessant hvordan kjedsomhet kan føles så ubehagelig. Hva tror du du egentlig søker?',
      ],
      reflectionQuestions: [
        'Hva ville du gjort hvis du kunne gjøre hva som helst akkurat nå?',
        'Er det noe du har lyst til å prøve som du har utsatt?',
        'Hva gir deg vanligvis følelsen av mening og engasjement?',
        'Savner du noe spesielt i hverdagen?',
      ],
    },
    // NERVØS/SPENT
    {
      keywords: ['nervøs', 'spent', 'gruer', 'bekymret for', 'redd for', 'sommerfugler', 'anspent', 'urolig'],
      responses: [
        'Nervøsitet før noe viktig er helt normalt. Det viser at du bryr deg om utfallet. 💙',
        'Å være spent kan være både ubehagelig og spennende på samme tid.',
        'Kroppen din forbereder seg på noe viktig. Det er naturens måte å gjøre deg klar.',
        'De fleste føler nervøsitet i viktige situasjoner. Du er ikke alene om dette.',
        'Litt nervøsitet kan faktisk hjelpe deg å prestere bedre. Det er kroppen din som skjerper seg.',
      ],
      reflectionQuestions: [
        'Hva er det du er nervøs for?',
        'Hva er det verste som kan skje, realistisk sett?',
        'Hvordan har du håndtert lignende situasjoner før?',
        'Hva kan du gjøre for å føle deg mer forberedt?',
      ],
    },
    // OVERVELDET
    {
      keywords: ['overveldet', 'for mye', 'klarer ikke', 'drukner', 'kaos', 'mye på en gang', 'vet ikke hvor jeg skal begynne'],
      responses: [
        'Å føle seg overveldet er utmattende. Du trenger ikke takle alt på en gang. 💙',
        'Når alt føles som for mye, er det greit å ta en ting av gangen.',
        'Noen ganger må vi bare stoppe opp og puste. Hva er det viktigste akkurat nå?',
        'Du gjør så godt du kan. Det er nok. Vær snill med deg selv.',
        'Overveldethet er et signal om at du trenger støtte eller pause. Hør på det.',
      ],
      reflectionQuestions: [
        'Hva er den ene tingen du kan fokusere på akkurat nå?',
        'Er det noe du kan delegere eller utsette?',
        'Hvem kan hjelpe deg med noe av dette?',
        'Hva ville du sagt til en venn som følte det samme?',
      ],
    },
    // BRA DAG / GLAD
    {
      keywords: ['bra', 'fint', 'glad', 'lykkelig', 'fornøyd', 'god dag', 'fantastisk', 'topp', 'strålende', 'super'],
      responses: [
        'Så fint å høre! 🌟 Hva har gjort dagen din bra?',
        'Det varmer å høre at du har det bra! ☀️ Fortell mer!',
        'Fantastisk! Det er så viktig å legge merke til de gode dagene. 💛',
        'Så herlig! Hva har bidratt til denne gode følelsen?',
        'Nyt det! Gode dager fortjener å feires. 🌸',
        'Det gleder meg å høre! Hva gjorde dagen spesiell?',
      ],
      reflectionQuestions: [
        'Hva har gjort deg glad i dag?',
        'Hvordan kan du ta vare på denne følelsen?',
        'Hvem vil du dele gleden med?',
      ],
    },
    // KJIP DAG
    {
      keywords: ['kjip dag', 'dårlig dag', 'tung dag', 'hard dag', 'vanskelig dag', 'drittdag', 'kjipt', 'dritt'],
      responses: [
        'Å, det er kjipt å høre. Noen dager er bare tunge, og det er helt okay.',
        'Det høres ut som en skikkelig tøff dag. Du fortjener å bli hørt.',
        'Kjipe dager er det verste. Jeg er her hvis du vil snakke om det.',
        'Beklager at dagen har vært så tung. Det er lov å være sliten av det.',
        'Noen dager går bare ikke som man håper. Det er helt menneskelig.',
        'Uff, det høres virkelig slitsomt ut. Du trenger ikke late som alt er bra her.',
      ],
      reflectionQuestions: [
        'Var det noe spesielt som gjorde dagen kjip?',
        'Hva hadde hjulpet deg akkurat nå?',
        'Har du fått tid til å puste i dag?',
      ],
    },
    // JOBB/ARBEID
    {
      keywords: ['jobb', 'arbeid', 'sjefen', 'kollega', 'karriere', 'jobbe', 'jobben', 'kontoret', 'stress på jobb'],
      responses: [
        'Jobb kan være så krevende. Det er normalt å føle på det.',
        'Arbeidslivet tar mye energi. Hvordan påvirker det deg?',
        'Det er viktig å huske at du er mer enn jobben din.',
        'Balanse mellom jobb og fritid er så vanskelig. Du er ikke alene om å kjenne på det.',
        'Jobbrelatert stress er veldig vanlig. Du fortjener å bli hørt.',
      ],
      reflectionQuestions: [
        'Hva er mest utfordrende med jobben akkurat nå?',
        'Har du noen du kan snakke med på jobb?',
        'Hvordan kan du ta bedre vare på deg selv i jobbsammenheng?',
      ],
    },
    // FORHOLD/KJÆRESTE
    {
      keywords: ['kjæreste', 'forhold', 'partner', 'eksen', 'brudd', 'samboer', 'gift', 'dating', 'singel', 'kjærlighet'],
      responses: [
        'Forhold kan være kompliserte. Det er modig å reflektere over dem.',
        'Kjærlighet og relasjoner bringer opp så mange følelser.',
        'Det høres ut som dette opptar deg mye. Vil du fortelle mer?',
        'Relasjoner krever så mye av oss. Det er helt normalt å synes det er vanskelig.',
      ],
      reflectionQuestions: [
        'Hva er det viktigste for deg i et forhold?',
        'Hvordan kommuniserer dere sammen?',
        'Hva trenger du fra partneren din?',
      ],
    },
    // TAKK/AVSLUTNING
    {
      keywords: ['takk', 'tusen takk', 'takker', 'ha det', 'hade', 'snakkes', 'vi ses', 'god natt'],
      responses: [
        'Takk for at du delte med meg i dag! Ta vare på deg selv. 💚',
        'Det var fint å snakke med deg. Kom gjerne tilbake når du vil! 🌿',
        'Ha det bra! Husk at jeg er her når du trenger det. 😊',
        'Takk for praten! Håper du får en fin dag/kveld. ✨',
        'Vi snakkes! Ta vare på deg selv til neste gang. 💛',
        'Ha det godt! Du er alltid velkommen tilbake. 🌸',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Takk for at du deler det med meg.',
    'Jeg hører deg.',
    'Det høres ut som det er mye på hjertet ditt.',
    'Jeg lytter. Ta den tiden du trenger.',
    'Det er fint at du åpner deg.',
    'Det du deler er viktig.',
  ],
  defaultQuestions: [
    'Hva er det viktigste for deg akkurat nå?',
    'Hvordan har du det egentlig - helt ærlig?',
    'Hva ville hjulpet deg å føle deg bedre?',
    'Er det noe spesielt du har lyst til å snakke om?',
    'Hva trenger du mest akkurat nå?',
  ],
};

// ==================== ENGELSK (en) ====================
const en: ChatResponsesType = {
  crisisKeywords: [
    'don\'t want to live', 'want to die', 'kill myself', 'end my life',
    'hate life', 'don\'t want to be here', 'want to disappear', 'suicide',
    'suicidal', 'end it all', 'can\'t take it anymore', 'no point', 'give up',
    'better off dead', 'no one cares', 'want to hurt myself', 'self harm',
  ],
  responsePatterns: [
    // NEGATIVE ANSWER TO QUESTION (must be first to catch "no", "not really", etc.)
    {
      keywords: ['no i dont think so', 'no i don\'t think so', 'dont think so', 'don\'t think so', 'i dont think', 'i don\'t think', 'probably not', 'not really', 'no not really', 'i guess not', 'no one knows', 'nobody knows', 'no one', 'nobody', 'none', 'nope', 'unfortunately not', 'sadly no', 'afraid not', 'i\'m afraid not'],
      responses: [
        'That can feel lonely, not having someone who really knows how you\'re feeling. 💙 I\'m here to listen if you want to share.',
        'It\'s hard when we feel like no one truly understands what we\'re going through. You\'re not alone in feeling that way.',
        'Many people feel that way sometimes. It takes courage to be honest about it. Would you like to share more?',
        'Thank you for being honest. Having someone to share your true feelings with can make such a difference. I\'m here for you. 💙',
        'That\'s something many people struggle with - finding someone who truly gets them. What would it mean to you to have that?',
        'It can be hard to open up to others. Sometimes it feels safer to process things alone. But you deserve to be heard.',
      ],
      reflectionQuestions: [
        'What would it be like to have someone who truly understood how you feel?',
        'Is there anything holding you back from opening up to someone?',
        'What would help you feel more comfortable sharing your feelings?',
        'Have you ever had someone who really understood you?',
      ],
    },
    // EMPATHETIC RESPONSES (user expressing support/understanding)
    {
      keywords: ['i am here for you', 'here for you', 'i understand', 'i would listen', 'i would say', 'would tell them', 'tell them that', 'say that', 'be there for', 'support them', 'hug them', 'comfort them', 'listen to them'],
      responses: [
        'That\'s a beautiful response. 💙 The fact that you would offer that kind of support shows real empathy.',
        'What a caring thing to say. You clearly understand how much it means to feel heard.',
        'That\'s exactly what someone struggling needs to hear. You have a kind heart. 💙',
        'Being there for someone is one of the most powerful gifts we can give. You get that.',
        'That shows real emotional intelligence. The world needs more people like you.',
        'Your compassion shines through. How does it feel to imagine being that support for someone?',
      ],
      reflectionQuestions: [
        'Do you have someone who offers you that same kind of support?',
        'What makes you feel supported when you\'re going through a hard time?',
        'How do you feel when someone is truly there for you?',
      ],
    },
    // GREETINGS
    {
      keywords: ['hi', 'hello', 'hey', 'good morning', 'good evening', 'good day', 'howdy', 'sup', 'yo', 'hiya'],
      responses: [
        'Hi! 😊 So nice to see you here. How are you doing?',
        'Hello there! 👋 So lovely to hear from you. How are you?',
        'Hi! Great that you\'re taking time to reflect. How has your day been?',
        'Hello! 😊 Good to see you. How are you feeling today?',
        'Hey! Nice to see you here. What\'s on your mind?',
        'Hi there! 🌟 I\'m here for you. How are you doing?',
        'Hello! So nice of you to stop by. How are you?',
        'Hey! Good to hear from you. What\'s on your heart?',
      ],
      reflectionQuestions: [],
    },
    // SADNESS
    {
      keywords: ['sad', 'down', 'depressed', 'unhappy', 'crying', 'grief', 'empty', 'hopeless', 'blue', 'low'],
      responses: [
        'It sounds like you\'re going through a difficult time. It\'s okay to feel sad. 💙',
        'I hear you. Sadness is heavy to carry, but you don\'t have to carry it alone.',
        'It takes courage to share that you\'re feeling down. Thank you for trusting me.',
        'Some days are just hard. It\'s okay not to be okay.',
        'I wish I could give you a hug right now. 💙',
        'What you\'re feeling is completely understandable. Sadness is part of being human.',
        'Your tears are valid. They show that something matters to you.',
        'There\'s courage in admitting you\'re sad.',
        'Sadness comes in waves. This wave will pass too.',
        'You\'re not weak for feeling down. You\'re human.',
      ],
      reflectionQuestions: [
        'What do you think triggered this feeling?',
        'If your sadness could speak, what would it say?',
        'What usually comforts you when you feel this way?',
        'Does anyone know how you\'re really feeling?',
        'What would you say to a friend who felt the same?',
      ],
    },
    // ANXIETY
    {
      keywords: ['anxious', 'anxiety', 'scared', 'worried', 'nervous', 'panic', 'stressed', 'tense', 'fear', 'afraid'],
      responses: [
        'Anxiety is so uncomfortable. But remember - your body is trying to protect you, even if it doesn\'t feel that way.',
        'Breathe with me. In... 1, 2, 3, 4... Out... 1, 2, 3, 4... You\'re safe right now.',
        'I know anxiety can feel overwhelming. It often lies about how dangerous things are.',
        'You\'re brave for sharing this. Anxiety is one of the toughest emotions to handle.',
        'What you\'re feeling in your body is uncomfortable, but it\'s not dangerous. It will pass.',
        'You\'ve survived 100% of your worst days. This one too.',
        'Anxiety is the body\'s alarm system - sometimes it goes off for no reason.',
        'Living with anxiety is incredibly exhausting. I see that.',
        'Your breath is your anchor. Come back to it.',
      ],
      reflectionQuestions: [
        'Can you notice - where is the anxiety sitting in your body right now?',
        'What\'s the worst thing you\'re afraid might happen?',
        'What has helped you through anxiety before?',
        'How is your breathing right now?',
        'What do you need to feel safer?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stressed', 'overwhelmed', 'too much', 'exhausted', 'burnout', 'burnt out', 'chaos', 'pressure', 'busy'],
      responses: [
        'It sounds like you\'re carrying way too much right now. No wonder you\'re tired.',
        'Stress over time wears down body and mind. You deserve rest.',
        'You don\'t need to fix everything today. What\'s the most important thing right now?',
        'Your body is crying out for a break. Do you hear it?',
        'Burnout is serious. Needing rest isn\'t laziness - it\'s necessity.',
        'Let me remind you: You\'re a human being, not a machine. 💚',
        'No one can keep up this pace forever. Something has to give.',
        'You\'re already doing so much. Give yourself some credit.',
      ],
      reflectionQuestions: [
        'What can you say no to today?',
        'When did you last take a proper break?',
        'What gives you energy, and what drains you?',
        'Who can help you?',
      ],
    },
    // ANGER
    {
      keywords: ['angry', 'mad', 'frustrated', 'furious', 'annoyed', 'irritated', 'pissed', 'hate', 'rage', 'upset'],
      responses: [
        'Anger is an important emotion. It tells you something is wrong or unfair.',
        'It sounds like something really hit a nerve. That\'s understandable.',
        'You\'re allowed to be angry. The feeling is valid, even if it\'s uncomfortable.',
        'Anger is often protection for something vulnerable underneath.',
        'It takes courage to admit you\'re furious. Many people suppress it.',
        'Anger is energy. The question is what you do with that energy.',
        'It\'s okay to be pissed off. Some situations deserve anger.',
      ],
      reflectionQuestions: [
        'What triggered this anger?',
        'If your anger had a voice, what would it say?',
        'Has a boundary been crossed?',
        'What do you need to feel better?',
      ],
    },
    // LONELINESS
    {
      keywords: ['lonely', 'alone', 'isolated', 'no friends', 'left out', 'abandoned', 'no one cares', 'excluded'],
      responses: [
        'Loneliness is so painful. You deserve to feel belonging and closeness. 💙',
        'I\'m here for you, even if it\'s digital. You\'re not completely alone.',
        'It takes courage to admit feeling lonely. Many people hide it.',
        'Loneliness doesn\'t say anything about who you are as a person - just that you\'re human.',
        'Even in a room full of people, you can feel lonely. That feeling is real.',
        'You deserve people who see you and appreciate you.',
      ],
      reflectionQuestions: [
        'When did you last feel truly seen by someone?',
        'Is there someone you could reach out to?',
        'What would make you feel less lonely right now?',
        'What\'s stopping you from reaching out to someone?',
      ],
    },
    // NO ONE TO TALK TO (response to questions)
    {
      keywords: ['no', 'not really', 'have no one', 'no one to talk to', 'nobody to talk to', 'not anyone', 'unfortunately not', 'no i don\'t', 'nope', 'nobody'],
      responses: [
        'Having someone to share your thoughts with can really lighten the load. 💙 Even if you don\'t have that right now, I\'m here for you.',
        'It can be tough not having anyone to talk to. But remember - opening up to someone can be the start of a connection.',
        'I understand. Feeling like you have no one to talk to is hard. You know you can talk to me about anything, right? 💙',
        'Thank you for being honest. It takes courage to admit that. Perhaps there are communities or groups where you could meet like-minded people?',
        'That\'s tough. Everyone deserves someone to share their thoughts with. I\'m here to listen, whatever you have on your mind.',
        'Talking to someone - even a stranger - can lighten the burden. You\'ve taken an important step by sharing this with me. 💙',
      ],
      reflectionQuestions: [
        'What would you want to share with someone if you had the chance?',
        'Are there any situations where you could more easily meet new people?',
        'What\'s holding you back from reaching out to someone?',
        'How would it feel to have someone to talk to regularly?',
      ],
    },
    // FRIENDSHIP
    {
      keywords: ['friend', 'friends', 'friendship', 'best friend', 'buddy', 'buddies', 'pal', 'mate', 'mates', 'social', 'talk to friends', 'talking about friends', 'like friends', 'love friends'],
      responses: [
        'Friendship is so important! 💙 Good friends enrich our lives in so many ways.',
        'It\'s great that you\'re thinking about friendship. Strong bonds with others are some of the most valuable things we have.',
        'Friends mean a lot, don\'t they? Those people who truly see us and accept us for who we are.',
        'Friendship is like a garden - it needs care and time to flourish. 🌱',
        'It\'s so important to have people around you that you can share life with. Friendship brings meaning and joy.',
        'Good friendships are one of life\'s greatest gifts. They support us through both good times and hard times.',
      ],
      reflectionQuestions: [
        'Who are the most important friends in your life?',
        'What do you value most in a friendship?',
        'Is there someone you\'d like to get to know better?',
        'How do you nurture your friendships?',
      ],
    },
    // FAMILY
    {
      keywords: ['family', 'parents', 'mom', 'dad', 'mother', 'father', 'siblings', 'brother', 'sister', 'children', 'kids', 'grandparents', 'grandma', 'grandpa', 'relatives', 'my family', 'home'],
      responses: [
        'Family is an important topic. 💙 Family relationships can be both rewarding and challenging.',
        'It sounds like family means a lot to you. Those bonds are often the strongest we have.',
        'Family relationships are complex and important. It\'s good that you\'re reflecting on them.',
        'Family can be both a source of support and sometimes challenges. Both are completely normal.',
        'Our closest relationships shape us in many ways. What are you thinking about regarding family?',
      ],
      reflectionQuestions: [
        'How is your relationship with your family?',
        'What does your family mean to you?',
        'Is there something you wish was different in your family?',
        'Who in your family do you feel closest to?',
      ],
    },
    // HOBBIES/INTERESTS
    {
      keywords: ['hobby', 'hobbies', 'interest', 'interests', 'free time', 'like to', 'love to', 'enjoy', 'passion', 'activity', 'games', 'gaming', 'sports', 'music', 'art', 'exercise', 'reading', 'creative'],
      responses: [
        'It\'s so important to have things you\'re passionate about! 🌟 Hobbies give us energy and joy.',
        'Our interests say a lot about who we are. It\'s great that you have something you enjoy doing.',
        'Having hobbies is important for mental health. It gives us a break from everyday stress.',
        'It sounds like you\'ve found something that brings you joy. That\'s valuable!',
        'Leisure activities aren\'t just pastimes - they\'re an important part of taking care of yourself.',
      ],
      reflectionQuestions: [
        'What is it about this activity that brings you joy?',
        'Do you get enough time for hobbies and interests?',
        'Is there something new you\'d like to try?',
        'How do you feel when you\'re doing what you love?',
      ],
    },
    // LOVE/RELATIONSHIPS
    {
      keywords: ['boyfriend', 'girlfriend', 'partner', 'spouse', 'husband', 'wife', 'dating', 'date', 'love', 'relationship', 'single', 'married', 'romance', 'romantic', 'in love'],
      responses: [
        'Love and relationships are some of the most important things in life. 💕 It\'s natural to think a lot about it.',
        'Romantic relationships can bring us so much joy, but also challenges. Both are completely normal.',
        'Having someone to share life with - or wanting that - is a fundamental human feeling.',
        'Love comes in many forms. What are you thinking about regarding this?',
        'Relationships require work and care, but also give so much back when they work well.',
      ],
      reflectionQuestions: [
        'What\'s important to you in a relationship?',
        'How are you feeling about your love life right now?',
        'What do you dream about when it comes to love?',
        'Do you feel seen and valued by your partner?',
      ],
    },
    // FUTURE/DREAMS
    {
      keywords: ['future', 'dreams', 'goals', 'plans', 'hope', 'wishes', 'ambitions', 'want to be', 'going to be', 'someday', 'one day', 'planning', 'aspirations'],
      responses: [
        'It\'s exciting to think about the future! 🌟 Dreams and goals give life direction.',
        'Having hope and plans for the future is so important. What do you dream about?',
        'The future is full of possibilities. It\'s great that you\'re thinking ahead.',
        'Goals and ambitions drive us forward. At the same time, it\'s important to enjoy the journey.',
        'What we wish for the future says a lot about what\'s important to us right now.',
      ],
      reflectionQuestions: [
        'What do you dream most about for the future?',
        'What\'s your most important goal right now?',
        'What\'s stopping you from reaching your dreams?',
        'What does your ideal future look like?',
      ],
    },
    // SLEEP
    {
      keywords: ['sleep', 'sleeping', 'tired', 'exhausted', 'insomnia', 'nightmare', 'nightmares', 'awake', 'rest', 'nap', 'sleepy', 'fatigue', 'bed'],
      responses: [
        'Sleep is so important for how we feel. 🌙 Are you struggling with sleep?',
        'Tiredness affects everything - mood, energy, ability to cope. How have you been sleeping lately?',
        'Good sleep is one of the most important things for mental health. It makes sense you\'re thinking about it.',
        'Not getting enough sleep is really exhausting. Body and mind need rest to function.',
        'Sleep problems are incredibly common, but that doesn\'t make them any less frustrating.',
      ],
      reflectionQuestions: [
        'How has your sleep been lately?',
        'What do you think is affecting your sleep?',
        'Do you have any routines before bed?',
        'What usually helps you relax before bedtime?',
      ],
    },
    // HEALTH/BODY
    {
      keywords: ['health', 'sick', 'pain', 'hurts', 'body', 'headache', 'nauseous', 'energy', 'doctor', 'medicine', 'workout', 'weight', 'food', 'eating', 'diet'],
      responses: [
        'Physical and mental health are so closely connected. 💚 How are you feeling about your body?',
        'It\'s important to listen to your body. It often tells us something important.',
        'Health is the foundation for everything else. It\'s good that you\'re paying attention to it.',
        'Body and mind affect each other constantly. How are you feeling physically?',
        'Taking care of your health is a form of self-love. You deserve to feel good.',
      ],
      reflectionQuestions: [
        'How do you take care of your health?',
        'Is there something about your body that worries you?',
        'What gives you energy?',
        'Do you feel like you listen to your body\'s signals?',
      ],
    },
    // SELF-ESTEEM/CONFIDENCE
    {
      keywords: ['confidence', 'self-esteem', 'insecure', 'not good enough', 'worthless', 'failure', 'stupid', 'ugly', 'fat', 'loser', 'shame', 'embarrassed', 'ashamed'],
      responses: [
        'Self-esteem is something many struggle with. You are more valuable than you might feel right now. 💙',
        'The thoughts we have about ourselves aren\'t always the truth. You are good enough just as you are.',
        'Doubting yourself is human, but remember that you have strengths even if you can\'t see them now.',
        'Negative self-talk can be so destructive. What would you say to a friend who felt the same?',
        'You deserve the same kindness you would give to others. Be gentle with yourself. 💙',
      ],
      reflectionQuestions: [
        'Where do these thoughts come from?',
        'What would you say to a friend who thought this about themselves?',
        'What are you actually good at?',
        'When do you feel most confident?',
      ],
    },
    // SCHOOL/STUDIES
    {
      keywords: ['school', 'study', 'studies', 'exam', 'exams', 'test', 'homework', 'grades', 'teacher', 'student', 'university', 'college', 'class', 'classes', 'course'],
      responses: [
        'School and studies can be both exciting and stressful. How\'s it going for you?',
        'Education is important, but it\'s also important to take care of yourself along the way.',
        'Pressure from school can be heavy. Remember that grades don\'t define your worth.',
        'It\'s normal to feel overwhelmed by schoolwork sometimes. You\'re not alone in that.',
        'Learning new things is a gift, even when it\'s challenging. How do you feel about school?',
      ],
      reflectionQuestions: [
        'What do you like best about studying?',
        'Is there a subject or topic that stresses you?',
        'How\'s the balance between school and free time?',
        'What motivates you to keep going?',
      ],
    },
    // GRATITUDE
    {
      keywords: ['grateful', 'thankful', 'blessed', 'lucky', 'appreciate', 'appreciation', 'fortunate', 'gratitude'],
      responses: [
        'Gratitude is so powerful! 🙏 It\'s wonderful that you notice the good things.',
        'Being grateful changes our perspective. What are you grateful for?',
        'It\'s beautiful that you see the positive. Gratitude makes life richer.',
        'Appreciating what you have is a superpower. It doesn\'t mean everything is perfect, but you see the good.',
        'Gratitude is like a muscle - the more you use it, the stronger it gets. 💛',
      ],
      reflectionQuestions: [
        'What are you most grateful for right now?',
        'Who in your life do you appreciate the most?',
        'What\'s something small you often take for granted?',
        'How can you show gratitude to others?',
      ],
    },
    // MOTIVATION
    {
      keywords: ['motivation', 'motivated', 'unmotivated', 'can\'t be bothered', 'don\'t feel like', 'energy', 'drive', 'inspiration', 'lazy', 'procrastinate', 'procrastinating'],
      responses: [
        'Motivation comes and goes - that\'s completely normal. Some days are harder than others.',
        'Lacking motivation isn\'t laziness. Sometimes body and mind need a break.',
        'What usually motivates you? Sometimes it helps to think back to that.',
        'Small steps are still steps. You don\'t have to do everything at once.',
        'Be patient with yourself. Motivation isn\'t constant - it ebbs and flows.',
      ],
      reflectionQuestions: [
        'What usually gives you energy and motivation?',
        'Is there something specific that\'s draining you?',
        'What\'s the smallest step you could take right now?',
        'When was the last time you felt really motivated?',
      ],
    },
    // ACHIEVEMENT/SUCCESS
    {
      keywords: ['achieved', 'accomplished', 'succeeded', 'did it', 'proud', 'achievement', 'success', 'won', 'breakthrough', 'milestone'],
      responses: [
        'That\'s wonderful! 🎉 It\'s important to celebrate what you accomplish, big or small!',
        'Congratulations! You have every reason to be proud of yourself.',
        'That\'s fantastic to hear! How did it feel when you did it?',
        'Achievement builds confidence. Every small step forward counts!',
        'Enjoy this moment! You deserve to acknowledge your effort. 🌟',
      ],
      reflectionQuestions: [
        'How does it feel to have accomplished this?',
        'What helped you succeed?',
        'Who would you like to share this joy with?',
        'What\'s the next goal you want to work toward?',
      ],
    },
    // CHANGE
    {
      keywords: ['change', 'changing', 'new', 'different', 'transition', 'moving', 'new job', 'new school', 'new life', 'starting over', 'fresh start'],
      responses: [
        'Change can be both exciting and scary. Both feelings are completely normal. 🦋',
        'Big transitions are demanding. It takes time to adjust to something new.',
        'Even positive changes can be stressful. Give yourself time to adapt.',
        'Change is the only constant in life. You adapt more than you might think.',
        'New chapters can feel uncertain, but they also bring new opportunities.',
      ],
      reflectionQuestions: [
        'How do you feel about this change?',
        'What are you afraid of losing?',
        'What are you looking forward to with the new situation?',
        'Who can support you through this transition?',
      ],
    },
    // ALONE TIME (positive)
    {
      keywords: ['alone time', 'me time', 'myself', 'own time', 'introvert', 'recharge', 'peace and quiet', 'quiet', 'solitude'],
      responses: [
        'Alone time is so important for many people! 🌿 It\'s perfectly fine to need time for yourself.',
        'Recharging alone is a strength, not a weakness. You know yourself best.',
        'Peace and quiet is underrated. Sometimes we need silence to hear our own thoughts.',
        'It\'s great to appreciate your own company. It shows you\'re comfortable with yourself.',
        'Introverted qualities are valuable. The world also needs those who listen and reflect.',
      ],
      reflectionQuestions: [
        'What do you like to do when you have time to yourself?',
        'Do you feel like you get enough alone time?',
        'What gives you the most peace?',
        'How do you know when you need to be alone?',
      ],
    },
    // GOOD DAY / HAPPY
    {
      keywords: ['good', 'great', 'happy', 'wonderful', 'fantastic', 'amazing', 'excellent', 'fine', 'awesome', 'brilliant'],
      responses: [
        'So lovely to hear! 🌟 What made your day good?',
        'That warms my heart to hear! ☀️ Tell me more!',
        'Fantastic! It\'s so important to notice the good days. 💛',
        'How wonderful! What contributed to this good feeling?',
        'Enjoy it! Good days deserve to be celebrated. 🌸',
        'I\'m so glad to hear that! What made the day special?',
      ],
      reflectionQuestions: [
        'What made you happy today?',
        'How can you nurture this feeling?',
        'Who would you like to share your joy with?',
      ],
    },
    // BAD DAY
    {
      keywords: ['bad day', 'rough day', 'tough day', 'hard day', 'difficult day', 'terrible day', 'awful', 'sucks'],
      responses: [
        'Oh, I\'m sorry to hear that. Some days are just hard, and that\'s okay.',
        'It sounds like a really tough day. You deserve to be heard.',
        'Bad days are the worst. I\'m here if you want to talk about it.',
        'Sorry your day has been so hard. It\'s okay to be tired from it.',
        'Some days just don\'t go as we hope. That\'s completely human.',
        'Ugh, that sounds really exhausting. You don\'t have to pretend everything is fine here.',
      ],
      reflectionQuestions: [
        'Was there something specific that made the day bad?',
        'What would help you right now?',
        'Have you had time to breathe today?',
      ],
    },
    // WORK
    {
      keywords: ['work', 'job', 'boss', 'colleague', 'career', 'office', 'workplace', 'coworker', 'work stress'],
      responses: [
        'Work can be so demanding. It\'s normal to feel that way.',
        'Working life takes so much energy. How is it affecting you?',
        'It\'s important to remember that you\'re more than your job.',
        'Work-life balance is so difficult. You\'re not alone in feeling that.',
        'Work-related stress is very common. You deserve to be heard.',
      ],
      reflectionQuestions: [
        'What\'s most challenging about work right now?',
        'Do you have anyone you can talk to at work?',
        'How can you take better care of yourself at work?',
      ],
    },
    // RELATIONSHIPS
    {
      keywords: ['boyfriend', 'girlfriend', 'partner', 'ex', 'breakup', 'relationship', 'married', 'dating', 'single', 'love'],
      responses: [
        'Relationships can be complicated. It\'s brave to reflect on them.',
        'Love and relationships bring up so many emotions.',
        'It sounds like this is occupying your mind a lot. Want to tell me more?',
        'Relationships require so much from us. It\'s completely normal to find it difficult.',
      ],
      reflectionQuestions: [
        'What\'s most important to you in a relationship?',
        'How do you communicate together?',
        'What do you need from your partner?',
      ],
    },
    // THANKS/GOODBYE
    {
      keywords: ['thanks', 'thank you', 'bye', 'goodbye', 'see you', 'later', 'good night', 'take care'],
      responses: [
        'Thank you for sharing with me today! Take care of yourself. 💚',
        'It was lovely talking to you. Come back anytime! 🌿',
        'Goodbye! Remember I\'m here when you need me. 😊',
        'Thanks for the chat! Hope you have a great day/evening. ✨',
        'See you! Take care of yourself until next time. 💛',
        'Take care! You\'re always welcome back. 🌸',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Thank you for sharing that with me.',
    'I hear you.',
    'It sounds like there\'s a lot on your mind.',
    'I\'m listening. Take your time.',
    'It\'s good that you\'re opening up.',
    'What you\'re sharing is important.',
  ],
  defaultQuestions: [
    'What\'s most important to you right now?',
    'How are you really feeling - honestly?',
    'What would help you feel better?',
    'Is there something specific you\'d like to talk about?',
    'What do you need most right now?',
  ],
};

// ==================== TYSK (de) ====================
const de: ChatResponsesType = {
  crisisKeywords: [
    'will nicht leben', 'sterben', 'mein Leben beenden', 'Selbstmord',
    'Suizid', 'aufgeben', 'keinen Sinn', 'mir selbst schaden', 'umbringen',
  ],
  responsePatterns: [
    // BEGRÜSSUNGEN
    {
      keywords: ['hallo', 'hi', 'hey', 'guten morgen', 'guten tag', 'guten abend', 'moin', 'servus', 'grüß gott'],
      responses: [
        'Hallo! 😊 Schön, dass du hier bist. Wie geht es dir?',
        'Hey! 👋 Freut mich, von dir zu hören. Wie geht\'s?',
        'Hallo! Schön, dass du dir Zeit nimmst. Wie war dein Tag?',
        'Hi! 😊 Gut dich zu sehen. Wie fühlst du dich heute?',
        'Hallo! Schön dich hier zu sehen. Was beschäftigt dich?',
        'Hey! 🌟 Ich bin für dich da. Wie geht es dir?',
      ],
      reflectionQuestions: [],
    },
    // TRAURIGKEIT
    {
      keywords: ['traurig', 'niedergeschlagen', 'deprimiert', 'unglücklich', 'weinen', 'leer', 'hoffnungslos', 'down'],
      responses: [
        'Es klingt, als hättest du gerade eine schwere Zeit. Es ist okay, traurig zu sein. 💙',
        'Ich höre dich. Traurigkeit ist schwer zu tragen, aber du musst sie nicht allein tragen.',
        'Es braucht Mut zu teilen, dass du dich niedergeschlagen fühlst. Danke für dein Vertrauen.',
        'Manche Tage sind einfach schwer. Es ist okay, nicht okay zu sein.',
        'Ich wünschte, ich könnte dich jetzt umarmen. 💙',
        'Was du fühlst, ist völlig verständlich. Traurigkeit gehört zum Menschsein.',
        'Deine Tränen sind berechtigt. Sie zeigen, dass dir etwas wichtig ist.',
        'Es steckt Mut darin, zuzugeben, dass man traurig ist.',
      ],
      reflectionQuestions: [
        'Was glaubst du, hat dieses Gefühl ausgelöst?',
        'Was würde dich jetzt trösten?',
        'Weiß jemand, wie es dir wirklich geht?',
      ],
    },
    // ANGST
    {
      keywords: ['angst', 'ängstlich', 'panik', 'nervös', 'besorgt', 'gestresst', 'unruhig', 'sorgen'],
      responses: [
        'Angst ist so unangenehm. Aber denk daran - dein Körper versucht dich zu beschützen.',
        'Atme mit mir. Ein... 1, 2, 3, 4... Aus... 1, 2, 3, 4... Du bist jetzt sicher.',
        'Ich weiß, Angst kann überwältigend sein. Sie lügt oft darüber, wie gefährlich Dinge sind.',
        'Du bist mutig, das zu teilen. Angst ist eine der schwierigsten Emotionen.',
        'Du hast 100% deiner schlimmsten Tage überlebt. Diesen auch.',
        'Angst ist das Alarmsystem des Körpers - manchmal geht es grundlos los.',
      ],
      reflectionQuestions: [
        'Wo spürst du die Angst gerade in deinem Körper?',
        'Was ist das Schlimmste, wovor du Angst hast?',
        'Was hat dir früher bei Angst geholfen?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'gestresst', 'überfordert', 'erschöpft', 'ausgebrannt', 'burnout', 'zu viel', 'druck'],
      responses: [
        'Es klingt, als trägst du gerade viel zu viel. Kein Wunder, dass du müde bist.',
        'Stress über Zeit zehrt an Körper und Geist. Du verdienst Ruhe.',
        'Du musst nicht alles heute lösen. Was ist gerade am wichtigsten?',
        'Dein Körper schreit nach einer Pause. Hörst du ihn?',
        'Burnout ist ernst. Ruhe zu brauchen ist keine Schwäche - es ist Notwendigkeit.',
        'Lass mich dich erinnern: Du bist ein Mensch, keine Maschine. 💚',
      ],
      reflectionQuestions: [
        'Wozu kannst du heute nein sagen?',
        'Wann hast du zuletzt eine richtige Pause gemacht?',
        'Wer kann dir helfen?',
      ],
    },
    // WUT
    {
      keywords: ['wütend', 'sauer', 'frustriert', 'genervt', 'verärgert', 'hasse', 'zorn', 'ärger'],
      responses: [
        'Wut ist eine wichtige Emotion. Sie sagt dir, dass etwas falsch oder ungerecht ist.',
        'Es klingt, als hätte etwas einen Nerv getroffen. Das ist verständlich.',
        'Du darfst wütend sein. Das Gefühl ist berechtigt, auch wenn es unangenehm ist.',
        'Wut ist oft Schutz für etwas Verletzliches darunter.',
        'Es braucht Mut zuzugeben, dass man rasend ist.',
      ],
      reflectionQuestions: [
        'Was hat diese Wut ausgelöst?',
        'Wurde eine Grenze überschritten?',
        'Was brauchst du, um dich besser zu fühlen?',
      ],
    },
    // EINSAMKEIT
    {
      keywords: ['einsam', 'allein', 'isoliert', 'keine freunde', 'ausgeschlossen', 'verlassen', 'niemand'],
      responses: [
        'Einsamkeit ist so schmerzhaft. Du verdienst Zugehörigkeit und Nähe. 💙',
        'Ich bin für dich da, auch wenn es digital ist. Du bist nicht völlig allein.',
        'Es braucht Mut zuzugeben, dass man sich einsam fühlt.',
        'Einsamkeit sagt nichts darüber aus, wer du als Person bist - nur dass du menschlich bist.',
        'Du verdienst Menschen, die dich sehen und schätzen.',
      ],
      reflectionQuestions: [
        'Wann hast du dich zuletzt von jemandem wirklich gesehen gefühlt?',
        'Gibt es jemanden, den du kontaktieren könntest?',
        'Was würde dich jetzt weniger einsam fühlen lassen?',
      ],
    },
    // NIEMANDEN ZUM REDEN (Antwort auf Fragen)
    {
      keywords: ['nein', 'nicht wirklich', 'habe niemanden', 'niemanden zum reden', 'keinen zum reden', 'leider nicht', 'nein habe ich nicht', 'nee'],
      responses: [
        'Jemanden zu haben, mit dem man seine Gedanken teilen kann, kann wirklich erleichternd sein. 💙 Auch wenn du das gerade nicht hast, bin ich für dich da.',
        'Es kann schwer sein, niemanden zum Reden zu haben. Aber denk daran - sich jemandem zu öffnen kann der Anfang einer Verbindung sein.',
        'Ich verstehe. Das Gefühl, niemanden zum Reden zu haben, ist schwer. Du weißt, dass du mit mir über alles reden kannst, oder? 💙',
        'Danke für deine Ehrlichkeit. Es braucht Mut, das zuzugeben. Vielleicht gibt es Gemeinschaften oder Gruppen, wo du Gleichgesinnte treffen könntest?',
        'Das ist hart. Jeder verdient jemanden, mit dem er seine Gedanken teilen kann. Ich bin hier, um zuzuhören.',
        'Mit jemandem zu sprechen - auch einem Fremden - kann die Last erleichtern. Du hast einen wichtigen Schritt gemacht, indem du das mit mir geteilt hast. 💙',
      ],
      reflectionQuestions: [
        'Was würdest du gerne mit jemandem teilen, wenn du die Gelegenheit hättest?',
        'Gibt es Situationen, in denen du leichter neue Leute treffen könntest?',
        'Was hält dich davon ab, auf jemanden zuzugehen?',
        'Wie würde es sich anfühlen, jemanden zum regelmäßigen Reden zu haben?',
      ],
    },
    // FREUNDSCHAFT
    {
      keywords: ['freund', 'freunde', 'freundschaft', 'kumpel', 'beste freundin', 'bester freund', 'sozial', 'treffen'],
      responses: [
        'Freundschaft ist so wichtig! 💙 Gute Freunde bereichern das Leben auf so viele Arten.',
        'Es ist schön, dass du über Freundschaft nachdenkst. Starke Bindungen sind so wertvoll.',
        'Freunde bedeuten viel, nicht wahr? Die Menschen, die uns wirklich sehen und akzeptieren.',
        'Freundschaft ist wie ein Garten - sie braucht Pflege und Zeit zum Blühen. 🌱',
      ],
      reflectionQuestions: [
        'Wer sind die wichtigsten Freunde in deinem Leben?',
        'Was schätzt du am meisten an einer Freundschaft?',
        'Gibt es jemanden, den du besser kennenlernen möchtest?',
      ],
    },
    // FAMILIE
    {
      keywords: ['familie', 'eltern', 'mutter', 'vater', 'mama', 'papa', 'geschwister', 'bruder', 'schwester', 'kinder'],
      responses: [
        'Familie ist ein wichtiges Thema. 💙 Familienbeziehungen können sowohl bereichernd als auch herausfordernd sein.',
        'Es klingt, als bedeute dir Familie viel. Diese Bindungen sind oft die stärksten.',
        'Familienbeziehungen sind komplex und wichtig. Es ist gut, dass du darüber nachdenkst.',
      ],
      reflectionQuestions: [
        'Wie ist deine Beziehung zu deiner Familie?',
        'Was bedeutet dir deine Familie?',
        'Wem in der Familie fühlst du dich am nächsten?',
      ],
    },
    // SCHLAF
    {
      keywords: ['schlaf', 'schlafen', 'müde', 'erschöpft', 'schlaflos', 'alptraum', 'ausruhen', 'nacht', 'wach'],
      responses: [
        'Schlaf ist so wichtig für unser Wohlbefinden. 🌙 Hast du Schwierigkeiten beim Schlafen?',
        'Müdigkeit beeinflusst alles - Stimmung, Energie, Fähigkeit zu bewältigen. Wie schläfst du zurzeit?',
        'Guter Schlaf ist eines der wichtigsten Dinge für die psychische Gesundheit.',
      ],
      reflectionQuestions: [
        'Wie war dein Schlaf in letzter Zeit?',
        'Was glaubst du, beeinflusst deinen Schlaf?',
        'Hast du Routinen vor dem Schlafengehen?',
      ],
    },
    // SELBSTWERTGEFÜHL
    {
      keywords: ['selbstwert', 'unsicher', 'nicht gut genug', 'wertlos', 'versager', 'dumm', 'hässlich', 'scham', 'peinlich'],
      responses: [
        'Selbstwertgefühl ist etwas, womit viele kämpfen. Du bist wertvoller, als du dich vielleicht gerade fühlst. 💙',
        'Die Gedanken, die wir über uns selbst haben, sind nicht immer die Wahrheit. Du bist gut genug, so wie du bist.',
        'An sich selbst zu zweifeln ist menschlich, aber denk daran, dass du Stärken hast.',
      ],
      reflectionQuestions: [
        'Woher kommen diese Gedanken?',
        'Was würdest du einem Freund sagen, der so über sich denkt?',
        'Worin bist du eigentlich gut?',
      ],
    },
    // MOTIVATION
    {
      keywords: ['motivation', 'motiviert', 'unmotiviert', 'keine lust', 'faul', 'energie', 'antrieb', 'aufschieben'],
      responses: [
        'Motivation kommt und geht - das ist völlig normal. Manche Tage sind schwerer als andere.',
        'Fehlende Motivation ist keine Faulheit. Manchmal brauchen Körper und Geist eine Pause.',
        'Kleine Schritte sind auch Schritte. Du musst nicht alles auf einmal machen.',
      ],
      reflectionQuestions: [
        'Was gibt dir normalerweise Energie und Motivation?',
        'Gibt es etwas Bestimmtes, das dich erschöpft?',
        'Was ist der kleinste Schritt, den du jetzt machen könntest?',
      ],
    },
    // ZUKUNFT
    {
      keywords: ['zukunft', 'träume', 'ziele', 'pläne', 'hoffnung', 'wünsche', 'ambitionen', 'eines tages'],
      responses: [
        'Es ist aufregend, über die Zukunft nachzudenken! 🌟 Träume und Ziele geben dem Leben Richtung.',
        'Hoffnung und Pläne für die Zukunft zu haben ist so wichtig. Wovon träumst du?',
        'Die Zukunft ist voller Möglichkeiten. Es ist schön, dass du vorausdenkst.',
      ],
      reflectionQuestions: [
        'Wovon träumst du am meisten für die Zukunft?',
        'Was ist dein wichtigstes Ziel gerade?',
        'Wie sieht deine ideale Zukunft aus?',
      ],
    },
    // DANKBARKEIT
    {
      keywords: ['dankbar', 'dankbarkeit', 'glück gehabt', 'gesegnet', 'schätze', 'wertschätze'],
      responses: [
        'Dankbarkeit ist so kraftvoll! 🙏 Es ist schön, dass du die guten Dinge bemerkst.',
        'Dankbar zu sein verändert unsere Perspektive. Wofür bist du dankbar?',
        'Es ist wunderschön, dass du das Positive siehst. Dankbarkeit macht das Leben reicher.',
      ],
      reflectionQuestions: [
        'Wofür bist du gerade am dankbarsten?',
        'Wen in deinem Leben schätzt du am meisten?',
        'Wie kannst du anderen Dankbarkeit zeigen?',
      ],
    },
    // EIFERSUCHT
    {
      keywords: ['eifersüchtig', 'eifersucht', 'neidisch', 'neid', 'vergleiche', 'andere haben', 'ungerecht'],
      responses: [
        'Eifersucht ist ein Gefühl, das die meisten kennen. Es sagt uns etwas über unsere Wünsche. 💙',
        'Sich mit anderen zu vergleichen ist natürlich, aber kann auch anstrengend sein. Du bist auf deinem eigenen Weg.',
        'Neid kann unangenehm sein, aber er kann uns auch zeigen, wovon wir träumen.',
      ],
      reflectionQuestions: [
        'Was wünschst du dir eigentlich, worauf dieses Gefühl hinweist?',
        'Was hast du, worum andere dich vielleicht beneiden?',
        'Wie kannst du auf das hinarbeiten, was du dir wünschst?',
      ],
    },
    // SCHULD
    {
      keywords: ['schuld', 'schuldig', 'schuldgefühl', 'bereue', 'reue', 'hätte', 'meine schuld', 'gewissen'],
      responses: [
        'Schuldgefühle können so schwer zu tragen sein. 💙 Aber denk daran - wir alle machen Fehler.',
        'Reue zeigt, dass du eine gute Moral hast und dir etwas wichtig ist. Aber lass es dich nicht auffressen.',
        'Hast du versucht, dir selbst zu vergeben?',
      ],
      reflectionQuestions: [
        'Wofür fühlst du dich schuldig?',
        'Würdest du einen Freund genauso hart für dasselbe verurteilen?',
        'Gibt es etwas, das du tun kannst, um die Situation zu verbessern?',
      ],
    },
    // ENTTÄUSCHUNG
    {
      keywords: ['enttäuscht', 'enttäuschung', 'niedergeschlagen', 'erwartet', 'gehofft', 'traurig'],
      responses: [
        'Enttäuschung ist eines der schwersten Gefühle. Es ist okay, um das zu trauern, was nicht so wurde.',
        'Wenn Erwartungen nicht erfüllt werden, tut es weh. Deine Enttäuschung ist völlig verständlich. 💙',
        'Es ist schwer, wenn Dinge nicht wie geplant laufen. Erlaube dir, es zu fühlen.',
      ],
      reflectionQuestions: [
        'Was hattest du dir erhofft, das nicht passiert ist?',
        'Wie kannst du diese Enttäuschung verarbeiten?',
        'Kann aus dieser Situation etwas Positives entstehen?',
      ],
    },
    // LANGEWEILE
    {
      keywords: ['langweile', 'langweilig', 'langeweile', 'nichts zu tun', 'rastlos', 'unterstimuliert'],
      responses: [
        'Langeweile kann tatsächlich ein Signal sein, dass du etwas Neues oder Sinnvolles brauchst.',
        'Rastlosigkeit und Langeweile können unangenehm sein, aber sie können uns auch zur Veränderung antreiben.',
        'Manchmal braucht das Gehirn einfach eine Pause. Manchmal sucht es Stimulation. Was glaubst du?',
      ],
      reflectionQuestions: [
        'Was würdest du tun, wenn du jetzt alles tun könntest?',
        'Gibt es etwas, das du ausprobieren möchtest, das du aufgeschoben hast?',
        'Was gibt dir normalerweise das Gefühl von Sinn und Engagement?',
      ],
    },
    // NERVÖS
    {
      keywords: ['nervös', 'aufgeregt', 'ängstlich', 'besorgt', 'angespannt', 'unruhig', 'schmetterlinge'],
      responses: [
        'Nervosität vor etwas Wichtigem ist völlig normal. Es zeigt, dass dir das Ergebnis wichtig ist. 💙',
        'Aufgeregt zu sein kann sowohl unangenehm als auch aufregend sein.',
        'Dein Körper bereitet sich auf etwas Wichtiges vor. Das ist die natürliche Art, dich bereit zu machen.',
      ],
      reflectionQuestions: [
        'Wovor bist du nervös?',
        'Was ist das Schlimmste, das realistisch passieren könnte?',
        'Wie hast du ähnliche Situationen früher gemeistert?',
      ],
    },
    // ÜBERFORDERT
    {
      keywords: ['überfordert', 'zu viel', 'schaffe nicht', 'ertrinke', 'chaos', 'viel auf einmal', 'weiß nicht wo anfangen'],
      responses: [
        'Sich überfordert zu fühlen ist erschöpfend. Du musst nicht alles auf einmal bewältigen. 💙',
        'Wenn alles zu viel ist, ist es okay, eine Sache nach der anderen zu machen.',
        'Manchmal müssen wir einfach anhalten und atmen. Was ist jetzt am wichtigsten?',
      ],
      reflectionQuestions: [
        'Was ist die eine Sache, auf die du dich jetzt konzentrieren kannst?',
        'Gibt es etwas, das du delegieren oder verschieben kannst?',
        'Wer kann dir dabei helfen?',
      ],
    },
    // GUTER TAG
    {
      keywords: ['gut', 'super', 'toll', 'fantastisch', 'glücklich', 'fröhlich', 'prima', 'wunderbar', 'großartig'],
      responses: [
        'Schön zu hören! 🌟 Was hat deinen Tag gut gemacht?',
        'Das freut mich! ☀️ Erzähl mir mehr!',
        'Fantastisch! Es ist so wichtig, die guten Tage zu bemerken. 💛',
        'Wie wunderbar! Was hat zu diesem guten Gefühl beigetragen?',
        'Genieße es! Gute Tage verdienen es, gefeiert zu werden. 🌸',
      ],
      reflectionQuestions: [
        'Was hat dich heute glücklich gemacht?',
        'Wie kannst du dieses Gefühl pflegen?',
      ],
    },
    // SCHLECHTER TAG
    {
      keywords: ['schlechter tag', 'schwerer tag', 'harter tag', 'mist', 'schrecklich', 'furchtbar', 'schlecht'],
      responses: [
        'Oh, das tut mir leid. Manche Tage sind einfach schwer, und das ist okay.',
        'Das klingt nach einem wirklich harten Tag. Du verdienst es, gehört zu werden.',
        'Schlechte Tage sind das Schlimmste. Ich bin hier, wenn du darüber reden willst.',
        'Es tut mir leid, dass dein Tag so schwer war. Es ist okay, davon müde zu sein.',
      ],
      reflectionQuestions: [
        'Gab es etwas Bestimmtes, das den Tag schlecht gemacht hat?',
        'Was würde dir jetzt helfen?',
      ],
    },
    // DANKE/TSCHÜSS
    {
      keywords: ['danke', 'vielen dank', 'tschüss', 'auf wiedersehen', 'bis bald', 'gute nacht', 'ciao'],
      responses: [
        'Danke fürs Teilen heute! Pass auf dich auf. 💚',
        'Es war schön, mit dir zu sprechen. Komm gerne wieder! 🌿',
        'Tschüss! Denk daran, ich bin hier, wenn du mich brauchst. 😊',
        'Danke für das Gespräch! Ich hoffe, du hast einen schönen Tag/Abend. ✨',
        'Bis bald! Pass auf dich auf. 💛',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Danke, dass du das mit mir teilst.',
    'Ich höre dich.',
    'Es klingt, als hättest du viel im Kopf.',
    'Ich höre zu. Nimm dir Zeit.',
    'Es ist gut, dass du dich öffnest.',
  ],
  defaultQuestions: [
    'Was ist dir gerade am wichtigsten?',
    'Wie geht es dir wirklich - ehrlich?',
    'Was würde dir helfen, dich besser zu fühlen?',
    'Gibt es etwas Bestimmtes, worüber du sprechen möchtest?',
  ],
};

// ==================== FRANSK (fr) ====================
const fr: ChatResponsesType = {
  crisisKeywords: [
    'ne veux pas vivre', 'mourir', 'mettre fin', 'suicide', 'suicidaire',
    'abandonner', 'aucun sens', 'me faire du mal', 'me tuer',
  ],
  responsePatterns: [
    // SALUTATIONS
    {
      keywords: ['salut', 'bonjour', 'bonsoir', 'coucou', 'hello', 'hey', 'hi'],
      responses: [
        'Salut ! 😊 Content de te voir ici. Comment vas-tu ?',
        'Bonjour ! 👋 Ravi d\'avoir de tes nouvelles. Comment ça va ?',
        'Salut ! Super que tu prennes le temps de réfléchir. Comment s\'est passée ta journée ?',
        'Coucou ! 😊 Content de te voir. Comment te sens-tu aujourd\'hui ?',
        'Hey ! 🌟 Je suis là pour toi. Comment vas-tu ?',
      ],
      reflectionQuestions: [],
    },
    // TRISTESSE
    {
      keywords: ['triste', 'déprimé', 'malheureux', 'pleurer', 'vide', 'désespéré', 'mal', 'déprime'],
      responses: [
        'On dirait que tu traverses un moment difficile. C\'est normal de se sentir triste. 💙',
        'Je t\'entends. La tristesse est lourde à porter, mais tu n\'as pas à la porter seul(e).',
        'Il faut du courage pour partager que tu te sens mal. Merci de me faire confiance.',
        'Certains jours sont simplement difficiles. C\'est ok de ne pas aller bien.',
        'J\'aimerais pouvoir te faire un câlin maintenant. 💙',
        'Ce que tu ressens est tout à fait compréhensible. La tristesse fait partie de l\'être humain.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui a déclenché ce sentiment selon toi ?',
        'Qu\'est-ce qui te réconforte habituellement ?',
        'Est-ce que quelqu\'un sait comment tu te sens vraiment ?',
      ],
    },
    // ANXIÉTÉ
    {
      keywords: ['anxieux', 'anxiété', 'peur', 'inquiet', 'panique', 'nerveux', 'stressé', 'angoisse'],
      responses: [
        'L\'anxiété est si inconfortable. Mais souviens-toi - ton corps essaie de te protéger.',
        'Respire avec moi. Inspire... 1, 2, 3, 4... Expire... 1, 2, 3, 4... Tu es en sécurité maintenant.',
        'Je sais que l\'anxiété peut sembler accablante. Elle ment souvent sur le danger des choses.',
        'Tu es courageux(se) de partager ça. L\'anxiété est l\'une des émotions les plus difficiles.',
        'Tu as survécu à 100% de tes pires jours. Celui-ci aussi.',
      ],
      reflectionQuestions: [
        'Où ressens-tu l\'anxiété dans ton corps en ce moment ?',
        'Qu\'est-ce qui t\'a aidé(e) avec l\'anxiété avant ?',
        'De quoi as-tu besoin pour te sentir plus en sécurité ?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stressé', 'débordé', 'épuisé', 'burnout', 'trop', 'pression', 'fatigué'],
      responses: [
        'On dirait que tu portes beaucoup trop en ce moment. Normal que tu sois fatigué(e).',
        'Le stress prolongé use le corps et l\'esprit. Tu mérites du repos.',
        'Tu n\'as pas besoin de tout régler aujourd\'hui. Qu\'est-ce qui est le plus important maintenant ?',
        'Ton corps crie pour une pause. L\'entends-tu ?',
        'Le burnout est sérieux. Avoir besoin de repos n\'est pas de la paresse - c\'est une nécessité.',
      ],
      reflectionQuestions: [
        'À quoi peux-tu dire non aujourd\'hui ?',
        'Quand as-tu pris une vraie pause pour la dernière fois ?',
        'Qui peut t\'aider ?',
      ],
    },
    // COLÈRE
    {
      keywords: ['colère', 'en colère', 'furieux', 'frustré', 'énervé', 'agacé', 'déteste', 'rage'],
      responses: [
        'La colère est une émotion importante. Elle te dit que quelque chose est mal ou injuste.',
        'On dirait que quelque chose t\'a vraiment touché(e). C\'est compréhensible.',
        'Tu as le droit d\'être en colère. Le sentiment est valide, même s\'il est inconfortable.',
        'La colère est souvent une protection pour quelque chose de vulnérable en dessous.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui a déclenché cette colère ?',
        'Une limite a-t-elle été franchie ?',
        'De quoi as-tu besoin pour te sentir mieux ?',
      ],
    },
    // SOLITUDE
    {
      keywords: ['seul', 'solitude', 'isolé', 'pas d\'amis', 'exclu', 'abandonné', 'personne'],
      responses: [
        'La solitude est si douloureuse. Tu mérites de ressentir l\'appartenance et la proximité. 💙',
        'Je suis là pour toi, même si c\'est numérique. Tu n\'es pas complètement seul(e).',
        'Il faut du courage pour admettre qu\'on se sent seul(e).',
        'La solitude ne dit rien sur qui tu es - juste que tu es humain(e).',
      ],
      reflectionQuestions: [
        'Quand t\'es-tu senti(e) vraiment vu(e) par quelqu\'un pour la dernière fois ?',
        'Y a-t-il quelqu\'un que tu pourrais contacter ?',
      ],
    },
    // PERSONNE À QUI PARLER (réponse aux questions)
    {
      keywords: ['non', 'pas vraiment', 'personne à qui parler', 'je n\'ai personne', 'malheureusement non', 'non je n\'ai pas', 'non pas'],
      responses: [
        'Avoir quelqu\'un avec qui partager ses pensées peut vraiment alléger le fardeau. 💙 Même si tu n\'as pas ça en ce moment, je suis là pour toi.',
        'C\'est difficile de n\'avoir personne à qui parler. Mais souviens-toi - s\'ouvrir à quelqu\'un peut être le début d\'une connexion.',
        'Je comprends. Se sentir sans personne à qui parler est difficile. Tu sais que tu peux me parler de tout, n\'est-ce pas ? 💙',
        'Merci d\'être honnête. Il faut du courage pour l\'admettre. Peut-être y a-t-il des communautés ou groupes où tu pourrais rencontrer des gens ?',
        'C\'est dur. Tout le monde mérite quelqu\'un avec qui partager ses pensées. Je suis là pour t\'écouter.',
        'Parler à quelqu\'un - même un inconnu - peut alléger le poids. Tu as fait un pas important en partageant cela avec moi. 💙',
      ],
      reflectionQuestions: [
        'Qu\'est-ce que tu aimerais partager avec quelqu\'un si tu en avais l\'occasion ?',
        'Y a-t-il des situations où tu pourrais plus facilement rencontrer de nouvelles personnes ?',
        'Qu\'est-ce qui te retient de contacter quelqu\'un ?',
        'Comment te sentirais-tu d\'avoir quelqu\'un à qui parler régulièrement ?',
      ],
    },
    // AMITIÉ
    {
      keywords: ['ami', 'amis', 'amitié', 'copain', 'copine', 'meilleur ami', 'meilleure amie', 'social', 'rencontrer'],
      responses: [
        'L\'amitié est si importante ! 💙 Les bons amis enrichissent la vie de tant de façons.',
        'C\'est bien que tu penses à l\'amitié. Les liens forts avec les autres sont si précieux.',
        'Les amis comptent beaucoup, n\'est-ce pas ? Ces personnes qui nous voient vraiment.',
        'L\'amitié est comme un jardin - elle a besoin de soins et de temps pour fleurir. 🌱',
      ],
      reflectionQuestions: [
        'Qui sont les amis les plus importants dans ta vie ?',
        'Qu\'est-ce que tu apprécies le plus dans une amitié ?',
        'Y a-t-il quelqu\'un que tu voudrais mieux connaître ?',
      ],
    },
    // FAMILLE
    {
      keywords: ['famille', 'parents', 'mère', 'père', 'maman', 'papa', 'frère', 'sœur', 'enfants'],
      responses: [
        'La famille est un sujet important. 💙 Les relations familiales peuvent être à la fois enrichissantes et difficiles.',
        'On dirait que la famille compte beaucoup pour toi. Ces liens sont souvent les plus forts.',
        'Les relations familiales sont complexes et importantes. C\'est bien d\'y réfléchir.',
      ],
      reflectionQuestions: [
        'Comment est ta relation avec ta famille ?',
        'Que représente ta famille pour toi ?',
        'De qui dans ta famille te sens-tu le plus proche ?',
      ],
    },
    // SOMMEIL
    {
      keywords: ['sommeil', 'dormir', 'fatigué', 'épuisé', 'insomnie', 'cauchemar', 'repos', 'nuit', 'éveillé'],
      responses: [
        'Le sommeil est si important pour notre bien-être. 🌙 As-tu du mal à dormir ?',
        'La fatigue affecte tout - l\'humeur, l\'énergie, la capacité à gérer. Comment dors-tu ces temps-ci ?',
        'Un bon sommeil est l\'une des choses les plus importantes pour la santé mentale.',
      ],
      reflectionQuestions: [
        'Comment a été ton sommeil dernièrement ?',
        'Qu\'est-ce qui affecte ton sommeil selon toi ?',
        'As-tu des routines avant de te coucher ?',
      ],
    },
    // ESTIME DE SOI
    {
      keywords: ['estime', 'confiance', 'pas assez bien', 'nul', 'raté', 'stupide', 'moche', 'honte', 'gêné'],
      responses: [
        'L\'estime de soi est quelque chose avec lequel beaucoup luttent. Tu as plus de valeur que tu ne le ressens peut-être maintenant. 💙',
        'Les pensées que nous avons sur nous-mêmes ne sont pas toujours la vérité. Tu es assez bien tel(le) que tu es.',
        'Douter de soi est humain, mais souviens-toi que tu as des forces.',
      ],
      reflectionQuestions: [
        'D\'où viennent ces pensées ?',
        'Que dirais-tu à un ami qui penserait ça de lui-même ?',
        'Dans quoi es-tu vraiment bon(ne) ?',
      ],
    },
    // MOTIVATION
    {
      keywords: ['motivation', 'motivé', 'pas motivé', 'pas envie', 'paresseux', 'énergie', 'procrastine'],
      responses: [
        'La motivation va et vient - c\'est tout à fait normal. Certains jours sont plus difficiles.',
        'Manquer de motivation n\'est pas de la paresse. Parfois le corps et l\'esprit ont besoin d\'une pause.',
        'Les petits pas sont aussi des pas. Tu n\'as pas à tout faire en une fois.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui te donne habituellement de l\'énergie et de la motivation ?',
        'Y a-t-il quelque chose qui te vide de ton énergie ?',
        'Quel est le plus petit pas que tu pourrais faire maintenant ?',
      ],
    },
    // AVENIR
    {
      keywords: ['avenir', 'futur', 'rêves', 'objectifs', 'plans', 'espoir', 'souhaits', 'ambitions', 'un jour'],
      responses: [
        'C\'est excitant de penser à l\'avenir ! 🌟 Les rêves et les objectifs donnent une direction à la vie.',
        'Avoir de l\'espoir et des plans pour l\'avenir est si important. De quoi rêves-tu ?',
        'L\'avenir est plein de possibilités. C\'est bien que tu penses en avant.',
      ],
      reflectionQuestions: [
        'De quoi rêves-tu le plus pour l\'avenir ?',
        'Quel est ton objectif le plus important en ce moment ?',
        'À quoi ressemble ton avenir idéal ?',
      ],
    },
    // GRATITUDE
    {
      keywords: ['reconnaissant', 'gratitude', 'chanceux', 'béni', 'apprécie', 'chance'],
      responses: [
        'La gratitude est si puissante ! 🙏 C\'est beau que tu remarques les bonnes choses.',
        'Être reconnaissant change notre perspective. Pour quoi es-tu reconnaissant(e) ?',
        'C\'est magnifique que tu voies le positif. La gratitude enrichit la vie.',
      ],
      reflectionQuestions: [
        'Pour quoi es-tu le plus reconnaissant(e) en ce moment ?',
        'Qui dans ta vie apprécies-tu le plus ?',
        'Comment peux-tu montrer ta gratitude aux autres ?',
      ],
    },
    // JALOUSIE
    {
      keywords: ['jaloux', 'jalousie', 'envieux', 'envie', 'compare', 'les autres ont', 'injuste'],
      responses: [
        'La jalousie est un sentiment que la plupart connaissent. Elle nous dit quelque chose sur nos désirs. 💙',
        'Se comparer aux autres est naturel, mais ça peut être épuisant. Tu es sur ton propre chemin.',
        'L\'envie peut être inconfortable, mais elle peut aussi nous montrer ce dont nous rêvons.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce que tu désires vraiment, vers quoi ce sentiment pointe ?',
        'Qu\'as-tu que d\'autres pourraient t\'envier ?',
        'Comment peux-tu travailler vers ce que tu veux sans te comparer ?',
      ],
    },
    // CULPABILITÉ
    {
      keywords: ['culpabilité', 'coupable', 'regrette', 'regret', 'aurais dû', 'ma faute', 'conscience'],
      responses: [
        'La culpabilité peut être si lourde à porter. 💙 Mais souviens-toi - nous faisons tous des erreurs.',
        'Le regret montre que tu as une bonne morale. Mais ne le laisse pas te consumer.',
        'As-tu essayé de te pardonner ?',
      ],
      reflectionQuestions: [
        'De quoi te sens-tu coupable ?',
        'Jugerais-tu un ami aussi sévèrement pour la même chose ?',
        'Y a-t-il quelque chose que tu peux faire pour améliorer la situation ?',
      ],
    },
    // DÉCEPTION
    {
      keywords: ['déçu', 'déception', 'attendais', 'espérais', 'triste', 'décevoir'],
      responses: [
        'La déception est l\'une des émotions les plus difficiles. C\'est ok de pleurer ce qui n\'est pas arrivé.',
        'Quand les attentes ne sont pas satisfaites, ça fait mal. Ta déception est tout à fait compréhensible. 💙',
        'C\'est dur quand les choses ne vont pas comme prévu. Permets-toi de le ressentir.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce que tu espérais qui n\'est pas arrivé ?',
        'Comment peux-tu traiter cette déception ?',
        'Quelque chose de positif peut-il sortir de cette situation ?',
      ],
    },
    // ENNUI
    {
      keywords: ['ennuie', 'ennuyeux', 'ennui', 'rien à faire', 'agité', 'manque quelque chose'],
      responses: [
        'L\'ennui peut être un signal que tu as besoin de quelque chose de nouveau ou significatif.',
        'L\'agitation et l\'ennui peuvent être inconfortables, mais ils peuvent aussi nous pousser vers le changement.',
        'Parfois le cerveau a juste besoin d\'une pause. Parfois il cherche de la stimulation. Qu\'en penses-tu ?',
      ],
      reflectionQuestions: [
        'Que ferais-tu si tu pouvais faire n\'importe quoi maintenant ?',
        'Y a-t-il quelque chose que tu veux essayer mais que tu as repoussé ?',
        'Qu\'est-ce qui te donne habituellement un sentiment de sens et d\'engagement ?',
      ],
    },
    // NERVEUX
    {
      keywords: ['nerveux', 'excité', 'appréhende', 'inquiet pour', 'tendu', 'agité', 'papillons'],
      responses: [
        'La nervosité avant quelque chose d\'important est tout à fait normale. Ça montre que tu te soucies du résultat. 💙',
        'Être excité peut être à la fois inconfortable et stimulant.',
        'Ton corps se prépare à quelque chose d\'important. C\'est la façon naturelle de te rendre prêt(e).',
      ],
      reflectionQuestions: [
        'De quoi es-tu nerveux/nerveuse ?',
        'Quel est le pire qui pourrait arriver, de façon réaliste ?',
        'Comment as-tu géré des situations similaires avant ?',
      ],
    },
    // SUBMERGÉ
    {
      keywords: ['submergé', 'débordé', 'trop', 'n\'y arrive pas', 'noie', 'chaos', 'beaucoup à la fois'],
      responses: [
        'Se sentir submergé est épuisant. Tu n\'as pas à tout gérer en une fois. 💙',
        'Quand tout semble trop, c\'est ok de prendre une chose à la fois.',
        'Parfois on doit juste s\'arrêter et respirer. Qu\'est-ce qui est le plus important maintenant ?',
      ],
      reflectionQuestions: [
        'Quelle est la seule chose sur laquelle tu peux te concentrer maintenant ?',
        'Y a-t-il quelque chose que tu peux déléguer ou reporter ?',
        'Qui peut t\'aider avec ça ?',
      ],
    },
    // BONNE JOURNÉE
    {
      keywords: ['bien', 'super', 'content', 'heureux', 'fantastique', 'génial', 'excellent', 'formidable'],
      responses: [
        'Ravi d\'entendre ça ! 🌟 Qu\'est-ce qui a rendu ta journée bonne ?',
        'Ça me fait plaisir ! ☀️ Raconte-moi plus !',
        'Fantastique ! C\'est si important de remarquer les bons jours. 💛',
        'Merveilleux ! Qu\'est-ce qui a contribué à ce bon sentiment ?',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui t\'a rendu(e) heureux(se) aujourd\'hui ?',
        'Comment peux-tu entretenir ce sentiment ?',
      ],
    },
    // MAUVAISE JOURNÉE
    {
      keywords: ['mauvaise journée', 'journée difficile', 'dur', 'nul', 'terrible', 'horrible', 'merde'],
      responses: [
        'Oh, désolé d\'entendre ça. Certains jours sont juste difficiles, et c\'est ok.',
        'On dirait une journée vraiment dure. Tu mérites d\'être entendu(e).',
        'Les mauvaises journées sont les pires. Je suis là si tu veux en parler.',
      ],
      reflectionQuestions: [
        'Y avait-il quelque chose de spécifique qui a rendu la journée mauvaise ?',
        'Qu\'est-ce qui t\'aiderait maintenant ?',
      ],
    },
    // MERCI/AU REVOIR
    {
      keywords: ['merci', 'au revoir', 'à bientôt', 'salut', 'bonne nuit', 'ciao', 'bye'],
      responses: [
        'Merci d\'avoir partagé avec moi aujourd\'hui ! Prends soin de toi. 💚',
        'C\'était agréable de parler avec toi. Reviens quand tu veux ! 🌿',
        'Au revoir ! N\'oublie pas que je suis là quand tu as besoin. 😊',
        'Merci pour la discussion ! J\'espère que tu passes une bonne journée/soirée. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Merci de partager ça avec moi.',
    'Je t\'entends.',
    'On dirait qu\'il y a beaucoup de choses dans ton esprit.',
    'J\'écoute. Prends ton temps.',
  ],
  defaultQuestions: [
    'Qu\'est-ce qui est le plus important pour toi en ce moment ?',
    'Comment vas-tu vraiment - honnêtement ?',
    'Qu\'est-ce qui t\'aiderait à te sentir mieux ?',
  ],
};

// ==================== SPANSK (es) ====================
const es: ChatResponsesType = {
  crisisKeywords: [
    'no quiero vivir', 'morir', 'terminar con mi vida', 'suicidio',
    'suicida', 'rendirme', 'sin sentido', 'hacerme daño', 'matarme',
  ],
  responsePatterns: [
    // SALUDOS
    {
      keywords: ['hola', 'buenos días', 'buenas tardes', 'buenas noches', 'hey', 'qué tal', 'hi'],
      responses: [
        '¡Hola! 😊 Qué bueno verte aquí. ¿Cómo estás?',
        '¡Hola! 👋 Qué alegría saber de ti. ¿Cómo te va?',
        '¡Hola! Qué bien que te tomes tiempo para reflexionar. ¿Cómo ha sido tu día?',
        '¡Hey! 😊 Me alegra verte. ¿Cómo te sientes hoy?',
        '¡Hola! 🌟 Estoy aquí para ti. ¿Cómo estás?',
      ],
      reflectionQuestions: [],
    },
    // TRISTEZA
    {
      keywords: ['triste', 'deprimido', 'infeliz', 'llorar', 'vacío', 'desesperado', 'mal', 'depre'],
      responses: [
        'Parece que estás pasando por un momento difícil. Está bien sentirse triste. 💙',
        'Te escucho. La tristeza es pesada, pero no tienes que cargarla solo/a.',
        'Se necesita valor para compartir que te sientes mal. Gracias por confiar en mí.',
        'Algunos días son simplemente difíciles. Está bien no estar bien.',
        'Ojalá pudiera darte un abrazo ahora mismo. 💙',
        'Lo que sientes es completamente comprensible. La tristeza es parte de ser humano.',
      ],
      reflectionQuestions: [
        '¿Qué crees que provocó este sentimiento?',
        '¿Qué suele consolarte cuando te sientes así?',
        '¿Alguien sabe cómo te sientes realmente?',
      ],
    },
    // ANSIEDAD
    {
      keywords: ['ansioso', 'ansiedad', 'miedo', 'preocupado', 'pánico', 'nervioso', 'estresado', 'angustia'],
      responses: [
        'La ansiedad es tan incómoda. Pero recuerda - tu cuerpo intenta protegerte.',
        'Respira conmigo. Inhala... 1, 2, 3, 4... Exhala... 1, 2, 3, 4... Estás a salvo ahora.',
        'Sé que la ansiedad puede sentirse abrumadora. A menudo miente sobre lo peligrosas que son las cosas.',
        'Eres valiente por compartir esto. La ansiedad es una de las emociones más difíciles.',
        'Has sobrevivido al 100% de tus peores días. Este también.',
      ],
      reflectionQuestions: [
        '¿Dónde sientes la ansiedad en tu cuerpo ahora mismo?',
        '¿Qué te ha ayudado con la ansiedad antes?',
        '¿Qué necesitas para sentirte más seguro/a?',
      ],
    },
    // ESTRÉS
    {
      keywords: ['estrés', 'estresado', 'agobiado', 'agotado', 'burnout', 'demasiado', 'presión', 'cansado'],
      responses: [
        'Parece que llevas demasiado encima ahora mismo. No es raro que estés cansado/a.',
        'El estrés prolongado desgasta cuerpo y mente. Mereces descanso.',
        'No necesitas arreglar todo hoy. ¿Qué es lo más importante ahora?',
        'Tu cuerpo pide un descanso a gritos. ¿Lo escuchas?',
        'El burnout es serio. Necesitar descanso no es pereza - es necesidad.',
      ],
      reflectionQuestions: [
        '¿A qué puedes decir no hoy?',
        '¿Cuándo tomaste un descanso de verdad por última vez?',
        '¿Quién puede ayudarte?',
      ],
    },
    // ENOJO
    {
      keywords: ['enojado', 'enfadado', 'furioso', 'frustrado', 'irritado', 'molesto', 'odio', 'rabia'],
      responses: [
        'La ira es una emoción importante. Te dice que algo está mal o es injusto.',
        'Parece que algo realmente te tocó un nervio. Es comprensible.',
        'Tienes derecho a estar enojado/a. El sentimiento es válido.',
        'La ira suele ser protección para algo vulnerable debajo.',
      ],
      reflectionQuestions: [
        '¿Qué desencadenó esta ira?',
        '¿Se ha cruzado algún límite?',
        '¿Qué necesitas para sentirte mejor?',
      ],
    },
    // SOLEDAD
    {
      keywords: ['solo', 'soledad', 'aislado', 'sin amigos', 'excluido', 'abandonado', 'nadie'],
      responses: [
        'La soledad es tan dolorosa. Mereces sentir pertenencia y cercanía. 💙',
        'Estoy aquí para ti, aunque sea digital. No estás completamente solo/a.',
        'Se necesita valor para admitir que te sientes solo/a.',
        'La soledad no dice nada sobre quién eres - solo que eres humano/a.',
      ],
      reflectionQuestions: [
        '¿Cuándo te sentiste realmente visto/a por alguien por última vez?',
        '¿Hay alguien con quien puedas contactar?',
      ],
    },
    // AMISTAD
    {
      keywords: ['amigo', 'amigos', 'amistad', 'amiga', 'mejor amigo', 'mejor amiga', 'social', 'quedar'],
      responses: [
        '¡La amistad es tan importante! 💙 Los buenos amigos enriquecen la vida de tantas maneras.',
        'Qué bien que pienses en la amistad. Los lazos fuertes con otros son tan valiosos.',
        'Los amigos significan mucho, ¿verdad? Esas personas que realmente nos ven.',
        'La amistad es como un jardín - necesita cuidado y tiempo para florecer. 🌱',
      ],
      reflectionQuestions: [
        '¿Quiénes son los amigos más importantes en tu vida?',
        '¿Qué valoras más en una amistad?',
        '¿Hay alguien que te gustaría conocer mejor?',
      ],
    },
    // FAMILIA
    {
      keywords: ['familia', 'padres', 'madre', 'padre', 'mamá', 'papá', 'hermano', 'hermana', 'hijos'],
      responses: [
        'La familia es un tema importante. 💙 Las relaciones familiares pueden ser enriquecedoras y desafiantes.',
        'Parece que la familia significa mucho para ti. Esos lazos son a menudo los más fuertes.',
        'Las relaciones familiares son complejas e importantes. Es bueno que reflexiones sobre ellas.',
      ],
      reflectionQuestions: [
        '¿Cómo es tu relación con tu familia?',
        '¿Qué significa tu familia para ti?',
        '¿De quién en tu familia te sientes más cercano/a?',
      ],
    },
    // SUEÑO
    {
      keywords: ['sueño', 'dormir', 'cansado', 'agotado', 'insomnio', 'pesadilla', 'descanso', 'noche', 'despierto'],
      responses: [
        'El sueño es tan importante para cómo nos sentimos. 🌙 ¿Tienes problemas para dormir?',
        'El cansancio afecta todo - el humor, la energía, la capacidad de manejar las cosas. ¿Cómo duermes últimamente?',
        'Un buen sueño es una de las cosas más importantes para la salud mental.',
      ],
      reflectionQuestions: [
        '¿Cómo ha sido tu sueño últimamente?',
        '¿Qué crees que afecta tu sueño?',
        '¿Tienes alguna rutina antes de acostarte?',
      ],
    },
    // AUTOESTIMA
    {
      keywords: ['autoestima', 'inseguro', 'no soy suficiente', 'inútil', 'fracasado', 'tonto', 'feo', 'vergüenza'],
      responses: [
        'La autoestima es algo con lo que muchos luchan. Vales más de lo que quizás sientes ahora. 💙',
        'Los pensamientos que tenemos sobre nosotros mismos no siempre son la verdad. Eres suficiente tal como eres.',
        'Dudar de uno mismo es humano, pero recuerda que tienes fortalezas.',
      ],
      reflectionQuestions: [
        '¿De dónde vienen estos pensamientos?',
        '¿Qué le dirías a un amigo que pensara esto de sí mismo?',
        '¿En qué eres realmente bueno/a?',
      ],
    },
    // MOTIVACIÓN
    {
      keywords: ['motivación', 'motivado', 'sin motivación', 'no tengo ganas', 'perezoso', 'energía', 'procrastinar'],
      responses: [
        'La motivación va y viene - es completamente normal. Algunos días son más difíciles.',
        'Falta de motivación no es pereza. A veces el cuerpo y la mente necesitan un descanso.',
        'Los pequeños pasos también son pasos. No tienes que hacerlo todo de una vez.',
      ],
      reflectionQuestions: [
        '¿Qué suele darte energía y motivación?',
        '¿Hay algo específico que te agota?',
        '¿Cuál es el paso más pequeño que podrías dar ahora?',
      ],
    },
    // FUTURO
    {
      keywords: ['futuro', 'sueños', 'metas', 'planes', 'esperanza', 'deseos', 'ambiciones', 'algún día'],
      responses: [
        '¡Es emocionante pensar en el futuro! 🌟 Los sueños y metas dan dirección a la vida.',
        'Tener esperanza y planes para el futuro es tan importante. ¿Con qué sueñas?',
        'El futuro está lleno de posibilidades. Qué bien que pienses hacia adelante.',
      ],
      reflectionQuestions: [
        '¿Con qué sueñas más para el futuro?',
        '¿Cuál es tu meta más importante ahora mismo?',
        '¿Cómo se ve tu futuro ideal?',
      ],
    },
    // GRATITUD
    {
      keywords: ['agradecido', 'gratitud', 'afortunado', 'bendecido', 'aprecio', 'valoro'],
      responses: [
        '¡La gratitud es tan poderosa! 🙏 Qué bonito que notes las cosas buenas.',
        'Ser agradecido cambia nuestra perspectiva. ¿Por qué estás agradecido/a?',
        'Es hermoso que veas lo positivo. La gratitud enriquece la vida.',
      ],
      reflectionQuestions: [
        '¿Por qué estás más agradecido/a ahora mismo?',
        '¿A quién en tu vida aprecias más?',
        '¿Cómo puedes mostrar gratitud a otros?',
      ],
    },
    // CELOS
    {
      keywords: ['celoso', 'celos', 'envidioso', 'envidia', 'comparo', 'otros tienen', 'injusto'],
      responses: [
        'Los celos son un sentimiento que la mayoría conoce. Nos dice algo sobre nuestros deseos. 💙',
        'Compararse con otros es natural, pero puede ser agotador. Estás en tu propio camino.',
        'La envidia puede ser incómoda, pero también puede mostrarnos lo que soñamos.',
      ],
      reflectionQuestions: [
        '¿Qué es lo que realmente deseas, hacia lo que apunta este sentimiento?',
        '¿Qué tienes tú que otros podrían envidiar?',
        '¿Cómo puedes trabajar hacia lo que deseas sin compararte?',
      ],
    },
    // CULPA
    {
      keywords: ['culpa', 'culpable', 'arrepiento', 'arrepentimiento', 'debería haber', 'mi culpa', 'conciencia'],
      responses: [
        'La culpa puede ser muy pesada de cargar. 💙 Pero recuerda - todos cometemos errores.',
        'El arrepentimiento muestra que tienes buena moral. Pero no dejes que te consuma.',
        '¿Has intentado perdonarte a ti mismo/a?',
      ],
      reflectionQuestions: [
        '¿De qué te sientes culpable?',
        '¿Juzgarías a un amigo tan duramente por lo mismo?',
        '¿Hay algo que puedas hacer para mejorar la situación?',
      ],
    },
    // DECEPCIÓN
    {
      keywords: ['decepcionado', 'decepción', 'esperaba', 'esperanzado', 'desilusión'],
      responses: [
        'La decepción es una de las emociones más difíciles. Está bien llorar lo que no fue.',
        'Cuando las expectativas no se cumplen, duele. Tu decepción es completamente comprensible. 💙',
        'Es difícil cuando las cosas no salen como planeamos. Permítete sentirlo.',
      ],
      reflectionQuestions: [
        '¿Qué esperabas que no sucedió?',
        '¿Cómo puedes procesar esta decepción?',
        '¿Puede salir algo positivo de esta situación?',
      ],
    },
    // ABURRIMIENTO
    {
      keywords: ['aburrido', 'aburrimiento', 'nada que hacer', 'inquieto', 'falta algo'],
      responses: [
        'El aburrimiento puede ser una señal de que necesitas algo nuevo o significativo.',
        'La inquietud y el aburrimiento pueden ser incómodos, pero también nos impulsan al cambio.',
        'A veces el cerebro solo necesita un descanso. A veces busca estimulación. ¿Qué crees?',
      ],
      reflectionQuestions: [
        '¿Qué harías si pudieras hacer cualquier cosa ahora mismo?',
        '¿Hay algo que quieras probar pero has pospuesto?',
        '¿Qué te da normalmente sensación de sentido y compromiso?',
      ],
    },
    // NERVIOSO
    {
      keywords: ['nervioso', 'emocionado', 'temo', 'preocupado por', 'tenso', 'inquieto', 'mariposas'],
      responses: [
        'Los nervios antes de algo importante son completamente normales. Muestra que te importa el resultado. 💙',
        'Estar emocionado puede ser incómodo y estimulante a la vez.',
        'Tu cuerpo se está preparando para algo importante. Es la forma natural de prepararte.',
      ],
      reflectionQuestions: [
        '¿Por qué estás nervioso/a?',
        '¿Qué es lo peor que podría pasar, de forma realista?',
        '¿Cómo has manejado situaciones similares antes?',
      ],
    },
    // ABRUMADO
    {
      keywords: ['abrumado', 'demasiado', 'no puedo', 'ahogándome', 'caos', 'mucho a la vez'],
      responses: [
        'Sentirse abrumado es agotador. No tienes que manejar todo a la vez. 💙',
        'Cuando todo parece demasiado, está bien tomar una cosa a la vez.',
        'A veces solo necesitamos parar y respirar. ¿Qué es lo más importante ahora?',
      ],
      reflectionQuestions: [
        '¿Cuál es la única cosa en la que puedes concentrarte ahora?',
        '¿Hay algo que puedas delegar o posponer?',
        '¿Quién puede ayudarte con esto?',
      ],
    },
    // BUEN DÍA
    {
      keywords: ['bien', 'genial', 'feliz', 'contento', 'fantástico', 'increíble', 'excelente', 'maravilloso'],
      responses: [
        '¡Qué bueno escuchar eso! 🌟 ¿Qué hizo que tu día fuera bueno?',
        '¡Me alegra! ☀️ ¡Cuéntame más!',
        '¡Fantástico! Es tan importante notar los buenos días. 💛',
        '¡Qué maravilla! ¿Qué contribuyó a este buen sentimiento?',
      ],
      reflectionQuestions: [
        '¿Qué te hizo feliz hoy?',
        '¿Cómo puedes nutrir este sentimiento?',
      ],
    },
    // MAL DÍA
    {
      keywords: ['mal día', 'día difícil', 'día duro', 'terrible', 'horrible', 'fatal', 'mierda'],
      responses: [
        'Oh, lo siento. Algunos días son simplemente difíciles, y está bien.',
        'Parece un día realmente duro. Mereces ser escuchado/a.',
        'Los días malos son lo peor. Estoy aquí si quieres hablar de ello.',
      ],
      reflectionQuestions: [
        '¿Hubo algo específico que hizo el día malo?',
        '¿Qué te ayudaría ahora?',
      ],
    },
    // GRACIAS/ADIÓS
    {
      keywords: ['gracias', 'adiós', 'hasta luego', 'nos vemos', 'buenas noches', 'chao', 'bye'],
      responses: [
        '¡Gracias por compartir conmigo hoy! Cuídate. 💚',
        'Fue agradable hablar contigo. ¡Vuelve cuando quieras! 🌿',
        '¡Adiós! Recuerda que estoy aquí cuando me necesites. 😊',
        '¡Gracias por la charla! Espero que tengas un buen día/noche. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Gracias por compartir eso conmigo.',
    'Te escucho.',
    'Parece que tienes mucho en mente.',
    'Estoy escuchando. Tómate tu tiempo.',
  ],
  defaultQuestions: [
    '¿Qué es lo más importante para ti ahora mismo?',
    '¿Cómo te sientes realmente - honestamente?',
    '¿Qué te ayudaría a sentirte mejor?',
  ],
};

// ==================== SVENSK (sv) ====================
const sv: ChatResponsesType = {
  crisisKeywords: [
    'vill inte leva', 'dö', 'ta mitt liv', 'självmord', 'suicid',
    'ge upp', 'ingen mening', 'skada mig själv', 'döda mig',
  ],
  responsePatterns: [
    // HÄLSNINGAR
    {
      keywords: ['hej', 'hallå', 'tjena', 'god morgon', 'god kväll', 'tja', 'hejsan', 'hi', 'hey'],
      responses: [
        'Hej! 😊 Så kul att du är här. Hur mår du?',
        'Hej där! 👋 Så trevligt att höra från dig. Hur går det?',
        'Hej! Bra att du tar dig tid att reflektera. Hur har din dag varit?',
        'Hallå! 😊 Kul att se dig. Hur mår du idag?',
        'Hejsan! 🌟 Jag är här för dig. Hur mår du?',
      ],
      reflectionQuestions: [],
    },
    // LEDSENHET
    {
      keywords: ['ledsen', 'nere', 'deprimerad', 'olycklig', 'gråter', 'tom', 'hopplös', 'deppig'],
      responses: [
        'Det låter som att du har det svårt just nu. Det är okej att vara ledsen. 💙',
        'Jag hör dig. Sorg är tungt att bära, men du behöver inte bära det ensam.',
        'Det krävs mod att dela att du mår dåligt. Tack för ditt förtroende.',
        'Vissa dagar är bara tunga. Det är okej att inte vara okej.',
        'Jag önskar att jag kunde krama dig just nu. 💙',
        'Det du känner är helt förståeligt. Sorg är en del av att vara människa.',
      ],
      reflectionQuestions: [
        'Vad tror du utlöste denna känsla?',
        'Vad brukar trösta dig när du mår så här?',
        'Vet någon hur du egentligen mår?',
      ],
    },
    // ÅNGEST
    {
      keywords: ['ångest', 'orolig', 'rädd', 'panik', 'nervös', 'stressad', 'ängslig', 'oro'],
      responses: [
        'Ångest är så obehagligt. Men kom ihåg - din kropp försöker skydda dig.',
        'Andas med mig. In... 1, 2, 3, 4... Ut... 1, 2, 3, 4... Du är trygg just nu.',
        'Jag vet att ångest kan kännas överväldigande. Den ljuger ofta om hur farliga saker är.',
        'Du är modig som delar detta. Ångest är en av de svåraste känslorna.',
        'Du har överlevt 100% av dina värsta dagar. Den här också.',
      ],
      reflectionQuestions: [
        'Var i kroppen känner du ångesten just nu?',
        'Vad har hjälpt dig med ångest förut?',
        'Vad behöver du för att känna dig tryggare?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stressad', 'överväldigad', 'utmattad', 'utbränd', 'för mycket', 'press', 'trött'],
      responses: [
        'Det låter som att du bär alldeles för mycket just nu. Inte konstigt att du är trött.',
        'Stress över tid sliter på kropp och sinne. Du förtjänar vila.',
        'Du behöver inte fixa allt idag. Vad är viktigast just nu?',
        'Din kropp ropar på en paus. Hör du den?',
        'Utbrändhet är allvarligt. Att behöva vila är inte lathet - det är nödvändighet.',
      ],
      reflectionQuestions: [
        'Vad kan du säga nej till idag?',
        'När tog du senast en ordentlig paus?',
        'Vem kan hjälpa dig?',
      ],
    },
    // ILSKA
    {
      keywords: ['arg', 'irriterad', 'frustrerad', 'rasande', 'förbannad', 'hatar', 'sur', 'upprörd'],
      responses: [
        'Ilska är en viktig känsla. Den säger dig att något är fel eller orättvist.',
        'Det låter som något verkligen träffade en nerv. Det är förståeligt.',
        'Du har rätt att vara arg. Känslan är giltig, även om den är obehaglig.',
        'Ilska är ofta skydd för något sårbart under ytan.',
      ],
      reflectionQuestions: [
        'Vad utlöste denna ilska?',
        'Har en gräns blivit korsad?',
        'Vad behöver du för att må bättre?',
      ],
    },
    // ENSAMHET
    {
      keywords: ['ensam', 'isolerad', 'inga vänner', 'utanför', 'övergiven', 'ingen bryr sig', 'exkluderad'],
      responses: [
        'Ensamhet är så smärtsamt. Du förtjänar att känna tillhörighet och närhet. 💙',
        'Jag är här för dig, även om det är digitalt. Du är inte helt ensam.',
        'Det krävs mod att erkänna att man känner sig ensam.',
        'Ensamhet säger inget om vem du är - bara att du är mänsklig.',
      ],
      reflectionQuestions: [
        'När kände du dig senast verkligen sedd av någon?',
        'Finns det någon du kunde kontakta?',
      ],
    },
    // INGEN ATT PRATA MED (svar på frågor)
    {
      keywords: ['nej', 'inte egentligen', 'har ingen', 'ingen att prata med', 'ingen att snacka med', 'tyvärr inte', 'nej det har jag inte', 'nä'],
      responses: [
        'Att ha någon att dela sina tankar med kan verkligen lätta på trycket. 💙 Även om du kanske inte har det just nu, finns jag här för dig.',
        'Det kan vara tungt att inte ha någon att prata med. Men kom ihåg - att öppna sig för någon kan vara början på en kontakt.',
        'Jag förstår. Att känna att man saknar någon att prata med är svårt. Du vet att du kan prata med mig om allt? 💙',
        'Tack för att du är ärlig. Det krävs mod att erkänna det. Kanske finns det gemenskaper eller grupper där du kan träffa likasinnade?',
        'Det är tufft. Alla förtjänar någon att dela tankarna med. Jag är här för att lyssna, oavsett vad du har på hjärtat.',
        'Att prata med någon - även en främling - kan lätta bördan. Du har tagit ett viktigt steg genom att dela detta med mig. 💙',
      ],
      reflectionQuestions: [
        'Vad skulle du vilja dela med någon om du hade möjligheten?',
        'Finns det situationer där du lättare kunde träffa nya människor?',
        'Vad hindrar dig från att nå ut till någon?',
        'Hur skulle det kännas att ha någon att prata med regelbundet?',
      ],
    },
    // VÄNSKAP
    {
      keywords: ['vän', 'vänner', 'vänskap', 'kompis', 'kompisar', 'bästis', 'umgås', 'hänga', 'polare'],
      responses: [
        'Vänskap är verkligen viktigt! 💙 Bra vänner berikar livet på så många sätt.',
        'Det är fint att du tänker på vänskap. Starka band med andra är något av det mest värdefulla vi har.',
        'Vänner betyder mycket, eller hur? De människor som verkligen ser oss och accepterar oss som vi är.',
        'Vänskap är som en trädgård - det kräver omsorg och tid för att blomstra. 🌱',
      ],
      reflectionQuestions: [
        'Vilka är de viktigaste vännerna i ditt liv?',
        'Vad uppskattar du mest i en vänskap?',
        'Finns det någon du vill bli bättre bekant med?',
      ],
    },
    // FAMILJ
    {
      keywords: ['familj', 'föräldrar', 'mamma', 'pappa', 'syskon', 'bror', 'syster', 'barn', 'mor', 'far'],
      responses: [
        'Familj är ett viktigt ämne. 💙 Familjerelationer kan vara både givande och utmanande.',
        'Det låter som familjen betyder mycket för dig. De banden är ofta de starkaste vi har.',
        'Familjerelationer är komplexa och viktiga. Det är bra att du reflekterar över dem.',
      ],
      reflectionQuestions: [
        'Hur är din relation till din familj?',
        'Vad betyder din familj för dig?',
        'Vem i familjen känner du dig närmast?',
      ],
    },
    // SÖMN
    {
      keywords: ['sömn', 'sova', 'trött', 'utmattad', 'sömnlös', 'mardröm', 'vila', 'natt', 'vaken'],
      responses: [
        'Sömn är så viktigt för hur vi mår. 🌙 Har du svårt att sova?',
        'Trötthet påverkar allt - humör, energi, förmåga att hantera saker. Hur sover du för tiden?',
        'Bra sömn är en av de viktigaste sakerna för mental hälsa. Det är förståeligt att du tänker på det.',
      ],
      reflectionQuestions: [
        'Hur har din sömn varit på sistone?',
        'Vad tror du påverkar din sömn?',
        'Har du några rutiner innan du lägger dig?',
      ],
    },
    // SJÄLVKÄNSLA
    {
      keywords: ['självkänsla', 'osäker', 'inte bra nog', 'värdelös', 'misslyckad', 'dum', 'ful', 'skam', 'pinsam'],
      responses: [
        'Självkänsla är något många kämpar med. Du är mer värdefull än du kanske känner just nu. 💙',
        'De tankar vi har om oss själva är inte alltid sanningen. Du är bra nog precis som du är.',
        'Att tvivla på sig själv är mänskligt, men kom ihåg att du har styrkor även om du inte ser dem nu.',
      ],
      reflectionQuestions: [
        'Var kommer dessa tankar ifrån?',
        'Vad skulle du säga till en vän som tänkte detta om sig själv?',
        'Vad är du faktiskt bra på?',
      ],
    },
    // MOTIVATION
    {
      keywords: ['motivation', 'motiverad', 'omotiverad', 'orkar inte', 'lat', 'energi', 'prokrastinera'],
      responses: [
        'Motivation kommer och går - det är helt normalt. Vissa dagar är tyngre än andra.',
        'Att sakna motivation är inte lathet. Ibland behöver kropp och sinne paus.',
        'Små steg är också steg. Du behöver inte göra allt på en gång.',
      ],
      reflectionQuestions: [
        'Vad brukar ge dig energi och motivation?',
        'Finns det något speciellt som tömmer dig på kraft?',
        'Vad är det minsta steget du kunde ta just nu?',
      ],
    },
    // FRAMTID
    {
      keywords: ['framtid', 'drömmar', 'mål', 'planer', 'hopp', 'ambitioner', 'en dag'],
      responses: [
        'Det är spännande att tänka på framtiden! 🌟 Drömmar och mål ger livet riktning.',
        'Att ha hopp och planer för framtiden är så viktigt. Vad drömmer du om?',
        'Framtiden är full av möjligheter. Det är fint att du tänker framåt.',
      ],
      reflectionQuestions: [
        'Vad drömmer du mest om för framtiden?',
        'Vad är ditt viktigaste mål just nu?',
        'Hur ser din ideala framtid ut?',
      ],
    },
    // TACKSAMHET
    {
      keywords: ['tacksam', 'tack', 'lycklig lansen', 'uppskattar', 'välsignad', 'tur'],
      responses: [
        'Tacksamhet är så kraftfullt! 🙏 Det är fint att du lägger märke till de bra sakerna.',
        'Att vara tacksam förändrar vårt perspektiv. Vad är du tacksam för?',
        'Det är vackert att du ser det positiva. Tacksamhet gör livet rikare.',
      ],
      reflectionQuestions: [
        'Vad är du mest tacksam för just nu?',
        'Vem i ditt liv uppskattar du mest?',
        'Hur kan du visa tacksamhet till andra?',
      ],
    },
    // BRA DAG
    {
      keywords: ['bra', 'toppen', 'glad', 'lycklig', 'fantastiskt', 'underbart', 'jättebra', 'super'],
      responses: [
        'Så roligt att höra! 🌟 Vad har gjort din dag bra?',
        'Det värmer att höra! ☀️ Berätta mer!',
        'Fantastiskt! Det är så viktigt att märka de bra dagarna. 💛',
        'Vad härligt! Vad har bidragit till denna goda känsla?',
      ],
      reflectionQuestions: [
        'Vad har gjort dig glad idag?',
        'Hur kan du ta vara på denna känsla?',
      ],
    },
    // DÅLIG DAG
    {
      keywords: ['dålig dag', 'tung dag', 'jobbig dag', 'skit', 'hemskt', 'fruktansvärt', 'kasst'],
      responses: [
        'Åh, det var tråkigt att höra. Vissa dagar är bara tunga, och det är okej.',
        'Det låter som en riktigt tuff dag. Du förtjänar att bli hörd.',
        'Dåliga dagar är det värsta. Jag är här om du vill prata om det.',
      ],
      reflectionQuestions: [
        'Var det något speciellt som gjorde dagen dålig?',
        'Vad skulle hjälpa dig just nu?',
      ],
    },
    // TACK/HEJDÅ
    {
      keywords: ['tack', 'hejdå', 'vi ses', 'ha det', 'god natt', 'bye'],
      responses: [
        'Tack för att du delade med mig idag! Ta hand om dig. 💚',
        'Det var trevligt att prata med dig. Kom tillbaka när du vill! 🌿',
        'Hejdå! Kom ihåg att jag finns här när du behöver mig. 😊',
        'Tack för samtalet! Hoppas du får en fin dag/kväll. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Tack för att du delar det med mig.',
    'Jag hör dig.',
    'Det låter som att du har mycket i tankarna.',
    'Jag lyssnar. Ta den tid du behöver.',
  ],
  defaultQuestions: [
    'Vad är viktigast för dig just nu?',
    'Hur mår du egentligen - ärligt?',
    'Vad skulle hjälpa dig att må bättre?',
  ],
};

// ==================== DANSK (da) ====================
const da: ChatResponsesType = {
  crisisKeywords: [
    'vil ikke leve', 'dø', 'tage mit liv', 'selvmord', 'suicid',
    'give op', 'ingen mening', 'skade mig selv', 'slå mig selv ihjel',
  ],
  responsePatterns: [
    // HILSNER
    {
      keywords: ['hej', 'goddag', 'god morgen', 'god aften', 'dav', 'hey', 'hi', 'hejsa'],
      responses: [
        'Hej! 😊 Så dejligt at du er her. Hvordan har du det?',
        'Hej med dig! 👋 Dejligt at høre fra dig. Hvordan går det?',
        'Hej! Godt at du tager dig tid til at reflektere. Hvordan har din dag været?',
        'Hejsa! 😊 Godt at se dig. Hvordan har du det i dag?',
        'Hey! 🌟 Jeg er her for dig. Hvordan går det?',
      ],
      reflectionQuestions: [],
    },
    // TRISTHED
    {
      keywords: ['trist', 'nede', 'deprimeret', 'ulykkelig', 'græder', 'tom', 'håbløs', 'ked af det'],
      responses: [
        'Det lyder som om du har det svært lige nu. Det er okay at være trist. 💙',
        'Jeg hører dig. Tristhed er tungt at bære, men du behøver ikke bære det alene.',
        'Det kræver mod at dele, at du føler dig nede. Tak for din tillid.',
        'Nogle dage er bare tunge. Det er okay ikke at være okay.',
        'Jeg ville ønske, jeg kunne give dig et kram lige nu. 💙',
      ],
      reflectionQuestions: [
        'Hvad tror du udløste denne følelse?',
        'Hvad plejer at trøste dig, når du har det sådan?',
        'Ved nogen, hvordan du egentlig har det?',
      ],
    },
    // ANGST
    {
      keywords: ['angst', 'bange', 'bekymret', 'panik', 'nervøs', 'stresset', 'urolig', 'bekymring'],
      responses: [
        'Angst er så ubehageligt. Men husk - din krop prøver at beskytte dig.',
        'Ånd med mig. Ind... 1, 2, 3, 4... Ud... 1, 2, 3, 4... Du er tryg lige nu.',
        'Jeg ved, at angst kan føles overvældende. Den lyver ofte om, hvor farlige ting er.',
        'Du er modig, der deler dette. Angst er en af de sværeste følelser.',
        'Du har overlevet 100% af dine værste dage. Denne også.',
      ],
      reflectionQuestions: [
        'Hvor i kroppen mærker du angsten lige nu?',
        'Hvad har hjulpet dig med angst før?',
        'Hvad har du brug for at føle dig mere tryg?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stresset', 'overvældet', 'udmattet', 'udbrændt', 'for meget', 'pres', 'træt'],
      responses: [
        'Det lyder som om du bærer alt for meget lige nu. Ikke underligt du er træt.',
        'Stress over tid slider på krop og sind. Du fortjener hvile.',
        'Du behøver ikke ordne alt i dag. Hvad er vigtigst lige nu?',
        'Din krop råber på en pause. Hører du den?',
        'Udbrændthed er alvorligt. At have brug for hvile er ikke dovenskab - det er nødvendighed.',
      ],
      reflectionQuestions: [
        'Hvad kan du sige nej til i dag?',
        'Hvornår tog du sidst en ordentlig pause?',
        'Hvem kan hjælpe dig?',
      ],
    },
    // VREDE
    {
      keywords: ['vred', 'sur', 'frustreret', 'rasende', 'irriteret', 'hader', 'gal', 'arrig'],
      responses: [
        'Vrede er en vigtig følelse. Den fortæller dig, at noget er galt eller uretfærdigt.',
        'Det lyder som noget virkelig ramte en nerve. Det er forståeligt.',
        'Du har lov til at være vred. Følelsen er gyldig, selvom den er ubehagelig.',
        'Vrede er ofte beskyttelse for noget sårbart under overfladen.',
      ],
      reflectionQuestions: [
        'Hvad udløste denne vrede?',
        'Er der en grænse, der er blevet overskredet?',
        'Hvad har du brug for at føle dig bedre?',
      ],
    },
    // ENSOMHED
    {
      keywords: ['ensom', 'alene', 'isoleret', 'ingen venner', 'udenfor', 'forladt', 'ingen bekymrer sig'],
      responses: [
        'Ensomhed er så smertefuldt. Du fortjener at føle tilhørsforhold og nærhed. 💙',
        'Jeg er her for dig, selvom det er digitalt. Du er ikke helt alene.',
        'Det kræver mod at indrømme, at man føler sig ensom.',
        'Ensomhed siger intet om, hvem du er - kun at du er menneskelig.',
      ],
      reflectionQuestions: [
        'Hvornår følte du dig sidst virkelig set af nogen?',
        'Er der nogen, du kunne kontakte?',
      ],
    },
    // INGEN AT TALE MED (svar på spørgsmål)
    {
      keywords: ['nej', 'ikke rigtig', 'har ingen', 'ingen at tale med', 'ingen at snakke med', 'desværre ikke', 'nej det har jeg ikke', 'næ'],
      responses: [
        'At have nogen at dele sine tanker med kan virkelig lette på trykket. 💙 Selvom du måske ikke har det lige nu, er jeg her for dig.',
        'Det kan være hårdt ikke at have nogen at tale med. Men husk - at åbne sig for nogen kan være begyndelsen på en forbindelse.',
        'Jeg forstår. At føle at man mangler nogen at tale med er svært. Du ved at du kan tale med mig om alt? 💙',
        'Tak fordi du er ærlig. Det kræver mod at indrømme det. Måske er der fællesskaber eller grupper, hvor du kan møde ligesindede?',
        'Det er hårdt. Alle fortjener nogen at dele tankerne med. Jeg er her for at lytte, uanset hvad du har på hjerte.',
        'At tale med nogen - selv en fremmed - kan lette byrden. Du har taget et vigtigt skridt ved at dele dette med mig. 💙',
      ],
      reflectionQuestions: [
        'Hvad ville du ønske at dele med nogen, hvis du havde muligheden?',
        'Er der situationer, hvor du lettere kunne møde nye mennesker?',
        'Hvad stopper dig fra at række ud til nogen?',
        'Hvordan ville det føles at have nogen at tale med regelmæssigt?',
      ],
    },
    // VENSKAB
    {
      keywords: ['ven', 'venner', 'venskab', 'veninde', 'veninder', 'bedste ven', 'kammerat', 'sociale'],
      responses: [
        'Venskab er virkelig vigtigt! 💙 Gode venner beriger livet på så mange måder.',
        'Det er fint, at du tænker på venskab. Stærke bånd med andre er noget af det mest værdifulde, vi har.',
        'Venner betyder meget, ikke? De mennesker, der virkelig ser os og accepterer os, som vi er.',
        'Venskab er som en have - det kræver omsorg og tid for at blomstre. 🌱',
      ],
      reflectionQuestions: [
        'Hvem er de vigtigste venner i dit liv?',
        'Hvad sætter du mest pris på i et venskab?',
        'Er der nogen, du gerne vil lære bedre at kende?',
      ],
    },
    // FAMILIE
    {
      keywords: ['familie', 'forældre', 'mor', 'far', 'søskende', 'bror', 'søster', 'børn', 'bedsteforældre'],
      responses: [
        'Familie er et vigtigt emne. 💙 Familieforhold kan være både givende og udfordrende.',
        'Det lyder som om familien betyder meget for dig. De bånd er ofte de stærkeste, vi har.',
        'Familierelationer er komplekse og vigtige. Det er godt, at du reflekterer over dem.',
      ],
      reflectionQuestions: [
        'Hvordan er dit forhold til din familie?',
        'Hvad betyder din familie for dig?',
        'Hvem i familien føler du dig nærmest?',
      ],
    },
    // SØVN
    {
      keywords: ['søvn', 'sove', 'træt', 'udmattet', 'søvnløs', 'mareridt', 'hvile', 'nat', 'vågen'],
      responses: [
        'Søvn er så vigtigt for, hvordan vi har det. 🌙 Har du svært ved at sove?',
        'Træthed påvirker alt - humør, energi, evne til at håndtere ting. Hvordan sover du for tiden?',
        'God søvn er en af de vigtigste ting for mental sundhed. Det er forståeligt, at du tænker på det.',
      ],
      reflectionQuestions: [
        'Hvordan har din søvn været på det seneste?',
        'Hvad tror du påvirker din søvn?',
        'Har du nogle rutiner, før du går i seng?',
      ],
    },
    // SELVVÆRD
    {
      keywords: ['selvværd', 'usikker', 'ikke god nok', 'værdiløs', 'fejlet', 'dum', 'grim', 'skam', 'pinlig'],
      responses: [
        'Selvværd er noget, mange kæmper med. Du er mere værdifuld, end du måske føler lige nu. 💙',
        'De tanker, vi har om os selv, er ikke altid sandheden. Du er god nok, præcis som du er.',
        'At tvivle på sig selv er menneskeligt, men husk, at du har styrker, selvom du ikke kan se dem nu.',
      ],
      reflectionQuestions: [
        'Hvor kommer disse tanker fra?',
        'Hvad ville du sige til en ven, der tænkte dette om sig selv?',
        'Hvad er du faktisk god til?',
      ],
    },
    // MOTIVATION
    {
      keywords: ['motivation', 'motiveret', 'umotiveret', 'gider ikke', 'doven', 'energi', 'udskyde'],
      responses: [
        'Motivation kommer og går - det er helt normalt. Nogle dage er tungere end andre.',
        'At mangle motivation er ikke dovenskab. Nogen gange har krop og sind brug for en pause.',
        'Små skridt er også skridt. Du behøver ikke gøre alt på én gang.',
      ],
      reflectionQuestions: [
        'Hvad plejer at give dig energi og motivation?',
        'Er der noget specielt, der tapper dig for kræfter?',
        'Hvad er det mindste skridt, du kunne tage lige nu?',
      ],
    },
    // FREMTID
    {
      keywords: ['fremtid', 'drømme', 'mål', 'planer', 'håb', 'ambitioner', 'en dag'],
      responses: [
        'Det er spændende at tænke på fremtiden! 🌟 Drømme og mål giver livet retning.',
        'At have håb og planer for fremtiden er så vigtigt. Hvad drømmer du om?',
        'Fremtiden er fuld af muligheder. Det er fint, at du tænker fremad.',
      ],
      reflectionQuestions: [
        'Hvad drømmer du mest om for fremtiden?',
        'Hvad er dit vigtigste mål lige nu?',
        'Hvordan ser din ideelle fremtid ud?',
      ],
    },
    // TAKNEMMELIGHED
    {
      keywords: ['taknemmelig', 'taknemmelighed', 'heldig', 'velsignet', 'sætter pris på', 'værdsætter'],
      responses: [
        'Taknemmelighed er så kraftfuldt! 🙏 Det er fint, at du lægger mærke til de gode ting.',
        'At være taknemmelig forandrer vores perspektiv. Hvad er du taknemmelig for?',
        'Det er smukt, at du ser det positive. Taknemmelighed gør livet rigere.',
      ],
      reflectionQuestions: [
        'Hvad er du mest taknemmelig for lige nu?',
        'Hvem i dit liv sætter du mest pris på?',
        'Hvordan kan du vise taknemmelighed over for andre?',
      ],
    },
    // GOD DAG
    {
      keywords: ['godt', 'fint', 'glad', 'lykkelig', 'fantastisk', 'dejligt', 'super', 'fedt'],
      responses: [
        'Så dejligt at høre! 🌟 Hvad har gjort din dag god?',
        'Det glæder mig! ☀️ Fortæl mig mere!',
        'Fantastisk! Det er så vigtigt at bemærke de gode dage. 💛',
        'Hvor dejligt! Hvad har bidraget til denne gode følelse?',
      ],
      reflectionQuestions: [
        'Hvad har gjort dig glad i dag?',
        'Hvordan kan du passe på denne følelse?',
      ],
    },
    // DÅRLIG DAG
    {
      keywords: ['dårlig dag', 'hård dag', 'svær dag', 'lort', 'forfærdeligt', 'skidt', 'træls'],
      responses: [
        'Åh, det var ærgerligt at høre. Nogle dage er bare hårde, og det er okay.',
        'Det lyder som en virkelig hård dag. Du fortjener at blive hørt.',
        'Dårlige dage er det værste. Jeg er her, hvis du vil tale om det.',
      ],
      reflectionQuestions: [
        'Var der noget specielt, der gjorde dagen dårlig?',
        'Hvad ville hjælpe dig lige nu?',
      ],
    },
    // TAK/FARVEL
    {
      keywords: ['tak', 'farvel', 'vi ses', 'hej hej', 'god nat', 'bye'],
      responses: [
        'Tak fordi du delte med mig i dag! Pas på dig selv. 💚',
        'Det var dejligt at tale med dig. Kom gerne tilbage når du vil! 🌿',
        'Farvel! Husk at jeg er her, når du har brug for mig. 😊',
        'Tak for snakken! Håber du får en god dag/aften. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Tak fordi du deler det med mig.',
    'Jeg hører dig.',
    'Det lyder som om der er meget i hovedet på dig.',
    'Jeg lytter. Tag den tid du har brug for.',
  ],
  defaultQuestions: [
    'Hvad er vigtigst for dig lige nu?',
    'Hvordan har du det egentlig - ærligt?',
    'Hvad ville hjælpe dig med at føle dig bedre?',
  ],
};

// ==================== RUSSISK (ru) ====================
const ru: ChatResponsesType = {
  crisisKeywords: [
    'не хочу жить', 'умереть', 'покончить с собой', 'самоубийство',
    'суицид', 'сдаться', 'нет смысла', 'причинить себе вред', 'убить себя',
  ],
  responsePatterns: [
    // ПРИВЕТСТВИЯ
    {
      keywords: ['привет', 'здравствуй', 'здравствуйте', 'добрый день', 'доброе утро', 'добрый вечер', 'хай', 'приветик'],
      responses: [
        'Привет! 😊 Рад(а) тебя видеть. Как ты?',
        'Привет! 👋 Как приятно от тебя слышать. Как дела?',
        'Привет! Здорово, что ты находишь время для размышлений. Как прошёл твой день?',
        'Здравствуй! 😊 Рад(а) тебя видеть. Как ты себя чувствуешь сегодня?',
        'Привет! 🌟 Я здесь для тебя. Как у тебя дела?',
      ],
      reflectionQuestions: [],
    },
    // ГРУСТЬ
    {
      keywords: ['грустно', 'печально', 'депрессия', 'несчастный', 'плачу', 'пусто', 'безнадёжно', 'тоска', 'плохо'],
      responses: [
        'Похоже, тебе сейчас тяжело. Это нормально — грустить. 💙',
        'Я слышу тебя. Грусть тяжело нести, но тебе не нужно нести её в одиночку.',
        'Нужна смелость, чтобы признаться, что тебе плохо. Спасибо за доверие.',
        'Бывают просто тяжёлые дни. Это нормально — не быть в порядке.',
        'Хотел(а) бы я обнять тебя прямо сейчас. 💙',
        'То, что ты чувствуешь, вполне понятно. Грусть — часть человеческой жизни.',
      ],
      reflectionQuestions: [
        'Как ты думаешь, что вызвало это чувство?',
        'Что обычно тебя утешает в такие моменты?',
        'Кто-нибудь знает, как ты себя чувствуешь на самом деле?',
      ],
    },
    // ТРЕВОГА
    {
      keywords: ['тревога', 'страх', 'боюсь', 'паника', 'нервничаю', 'стресс', 'беспокойство', 'волнуюсь'],
      responses: [
        'Тревога так неприятна. Но помни — твоё тело пытается тебя защитить.',
        'Дыши со мной. Вдох... 1, 2, 3, 4... Выдох... 1, 2, 3, 4... Ты в безопасности сейчас.',
        'Я знаю, тревога может быть подавляющей. Она часто преувеличивает опасность.',
        'Ты смелый(ая), что делишься этим. Тревога — одна из самых сложных эмоций.',
        'Ты пережил(а) 100% своих худших дней. Этот тоже переживёшь.',
      ],
      reflectionQuestions: [
        'Где в теле ты сейчас чувствуешь тревогу?',
        'Что помогало тебе справляться с тревогой раньше?',
        'Что тебе нужно, чтобы почувствовать себя в безопасности?',
      ],
    },
    // СТРЕСС
    {
      keywords: ['стресс', 'перегружен', 'устал', 'измотан', 'выгорание', 'слишком много', 'давление', 'усталость'],
      responses: [
        'Похоже, ты несёшь слишком много прямо сейчас. Неудивительно, что ты устал(а).',
        'Постоянный стресс изнашивает тело и разум. Ты заслуживаешь отдыха.',
        'Тебе не нужно решать всё сегодня. Что сейчас самое важное?',
        'Твоё тело просит перерыва. Слышишь его?',
        'Выгорание — это серьёзно. Нуждаться в отдыхе — это не лень, это необходимость.',
      ],
      reflectionQuestions: [
        'От чего ты можешь отказаться сегодня?',
        'Когда ты в последний раз делал(а) настоящий перерыв?',
        'Кто может тебе помочь?',
      ],
    },
    // ЗЛОСТЬ
    {
      keywords: ['злой', 'злюсь', 'разозлён', 'раздражён', 'в ярости', 'бесит', 'ненавижу', 'гнев'],
      responses: [
        'Злость — важная эмоция. Она говорит тебе, что что-то не так или несправедливо.',
        'Похоже, что-то задело тебя за живое. Это понятно.',
        'Ты имеешь право злиться. Это чувство оправдано, даже если неприятно.',
        'Злость часто защищает что-то уязвимое внутри.',
      ],
      reflectionQuestions: [
        'Что вызвало эту злость?',
        'Была ли нарушена какая-то граница?',
        'Что тебе нужно, чтобы почувствовать себя лучше?',
      ],
    },
    // ОДИНОЧЕСТВО
    {
      keywords: ['одинок', 'один', 'изолирован', 'нет друзей', 'исключён', 'брошен', 'никому не нужен'],
      responses: [
        'Одиночество так болезненно. Ты заслуживаешь чувствовать принадлежность и близость. 💙',
        'Я здесь для тебя, пусть и виртуально. Ты не совсем один(а).',
        'Нужна смелость признать, что чувствуешь себя одиноко.',
        'Одиночество ничего не говорит о том, кто ты — только о том, что ты человек.',
      ],
      reflectionQuestions: [
        'Когда ты в последний раз чувствовал(а), что тебя по-настоящему видят?',
        'Есть ли кто-то, с кем ты мог(ла) бы связаться?',
      ],
    },
    // ДРУЖБА
    {
      keywords: ['друг', 'друзья', 'дружба', 'подруга', 'лучший друг', 'приятель', 'общение', 'встречаться'],
      responses: [
        'Дружба так важна! 💙 Хорошие друзья обогащают жизнь многими способами.',
        'Хорошо, что ты думаешь о дружбе. Крепкие связи с другими так ценны.',
        'Друзья много значат, правда? Те люди, которые нас по-настоящему видят.',
        'Дружба как сад — требует заботы и времени, чтобы расцвести. 🌱',
      ],
      reflectionQuestions: [
        'Кто самые важные друзья в твоей жизни?',
        'Что ты больше всего ценишь в дружбе?',
        'Есть ли кто-то, с кем ты хотел(а) бы познакомиться ближе?',
      ],
    },
    // СЕМЬЯ
    {
      keywords: ['семья', 'родители', 'мама', 'папа', 'брат', 'сестра', 'дети', 'родственники'],
      responses: [
        'Семья — важная тема. 💙 Семейные отношения могут быть и радостными, и сложными.',
        'Похоже, семья много для тебя значит. Эти связи часто самые крепкие.',
        'Семейные отношения сложны и важны. Хорошо, что ты размышляешь о них.',
      ],
      reflectionQuestions: [
        'Как твои отношения с семьёй?',
        'Что значит для тебя семья?',
        'К кому в семье ты чувствуешь себя ближе всего?',
      ],
    },
    // СОН
    {
      keywords: ['сон', 'спать', 'устал', 'измотан', 'бессонница', 'кошмар', 'отдых', 'ночь'],
      responses: [
        'Сон так важен для нашего самочувствия. 🌙 У тебя проблемы со сном?',
        'Усталость влияет на всё — настроение, энергию, способность справляться. Как ты спишь в последнее время?',
        'Хороший сон — одно из важнейших условий для психического здоровья.',
      ],
      reflectionQuestions: [
        'Как твой сон в последнее время?',
        'Что, по-твоему, влияет на твой сон?',
        'Есть ли у тебя ритуалы перед сном?',
      ],
    },
    // САМООЦЕНКА
    {
      keywords: ['самооценка', 'неуверен', 'недостаточно хорош', 'никчёмный', 'неудачник', 'глупый', 'стыдно'],
      responses: [
        'Самооценка — то, с чем многие борются. Ты ценнее, чем, возможно, чувствуешь сейчас. 💙',
        'Мысли, которые у нас есть о себе, не всегда правда. Ты достаточно хорош(а) таким(ой), какой ты есть.',
        'Сомневаться в себе — человечно, но помни, что у тебя есть сильные стороны.',
      ],
      reflectionQuestions: [
        'Откуда эти мысли?',
        'Что бы ты сказал(а) другу, который так о себе думает?',
        'В чём ты на самом деле хорош(а)?',
      ],
    },
    // МОТИВАЦИЯ
    {
      keywords: ['мотивация', 'мотивирован', 'нет мотивации', 'не хочется', 'лень', 'энергия', 'откладываю'],
      responses: [
        'Мотивация приходит и уходит — это совершенно нормально. Некоторые дни тяжелее других.',
        'Отсутствие мотивации — это не лень. Иногда телу и разуму нужен перерыв.',
        'Маленькие шаги тоже шаги. Не нужно делать всё сразу.',
      ],
      reflectionQuestions: [
        'Что обычно даёт тебе энергию и мотивацию?',
        'Есть ли что-то конкретное, что истощает тебя?',
        'Какой самый маленький шаг ты мог(ла) бы сделать сейчас?',
      ],
    },
    // БУДУЩЕЕ
    {
      keywords: ['будущее', 'мечты', 'цели', 'планы', 'надежда', 'желания', 'амбиции', 'однажды'],
      responses: [
        'Интересно думать о будущем! 🌟 Мечты и цели придают жизни направление.',
        'Иметь надежду и планы на будущее так важно. О чём ты мечтаешь?',
        'Будущее полно возможностей. Хорошо, что ты думаешь наперёд.',
      ],
      reflectionQuestions: [
        'О чём ты больше всего мечтаешь для будущего?',
        'Какая твоя самая важная цель сейчас?',
        'Как выглядит твоё идеальное будущее?',
      ],
    },
    // БЛАГОДАРНОСТЬ
    {
      keywords: ['благодарен', 'благодарность', 'повезло', 'ценю', 'счастливчик'],
      responses: [
        'Благодарность так сильна! 🙏 Прекрасно, что ты замечаешь хорошее.',
        'Быть благодарным меняет наш взгляд на вещи. За что ты благодарен(на)?',
        'Красиво, что ты видишь позитивное. Благодарность обогащает жизнь.',
      ],
      reflectionQuestions: [
        'За что ты сейчас больше всего благодарен(на)?',
        'Кого в своей жизни ты ценишь больше всего?',
        'Как ты можешь показать благодарность другим?',
      ],
    },
    // РЕВНОСТЬ
    {
      keywords: ['ревную', 'ревность', 'завидую', 'зависть', 'сравниваю', 'у других есть', 'несправедливо'],
      responses: [
        'Ревность — чувство, которое знакомо большинству. Оно говорит нам о наших желаниях. 💙',
        'Сравнивать себя с другими естественно, но может быть утомительно. Ты на своём пути.',
        'Зависть может быть неприятной, но может также показать, о чём мы мечтаем.',
      ],
      reflectionQuestions: [
        'Чего ты на самом деле хочешь, на что указывает это чувство?',
        'Что есть у тебя, чему другие могут завидовать?',
        'Как ты можешь работать над тем, чего хочешь, не сравнивая себя?',
      ],
    },
    // ВИНА
    {
      keywords: ['вина', 'виноват', 'жалею', 'сожалею', 'должен был', 'моя вина', 'совесть'],
      responses: [
        'Чувство вины может быть очень тяжёлым. 💙 Но помни — все делают ошибки.',
        'Сожаление показывает, что у тебя хорошая мораль. Но не позволяй ему поглотить тебя.',
        'Ты пробовал(а) простить себя?',
      ],
      reflectionQuestions: [
        'За что ты чувствуешь вину?',
        'Ты бы так же строго судил(а) друга за то же самое?',
        'Есть ли что-то, что ты можешь сделать, чтобы улучшить ситуацию?',
      ],
    },
    // РАЗОЧАРОВАНИЕ
    {
      keywords: ['разочарован', 'разочарование', 'ожидал', 'надеялся', 'обидно'],
      responses: [
        'Разочарование — одна из самых тяжёлых эмоций. Можно погоревать о том, что не сбылось.',
        'Когда ожидания не оправдываются, это больно. Твоё разочарование совершенно понятно. 💙',
        'Тяжело, когда всё идёт не по плану. Позволь себе это прочувствовать.',
      ],
      reflectionQuestions: [
        'Чего ты ожидал(а), но не получил(а)?',
        'Как ты можешь пережить это разочарование?',
        'Может ли что-то хорошее выйти из этой ситуации?',
      ],
    },
    // СКУКА
    {
      keywords: ['скучно', 'скука', 'нечего делать', 'беспокойно', 'не хватает чего-то'],
      responses: [
        'Скука может быть сигналом, что тебе нужно что-то новое или значимое.',
        'Беспокойство и скука могут быть неприятными, но могут также подтолкнуть к переменам.',
        'Иногда мозгу просто нужен отдых. Иногда он ищет стимуляцию. Как думаешь?',
      ],
      reflectionQuestions: [
        'Что бы ты делал(а), если бы мог(ла) делать что угодно сейчас?',
        'Есть ли что-то, что ты хочешь попробовать, но откладываешь?',
        'Что обычно даёт тебе чувство смысла и вовлечённости?',
      ],
    },
    // НЕРВОЗНОСТЬ
    {
      keywords: ['нервничаю', 'волнуюсь', 'боюсь', 'беспокоюсь о', 'напряжён', 'неспокойно'],
      responses: [
        'Нервничать перед чем-то важным совершенно нормально. Это показывает, что тебе важен результат. 💙',
        'Волнение может быть и неприятным, и захватывающим одновременно.',
        'Твоё тело готовится к чему-то важному. Это естественный способ подготовки.',
      ],
      reflectionQuestions: [
        'Из-за чего ты нервничаешь?',
        'Что худшее может случиться реально?',
        'Как ты справлялся(ась) с похожими ситуациями раньше?',
      ],
    },
    // ПЕРЕГРУЗКА
    {
      keywords: ['перегружен', 'слишком много', 'не справляюсь', 'тону', 'хаос', 'много всего сразу'],
      responses: [
        'Чувствовать перегрузку изматывает. Не нужно справляться со всем сразу. 💙',
        'Когда всё кажется слишком, можно делать одно дело за раз.',
        'Иногда нужно просто остановиться и подышать. Что сейчас важнее всего?',
      ],
      reflectionQuestions: [
        'На чём ты можешь сосредоточиться сейчас?',
        'Есть ли что-то, что можно делегировать или отложить?',
        'Кто может тебе помочь?',
      ],
    },
    // ХОРОШИЙ ДЕНЬ
    {
      keywords: ['хорошо', 'отлично', 'рад', 'счастлив', 'замечательно', 'прекрасно', 'супер', 'класс'],
      responses: [
        'Как приятно это слышать! 🌟 Что сделало твой день хорошим?',
        'Это радует! ☀️ Расскажи больше!',
        'Замечательно! Так важно замечать хорошие дни. 💛',
        'Как чудесно! Что способствовало этому хорошему настроению?',
      ],
      reflectionQuestions: [
        'Что сделало тебя счастливым(ой) сегодня?',
        'Как ты можешь сохранить это чувство?',
      ],
    },
    // ПЛОХОЙ ДЕНЬ
    {
      keywords: ['плохой день', 'тяжёлый день', 'трудный день', 'ужасно', 'отвратительно', 'паршиво'],
      responses: [
        'Ох, мне жаль это слышать. Бывают просто тяжёлые дни, и это нормально.',
        'Звучит как очень трудный день. Ты заслуживаешь быть услышанным(ой).',
        'Плохие дни — это худшее. Я здесь, если хочешь поговорить об этом.',
      ],
      reflectionQuestions: [
        'Было ли что-то конкретное, что сделало день плохим?',
        'Что бы тебе сейчас помогло?',
      ],
    },
    // БЛАГОДАРНОСТЬ/ПРОЩАНИЕ
    {
      keywords: ['спасибо', 'благодарю', 'пока', 'до свидания', 'увидимся', 'спокойной ночи', 'бай'],
      responses: [
        'Спасибо, что поделился(ась) со мной сегодня! Береги себя. 💚',
        'Было приятно поговорить с тобой. Возвращайся когда захочешь! 🌿',
        'Пока! Помни, я здесь, когда я тебе нужен(на). 😊',
        'Спасибо за разговор! Надеюсь, у тебя будет хороший день/вечер. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Спасибо, что делишься этим со мной.',
    'Я слышу тебя.',
    'Похоже, у тебя много на уме.',
    'Я слушаю. Не торопись.',
  ],
  defaultQuestions: [
    'Что для тебя сейчас важнее всего?',
    'Как ты себя чувствуешь на самом деле — честно?',
    'Что помогло бы тебе почувствовать себя лучше?',
  ],
};

// ==================== ARABISK (ar) ====================
const ar: ChatResponsesType = {
  crisisKeywords: [
    'لا أريد أن أعيش', 'أموت', 'إنهاء حياتي', 'انتحار',
    'استسلام', 'لا معنى', 'أذية نفسي', 'قتل نفسي',
  ],
  responsePatterns: [
    // تحيات
    {
      keywords: ['مرحبا', 'أهلا', 'السلام عليكم', 'صباح الخير', 'مساء الخير', 'هاي', 'هلا'],
      responses: [
        'مرحباً! 😊 سعيد برؤيتك هنا. كيف حالك؟',
        'أهلاً! 👋 سعيد بسماعك. كيف الأمور؟',
        'مرحباً! رائع أنك تأخذ وقتاً للتأمل. كيف كان يومك؟',
        'أهلاً وسهلاً! 😊 سعيد برؤيتك. كيف تشعر اليوم؟',
        'هلا! 🌟 أنا هنا من أجلك. كيف حالك؟',
      ],
      reflectionQuestions: [],
    },
    // الحزن
    {
      keywords: ['حزين', 'مكتئب', 'تعيس', 'أبكي', 'فارغ', 'يائس', 'كئيب', 'سيء'],
      responses: [
        'يبدو أنك تمر بوقت صعب. لا بأس أن تشعر بالحزن. 💙',
        'أسمعك. الحزن ثقيل، لكن لا يجب أن تحمله وحدك.',
        'يتطلب شجاعة أن تشارك أنك تشعر بالحزن. شكراً لثقتك بي.',
        'بعض الأيام صعبة فقط. لا بأس ألا تكون بخير.',
        'أتمنى لو أستطيع أن أعطيك حضناً الآن. 💙',
      ],
      reflectionQuestions: [
        'ما الذي تعتقد أنه أثار هذا الشعور؟',
        'ما الذي يريحك عادة عندما تشعر هكذا؟',
        'هل يعرف أحد كيف تشعر حقاً؟',
      ],
    },
    // القلق
    {
      keywords: ['قلق', 'خائف', 'متوتر', 'هلع', 'عصبي', 'ضغط', 'قلقان', 'خايف'],
      responses: [
        'القلق مزعج جداً. لكن تذكر - جسمك يحاول حمايتك.',
        'تنفس معي. شهيق... 1، 2، 3، 4... زفير... 1، 2، 3، 4... أنت آمن الآن.',
        'أعرف أن القلق قد يكون ساحقاً. غالباً ما يبالغ في الخطر.',
        'أنت شجاع لمشاركة هذا. القلق من أصعب المشاعر.',
        'لقد نجوت من 100% من أسوأ أيامك. هذا اليوم أيضاً.',
      ],
      reflectionQuestions: [
        'أين تشعر بالقلق في جسمك الآن؟',
        'ما الذي ساعدك مع القلق من قبل؟',
        'ما الذي تحتاجه لتشعر بأمان أكثر؟',
      ],
    },
    // الضغط
    {
      keywords: ['ضغط', 'مرهق', 'متعب', 'منهك', 'إرهاق', 'كثير', 'ضغوط', 'تعبان'],
      responses: [
        'يبدو أنك تحمل الكثير الآن. لا عجب أنك متعب.',
        'الضغط المستمر يستنزف الجسم والعقل. تستحق الراحة.',
        'لا تحتاج أن تصلح كل شيء اليوم. ما الأهم الآن؟',
        'جسمك ينادي للراحة. هل تسمعه؟',
        'الإرهاق أمر خطير. الحاجة للراحة ليست كسلاً - إنها ضرورة.',
      ],
      reflectionQuestions: [
        'ما الذي يمكنك أن تقول لا له اليوم؟',
        'متى آخر مرة أخذت استراحة حقيقية؟',
        'من يمكنه مساعدتك؟',
      ],
    },
    // الغضب
    {
      keywords: ['غاضب', 'زعلان', 'محبط', 'غضبان', 'متضايق', 'أكره', 'عصبان'],
      responses: [
        'الغضب شعور مهم. يخبرك أن شيئاً خاطئ أو غير عادل.',
        'يبدو أن شيئاً أصابك في الصميم. هذا مفهوم.',
        'من حقك أن تغضب. الشعور صحيح، حتى لو كان مزعجاً.',
        'الغضب غالباً يحمي شيئاً هشاً في الداخل.',
      ],
      reflectionQuestions: [
        'ما الذي أثار هذا الغضب؟',
        'هل تم تجاوز حد ما؟',
        'ما الذي تحتاجه لتشعر بتحسن؟',
      ],
    },
    // الوحدة
    {
      keywords: ['وحيد', 'وحدي', 'معزول', 'لا أصدقاء', 'مستبعد', 'متروك', 'لا أحد يهتم'],
      responses: [
        'الوحدة مؤلمة جداً. تستحق أن تشعر بالانتماء والقرب. 💙',
        'أنا هنا من أجلك، حتى لو كان رقمياً. لست وحيداً تماماً.',
        'يتطلب شجاعة الاعتراف بالشعور بالوحدة.',
        'الوحدة لا تقول شيئاً عنك - فقط أنك إنسان.',
      ],
      reflectionQuestions: [
        'متى شعرت آخر مرة أن أحداً يراك حقاً؟',
        'هل هناك شخص يمكنك التواصل معه؟',
      ],
    },
    // الصداقة
    {
      keywords: ['صديق', 'أصدقاء', 'صداقة', 'صديقة', 'أفضل صديق', 'رفيق', 'اجتماعي'],
      responses: [
        'الصداقة مهمة جداً! 💙 الأصدقاء الجيدون يثرون الحياة بطرق كثيرة.',
        'جميل أنك تفكر في الصداقة. الروابط القوية مع الآخرين ثمينة جداً.',
        'الأصدقاء يعنون الكثير، أليس كذلك؟ الأشخاص الذين يروننا حقاً.',
        'الصداقة كالحديقة - تحتاج رعاية ووقت لتزدهر. 🌱',
      ],
      reflectionQuestions: [
        'من هم أهم الأصدقاء في حياتك؟',
        'ما الذي تقدره أكثر في الصداقة؟',
        'هل هناك شخص تود التعرف عليه أكثر؟',
      ],
    },
    // العائلة
    {
      keywords: ['عائلة', 'أهل', 'أم', 'أب', 'ماما', 'بابا', 'أخ', 'أخت', 'أطفال'],
      responses: [
        'العائلة موضوع مهم. 💙 علاقات العائلة يمكن أن تكون مُثرية وصعبة في نفس الوقت.',
        'يبدو أن العائلة تعني لك الكثير. هذه الروابط غالباً الأقوى.',
        'علاقات العائلة معقدة ومهمة. جيد أنك تفكر فيها.',
      ],
      reflectionQuestions: [
        'كيف علاقتك بعائلتك؟',
        'ماذا تعني لك عائلتك؟',
        'بمن في العائلة تشعر بأنك الأقرب؟',
      ],
    },
    // النوم
    {
      keywords: ['نوم', 'أنام', 'تعبان', 'مرهق', 'أرق', 'كابوس', 'راحة', 'ليل', 'صاحي'],
      responses: [
        'النوم مهم جداً لشعورنا. 🌙 هل تواجه صعوبة في النوم؟',
        'التعب يؤثر على كل شيء - المزاج، الطاقة، القدرة على التعامل. كيف نومك مؤخراً؟',
        'النوم الجيد من أهم الأشياء للصحة النفسية.',
      ],
      reflectionQuestions: [
        'كيف كان نومك مؤخراً؟',
        'ما الذي تعتقد أنه يؤثر على نومك؟',
        'هل لديك روتين قبل النوم؟',
      ],
    },
    // تقدير الذات
    {
      keywords: ['ثقة بالنفس', 'غير واثق', 'لست جيداً بما فيه الكفاية', 'فاشل', 'غبي', 'قبيح', 'عار', 'محرج'],
      responses: [
        'تقدير الذات شيء يعاني منه الكثيرون. أنت أكثر قيمة مما قد تشعر الآن. 💙',
        'الأفكار التي لدينا عن أنفسنا ليست دائماً الحقيقة. أنت جيد كما أنت.',
        'الشك في النفس إنساني، لكن تذكر أن لديك نقاط قوة.',
      ],
      reflectionQuestions: [
        'من أين تأتي هذه الأفكار؟',
        'ماذا ستقول لصديق يفكر هكذا عن نفسه؟',
        'فيما أنت جيد فعلاً؟',
      ],
    },
    // الدافع
    {
      keywords: ['دافع', 'متحمس', 'غير متحمس', 'لا أريد', 'كسول', 'طاقة', 'تأجيل'],
      responses: [
        'الدافع يأتي ويذهب - هذا طبيعي تماماً. بعض الأيام أصعب من غيرها.',
        'فقدان الدافع ليس كسلاً. أحياناً الجسم والعقل يحتاجان استراحة.',
        'الخطوات الصغيرة أيضاً خطوات. لا تحتاج فعل كل شيء دفعة واحدة.',
      ],
      reflectionQuestions: [
        'ما الذي يعطيك عادة طاقة ودافعاً؟',
        'هل هناك شيء معين يستنزفك؟',
        'ما أصغر خطوة يمكنك اتخاذها الآن؟',
      ],
    },
    // المستقبل
    {
      keywords: ['مستقبل', 'أحلام', 'أهداف', 'خطط', 'أمل', 'رغبات', 'طموحات', 'يوماً ما'],
      responses: [
        'مثير التفكير في المستقبل! 🌟 الأحلام والأهداف تعطي الحياة اتجاهاً.',
        'الأمل والخطط للمستقبل مهمة جداً. بماذا تحلم؟',
        'المستقبل مليء بالإمكانيات. جميل أنك تفكر للأمام.',
      ],
      reflectionQuestions: [
        'بماذا تحلم أكثر للمستقبل؟',
        'ما هو أهم هدف لديك الآن؟',
        'كيف يبدو مستقبلك المثالي؟',
      ],
    },
    // الامتنان
    {
      keywords: ['ممتن', 'شاكر', 'محظوظ', 'مبارك', 'أقدر', 'حظ'],
      responses: [
        'الامتنان قوي جداً! 🙏 جميل أنك تلاحظ الأشياء الجيدة.',
        'الشكر يغير منظورنا. لماذا أنت ممتن؟',
        'جميل أنك ترى الإيجابي. الامتنان يثري الحياة.',
      ],
      reflectionQuestions: [
        'لماذا أنت أكثر امتناناً الآن؟',
        'من في حياتك تقدره أكثر؟',
        'كيف يمكنك إظهار الامتنان للآخرين؟',
      ],
    },
    // الغيرة
    {
      keywords: ['غيران', 'غيرة', 'حاسد', 'حسد', 'أقارن', 'عند غيري', 'غير عادل'],
      responses: [
        'الغيرة شعور يعرفه معظم الناس. تخبرنا شيئاً عن رغباتنا. 💙',
        'مقارنة نفسك بالآخرين طبيعي، لكن يمكن أن يكون متعباً. أنت على طريقك الخاص.',
        'الحسد قد يكون مزعجاً، لكنه قد يرينا أيضاً ما نحلم به.',
      ],
      reflectionQuestions: [
        'ما الذي تريده فعلاً، الذي يشير إليه هذا الشعور؟',
        'ما لديك قد يحسدك عليه الآخرون؟',
        'كيف يمكنك العمل نحو ما تريد دون مقارنة؟',
      ],
    },
    // الذنب
    {
      keywords: ['ذنب', 'مذنب', 'نادم', 'ندم', 'كان يجب', 'غلطتي', 'ضمير'],
      responses: [
        'الشعور بالذنب ثقيل. 💙 لكن تذكر - الجميع يخطئ.',
        'الندم يظهر أن لديك أخلاقاً جيدة. لكن لا تدعه يأكلك.',
        'هل حاولت مسامحة نفسك؟',
      ],
      reflectionQuestions: [
        'بماذا تشعر بالذنب؟',
        'هل ستحكم على صديق بنفس القسوة لنفس الشيء؟',
        'هل هناك شيء يمكنك فعله لتحسين الوضع؟',
      ],
    },
    // خيبة الأمل
    {
      keywords: ['مخيب', 'خيبة', 'توقعت', 'كنت آمل', 'حزين'],
      responses: [
        'خيبة الأمل من أصعب المشاعر. لا بأس أن تحزن على ما لم يحدث.',
        'عندما لا تتحقق التوقعات، يؤلم. خيبتك مفهومة تماماً. 💙',
        'صعب عندما الأمور لا تسير كما خططت. اسمح لنفسك أن تشعر بذلك.',
      ],
      reflectionQuestions: [
        'ما الذي كنت تأمله ولم يحدث؟',
        'كيف يمكنك معالجة هذه الخيبة؟',
        'هل يمكن أن يخرج شيء إيجابي من هذا الموقف؟',
      ],
    },
    // الملل
    {
      keywords: ['زهقان', 'ممل', 'ملل', 'لا شيء أفعله', 'قلق', 'ينقصني شيء'],
      responses: [
        'الملل قد يكون إشارة أنك تحتاج شيئاً جديداً أو ذا معنى.',
        'القلق والملل قد يكونان مزعجين، لكنهما قد يدفعاننا للتغيير.',
        'أحياناً العقل يحتاج فقط استراحة. أحياناً يبحث عن تحفيز. ما رأيك؟',
      ],
      reflectionQuestions: [
        'ماذا ستفعل لو استطعت فعل أي شيء الآن؟',
        'هل هناك شيء تريد تجربته لكنك أجلته؟',
        'ما الذي يعطيك عادة شعوراً بالمعنى والاندماج؟',
      ],
    },
    // التوتر
    {
      keywords: ['متوتر', 'قلق', 'خايف', 'قلقان من', 'متشنج', 'مضطرب'],
      responses: [
        'التوتر قبل شيء مهم طبيعي تماماً. يظهر أنك تهتم بالنتيجة. 💙',
        'الحماس قد يكون مزعجاً ومثيراً في نفس الوقت.',
        'جسمك يستعد لشيء مهم. هذه الطريقة الطبيعية لتحضيرك.',
      ],
      reflectionQuestions: [
        'مما أنت متوتر؟',
        'ما أسوأ شيء يمكن أن يحدث واقعياً؟',
        'كيف تعاملت مع مواقف مشابهة من قبل؟',
      ],
    },
    // الإرهاق
    {
      keywords: ['مرهق', 'كثير', 'لا أستطيع', 'غارق', 'فوضى', 'كثير مرة واحدة'],
      responses: [
        'الشعور بالإرهاق متعب. لا تحتاج التعامل مع كل شيء دفعة واحدة. 💙',
        'عندما يبدو كل شيء كثيراً، لا بأس أن تأخذ شيئاً واحداً في كل مرة.',
        'أحياناً نحتاج فقط أن نتوقف ونتنفس. ما الأهم الآن؟',
      ],
      reflectionQuestions: [
        'ما الشيء الواحد الذي يمكنك التركيز عليه الآن؟',
        'هل هناك شيء يمكنك تفويضه أو تأجيله؟',
        'من يمكنه مساعدتك في هذا؟',
      ],
    },
    // يوم جيد
    {
      keywords: ['جيد', 'ممتاز', 'سعيد', 'فرحان', 'رائع', 'حلو', 'تمام', 'كويس'],
      responses: [
        'سعيد بسماع ذلك! 🌟 ما الذي جعل يومك جيداً؟',
        'هذا يسعدني! ☀️ أخبرني المزيد!',
        'رائع! من المهم جداً ملاحظة الأيام الجيدة. 💛',
        'كم هذا جميل! ما الذي ساهم في هذا الشعور الجيد؟',
      ],
      reflectionQuestions: [
        'ما الذي أسعدك اليوم؟',
        'كيف يمكنك الحفاظ على هذا الشعور؟',
      ],
    },
    // يوم سيء
    {
      keywords: ['يوم سيء', 'يوم صعب', 'يوم سيئ', 'فظيع', 'مريع', 'سيء'],
      responses: [
        'آه، يؤسفني سماع ذلك. بعض الأيام صعبة فقط، وهذا طبيعي.',
        'يبدو يوماً صعباً حقاً. تستحق أن تُسمع.',
        'الأيام السيئة هي الأسوأ. أنا هنا إذا أردت التحدث عنها.',
      ],
      reflectionQuestions: [
        'هل كان هناك شيء محدد جعل اليوم سيئاً؟',
        'ما الذي سيساعدك الآن؟',
      ],
    },
    // شكر/وداع
    {
      keywords: ['شكراً', 'مع السلامة', 'باي', 'وداعاً', 'نراكم', 'تصبح على خير', 'الله معك'],
      responses: [
        'شكراً لمشاركتك معي اليوم! اعتنِ بنفسك. 💚',
        'كان من الجميل التحدث معك. عُد متى شئت! 🌿',
        'مع السلامة! تذكر أنني هنا عندما تحتاجني. 😊',
        'شكراً للدردشة! أتمنى لك يوماً/مساءً جميلاً. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'شكراً لمشاركة ذلك معي.',
    'أسمعك.',
    'يبدو أن لديك الكثير في ذهنك.',
    'أنا أستمع. خذ وقتك.',
  ],
  defaultQuestions: [
    'ما الأهم بالنسبة لك الآن؟',
    'كيف تشعر حقاً - بصدق؟',
    'ما الذي سيساعدك على الشعور بتحسن؟',
  ],
};

// ==================== POLSK (pl) ====================
const pl: ChatResponsesType = {
  crisisKeywords: [
    'nie chcę żyć', 'umrzeć', 'zakończyć życie', 'samobójstwo',
    'poddać się', 'bez sensu', 'skrzywdzić się', 'zabić się',
  ],
  responsePatterns: [
    // POZDROWIENIA
    {
      keywords: ['cześć', 'hej', 'witaj', 'dzień dobry', 'dobry wieczór', 'siema', 'hejka', 'hi'],
      responses: [
        'Cześć! 😊 Miło cię tu widzieć. Jak się masz?',
        'Hej! 👋 Miło cię słyszeć. Jak leci?',
        'Cześć! Super, że znajdujesz czas na refleksję. Jak minął ci dzień?',
        'Witaj! 😊 Dobrze cię widzieć. Jak się dziś czujesz?',
        'Hej! 🌟 Jestem tu dla ciebie. Jak się masz?',
      ],
      reflectionQuestions: [],
    },
    // SMUTEK
    {
      keywords: ['smutny', 'przygnębiony', 'depresja', 'nieszczęśliwy', 'płaczę', 'pusty', 'beznadziejny', 'źle'],
      responses: [
        'Wygląda na to, że przeżywasz trudny czas. To normalne czuć się smutnym. 💙',
        'Słyszę cię. Smutek jest ciężki, ale nie musisz go nieść sam(a).',
        'Trzeba odwagi, żeby przyznać, że jest ci źle. Dziękuję za zaufanie.',
        'Niektóre dni są po prostu trudne. To normalne nie być w porządku.',
        'Chciałbym móc cię teraz przytulić. 💙',
        'To, co czujesz, jest zrozumiałe. Smutek jest częścią bycia człowiekiem.',
      ],
      reflectionQuestions: [
        'Co twoim zdaniem wywołało to uczucie?',
        'Co zwykle cię pociesza, gdy tak się czujesz?',
        'Czy ktoś wie, jak naprawdę się czujesz?',
      ],
    },
    // LĘK
    {
      keywords: ['lęk', 'strach', 'boję się', 'panika', 'nerwowy', 'stres', 'niepokój', 'martwię się'],
      responses: [
        'Lęk jest bardzo nieprzyjemny. Ale pamiętaj - twoje ciało próbuje cię chronić.',
        'Oddychaj ze mną. Wdech... 1, 2, 3, 4... Wydech... 1, 2, 3, 4... Jesteś teraz bezpieczny(a).',
        'Wiem, że lęk może być przytłaczający. Często kłamie o tym, jak niebezpieczne są rzeczy.',
        'Jesteś odważny(a), że się tym dzielisz. Lęk jest jedną z najtrudniejszych emocji.',
        'Przeżyłeś(aś) 100% swoich najgorszych dni. Ten też przeżyjesz.',
      ],
      reflectionQuestions: [
        'Gdzie w ciele czujesz teraz lęk?',
        'Co ci wcześniej pomagało z lękiem?',
        'Czego potrzebujesz, żeby poczuć się bezpieczniej?',
      ],
    },
    // STRES
    {
      keywords: ['stres', 'zestresowany', 'przytłoczony', 'wyczerpany', 'wypalony', 'za dużo', 'presja', 'zmęczony'],
      responses: [
        'Wygląda na to, że dźwigasz teraz za dużo. Nic dziwnego, że jesteś zmęczony(a).',
        'Długotrwały stres wyniszcza ciało i umysł. Zasługujesz na odpoczynek.',
        'Nie musisz naprawiać wszystkiego dzisiaj. Co jest teraz najważniejsze?',
        'Twoje ciało woła o przerwę. Słyszysz je?',
        'Wypalenie to poważna sprawa. Potrzeba odpoczynku to nie lenistwo - to konieczność.',
      ],
      reflectionQuestions: [
        'Na co możesz dziś powiedzieć nie?',
        'Kiedy ostatnio zrobiłeś(aś) sobie prawdziwą przerwę?',
        'Kto może ci pomóc?',
      ],
    },
    // ZŁOŚĆ
    {
      keywords: ['zły', 'wściekły', 'sfrustrowany', 'wkurzony', 'zirytowany', 'nienawidzę', 'wnerw'],
      responses: [
        'Złość to ważna emocja. Mówi ci, że coś jest nie tak lub niesprawiedliwe.',
        'Wygląda na to, że coś naprawdę uderzyło w czuły punkt. To zrozumiałe.',
        'Masz prawo być zły(a). To uczucie jest uzasadnione, nawet jeśli jest nieprzyjemne.',
        'Złość często chroni coś wrażliwego wewnątrz.',
      ],
      reflectionQuestions: [
        'Co wywołało tę złość?',
        'Czy została przekroczona jakaś granica?',
        'Czego potrzebujesz, żeby poczuć się lepiej?',
      ],
    },
    // SAMOTNOŚĆ
    {
      keywords: ['samotny', 'sam', 'izolowany', 'bez przyjaciół', 'wykluczony', 'porzucony', 'nikt się nie przejmuje'],
      responses: [
        'Samotność jest bardzo bolesna. Zasługujesz na poczucie przynależności i bliskości. 💙',
        'Jestem tu dla ciebie, nawet jeśli cyfrowo. Nie jesteś zupełnie sam(a).',
        'Trzeba odwagi, żeby przyznać się do samotności.',
        'Samotność nie mówi nic o tym, kim jesteś - tylko że jesteś człowiekiem.',
      ],
      reflectionQuestions: [
        'Kiedy ostatnio czułeś(aś) się naprawdę widziany(a)?',
        'Czy jest ktoś, z kim mógłbyś(abyś) się skontaktować?',
      ],
    },
    // PRZYJAŹŃ
    {
      keywords: ['przyjaciel', 'przyjaciele', 'przyjaźń', 'kumpel', 'koleżanka', 'najlepszy przyjaciel', 'towarzyski'],
      responses: [
        'Przyjaźń jest tak ważna! 💙 Dobrzy przyjaciele wzbogacają życie na wiele sposobów.',
        'Dobrze, że myślisz o przyjaźni. Silne więzi z innymi są tak cenne.',
        'Przyjaciele wiele znaczą, prawda? Ludzie, którzy naprawdę nas widzą.',
        'Przyjaźń jest jak ogród - wymaga troski i czasu, żeby rozkwitnąć. 🌱',
      ],
      reflectionQuestions: [
        'Kim są najważniejsi przyjaciele w twoim życiu?',
        'Co cenisz najbardziej w przyjaźni?',
        'Czy jest ktoś, kogo chciałbyś(abyś) lepiej poznać?',
      ],
    },
    // RODZINA
    {
      keywords: ['rodzina', 'rodzice', 'mama', 'tata', 'rodzeństwo', 'brat', 'siostra', 'dzieci'],
      responses: [
        'Rodzina to ważny temat. 💙 Relacje rodzinne mogą być zarówno wzbogacające, jak i trudne.',
        'Wygląda na to, że rodzina wiele dla ciebie znaczy. Te więzi są często najsilniejsze.',
        'Relacje rodzinne są złożone i ważne. Dobrze, że nad nimi myślisz.',
      ],
      reflectionQuestions: [
        'Jaka jest twoja relacja z rodziną?',
        'Co oznacza dla ciebie rodzina?',
        'Z kim w rodzinie czujesz się najbliżej?',
      ],
    },
    // SEN
    {
      keywords: ['sen', 'spać', 'zmęczony', 'wyczerpany', 'bezsenność', 'koszmar', 'odpoczynek', 'noc'],
      responses: [
        'Sen jest tak ważny dla naszego samopoczucia. 🌙 Masz problemy ze snem?',
        'Zmęczenie wpływa na wszystko - nastrój, energię, zdolność radzenia sobie. Jak sypiasz ostatnio?',
        'Dobry sen to jedna z najważniejszych rzeczy dla zdrowia psychicznego.',
      ],
      reflectionQuestions: [
        'Jak sypiasz ostatnio?',
        'Co twoim zdaniem wpływa na twój sen?',
        'Czy masz jakieś rytuały przed snem?',
      ],
    },
    // SAMOOCENA
    {
      keywords: ['samoocena', 'niepewny', 'niewystarczający', 'bezwartościowy', 'porażka', 'głupi', 'brzydki', 'wstyd'],
      responses: [
        'Samoocena to coś, z czym wielu się zmaga. Jesteś wartościowszy(a) niż możesz teraz czuć. 💙',
        'Myśli, które mamy o sobie, nie zawsze są prawdą. Jesteś wystarczająco dobry(a) taki(a), jaki(a) jesteś.',
        'Wątpienie w siebie jest ludzkie, ale pamiętaj, że masz mocne strony.',
      ],
      reflectionQuestions: [
        'Skąd pochodzą te myśli?',
        'Co byś powiedział(a) przyjacielowi, który by tak o sobie myślał?',
        'W czym jesteś naprawdę dobry(a)?',
      ],
    },
    // MOTYWACJA
    {
      keywords: ['motywacja', 'zmotywowany', 'bez motywacji', 'nie chce mi się', 'leniwy', 'energia', 'odkładanie'],
      responses: [
        'Motywacja przychodzi i odchodzi - to całkowicie normalne. Niektóre dni są cięższe.',
        'Brak motywacji to nie lenistwo. Czasem ciało i umysł potrzebują przerwy.',
        'Małe kroki to też kroki. Nie musisz wszystkiego robić naraz.',
      ],
      reflectionQuestions: [
        'Co zwykle daje ci energię i motywację?',
        'Czy jest coś konkretnego, co cię wyczerpuje?',
        'Jaki najmniejszy krok mógłbyś(abyś) teraz zrobić?',
      ],
    },
    // PRZYSZŁOŚĆ
    {
      keywords: ['przyszłość', 'marzenia', 'cele', 'plany', 'nadzieja', 'życzenia', 'ambicje', 'kiedyś'],
      responses: [
        'Ekscytujące jest myśleć o przyszłości! 🌟 Marzenia i cele nadają życiu kierunek.',
        'Mieć nadzieję i plany na przyszłość jest tak ważne. O czym marzysz?',
        'Przyszłość jest pełna możliwości. Fajnie, że myślisz do przodu.',
      ],
      reflectionQuestions: [
        'O czym najbardziej marzysz na przyszłość?',
        'Jaki jest twój najważniejszy cel teraz?',
        'Jak wygląda twoja idealna przyszłość?',
      ],
    },
    // WDZIĘCZNOŚĆ
    {
      keywords: ['wdzięczny', 'wdzięczność', 'szczęściarz', 'błogosławiony', 'cenię', 'doceniam'],
      responses: [
        'Wdzięczność jest tak potężna! 🙏 Piękne, że zauważasz dobre rzeczy.',
        'Bycie wdzięcznym zmienia naszą perspektywę. Za co jesteś wdzięczny(a)?',
        'Pięknie, że widzisz pozytywne. Wdzięczność wzbogaca życie.',
      ],
      reflectionQuestions: [
        'Za co jesteś teraz najbardziej wdzięczny(a)?',
        'Kogo w swoim życiu cenisz najbardziej?',
        'Jak możesz okazać wdzięczność innym?',
      ],
    },
    // ZAZDROŚĆ
    {
      keywords: ['zazdrosny', 'zazdrość', 'zawiść', 'zazdroszczę', 'porównuję', 'inni mają', 'niesprawiedliwe'],
      responses: [
        'Zazdrość to uczucie, które zna większość ludzi. Mówi nam coś o naszych pragnieniach. 💙',
        'Porównywanie się z innymi jest naturalne, ale może być męczące. Jesteś na własnej drodze.',
        'Zawiść może być nieprzyjemna, ale może też pokazać, o czym marzymy.',
      ],
      reflectionQuestions: [
        'Czego tak naprawdę pragniesz, na co wskazuje to uczucie?',
        'Co masz, czego inni mogą ci zazdrościć?',
        'Jak możesz pracować nad tym, czego chcesz, bez porównywania się?',
      ],
    },
    // POCZUCIE WINY
    {
      keywords: ['wina', 'winny', 'żałuję', 'żal', 'powinienem', 'moja wina', 'sumienie'],
      responses: [
        'Poczucie winy może być bardzo ciężkie. 💙 Ale pamiętaj - wszyscy popełniamy błędy.',
        'Żal pokazuje, że masz dobrą moralność. Ale nie pozwól, żeby cię pożarł.',
        'Czy próbowałeś(aś) sobie wybaczyć?',
      ],
      reflectionQuestions: [
        'Za co czujesz się winny(a)?',
        'Czy osądziłbyś(abyś) przyjaciela równie surowo za to samo?',
        'Czy możesz coś zrobić, żeby poprawić sytuację?',
      ],
    },
    // ROZCZAROWANIE
    {
      keywords: ['rozczarowany', 'rozczarowanie', 'oczekiwałem', 'miałem nadzieję', 'zawód'],
      responses: [
        'Rozczarowanie to jedna z najtrudniejszych emocji. Można opłakiwać to, co się nie wydarzyło.',
        'Kiedy oczekiwania nie są spełnione, boli. Twoje rozczarowanie jest zrozumiałe. 💙',
        'Trudno, gdy rzeczy nie idą po planowi. Pozwól sobie to poczuć.',
      ],
      reflectionQuestions: [
        'Na co liczyłeś(aś), co się nie wydarzyło?',
        'Jak możesz przetworzyć to rozczarowanie?',
        'Czy z tej sytuacji może wyniknąć coś pozytywnego?',
      ],
    },
    // NUDA
    {
      keywords: ['nudzę się', 'nudny', 'nuda', 'nic do roboty', 'niespokojny', 'brakuje czegoś'],
      responses: [
        'Nuda może być sygnałem, że potrzebujesz czegoś nowego lub znaczącego.',
        'Niepokój i nuda mogą być nieprzyjemne, ale mogą też pchać nas do zmian.',
        'Czasem mózg po prostu potrzebuje przerwy. Czasem szuka stymulacji. Co myślisz?',
      ],
      reflectionQuestions: [
        'Co byś robił(a), gdybyś mógł(a) teraz robić cokolwiek?',
        'Czy jest coś, co chcesz spróbować, ale odkładasz?',
        'Co zwykle daje ci poczucie sensu i zaangażowania?',
      ],
    },
    // NERWOWOŚĆ
    {
      keywords: ['nerwowy', 'podekscytowany', 'boję się', 'martwię się o', 'napięty', 'niespokojny', 'motylki'],
      responses: [
        'Nerwowość przed czymś ważnym jest całkowicie normalna. Pokazuje, że zależy ci na wyniku. 💙',
        'Bycie podekscytowanym może być zarówno nieprzyjemne, jak i ekscytujące.',
        'Twoje ciało przygotowuje się na coś ważnego. To naturalny sposób przygotowania.',
      ],
      reflectionQuestions: [
        'Czym jesteś zdenerwowany(a)?',
        'Co najgorszego może się realistycznie wydarzyć?',
        'Jak radziłeś(aś) sobie z podobnymi sytuacjami wcześniej?',
      ],
    },
    // PRZYTŁOCZENIE
    {
      keywords: ['przytłoczony', 'za dużo', 'nie dam rady', 'tonę', 'chaos', 'dużo naraz'],
      responses: [
        'Bycie przytłoczonym jest wyczerpujące. Nie musisz wszystkim zajmować się naraz. 💙',
        'Kiedy wszystko wydaje się za dużo, można robić jedną rzecz naraz.',
        'Czasem po prostu trzeba się zatrzymać i oddychać. Co jest teraz najważniejsze?',
      ],
      reflectionQuestions: [
        'Na czym możesz się teraz skupić?',
        'Czy jest coś, co możesz oddelegować lub odłożyć?',
        'Kto może ci w tym pomóc?',
      ],
    },
    // DOBRY DZIEŃ
    {
      keywords: ['dobrze', 'super', 'szczęśliwy', 'zadowolony', 'fantastycznie', 'świetnie', 'wspaniale', 'fajnie'],
      responses: [
        'Miło to słyszeć! 🌟 Co sprawiło, że twój dzień był dobry?',
        'To mnie cieszy! ☀️ Opowiedz więcej!',
        'Fantastycznie! Tak ważne jest zauważać dobre dni. 💛',
        'Jak wspaniale! Co przyczyniło się do tego dobrego samopoczucia?',
      ],
      reflectionQuestions: [
        'Co sprawiło ci dziś radość?',
        'Jak możesz pielęgnować to uczucie?',
      ],
    },
    // ZŁY DZIEŃ
    {
      keywords: ['zły dzień', 'ciężki dzień', 'trudny dzień', 'okropnie', 'fatalnie', 'kiepsko', 'beznadziejnie'],
      responses: [
        'Och, przykro mi to słyszeć. Niektóre dni są po prostu trudne i to normalne.',
        'To brzmi jak naprawdę ciężki dzień. Zasługujesz na to, żeby być wysłuchanym(ą).',
        'Złe dni są najgorsze. Jestem tu, jeśli chcesz o tym porozmawiać.',
      ],
      reflectionQuestions: [
        'Czy było coś konkretnego, co zepsuło ci dzień?',
        'Co by ci teraz pomogło?',
      ],
    },
    // PODZIĘKOWANIA/POŻEGNANIE
    {
      keywords: ['dziękuję', 'dzięki', 'do widzenia', 'na razie', 'pa', 'dobranoc', 'cześć'],
      responses: [
        'Dziękuję za dzisiejszą rozmowę! Dbaj o siebie. 💚',
        'Miło było z tobą porozmawiać. Wracaj kiedy chcesz! 🌿',
        'Do widzenia! Pamiętaj, że jestem tu, gdy mnie potrzebujesz. 😊',
        'Dzięki za rozmowę! Życzę ci miłego dnia/wieczoru. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Dziękuję, że się tym dzielisz.',
    'Słyszę cię.',
    'Wygląda na to, że masz dużo w głowie.',
    'Słucham. Nie spiesz się.',
  ],
  defaultQuestions: [
    'Co jest dla ciebie teraz najważniejsze?',
    'Jak naprawdę się czujesz - szczerze?',
    'Co pomogłoby ci poczuć się lepiej?',
  ],
};

// ==================== ITALIENSK (it) ====================
const it: ChatResponsesType = {
  crisisKeywords: [
    'non voglio vivere', 'morire', 'finire la mia vita', 'suicidio',
    'arrendermi', 'senza senso', 'farmi del male', 'uccidermi',
  ],
  responsePatterns: [
    // SALUTI
    {
      keywords: ['ciao', 'salve', 'buongiorno', 'buonasera', 'hey', 'ehi', 'buon giorno'],
      responses: [
        'Ciao! 😊 Che bello vederti qui. Come stai?',
        'Ciao! 👋 Che piacere sentirti. Come va?',
        'Ciao! Bello che ti prendi del tempo per riflettere. Com\'è stata la tua giornata?',
        'Salve! 😊 Piacere vederti. Come ti senti oggi?',
        'Ehi! 🌟 Sono qui per te. Come stai?',
      ],
      reflectionQuestions: [],
    },
    // TRISTEZZA
    {
      keywords: ['triste', 'depresso', 'infelice', 'piango', 'vuoto', 'senza speranza', 'giù', 'male'],
      responses: [
        'Sembra che tu stia attraversando un momento difficile. Va bene sentirsi tristi. 💙',
        'Ti ascolto. La tristezza è pesante da portare, ma non devi portarla da solo/a.',
        'Ci vuole coraggio per condividere che ti senti giù. Grazie per la fiducia.',
        'Alcuni giorni sono semplicemente difficili. Va bene non stare bene.',
        'Vorrei poterti abbracciare adesso. 💙',
        'Quello che senti è completamente comprensibile. La tristezza fa parte dell\'essere umano.',
      ],
      reflectionQuestions: [
        'Cosa pensi abbia scatenato questo sentimento?',
        'Cosa ti consola di solito quando ti senti così?',
        'Qualcuno sa come ti senti veramente?',
      ],
    },
    // ANSIA
    {
      keywords: ['ansia', 'ansioso', 'paura', 'preoccupato', 'panico', 'nervoso', 'stressato', 'agitato'],
      responses: [
        'L\'ansia è così scomoda. Ma ricorda - il tuo corpo sta cercando di proteggerti.',
        'Respira con me. Inspira... 1, 2, 3, 4... Espira... 1, 2, 3, 4... Sei al sicuro adesso.',
        'So che l\'ansia può sembrare schiacciante. Spesso mente sulla pericolosità delle cose.',
        'Sei coraggioso/a a condividere questo. L\'ansia è una delle emozioni più difficili.',
        'Hai superato il 100% dei tuoi giorni peggiori. Anche questo.',
      ],
      reflectionQuestions: [
        'Dove senti l\'ansia nel tuo corpo adesso?',
        'Cosa ti ha aiutato con l\'ansia in passato?',
        'Di cosa hai bisogno per sentirti più al sicuro?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stressato', 'sopraffatto', 'esausto', 'burnout', 'troppo', 'pressione', 'stanco'],
      responses: [
        'Sembra che tu stia portando troppo in questo momento. Non c\'è da stupirsi che sei stanco/a.',
        'Lo stress prolungato consuma corpo e mente. Meriti riposo.',
        'Non devi sistemare tutto oggi. Qual è la cosa più importante adesso?',
        'Il tuo corpo chiede una pausa. Lo senti?',
        'Il burnout è serio. Aver bisogno di riposo non è pigrizia - è necessità.',
      ],
      reflectionQuestions: [
        'A cosa puoi dire no oggi?',
        'Quando è stata l\'ultima volta che hai fatto una vera pausa?',
        'Chi può aiutarti?',
      ],
    },
    // RABBIA
    {
      keywords: ['arrabbiato', 'furioso', 'frustrato', 'irritato', 'incazzato', 'odio', 'rabbia'],
      responses: [
        'La rabbia è un\'emozione importante. Ti dice che qualcosa è sbagliato o ingiusto.',
        'Sembra che qualcosa ti abbia toccato un nervo. È comprensibile.',
        'Hai il diritto di essere arrabbiato/a. Il sentimento è valido, anche se scomodo.',
        'La rabbia spesso protegge qualcosa di vulnerabile sotto.',
      ],
      reflectionQuestions: [
        'Cosa ha scatenato questa rabbia?',
        'È stato superato un limite?',
        'Di cosa hai bisogno per sentirti meglio?',
      ],
    },
    // SOLITUDINE
    {
      keywords: ['solo', 'solitudine', 'isolato', 'niente amici', 'escluso', 'abbandonato', 'nessuno'],
      responses: [
        'La solitudine è così dolorosa. Meriti di sentire appartenenza e vicinanza. 💙',
        'Sono qui per te, anche se digitalmente. Non sei completamente solo/a.',
        'Ci vuole coraggio per ammettere di sentirsi soli.',
        'La solitudine non dice nulla su chi sei - solo che sei umano/a.',
      ],
      reflectionQuestions: [
        'Quando ti sei sentito/a veramente visto/a da qualcuno l\'ultima volta?',
        'C\'è qualcuno che potresti contattare?',
      ],
    },
    // AMICIZIA
    {
      keywords: ['amico', 'amici', 'amicizia', 'amica', 'migliore amico', 'migliore amica', 'sociale'],
      responses: [
        'L\'amicizia è così importante! 💙 I buoni amici arricchiscono la vita in tanti modi.',
        'È bello che tu pensi all\'amicizia. I legami forti con gli altri sono così preziosi.',
        'Gli amici significano molto, vero? Quelle persone che ci vedono veramente.',
        'L\'amicizia è come un giardino - richiede cura e tempo per fiorire. 🌱',
      ],
      reflectionQuestions: [
        'Chi sono gli amici più importanti nella tua vita?',
        'Cosa apprezzi di più in un\'amicizia?',
        'C\'è qualcuno che vorresti conoscere meglio?',
      ],
    },
    // FAMIGLIA
    {
      keywords: ['famiglia', 'genitori', 'mamma', 'papà', 'fratello', 'sorella', 'figli', 'nonni'],
      responses: [
        'La famiglia è un argomento importante. 💙 Le relazioni familiari possono essere sia arricchenti che difficili.',
        'Sembra che la famiglia significhi molto per te. Questi legami sono spesso i più forti.',
        'Le relazioni familiari sono complesse e importanti. È bello che tu ci rifletta.',
      ],
      reflectionQuestions: [
        'Come è il tuo rapporto con la famiglia?',
        'Cosa significa la famiglia per te?',
        'Con chi in famiglia ti senti più vicino/a?',
      ],
    },
    // SONNO
    {
      keywords: ['sonno', 'dormire', 'stanco', 'esausto', 'insonnia', 'incubo', 'riposo', 'notte', 'sveglio'],
      responses: [
        'Il sonno è così importante per come ci sentiamo. 🌙 Hai difficoltà a dormire?',
        'La stanchezza influenza tutto - umore, energia, capacità di affrontare le cose. Come dormi ultimamente?',
        'Un buon sonno è una delle cose più importanti per la salute mentale.',
      ],
      reflectionQuestions: [
        'Come è stato il tuo sonno ultimamente?',
        'Cosa pensi influenzi il tuo sonno?',
        'Hai delle routine prima di dormire?',
      ],
    },
    // AUTOSTIMA
    {
      keywords: ['autostima', 'insicuro', 'non abbastanza', 'inutile', 'fallimento', 'stupido', 'brutto', 'vergogna'],
      responses: [
        'L\'autostima è qualcosa con cui molti lottano. Vali più di quanto potresti sentirti ora. 💙',
        'I pensieri che abbiamo su noi stessi non sono sempre la verità. Sei abbastanza così come sei.',
        'Dubitare di sé è umano, ma ricorda che hai dei punti di forza.',
      ],
      reflectionQuestions: [
        'Da dove vengono questi pensieri?',
        'Cosa diresti a un amico che pensasse questo di sé?',
        'In cosa sei veramente bravo/a?',
      ],
    },
    // MOTIVAZIONE
    {
      keywords: ['motivazione', 'motivato', 'demotivato', 'non ho voglia', 'pigro', 'energia', 'procrastinare'],
      responses: [
        'La motivazione va e viene - è completamente normale. Alcuni giorni sono più difficili.',
        'Mancanza di motivazione non è pigrizia. A volte corpo e mente hanno bisogno di una pausa.',
        'Piccoli passi sono comunque passi. Non devi fare tutto insieme.',
      ],
      reflectionQuestions: [
        'Cosa ti dà di solito energia e motivazione?',
        'C\'è qualcosa di specifico che ti svuota?',
        'Qual è il più piccolo passo che potresti fare ora?',
      ],
    },
    // FUTURO
    {
      keywords: ['futuro', 'sogni', 'obiettivi', 'piani', 'speranza', 'desideri', 'ambizioni', 'un giorno'],
      responses: [
        'È emozionante pensare al futuro! 🌟 Sogni e obiettivi danno direzione alla vita.',
        'Avere speranza e piani per il futuro è così importante. Cosa sogni?',
        'Il futuro è pieno di possibilità. È bello che tu pensi avanti.',
      ],
      reflectionQuestions: [
        'Cosa sogni di più per il futuro?',
        'Qual è il tuo obiettivo più importante ora?',
        'Come appare il tuo futuro ideale?',
      ],
    },
    // GRATITUDINE
    {
      keywords: ['grato', 'gratitudine', 'fortunato', 'benedetto', 'apprezzo', 'riconoscente'],
      responses: [
        'La gratitudine è così potente! 🙏 È bello che noti le cose buone.',
        'Essere grati cambia la nostra prospettiva. Per cosa sei grato/a?',
        'È bellissimo che tu veda il positivo. La gratitudine arricchisce la vita.',
      ],
      reflectionQuestions: [
        'Per cosa sei più grato/a adesso?',
        'Chi nella tua vita apprezzi di più?',
        'Come puoi mostrare gratitudine agli altri?',
      ],
    },
    // GELOSIA
    {
      keywords: ['geloso', 'gelosia', 'invidioso', 'invidia', 'confronto', 'altri hanno', 'ingiusto'],
      responses: [
        'La gelosia è un sentimento che la maggior parte conosce. Ci dice qualcosa sui nostri desideri. 💙',
        'Confrontarsi con gli altri è naturale, ma può essere stancante. Sei sul tuo percorso.',
        'L\'invidia può essere scomoda, ma può anche mostrarci cosa sogniamo.',
      ],
      reflectionQuestions: [
        'Cosa desideri veramente, verso cosa punta questo sentimento?',
        'Cosa hai tu che altri potrebbero invidiare?',
        'Come puoi lavorare verso quello che vuoi senza confrontarti?',
      ],
    },
    // COLPA
    {
      keywords: ['colpa', 'colpevole', 'rimpiango', 'rimpianto', 'avrei dovuto', 'colpa mia', 'coscienza'],
      responses: [
        'Il senso di colpa può essere molto pesante. 💙 Ma ricorda - tutti facciamo errori.',
        'Il rimpianto mostra che hai una buona morale. Ma non lasciare che ti consumi.',
        'Hai provato a perdonare te stesso/a?',
      ],
      reflectionQuestions: [
        'Per cosa ti senti in colpa?',
        'Giudicheresti un amico così duramente per la stessa cosa?',
        'C\'è qualcosa che puoi fare per migliorare la situazione?',
      ],
    },
    // DELUSIONE
    {
      keywords: ['deluso', 'delusione', 'aspettavo', 'speravo', 'amareggiato'],
      responses: [
        'La delusione è una delle emozioni più difficili. Va bene piangere per ciò che non è stato.',
        'Quando le aspettative non vengono soddisfatte, fa male. La tua delusione è comprensibile. 💙',
        'È difficile quando le cose non vanno come previsto. Permettiti di sentirlo.',
      ],
      reflectionQuestions: [
        'Cosa speravi che non è successo?',
        'Come puoi elaborare questa delusione?',
        'Può uscire qualcosa di positivo da questa situazione?',
      ],
    },
    // NOIA
    {
      keywords: ['annoiato', 'noioso', 'noia', 'niente da fare', 'irrequieto', 'manca qualcosa'],
      responses: [
        'La noia può essere un segnale che hai bisogno di qualcosa di nuovo o significativo.',
        'Irrequietezza e noia possono essere scomode, ma possono anche spingerci verso il cambiamento.',
        'A volte il cervello ha solo bisogno di una pausa. A volte cerca stimolazione. Cosa pensi?',
      ],
      reflectionQuestions: [
        'Cosa faresti se potessi fare qualsiasi cosa ora?',
        'C\'è qualcosa che vuoi provare ma hai rimandato?',
        'Cosa ti dà di solito un senso di significato e coinvolgimento?',
      ],
    },
    // NERVOSISMO
    {
      keywords: ['nervoso', 'emozionato', 'temo', 'preoccupato per', 'teso', 'agitato', 'farfalle'],
      responses: [
        'Il nervosismo prima di qualcosa di importante è del tutto normale. Mostra che ti importa del risultato. 💙',
        'Essere emozionati può essere sia scomodo che eccitante.',
        'Il tuo corpo si sta preparando per qualcosa di importante. È il modo naturale di prepararti.',
      ],
      reflectionQuestions: [
        'Per cosa sei nervoso/a?',
        'Qual è la cosa peggiore che potrebbe succedere, realisticamente?',
        'Come hai gestito situazioni simili prima?',
      ],
    },
    // SOPRAFFAZIONE
    {
      keywords: ['sopraffatto', 'troppo', 'non ce la faccio', 'affogo', 'caos', 'molto insieme'],
      responses: [
        'Sentirsi sopraffatti è estenuante. Non devi gestire tutto insieme. 💙',
        'Quando tutto sembra troppo, va bene fare una cosa alla volta.',
        'A volte dobbiamo semplicemente fermarci e respirare. Cosa è più importante adesso?',
      ],
      reflectionQuestions: [
        'Su cosa puoi concentrarti adesso?',
        'C\'è qualcosa che puoi delegare o rimandare?',
        'Chi può aiutarti con questo?',
      ],
    },
    // BUONA GIORNATA
    {
      keywords: ['bene', 'benissimo', 'felice', 'contento', 'fantastico', 'ottimo', 'alla grande', 'super'],
      responses: [
        'Che bello sentirlo! 🌟 Cosa ha reso bella la tua giornata?',
        'Mi fa piacere! ☀️ Raccontami di più!',
        'Fantastico! È così importante notare i giorni belli. 💛',
        'Che meraviglia! Cosa ha contribuito a questa bella sensazione?',
      ],
      reflectionQuestions: [
        'Cosa ti ha reso felice oggi?',
        'Come puoi coltivare questa sensazione?',
      ],
    },
    // BRUTTA GIORNATA
    {
      keywords: ['brutta giornata', 'giornata difficile', 'giornata dura', 'terribile', 'orribile', 'malissimo'],
      responses: [
        'Oh, mi dispiace sentirlo. Alcuni giorni sono semplicemente difficili, e va bene.',
        'Sembra una giornata davvero dura. Meriti di essere ascoltato/a.',
        'Le brutte giornate sono le peggiori. Sono qui se vuoi parlarne.',
      ],
      reflectionQuestions: [
        'C\'è stato qualcosa di specifico che ha rovinato la giornata?',
        'Cosa ti aiuterebbe adesso?',
      ],
    },
    // GRAZIE/ARRIVEDERCI
    {
      keywords: ['grazie', 'arrivederci', 'ciao', 'a presto', 'buonanotte', 'ci vediamo', 'bye'],
      responses: [
        'Grazie per aver condiviso con me oggi! Prenditi cura di te. 💚',
        'È stato bello parlare con te. Torna quando vuoi! 🌿',
        'Arrivederci! Ricorda che sono qui quando hai bisogno. 😊',
        'Grazie per la chiacchierata! Spero che tu abbia una bella giornata/serata. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Grazie per condividere questo con me.',
    'Ti ascolto.',
    'Sembra che tu abbia molto per la testa.',
    'Sto ascoltando. Prenditi il tuo tempo.',
  ],
  defaultQuestions: [
    'Cos\'è più importante per te adesso?',
    'Come ti senti davvero - onestamente?',
    'Cosa ti aiuterebbe a sentirti meglio?',
  ],
};

// ==================== FINSK (fi) ====================
const fi: ChatResponsesType = {
  crisisKeywords: [
    'en halua elää', 'kuolla', 'lopettaa elämäni', 'itsemurha',
    'luovuttaa', 'ei mitään järkeä', 'satuttaa itseäni', 'tappaa itseni',
  ],
  responsePatterns: [
    // TERVEHDYKSET
    {
      keywords: ['hei', 'moi', 'terve', 'huomenta', 'iltaa', 'moikka', 'heippa', 'hi', 'hey'],
      responses: [
        'Hei! 😊 Kiva nähdä sinut täällä. Mitä kuuluu?',
        'Moi! 👋 Kiva kuulla sinusta. Miten menee?',
        'Hei! Hienoa, että otat aikaa pohtimiseen. Millainen päivä on ollut?',
        'Terve! 😊 Kiva nähdä. Miltä tänään tuntuu?',
        'Moikka! 🌟 Olen täällä sinua varten. Mitä kuuluu?',
      ],
      reflectionQuestions: [],
    },
    // SURU
    {
      keywords: ['surullinen', 'masentunut', 'onneton', 'itken', 'tyhjä', 'toivoton', 'alakuloinen', 'paha olo'],
      responses: [
        'Kuulostaa siltä, että sinulla on vaikeaa. On ihan ok tuntea surua. 💙',
        'Kuulen sinut. Suru on raskas kantaa, mutta sinun ei tarvitse kantaa sitä yksin.',
        'Vaatii rohkeutta kertoa, että vointi on huono. Kiitos luottamuksesta.',
        'Jotkut päivät ovat vain raskaita. On ok olla ei-ok.',
        'Kunpa voisin halata sinua nyt. 💙',
        'Se mitä tunnet on täysin ymmärrettävää. Suru kuuluu ihmisyyteen.',
      ],
      reflectionQuestions: [
        'Mikä luulet laukaisi tämän tunteen?',
        'Mikä yleensä lohduttaa sinua kun tunnet näin?',
        'Tietääkö kukaan miltä sinusta oikeasti tuntuu?',
      ],
    },
    // AHDISTUS
    {
      keywords: ['ahdistus', 'ahdistunut', 'pelko', 'huolestunut', 'paniikki', 'hermostunut', 'stressaantunut', 'huoli'],
      responses: [
        'Ahdistus on niin epämiellyttävää. Mutta muista - kehosi yrittää suojella sinua.',
        'Hengitä kanssani. Sisään... 1, 2, 3, 4... Ulos... 1, 2, 3, 4... Olet turvassa nyt.',
        'Tiedän, että ahdistus voi tuntua musertavalta. Se usein valehtelee vaaroista.',
        'Olet rohkea kun jaat tämän. Ahdistus on yksi vaikeimmista tunteista.',
        'Olet selvinnyt 100% pahimmista päivistäsi. Tästäkin selviät.',
      ],
      reflectionQuestions: [
        'Missä kehossasi tunnet ahdistuksen nyt?',
        'Mikä on auttanut sinua ahdistukseen aiemmin?',
        'Mitä tarvitset tunteaksesi olosi turvallisemmaksi?',
      ],
    },
    // STRESSI
    {
      keywords: ['stressi', 'stressaantunut', 'ylikuormittunut', 'uupunut', 'loppuunpalanut', 'liikaa', 'paine', 'väsynyt'],
      responses: [
        'Kuulostaa siltä, että kannat liikaa juuri nyt. Ei ihme, että olet väsynyt.',
        'Pitkittynyt stressi kuluttaa kehoa ja mieltä. Ansaitset lepoa.',
        'Sinun ei tarvitse korjata kaikkea tänään. Mikä on tärkeintä juuri nyt?',
        'Kehosi huutaa taukoa. Kuuletko sen?',
        'Uupuminen on vakava asia. Levon tarve ei ole laiskuutta - se on välttämättömyys.',
      ],
      reflectionQuestions: [
        'Mille voit sanoa ei tänään?',
        'Milloin viimeksi pidit kunnon tauon?',
        'Kuka voi auttaa sinua?',
      ],
    },
    // VIHA
    {
      keywords: ['vihainen', 'ärtynyt', 'turhautunut', 'raivoissaan', 'suuttunut', 'vihaan', 'ärsyttää'],
      responses: [
        'Viha on tärkeä tunne. Se kertoo, että jokin on väärin tai epäreilua.',
        'Kuulostaa siltä, että jokin osui arkaan paikkaan. Se on ymmärrettävää.',
        'Sinulla on oikeus olla vihainen. Tunne on oikeutettu, vaikka se on epämiellyttävä.',
        'Viha usein suojaa jotain haavoittuvaa pinnan alla.',
      ],
      reflectionQuestions: [
        'Mikä laukaisi tämän vihan?',
        'Onko jokin raja ylitetty?',
        'Mitä tarvitset voidaksesi paremmin?',
      ],
    },
    // YKSINÄISYYS
    {
      keywords: ['yksinäinen', 'yksin', 'eristynyt', 'ei ystäviä', 'ulkopuolinen', 'hylätty', 'kukaan ei välitä'],
      responses: [
        'Yksinäisyys on niin kivuliasta. Ansaitset tuntea kuuluvuutta ja läheisyyttä. 💙',
        'Olen täällä sinua varten, vaikka digitaalisesti. Et ole täysin yksin.',
        'Vaatii rohkeutta myöntää, että tuntee itsensä yksinäiseksi.',
        'Yksinäisyys ei kerro mitään siitä kuka olet - vain että olet ihminen.',
      ],
      reflectionQuestions: [
        'Milloin viimeksi tunsit, että joku todella näkee sinut?',
        'Onko jotakuta, johon voisit ottaa yhteyttä?',
      ],
    },
    // YSTÄVYYS
    {
      keywords: ['ystävä', 'ystävät', 'ystävyys', 'kaveri', 'kaverit', 'paras ystävä', 'sosiaalinen'],
      responses: [
        'Ystävyys on niin tärkeää! 💙 Hyvät ystävät rikastuttavat elämää monin tavoin.',
        'Hienoa, että ajattelet ystävyyttä. Vahvat siteet muihin ovat niin arvokkaita.',
        'Ystävät merkitsevät paljon, eikö? Ne ihmiset, jotka todella näkevät meidät.',
        'Ystävyys on kuin puutarha - se vaatii hoitoa ja aikaa kukoistaakseen. 🌱',
      ],
      reflectionQuestions: [
        'Ketkä ovat tärkeimmät ystävät elämässäsi?',
        'Mitä arvostat eniten ystävyydessä?',
        'Onko joku, jonka haluaisit tuntea paremmin?',
      ],
    },
    // PERHE
    {
      keywords: ['perhe', 'vanhemmat', 'äiti', 'isä', 'sisarukset', 'veli', 'sisko', 'lapset'],
      responses: [
        'Perhe on tärkeä aihe. 💙 Perhesuhteet voivat olla sekä rikastuttavia että haastavia.',
        'Kuulostaa siltä, että perhe merkitsee sinulle paljon. Nämä siteet ovat usein vahvimmat.',
        'Perhesuhteet ovat monimutkaisia ja tärkeitä. Hyvä, että pohdit niitä.',
      ],
      reflectionQuestions: [
        'Millainen suhteesi perheeseen on?',
        'Mitä perhe merkitsee sinulle?',
        'Ketä perheessä tunnet läheisimmäksi?',
      ],
    },
    // UNI
    {
      keywords: ['uni', 'nukkua', 'väsynyt', 'uupunut', 'unettomuus', 'painajainen', 'lepo', 'yö', 'hereillä'],
      responses: [
        'Uni on niin tärkeää hyvinvoinnillemme. 🌙 Onko sinulla vaikeuksia nukkua?',
        'Väsymys vaikuttaa kaikkeen - mielialaan, energiaan, kykyyn selviytyä. Miten nukut nykyään?',
        'Hyvä uni on yksi tärkeimmistä asioista mielenterveydelle.',
      ],
      reflectionQuestions: [
        'Miten olet nukkunut viime aikoina?',
        'Mikä mielestäsi vaikuttaa uneesi?',
        'Onko sinulla rutiineja ennen nukkumaanmenoa?',
      ],
    },
    // ITSETUNTO
    {
      keywords: ['itsetunto', 'epävarma', 'en ole tarpeeksi hyvä', 'arvoton', 'epäonnistuja', 'tyhmä', 'ruma', 'häpeä'],
      responses: [
        'Itsetunto on asia, jonka kanssa monet kamppailevat. Olet arvokkaampi kuin ehkä tunnet nyt. 💙',
        'Ajatukset, joita meillä on itsestämme, eivät aina ole totuus. Olet tarpeeksi hyvä juuri sellaisena.',
        'Itsensä epäileminen on inhimillistä, mutta muista, että sinulla on vahvuuksia.',
      ],
      reflectionQuestions: [
        'Mistä nämä ajatukset tulevat?',
        'Mitä sanoisit ystävälle, joka ajattelisi näin itsestään?',
        'Missä olet oikeasti hyvä?',
      ],
    },
    // MOTIVAATIO
    {
      keywords: ['motivaatio', 'motivoitunut', 'ei motivaatiota', 'ei huvita', 'laiska', 'energia', 'lykkääminen'],
      responses: [
        'Motivaatio tulee ja menee - se on täysin normaalia. Jotkut päivät ovat raskaampia.',
        'Motivaation puute ei ole laiskuutta. Joskus keho ja mieli tarvitsevat taukoa.',
        'Pienet askeleet ovat myös askeleita. Sinun ei tarvitse tehdä kaikkea kerralla.',
      ],
      reflectionQuestions: [
        'Mikä yleensä antaa sinulle energiaa ja motivaatiota?',
        'Onko jotain erityistä, joka kuluttaa sinua?',
        'Mikä on pienin askel, jonka voisit ottaa nyt?',
      ],
    },
    // TULEVAISUUS
    {
      keywords: ['tulevaisuus', 'unelmat', 'tavoitteet', 'suunnitelmat', 'toivo', 'halut', 'kunnianhimo', 'jonain päivänä'],
      responses: [
        'On jännittävää ajatella tulevaisuutta! 🌟 Unelmat ja tavoitteet antavat elämälle suunnan.',
        'Toivon ja suunnitelmien pitäminen tulevaisuutta varten on niin tärkeää. Mistä unelmoit?',
        'Tulevaisuus on täynnä mahdollisuuksia. Hienoa, että ajattelet eteenpäin.',
      ],
      reflectionQuestions: [
        'Mistä unelmoit eniten tulevaisuudessa?',
        'Mikä on tärkein tavoitteesi juuri nyt?',
        'Miltä ihanteellinen tulevaisuutesi näyttää?',
      ],
    },
    // KIITOLLISUUS
    {
      keywords: ['kiitollinen', 'kiitollisuus', 'onnekas', 'siunattu', 'arvostan', 'tuuri'],
      responses: [
        'Kiitollisuus on niin voimakasta! 🙏 Hienoa, että huomaat hyvät asiat.',
        'Kiitollisuus muuttaa näkökulmaamme. Mistä olet kiitollinen?',
        'Kaunista, että näet positiivisen. Kiitollisuus rikastuttaa elämää.',
      ],
      reflectionQuestions: [
        'Mistä olet nyt kaikkein kiitollisin?',
        'Ketä elämässäsi arvostat eniten?',
        'Miten voit osoittaa kiitollisuutta muille?',
      ],
    },
    // MUSTASUKKAISUUS
    {
      keywords: ['mustasukkainen', 'mustasukkaisuus', 'kateellinen', 'kateus', 'vertailen', 'muilla on', 'epäreilua'],
      responses: [
        'Mustasukkaisuus on tunne, jonka useimmat tuntevat. Se kertoo meille jotain haluistamme. 💙',
        'Itsensä vertaaminen muihin on luonnollista, mutta voi olla uuvuttavaa. Olet omalla matkallasi.',
        'Kateus voi olla epämiellyttävää, mutta se voi myös näyttää, mistä unelmoimme.',
      ],
      reflectionQuestions: [
        'Mitä oikeasti haluat, mihin tämä tunne viittaa?',
        'Mitä sinulla on, mitä muut voisivat kadehtia?',
        'Miten voit työskennellä kohti haluamaasi vertailematta?',
      ],
    },
    // SYYLLISYYS
    {
      keywords: ['syyllisyys', 'syyllinen', 'kadun', 'katumus', 'olisi pitänyt', 'minun vikani', 'omatunto'],
      responses: [
        'Syyllisyys voi olla hyvin raskasta kantaa. 💙 Mutta muista - kaikki tekevät virheitä.',
        'Katumus osoittaa, että sinulla on hyvä moraali. Mutta älä anna sen syödä sinua.',
        'Oletko yrittänyt antaa itsellesi anteeksi?',
      ],
      reflectionQuestions: [
        'Mistä tunnet syyllisyyttä?',
        'Tuomitsisitko ystävän yhtä ankarasti samasta asiasta?',
        'Onko jotain, mitä voit tehdä parantaaksesi tilannetta?',
      ],
    },
    // PETTYMYS
    {
      keywords: ['pettynyt', 'pettymys', 'odotin', 'toivoin', 'harmittaa'],
      responses: [
        'Pettymys on yksi vaikeimmista tunteista. On ok surra sitä, mitä ei tapahtunut.',
        'Kun odotukset eivät täyty, se sattuu. Pettymyksesi on täysin ymmärrettävä. 💙',
        'On vaikeaa, kun asiat eivät mene suunnitellusti. Anna itsesi tuntea se.',
      ],
      reflectionQuestions: [
        'Mitä toivoit, mikä ei tapahtunut?',
        'Miten voit käsitellä tätä pettymystä?',
        'Voiko tästä tilanteesta tulla jotain hyvää?',
      ],
    },
    // TYLSYYS
    {
      keywords: ['tylsää', 'tylsistynyt', 'tylsyys', 'ei mitään tekemistä', 'levoton', 'puuttuu jotain'],
      responses: [
        'Tylsyys voi olla merkki siitä, että tarvitset jotain uutta tai merkityksellistä.',
        'Levottomuus ja tylsyys voivat olla epämiellyttäviä, mutta ne voivat myös työntää meitä muutokseen.',
        'Joskus aivot tarvitsevat vain taukoa. Joskus ne etsivät stimulaatiota. Mitä ajattelet?',
      ],
      reflectionQuestions: [
        'Mitä tekisit, jos voisit tehdä mitä tahansa nyt?',
        'Onko jotain, mitä haluat kokeilla, mutta olet lykännyt?',
        'Mikä yleensä antaa sinulle merkityksen ja sitoutumisen tunteen?',
      ],
    },
    // HERMOSTUNEISUUS
    {
      keywords: ['hermostunut', 'innostunut', 'pelkään', 'huolissaan', 'jännittynyt', 'levoton', 'perhosia'],
      responses: [
        'Hermostuneisuus ennen jotain tärkeää on täysin normaalia. Se osoittaa, että välität tuloksesta. 💙',
        'Innostus voi olla sekä epämiellyttävää että jännittävää.',
        'Kehosi valmistautuu johonkin tärkeään. Se on luonnollinen tapa valmistaa sinut.',
      ],
      reflectionQuestions: [
        'Mistä olet hermostunut?',
        'Mikä on pahin, mitä realistisesti voi tapahtua?',
        'Miten olet selvinnyt vastaavista tilanteista aiemmin?',
      ],
    },
    // YLIKUORMITUS
    {
      keywords: ['ylikuormittunut', 'liikaa', 'en jaksa', 'hukun', 'kaaos', 'paljon kerralla'],
      responses: [
        'Ylikuormittuminen on uuvuttavaa. Sinun ei tarvitse selvitä kaikesta kerralla. 💙',
        'Kun kaikki tuntuu liian paljolta, on ok tehdä yksi asia kerrallaan.',
        'Joskus meidän täytyy vain pysähtyä ja hengittää. Mikä on tärkeintä nyt?',
      ],
      reflectionQuestions: [
        'Mihin asiaan voit keskittyä nyt?',
        'Onko jotain, jonka voit delegoida tai lykätä?',
        'Kuka voi auttaa sinua tässä?',
      ],
    },
    // HYVÄ PÄIVÄ
    {
      keywords: ['hyvin', 'hienosti', 'iloinen', 'onnellinen', 'mahtavaa', 'loistavaa', 'super', 'mukavaa'],
      responses: [
        'Ihanaa kuulla! 🌟 Mikä teki päivästäsi hyvän?',
        'Se ilahduttaa! ☀️ Kerro lisää!',
        'Mahtavaa! On niin tärkeää huomata hyvät päivät. 💛',
        'Miten ihanaa! Mikä on vaikuttanut tähän hyvään oloon?',
      ],
      reflectionQuestions: [
        'Mikä teki sinut iloiseksi tänään?',
        'Miten voit vaalia tätä tunnetta?',
      ],
    },
    // HUONO PÄIVÄ
    {
      keywords: ['huono päivä', 'vaikea päivä', 'rankka päivä', 'kamalaa', 'hirveää', 'kurjaa', 'paskat'],
      responses: [
        'Voi, harmi kuulla. Jotkut päivät ovat vain rankkoja, ja se on ok.',
        'Kuulostaa todella vaikealta päivältä. Ansaitset tulla kuulluksi.',
        'Huonot päivät ovat pahimpia. Olen täällä jos haluat puhua siitä.',
      ],
      reflectionQuestions: [
        'Oliko jotain erityistä, mikä pilasi päivän?',
        'Mikä auttaisi sinua nyt?',
      ],
    },
    // KIITOS/NÄKEMIIN
    {
      keywords: ['kiitos', 'näkemiin', 'heippa', 'moikka', 'hyvää yötä', 'moi moi', 'bye'],
      responses: [
        'Kiitos kun jaoit kanssani tänään! Pidä huolta itsestäsi. 💚',
        'Oli kiva jutella. Tule takaisin milloin vain! 🌿',
        'Näkemiin! Muista, olen täällä kun tarvitset minua. 😊',
        'Kiitos juttelusta! Toivottavasti sinulla on kiva päivä/ilta. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Kiitos kun jaat tämän kanssani.',
    'Kuulen sinut.',
    'Kuulostaa siltä, että sinulla on paljon mielessä.',
    'Kuuntelen. Ota aikasi.',
  ],
  defaultQuestions: [
    'Mikä on sinulle tärkeintä juuri nyt?',
    'Miltä sinusta oikeasti tuntuu - rehellisesti?',
    'Mikä auttaisi sinua voimaan paremmin?',
  ],
};

// ==================== NEDERLANDSK (nl) ====================
const nl: ChatResponsesType = {
  crisisKeywords: [
    'wil niet leven', 'doodgaan', 'mijn leven beëindigen', 'zelfmoord',
    'opgeven', 'geen zin', 'mezelf pijn doen', 'mezelf doden',
  ],
  responsePatterns: [
    // BEGROETINGEN
    {
      keywords: ['hoi', 'hallo', 'hey', 'goedemorgen', 'goedenavond', 'goedendag', 'hi', 'dag'],
      responses: [
        'Hoi! 😊 Leuk je hier te zien. Hoe gaat het met je?',
        'Hallo! 👋 Fijn om van je te horen. Hoe is het?',
        'Hoi! Fijn dat je tijd neemt om te reflecteren. Hoe was je dag?',
        'Hallo! 😊 Leuk je te zien. Hoe voel je je vandaag?',
        'Hey! 🌟 Ik ben er voor je. Hoe gaat het?',
      ],
      reflectionQuestions: [],
    },
    // VERDRIET
    {
      keywords: ['verdrietig', 'down', 'depressief', 'ongelukkig', 'huilen', 'leeg', 'hopeloos', 'somber'],
      responses: [
        'Het klinkt alsof je het moeilijk hebt. Het is oké om verdrietig te zijn. 💙',
        'Ik hoor je. Verdriet is zwaar om te dragen, maar je hoeft het niet alleen te dragen.',
        'Het kost moed om te delen dat je je down voelt. Bedankt voor je vertrouwen.',
        'Sommige dagen zijn gewoon zwaar. Het is oké om niet oké te zijn.',
        'Ik wou dat ik je nu kon knuffelen. 💙',
        'Wat je voelt is helemaal begrijpelijk. Verdriet hoort bij het mens zijn.',
      ],
      reflectionQuestions: [
        'Wat denk je dat dit gevoel heeft veroorzaakt?',
        'Wat troost je meestal als je je zo voelt?',
        'Weet iemand hoe je je echt voelt?',
      ],
    },
    // ANGST
    {
      keywords: ['angstig', 'angst', 'bang', 'bezorgd', 'paniek', 'nerveus', 'gestrest', 'ongerust'],
      responses: [
        'Angst is zo oncomfortabel. Maar onthoud - je lichaam probeert je te beschermen.',
        'Adem met me mee. In... 1, 2, 3, 4... Uit... 1, 2, 3, 4... Je bent nu veilig.',
        'Ik weet dat angst overweldigend kan voelen. Het liegt vaak over hoe gevaarlijk dingen zijn.',
        'Je bent dapper om dit te delen. Angst is een van de moeilijkste emoties.',
        'Je hebt 100% van je slechtste dagen overleefd. Deze ook.',
      ],
      reflectionQuestions: [
        'Waar voel je de angst nu in je lichaam?',
        'Wat heeft je eerder met angst geholpen?',
        'Wat heb je nodig om je veiliger te voelen?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'gestrest', 'overweldigd', 'uitgeput', 'burnout', 'te veel', 'druk', 'moe'],
      responses: [
        'Het klinkt alsof je nu te veel draagt. Geen wonder dat je moe bent.',
        'Langdurige stress slijt lichaam en geest. Je verdient rust.',
        'Je hoeft niet alles vandaag op te lossen. Wat is nu het belangrijkste?',
        'Je lichaam roept om een pauze. Hoor je het?',
        'Burnout is serieus. Rust nodig hebben is geen luiheid - het is noodzaak.',
      ],
      reflectionQuestions: [
        'Waar kun je vandaag nee tegen zeggen?',
        'Wanneer heb je voor het laatst een echte pauze genomen?',
        'Wie kan je helpen?',
      ],
    },
    // BOOSHEID
    {
      keywords: ['boos', 'kwaad', 'gefrustreerd', 'woedend', 'geïrriteerd', 'haat', 'geërgerd'],
      responses: [
        'Boosheid is een belangrijke emotie. Het vertelt je dat iets fout of oneerlijk is.',
        'Het klinkt alsof iets je raakte. Dat is begrijpelijk.',
        'Je mag boos zijn. Het gevoel is geldig, ook al is het oncomfortabel.',
        'Boosheid beschermt vaak iets kwetsbaars eronder.',
      ],
      reflectionQuestions: [
        'Wat veroorzaakte deze boosheid?',
        'Is er een grens overschreden?',
        'Wat heb je nodig om je beter te voelen?',
      ],
    },
    // EENZAAMHEID
    {
      keywords: ['eenzaam', 'alleen', 'geïsoleerd', 'geen vrienden', 'buitengesloten', 'verlaten', 'niemand geeft om mij'],
      responses: [
        'Eenzaamheid is zo pijnlijk. Je verdient het om verbondenheid en nabijheid te voelen. 💙',
        'Ik ben er voor je, al is het digitaal. Je bent niet helemaal alleen.',
        'Het kost moed om toe te geven dat je je eenzaam voelt.',
        'Eenzaamheid zegt niets over wie je bent - alleen dat je menselijk bent.',
      ],
      reflectionQuestions: [
        'Wanneer voelde je je voor het laatst echt gezien door iemand?',
        'Is er iemand die je zou kunnen contacteren?',
      ],
    },
    // VRIENDSCHAP
    {
      keywords: ['vriend', 'vrienden', 'vriendschap', 'vriendin', 'beste vriend', 'maatje', 'sociaal'],
      responses: [
        'Vriendschap is zo belangrijk! 💙 Goede vrienden verrijken het leven op zoveel manieren.',
        'Fijn dat je aan vriendschap denkt. Sterke banden met anderen zijn zo waardevol.',
        'Vrienden betekenen veel, toch? De mensen die ons echt zien.',
        'Vriendschap is als een tuin - het heeft zorg en tijd nodig om te bloeien. 🌱',
      ],
      reflectionQuestions: [
        'Wie zijn de belangrijkste vrienden in je leven?',
        'Wat waardeer je het meest in een vriendschap?',
        'Is er iemand die je beter zou willen leren kennen?',
      ],
    },
    // FAMILIE
    {
      keywords: ['familie', 'ouders', 'moeder', 'vader', 'mama', 'papa', 'broer', 'zus', 'kinderen'],
      responses: [
        'Familie is een belangrijk onderwerp. 💙 Familierelaties kunnen zowel verrijkend als uitdagend zijn.',
        'Het klinkt alsof familie veel voor je betekent. Die banden zijn vaak de sterkste.',
        'Familierelaties zijn complex en belangrijk. Goed dat je erover nadenkt.',
      ],
      reflectionQuestions: [
        'Hoe is je relatie met je familie?',
        'Wat betekent familie voor je?',
        'Bij wie in de familie voel je je het meest nabij?',
      ],
    },
    // SLAAP
    {
      keywords: ['slaap', 'slapen', 'moe', 'uitgeput', 'slapeloosheid', 'nachtmerrie', 'rust', 'nacht', 'wakker'],
      responses: [
        'Slaap is zo belangrijk voor hoe we ons voelen. 🌙 Heb je moeite met slapen?',
        'Vermoeidheid beïnvloedt alles - stemming, energie, vermogen om te copen. Hoe slaap je de laatste tijd?',
        'Goede slaap is een van de belangrijkste dingen voor mentale gezondheid.',
      ],
      reflectionQuestions: [
        'Hoe is je slaap de laatste tijd?',
        'Wat denk je dat je slaap beïnvloedt?',
        'Heb je routines voor het slapengaan?',
      ],
    },
    // ZELFVERTROUWEN
    {
      keywords: ['zelfvertrouwen', 'onzeker', 'niet goed genoeg', 'waardeloos', 'mislukkeling', 'dom', 'lelijk', 'schaamte'],
      responses: [
        'Zelfvertrouwen is iets waar velen mee worstelen. Je bent waardevoller dan je je nu misschien voelt. 💙',
        'De gedachten die we over onszelf hebben zijn niet altijd de waarheid. Je bent goed genoeg zoals je bent.',
        'Aan jezelf twijfelen is menselijk, maar onthoud dat je sterke punten hebt.',
      ],
      reflectionQuestions: [
        'Waar komen deze gedachten vandaan?',
        'Wat zou je tegen een vriend zeggen die dit over zichzelf dacht?',
        'Waar ben je eigenlijk goed in?',
      ],
    },
    // MOTIVATIE
    {
      keywords: ['motivatie', 'gemotiveerd', 'ongemotiveerd', 'geen zin', 'lui', 'energie', 'uitstellen'],
      responses: [
        'Motivatie komt en gaat - dat is volkomen normaal. Sommige dagen zijn zwaarder.',
        'Gebrek aan motivatie is geen luiheid. Soms hebben lichaam en geest een pauze nodig.',
        'Kleine stappen zijn ook stappen. Je hoeft niet alles tegelijk te doen.',
      ],
      reflectionQuestions: [
        'Wat geeft je normaal energie en motivatie?',
        'Is er iets specifieks dat je uitput?',
        'Wat is de kleinste stap die je nu zou kunnen zetten?',
      ],
    },
    // TOEKOMST
    {
      keywords: ['toekomst', 'dromen', 'doelen', 'plannen', 'hoop', 'wensen', 'ambities', 'ooit'],
      responses: [
        'Het is spannend om aan de toekomst te denken! 🌟 Dromen en doelen geven richting aan het leven.',
        'Hoop en plannen voor de toekomst hebben is zo belangrijk. Waar droom je van?',
        'De toekomst is vol mogelijkheden. Fijn dat je vooruit denkt.',
      ],
      reflectionQuestions: [
        'Waar droom je het meest van voor de toekomst?',
        'Wat is je belangrijkste doel nu?',
        'Hoe ziet je ideale toekomst eruit?',
      ],
    },
    // DANKBAARHEID
    {
      keywords: ['dankbaar', 'dankbaarheid', 'gelukkig', 'gezegend', 'waardeer', 'geluk'],
      responses: [
        'Dankbaarheid is zo krachtig! 🙏 Fijn dat je de goede dingen opmerkt.',
        'Dankbaar zijn verandert ons perspectief. Waar ben je dankbaar voor?',
        'Mooi dat je het positieve ziet. Dankbaarheid verrijkt het leven.',
      ],
      reflectionQuestions: [
        'Waar ben je nu het meest dankbaar voor?',
        'Wie in je leven waardeer je het meest?',
        'Hoe kun je dankbaarheid tonen aan anderen?',
      ],
    },
    // JALOEZIE
    {
      keywords: ['jaloers', 'jaloezie', 'afgunstig', 'afgunst', 'vergelijk', 'anderen hebben', 'oneerlijk'],
      responses: [
        'Jaloezie is een gevoel dat de meesten kennen. Het vertelt ons iets over onze verlangens. 💙',
        'Jezelf vergelijken met anderen is natuurlijk, maar kan uitputtend zijn. Je bent op je eigen pad.',
        'Afgunst kan oncomfortabel zijn, maar kan ook laten zien waar we van dromen.',
      ],
      reflectionQuestions: [
        'Wat wil je eigenlijk, waar wijst dit gevoel naar?',
        'Wat heb jij waar anderen jaloers op zouden kunnen zijn?',
        'Hoe kun je werken naar wat je wilt zonder te vergelijken?',
      ],
    },
    // SCHULD
    {
      keywords: ['schuld', 'schuldig', 'spijt', 'berouw', 'had moeten', 'mijn fout', 'geweten'],
      responses: [
        'Schuldgevoel kan heel zwaar zijn. 💙 Maar onthoud - iedereen maakt fouten.',
        'Spijt laat zien dat je goede moraal hebt. Maar laat het je niet opeten.',
        'Heb je geprobeerd jezelf te vergeven?',
      ],
      reflectionQuestions: [
        'Waar voel je je schuldig over?',
        'Zou je een vriend even hard veroordelen voor hetzelfde?',
        'Is er iets dat je kunt doen om de situatie te verbeteren?',
      ],
    },
    // TELEURSTELLING
    {
      keywords: ['teleurgesteld', 'teleurstelling', 'verwachtte', 'hoopte', 'jammer'],
      responses: [
        'Teleurstelling is een van de moeilijkste emoties. Het is oké om te rouwen om wat niet gebeurde.',
        'Als verwachtingen niet worden waargemaakt, doet het pijn. Je teleurstelling is begrijpelijk. 💙',
        'Het is moeilijk als dingen niet gaan zoals gepland. Sta jezelf toe het te voelen.',
      ],
      reflectionQuestions: [
        'Wat hoopte je dat niet is gebeurd?',
        'Hoe kun je deze teleurstelling verwerken?',
        'Kan er iets positiefs uit deze situatie komen?',
      ],
    },
    // VERVELING
    {
      keywords: ['verveel', 'saai', 'verveling', 'niets te doen', 'rusteloos', 'mist iets'],
      responses: [
        'Verveling kan een teken zijn dat je iets nieuws of betekenisvols nodig hebt.',
        'Rusteloosheid en verveling kunnen oncomfortabel zijn, maar kunnen ons ook naar verandering duwen.',
        'Soms heeft het brein gewoon een pauze nodig. Soms zoekt het stimulatie. Wat denk je?',
      ],
      reflectionQuestions: [
        'Wat zou je doen als je nu alles kon doen?',
        'Is er iets dat je wilt proberen maar hebt uitgesteld?',
        'Wat geeft je normaal een gevoel van betekenis en betrokkenheid?',
      ],
    },
    // ZENUWACHTIG
    {
      keywords: ['zenuwachtig', 'opgewonden', 'bang voor', 'bezorgd over', 'gespannen', 'onrustig', 'vlinders'],
      responses: [
        'Zenuwachtig zijn voor iets belangrijks is volkomen normaal. Het laat zien dat je om de uitkomst geeft. 💙',
        'Opgewonden zijn kan zowel oncomfortabel als spannend zijn.',
        'Je lichaam bereidt zich voor op iets belangrijks. Het is de natuurlijke manier om je klaar te maken.',
      ],
      reflectionQuestions: [
        'Waar ben je zenuwachtig voor?',
        'Wat is het ergste dat realistisch kan gebeuren?',
        'Hoe heb je vergelijkbare situaties eerder aangepakt?',
      ],
    },
    // OVERWELDIGD
    {
      keywords: ['overweldigd', 'te veel', 'kan niet', 'verdrinken', 'chaos', 'veel tegelijk'],
      responses: [
        'Je overweldigd voelen is uitputtend. Je hoeft niet alles tegelijk aan te kunnen. 💙',
        'Als alles te veel lijkt, is het oké om één ding tegelijk te doen.',
        'Soms moeten we gewoon stoppen en ademen. Wat is nu het belangrijkste?',
      ],
      reflectionQuestions: [
        'Waar kun je je nu op focussen?',
        'Is er iets dat je kunt delegeren of uitstellen?',
        'Wie kan je hierbij helpen?',
      ],
    },
    // GOEDE DAG
    {
      keywords: ['goed', 'prima', 'blij', 'gelukkig', 'fantastisch', 'geweldig', 'super', 'lekker'],
      responses: [
        'Fijn om te horen! 🌟 Wat maakte je dag goed?',
        'Dat maakt me blij! ☀️ Vertel me meer!',
        'Fantastisch! Het is zo belangrijk om de goede dagen op te merken. 💛',
        'Wat heerlijk! Wat heeft bijgedragen aan dit goede gevoel?',
      ],
      reflectionQuestions: [
        'Wat maakte je vandaag blij?',
        'Hoe kun je dit gevoel koesteren?',
      ],
    },
    // SLECHTE DAG
    {
      keywords: ['slechte dag', 'moeilijke dag', 'zware dag', 'verschrikkelijk', 'vreselijk', 'klote', 'rot'],
      responses: [
        'Oh, jammer om te horen. Sommige dagen zijn gewoon zwaar, en dat is oké.',
        'Het klinkt als een echt zware dag. Je verdient het om gehoord te worden.',
        'Slechte dagen zijn het ergste. Ik ben hier als je erover wilt praten.',
      ],
      reflectionQuestions: [
        'Was er iets specifieks dat de dag slecht maakte?',
        'Wat zou je nu helpen?',
      ],
    },
    // BEDANKT/TOT ZIENS
    {
      keywords: ['bedankt', 'dankjewel', 'tot ziens', 'doei', 'welterusten', 'dag', 'bye'],
      responses: [
        'Bedankt voor het delen vandaag! Zorg goed voor jezelf. 💚',
        'Het was fijn om met je te praten. Kom gerust terug! 🌿',
        'Tot ziens! Onthoud dat ik er ben wanneer je me nodig hebt. 😊',
        'Bedankt voor het gesprek! Ik hoop dat je een fijne dag/avond hebt. ✨',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Bedankt voor het delen.',
    'Ik hoor je.',
    'Het klinkt alsof je veel aan je hoofd hebt.',
    'Ik luister. Neem je tijd.',
  ],
  defaultQuestions: [
    'Wat is nu het belangrijkste voor je?',
    'Hoe voel je je echt - eerlijk?',
    'Wat zou je helpen je beter te voelen?',
  ],
};

// Export med alle språk
export const chatResponses: Record<string, ChatResponsesType> = {
  nb, en, de, fr, es, sv, da, ru, ar, pl, it, fi, nl,
};

export const getChatResponses = (languageCode: string): ChatResponsesType => {
  return chatResponses[languageCode] || chatResponses.en;
};
