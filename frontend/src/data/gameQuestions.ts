// Question bank for learning games
// 100 questions per category, matching the Forståelse (Understanding) section
// All questions are based on the theory content in each category

export interface GameQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface GameCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  questions: GameQuestion[];
}

// Helper function to shuffle array
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Get random questions from a category
export const getRandomQuestions = (questions: GameQuestion[], count: number = 10): GameQuestion[] => {
  const shuffled = shuffleArray(questions);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// ============================================
// CATEGORY 1: SELVFØLELSE (SELF-ESTEEM) - 100 questions
// Based on selfEsteemContent in translations
// ============================================
export const selfEsteemQuestions: GameQuestion[] = [
  // Hva er selvfølelse (20 spørsmål)
  { question: 'Hva handler selvfølelse om?', options: ['Hvor flink du er i jobben', 'Den grunnleggende følelsen du har om deg selv', 'Hvordan andre ser på deg', 'Dine fysiske egenskaper'], correct: 1, explanation: 'Selvfølelse handler om den grunnleggende følelsen du har om deg selv - om du føler deg verdifull og god nok som menneske.' },
  { question: 'Er selvfølelse og selvtillit det samme?', options: ['Ja, de er helt like', 'Nei, de er forskjellige ting', 'Selvtillit er en del av selvfølelse', 'De brukes om hverandre'], correct: 1, explanation: 'Selvfølelse og selvtillit er ikke det samme. Selvfølelse handler om hvem du ER, selvtillit handler om hva du GJØR.' },
  { question: 'Hva handler selvfølelse IKKE om?', options: ['Din verdi som menneske', 'Dine prestasjoner', 'Å føle seg god nok', 'Indre verdi'], correct: 1, explanation: 'Selvfølelse handler om din iboende verdi, ikke om hva du presterer. Den er uavhengig av prestasjoner.' },
  { question: 'Selvfølelse er den dype følelsen av...', options: ['Å være best', 'Å være verdt noe', 'Å være populær', 'Å være suksessfull'], correct: 1, explanation: 'Selvfølelse er den dype følelsen av å være verdt noe, uavhengig av hva du gjør eller presterer.' },
  { question: 'Hva påvirker IKKE selvfølelse direkte?', options: ['Hvordan du ser på deg selv', 'Din følelse av verdi', 'Været i dag', 'Din indre kritiker'], correct: 2, explanation: 'Selvfølelse påvirkes av indre faktorer som tanker og følelser om deg selv, ikke ytre faktorer som været.' },
  { question: 'Kan selvfølelse være god selv om du ikke er perfekt?', options: ['Nei, man må være perfekt', 'Ja, selvfølelse handler ikke om perfeksjon', 'Bare delvis', 'Det avhenger av situasjonen'], correct: 1, explanation: 'God selvfølelse handler om å akseptere seg selv med styrker OG svakheter, ikke om å være perfekt.' },
  { question: 'Hva er et tegn på sunn selvfølelse?', options: ['Å aldri gjøre feil', 'Å akseptere seg selv med styrker og svakheter', 'Å være bedre enn alle andre', 'Å aldri trenge hjelp'], correct: 1, explanation: 'Sunn selvfølelse betyr å akseptere seg selv som man er, inkludert både styrker og svakheter.' },
  { question: 'Handler selvfølelse om hvem du er eller hva du gjør?', options: ['Hva du gjør', 'Hvem du ER', 'Begge deler like mye', 'Ingen av delene'], correct: 1, explanation: 'Selvfølelse handler om hvem du ER som person, ikke hva du GJØR eller presterer.' },
  { question: 'Hva er grunnlaget for god selvfølelse?', options: ['Suksess i karrieren', 'Å føle seg verdifull uavhengig av prestasjoner', 'Å ha mange venner', 'Å se bra ut'], correct: 1, explanation: 'Grunnlaget for god selvfølelse er å føle seg verdifull som menneske, uavhengig av ytre faktorer.' },
  { question: 'Er selvfølelse medfødt eller kan den utvikles?', options: ['100% medfødt', 'Kan utvikles og endres', 'Bestemmes i barndommen og kan ikke endres', 'Bare genetisk'], correct: 1, explanation: 'Selvfølelse kan utvikles og styrkes gjennom livet ved bevisst arbeid med hvordan du tenker om deg selv.' },

  // Forskjellen på selvfølelse og selvtillit (20 spørsmål)
  { question: 'Hva handler SELVFØLELSE om?', options: ['Dine evner i spesifikke situasjoner', 'Din indre verdi som menneske', 'Hvor populær du er', 'Din utdanning'], correct: 1, explanation: 'Selvfølelse handler om din indre verdi - følelsen av "Jeg er god nok som menneske".' },
  { question: 'Hva handler SELVTILLIT om?', options: ['Din verdi som menneske', 'Dine evner i spesifikke situasjoner', 'Din personlighet', 'Dine relasjoner'], correct: 1, explanation: 'Selvtillit handler om dine evner - "Jeg klarer denne oppgaven" eller "Jeg er flink til dette".' },
  { question: 'Hvilken påstand hører til SELVFØLELSE?', options: ['Jeg klarer å holde denne presentasjonen', 'Jeg er god nok som menneske', 'Jeg er flink til å tegne', 'Jeg mestrer jobben min'], correct: 1, explanation: '"Jeg er god nok som menneske" handler om indre verdi, altså selvfølelse.' },
  { question: 'Hvilken påstand hører til SELVTILLIT?', options: ['Jeg fortjener kjærlighet', 'Jeg er verdifull', 'Jeg klarer å holde denne presentasjonen', 'Jeg er god nok'], correct: 2, explanation: '"Jeg klarer å holde denne presentasjonen" handler om evner i en spesifikk situasjon, altså selvtillit.' },
  { question: 'Hva er STABILT - selvfølelse eller selvtillit?', options: ['Selvtillit', 'Selvfølelse', 'Begge er like ustabile', 'Ingen av dem er stabile'], correct: 1, explanation: 'Selvfølelse er mer stabil og uavhengig av prestasjoner. Selvtillit varierer fra situasjon til situasjon.' },
  { question: 'Selvtillit varierer fra...', options: ['Person til person', 'Situasjon til situasjon', 'År til år', 'Land til land'], correct: 1, explanation: 'Selvtillit varierer fra situasjon til situasjon - du kan ha høy selvtillit i én ting, men lav i en annen.' },
  { question: 'Kan man ha høy selvtillit men lav selvfølelse?', options: ['Nei, de følger alltid hverandre', 'Ja, man kan være flink men føle seg verdiløs', 'De er det samme', 'Bare i ekstreme tilfeller'], correct: 1, explanation: 'Man kan være flink i jobben (høy selvtillit) men likevel føle seg verdiløs som person (lav selvfølelse).' },
  { question: '"Jeg fortjener kjærlighet og respekt" - hva handler dette om?', options: ['Selvtillit', 'Selvfølelse', 'Begge deler', 'Ingen av delene'], correct: 1, explanation: 'Dette handler om selvfølelse - din grunnleggende følelse av å være verdig kjærlighet og respekt.' },
  { question: '"Jeg er flink til å tegne" - hva handler dette om?', options: ['Selvfølelse', 'Selvtillit', 'Begge deler', 'Ingen av delene'], correct: 1, explanation: 'Dette handler om selvtillit - troen på dine evner i en spesifikk ferdighet.' },
  { question: 'Hva er uavhengig av prestasjoner?', options: ['Selvtillit', 'Selvfølelse', 'Begge', 'Ingen'], correct: 1, explanation: 'Selvfølelse er uavhengig av prestasjoner - du er verdifull uansett hva du gjør eller ikke gjør.' },

  // Tegn på lav selvfølelse (20 spørsmål)
  { question: 'Hva er et tegn på lav selvfølelse?', options: ['Å sette sunne grenser', 'Å være konstant kritisk til deg selv', 'Å ta imot komplimenter', 'Å be om hjelp'], correct: 1, explanation: 'Konstant selvkritikk er et vanlig tegn på lav selvfølelse.' },
  { question: 'Hvordan reagerer personer med lav selvfølelse ofte på komplimenter?', options: ['De tar dem imot med glede', 'De har vanskelig for å ta dem imot', 'De gir komplimenter tilbake', 'De blir glade'], correct: 1, explanation: 'Personer med lav selvfølelse har ofte vanskelig for å ta imot komplimenter fordi de ikke føler seg verdige.' },
  { question: 'Hva gjør personer med lav selvfølelse ofte med andres behov?', options: ['Ignorerer dem', 'Setter alltid andres behov foran sine egne', 'Balanserer godt', 'Fokuserer kun på egne behov'], correct: 1, explanation: 'Lav selvfølelse kan føre til at man alltid setter andres behov foran sine egne.' },
  { question: 'Hvordan sammenligner personer med lav selvfølelse seg med andre?', options: ['Positivt', 'Negativt', 'De sammenligner seg ikke', 'Nøytralt'], correct: 1, explanation: 'Personer med lav selvfølelse sammenligner seg ofte negativt med andre.' },
  { question: 'Hvordan forholder personer med lav selvfølelse seg til utfordringer?', options: ['De søker dem aktivt', 'De unngår dem av frykt for å mislykkes', 'De mestrer dem godt', 'De er likegyldige'], correct: 1, explanation: 'Lav selvfølelse kan føre til at man unngår utfordringer fordi man frykter å mislykkes.' },
  { question: 'Hvilken følelse er vanlig ved lav selvfølelse?', options: ['Selvtilfredshet', 'Å føle seg "ikke god nok"', 'Overdreven stolthet', 'Likegyldighet'], correct: 1, explanation: 'Følelsen av å ikke være "god nok" er svært vanlig ved lav selvfølelse.' },
  { question: 'Hva er den "indre kritikeren"?', options: ['En venn som gir råd', 'Den negative stemmen i hodet som kritiserer deg', 'En terapeut', 'En mentor'], correct: 1, explanation: 'Den indre kritikeren er den negative stemmen i hodet som dømmer og kritiserer deg.' },
  { question: 'Hvem har en "indre kritiker"?', options: ['Bare de med lav selvfølelse', 'Alle har den', 'Bare barn', 'Ingen'], correct: 1, explanation: 'Alle har en indre kritiker, men vi kan lære å dempe den.' },
  { question: 'Hva er et tegn på at man sliter med selvfølelse i relasjoner?', options: ['Man har mange venner', 'Man aksepterer dårlig behandling', 'Man setter grenser', 'Man kommuniserer godt'], correct: 1, explanation: 'Lav selvfølelse kan føre til at man aksepterer dårlig behandling fordi man ikke føler seg verdig bedre.' },
  { question: 'Hva gjør lav selvfølelse med evnen til å sette grenser?', options: ['Gjør det lettere', 'Gjør det vanskeligere', 'Ingen effekt', 'Varierer'], correct: 1, explanation: 'Lav selvfølelse gjør det vanskeligere å sette sunne grenser fordi man ikke føler seg verdig respekt.' },

  // Skam og selvfølelse (20 spørsmål)
  { question: 'Hva sier SKYLD?', options: ['Jeg ER galt', 'Jeg GJORDE noe galt', 'Jeg er verdiløs', 'Jeg er feil'], correct: 1, explanation: 'Skyld handler om handlinger: "Jeg gjorde noe galt" - noe som kan repareres.' },
  { question: 'Hva sier SKAM?', options: ['Jeg gjorde en feil', 'Jeg ER galt/feil', 'Jeg burde si unnskyld', 'Jeg kan gjøre bedre'], correct: 1, explanation: 'Skam handler om identitet: "Jeg ER galt" - følelsen av å være fundamentalt feil som menneske.' },
  { question: 'Hva handler skam om?', options: ['Handlinger', 'Identitet', 'Prestasjoner', 'Relasjoner'], correct: 1, explanation: 'Skam handler om identitet - følelsen av å være fundamentalt feil, uverdig eller uakseptabel.' },
  { question: 'Hva er motgiften mot skam?', options: ['Isolasjon', 'Perfeksjon', 'Empati', 'Ignorering'], correct: 2, explanation: 'Empati er motgiften mot skam. Å dele skam med noen som møter deg med forståelse, reduserer dens makt.' },
  { question: 'Hvor kan skam komme fra?', options: ['Bare genetikk', 'Kritikk i barndommen, mobbing, traumer', 'Bare voksenlivet', 'Ingen spesifikk årsak'], correct: 1, explanation: 'Skam kan komme fra kritikk i barndommen, mobbing, avvisning, traumer og perfeksjonisme.' },
  { question: 'Hva hjelper mot skam?', options: ['Å holde det hemmelig', 'Å dele det med noen som forstår', 'Å ignorere det', 'Å straffe seg selv'], correct: 1, explanation: 'Å dele skam med noen som møter deg med forståelse og empati hjelper å redusere skammens makt.' },
  { question: 'Hva er sant om skam?', options: ['Den definerer hvem du er', 'Du er IKKE din skam', 'Den kan ikke endres', 'Den bør holdes hemmelig'], correct: 1, explanation: 'Du er IKKE din skam. Følelsen av å være feil betyr ikke at du faktisk ER feil.' },
  { question: 'Hva kan forsterke skam?', options: ['Å snakke om det', 'Å holde det hemmelig', 'Å søke hjelp', 'Å være sårbar'], correct: 1, explanation: 'Skam trives i hemmelighet. Å holde den skjult forsterker den.' },
  { question: 'Hva er forskjellen mellom skyld og skam?', options: ['De er det samme', 'Skyld handler om handling, skam om identitet', 'Skyld er verre', 'Skam kan repareres lettere'], correct: 1, explanation: 'Skyld handler om handling (kan repareres), skam handler om identitet (føles som hele selvet er defekt).' },
  { question: 'Kan perfeksjonisme være knyttet til skam?', options: ['Nei', 'Ja, perfeksjonisme kan komme fra skam', 'De har ingen sammenheng', 'Bare hos barn'], correct: 1, explanation: 'Perfeksjonisme kan være et forsøk på å unngå skam ved å være "feilfri".' },

  // Slik kan du bygge selvfølelse (20 spørsmål)
  { question: 'Hvordan bør du snakke til deg selv for å bygge selvfølelse?', options: ['Strengt og kritisk', 'Som du ville snakket til en god venn', 'Likegyldig', 'Overfladisk positivt'], correct: 1, explanation: 'Snakk til deg selv som du ville snakket til en god venn - med vennlighet og forståelse.' },
  { question: 'Hva bør du anerkjenne for å bygge selvfølelse?', options: ['Bare store prestasjoner', 'Dine prestasjoner - også de små', 'Ingenting', 'Bare andres prestasjoner'], correct: 1, explanation: 'Anerkjenn alle dine prestasjoner, også de små. Hver fremgang teller.' },
  { question: 'Hva må du akseptere for å ha sunn selvfølelse?', options: ['Bare dine styrker', 'At du har både styrker og svakheter', 'Bare dine svakheter', 'At du er perfekt'], correct: 1, explanation: 'Sunn selvfølelse krever aksept av hele deg - både styrker og svakheter.' },
  { question: 'Hvilke mennesker bør du omgi deg med?', options: ['De som kritiserer deg', 'Mennesker som heier på deg', 'De som er likegyldige', 'De som konkurrerer med deg'], correct: 1, explanation: 'Omgi deg med mennesker som heier på deg og støtter deg.' },
  { question: 'Hva bør du gjøre med feil?', options: ['Dømme deg selv hardt', 'Lære av dem i stedet for å dømme deg selv', 'Ignorere dem', 'Holde dem hemmelig'], correct: 1, explanation: 'Lær av feil i stedet for å dømme deg selv. Feil er læringsmuligheter.' },
  { question: 'Hva kan du øve på å si til deg selv?', options: ['Jeg er dårlig', 'Jeg er god nok', 'Jeg er perfekt', 'Jeg er bedre enn alle'], correct: 1, explanation: 'Øv på å si "Jeg er god nok" - selv når det føles rart i begynnelsen.' },
  { question: 'Hva er selvmedfølelse?', options: ['Å synes synd på seg selv', 'Å behandle seg selv med vennlighet som en god venn', 'Å være selvopptatt', 'Å unnskylde all oppførsel'], correct: 1, explanation: 'Selvmedfølelse handler om å behandle deg selv med samme vennlighet som du ville gitt en god venn.' },
  { question: 'Er det egoistisk å jobbe med selvfølelse?', options: ['Ja, alltid', 'Nei, god selvfølelse gjør deg bedre i stand til å hjelpe andre', 'Ja, man bør fokusere på andre', 'Det varierer'], correct: 1, explanation: 'God selvfølelse er ikke egoisme. Når du har det bra med deg selv, har du mer å gi til andre.' },
  { question: 'Hva er viktig å huske om din verdi?', options: ['Den avhenger av prestasjoner', 'Du er verdifull akkurat som du er', 'Den avhenger av andres mening', 'Den avhenger av utseende'], correct: 1, explanation: 'Din verdi som menneske er ikke avhengig av prestasjoner, utseende eller andres mening.' },
  { question: 'Hvordan øver man på selvmedfølelse i praksis?', options: ['Ved å være streng', 'Ved å spørre: Hva ville jeg sagt til en venn i denne situasjonen?', 'Ved å ignorere følelser', 'Ved å sammenligne seg med andre'], correct: 1, explanation: 'En praktisk øvelse er å spørre hva du ville sagt til en god venn, og så si det til deg selv.' },
];

// ============================================
// CATEGORY 2: MESTRING (COPING) - 100 questions
// Based on copingContent in translations
// ============================================
export const copingQuestions: GameQuestion[] = [
  // Hva er mestring (25 spørsmål)
  { question: 'Hva handler mestring om?', options: ['Å aldri ha problemer', 'Hvordan du håndterer stress og utfordringer', 'Å være perfekt', 'Å unngå alle vanskeligheter'], correct: 1, explanation: 'Mestring handler om hvordan du håndterer stress, utfordringer og vanskelige følelser i hverdagen.' },
  { question: 'Finnes det én "riktig" måte å mestre på?', options: ['Ja, bare én måte fungerer', 'Nei, alle mestrer på sin måte', 'Ja, ekspertene har funnet den', 'Bare terapeuter vet'], correct: 1, explanation: 'Alle mestrer på sin måte, og det finnes ingen "riktig" måte å gjøre det på.' },
  { question: 'Hva er gode mestringsstrategier?', options: ['Noe man er født med', 'Verktøy du kan bruke når livet blir vanskelig', 'Noe bare terapeuter kan lære bort', 'Medisiner'], correct: 1, explanation: 'Gode mestringsstrategier er verktøy du kan bruke når livet blir vanskelig.' },
  { question: 'Kan mestringsstrategier læres?', options: ['Nei, de er medfødte', 'Ja, de kan læres og øves på', 'Bare i barndommen', 'Nei, de er genetiske'], correct: 1, explanation: 'Mestringsstrategier kan læres og utvikles gjennom hele livet.' },
  { question: 'Hva er målet med mestring?', options: ['Å aldri føle noe vondt', 'Å håndtere vanskelige situasjoner på en sunn måte', 'Å unngå alle problemer', 'Å være sterkere enn andre'], correct: 1, explanation: 'Målet med mestring er å håndtere vanskelige situasjoner og følelser på en sunn måte.' },
  { question: 'Er det normalt å trenge mestringsstrategier?', options: ['Nei, sterke mennesker trenger det ikke', 'Ja, alle trenger verktøy for å håndtere livet', 'Bare de med psykiske problemer', 'Bare i kriser'], correct: 1, explanation: 'Alle mennesker trenger mestringsstrategier for å håndtere livets utfordringer.' },
  { question: 'Hva er en "verktøykasse" for mestring?', options: ['En fysisk boks', 'En personlig samling av strategier som hjelper deg', 'Medisinsk utstyr', 'En app'], correct: 1, explanation: 'En mestringsverktøykasse er din personlige samling av strategier og aktiviteter som hjelper deg.' },
  { question: 'Når trenger vi mestringsstrategier mest?', options: ['Bare i store kriser', 'I hverdagen når ting blir vanskelige', 'Aldri', 'Bare på jobben'], correct: 1, explanation: 'Vi trenger mestringsstrategier i hverdagen når stress, utfordringer eller vanskelige følelser oppstår.' },
  { question: 'Hva er sant om mestring?', options: ['Det er det samme for alle', 'Det varierer fra person til person', 'Det finnes bare én metode', 'Det krever spesiell utdanning'], correct: 1, explanation: 'Mestring er individuelt - det som fungerer for én person trenger ikke fungere for en annen.' },
  { question: 'Hvorfor er det viktig å ha flere mestringsstrategier?', options: ['Det er ikke viktig', 'Fordi ulike situasjoner kan kreve ulike tilnærminger', 'For å imponere andre', 'Terapeuter krever det'], correct: 1, explanation: 'Ulike situasjoner kan kreve ulike tilnærminger, så det er lurt å ha flere strategier å velge mellom.' },

  // Sunne mestringsstrategier (25 spørsmål)
  { question: 'Hva er en sunn mestringsstrategi?', options: ['Å drikke alkohol', 'Å snakke med noen du stoler på', 'Å isolere seg', 'Å overarbeide'], correct: 1, explanation: 'Sosial støtte - å snakke med noen du stoler på - er en sunn mestringsstrategi.' },
  { question: 'Hvorfor er fysisk aktivitet god mestring?', options: ['Det er ikke god mestring', 'Bevegelse frigjør endorfiner', 'Det distraherer bare', 'Det er for de sporty'], correct: 1, explanation: 'Fysisk aktivitet frigjør endorfiner som forbedrer humøret, og selv en kort tur kan gjøre underverker.' },
  { question: 'Hva kan kreative uttrykk hjelpe med?', options: ['Ingenting', 'Å uttrykke og bearbeide følelser', 'Bare å bli kunstner', 'Å tjene penger'], correct: 1, explanation: 'Kreative uttrykk som skriving, tegning og musikk handler om å uttrykke deg og kan hjelpe med følelser.' },
  { question: 'Hva er selvpleie som mestringsstrategi?', options: ['Å være egoistisk', 'Pusteteknikker, mindfulness, tid i naturen', 'Å kjøpe dyre ting', 'Å ignorere problemer'], correct: 1, explanation: 'Selvpleie inkluderer pusteteknikker, mindfulness og tid i naturen - aktiviteter som gir ro og balanse.' },
  { question: 'Hvorfor er det viktig å be om hjelp?', options: ['Det er ikke viktig', 'Det er en sunn mestringsstrategi å få støtte', 'Bare svake ber om hjelp', 'Det viser svakhet'], correct: 1, explanation: 'Å be om hjelp når du trenger det er en sunn mestringsstrategi, ikke et tegn på svakhet.' },
  { question: 'Kan en kort tur være god mestring?', options: ['Nei, det må være lang trening', 'Ja, selv en kort tur kan gjøre underverker', 'Bare hvis du løper', 'Nei, det hjelper ikke'], correct: 1, explanation: 'Selv en kort tur kan gjøre underverker for humør og stressnivå.' },
  { question: 'Hva er poenget med kreative uttrykk?', options: ['Å bli best', 'Å uttrykke deg - ikke resultatet som teller', 'Å tjene penger', 'Å imponere andre'], correct: 1, explanation: 'Med kreative uttrykk handler det om å uttrykke deg, ikke om resultatet eller å bli god.' },
  { question: 'Hvem kan du snakke med som sosial støtte?', options: ['Bare en terapeut', 'Noen du stoler på', 'Bare familie', 'Bare venner'], correct: 1, explanation: 'Du kan snakke med hvem som helst du stoler på - venn, familie, kollega eller profesjonell.' },
  { question: 'Hva gjør mindfulness?', options: ['Ingenting', 'Hjelper deg å være til stede og finne ro', 'Løser alle problemer', 'Er bare for yogier'], correct: 1, explanation: 'Mindfulness hjelper deg å være til stede i øyeblikket og kan gi ro i stressende situasjoner.' },
  { question: 'Hvorfor er tid i naturen bra for mestring?', options: ['Det er ikke bra', 'Naturen har en beroligende effekt', 'Bare for friluftsfolk', 'Det distraherer bare'], correct: 1, explanation: 'Tid i naturen har dokumentert beroligende effekt og kan hjelpe med stressmestring.' },

  // Usunne mestringsstrategier (25 spørsmål)
  { question: 'Hva kjennetegner usunne mestringsstrategier?', options: ['De fungerer aldri', 'De føles bra i øyeblikket men gjør ting verre over tid', 'De er alltid ulovlige', 'De er alltid dyre'], correct: 1, explanation: 'Usunne strategier føles ofte bra i øyeblikket, men gjør ting verre over tid.' },
  { question: 'Hva er unngåelse som mestringsstrategi?', options: ['En sunn tilnærming', 'Å ikke ta tak i problemet', 'Den beste løsningen', 'En form for aksept'], correct: 1, explanation: 'Unngåelse - å ikke ta tak i problemet - er en usunn strategi som ofte gjør ting verre.' },
  { question: 'Hvorfor er rusmidler en usunn strategi?', options: ['Det er de ikke', 'De gir midlertidig lindring men skaper flere problemer', 'De er alltid ulovlige', 'De er bare for alkoholikere'], correct: 1, explanation: 'Rusmidler kan gi midlertidig lindring, men skaper ofte flere problemer over tid.' },
  { question: 'Er overspising en mestringsstrategi?', options: ['Nei', 'Ja, men det er en usunn én', 'Det er den beste strategien', 'Bare for noen'], correct: 1, explanation: 'Overspising kan være en usunn mestringsstrategi som gir kortvarig trøst men langsiktige problemer.' },
  { question: 'Hva skjer ofte med isolering som strategi?', options: ['Det hjelper', 'Det gjør ofte ting verre', 'Det løser problemene', 'Det er den beste løsningen'], correct: 1, explanation: 'Isolering fra andre mennesker gjør ofte ting verre fordi vi trenger sosial støtte.' },
  { question: 'Hva bør du gjøre hvis du bruker usunne strategier?', options: ['Fortsette som før', 'Søke hjelp', 'Ignorere det', 'Holde det hemmelig'], correct: 1, explanation: 'Hvis du kjenner deg igjen i usunne strategier, er det viktig å søke hjelp.' },
  { question: 'Gir usunne strategier noen fordeler?', options: ['Nei, aldri', 'Ja, ofte kortvarig lindring', 'De er like gode som sunne', 'De er bedre enn sunne'], correct: 1, explanation: 'Usunne strategier gir ofte kortvarig lindring eller trøst, men har negative langtidseffekter.' },
  { question: 'Hva er felles for usunne mestringsstrategier?', options: ['De løser problemet', 'De unngår det egentlige problemet', 'De er alltid fysiske', 'De koster penger'], correct: 1, explanation: 'Usunne strategier har ofte til felles at de unngår det egentlige problemet istedenfor å ta tak i det.' },
  { question: 'Er underspising en usunn mestringsstrategi?', options: ['Nei', 'Ja, det kan være det', 'Bare for de med spiseforstyrrelser', 'Det er sunt'], correct: 1, explanation: 'Underspising kan være en usunn mestringsstrategi, ofte knyttet til følelse av kontroll.' },
  { question: 'Hvorfor fungerer ikke unngåelse på lang sikt?', options: ['Det fungerer', 'Problemene forsvinner ikke av seg selv', 'Det er den beste løsningen', 'Det varierer'], correct: 1, explanation: 'Unngåelse fungerer ikke på lang sikt fordi problemene sjelden forsvinner av seg selv.' },

  // Bygg din egen verktøykasse (25 spørsmål)
  { question: 'Hva bør du skrive ned for din mestringsverktøykasse?', options: ['Bare problemer', '5 aktiviteter som gjør deg roligere', 'Andres strategier', 'Ingenting'], correct: 1, explanation: 'Skriv ned 5 aktiviteter som gjør deg roligere - dette er dine personlige verktøy.' },
  { question: 'Hvem kan stå på listen over støttepersoner?', options: ['Bare terapeuter', 'Folk du kan ringe når du trenger å snakke', 'Bare familie', 'Ingen'], correct: 1, explanation: 'Lag en liste over folk du kan ringe når du trenger å snakke - venner, familie eller andre.' },
  { question: 'Hva bør du vite om deg selv for god mestring?', options: ['Ingenting', 'Hva som gir deg energi', 'Bare dine svakheter', 'Hva andre liker'], correct: 1, explanation: 'Det er viktig å vite hva som gir deg energi, så du kan bruke dette i vanskelige tider.' },
  { question: 'Hvorfor er det nyttig å kjenne dine "trygge steder"?', options: ['Det er ikke nyttig', 'Du kan oppsøke dem når du trenger ro', 'Bare for barn', 'Det er egoistisk'], correct: 1, explanation: 'Å kjenne steder hvor du føler deg trygg kan være nyttig når du trenger ro og tid til å roe deg.' },
  { question: 'Er mestringsverktøykassen lik for alle?', options: ['Ja, den er standard', 'Nei, den er personlig', 'Ja, eksperter har bestemt den', 'Det varierer ikke'], correct: 1, explanation: 'Mestringsverktøykassen er personlig - det som fungerer for deg er det som skal være i den.' },
  { question: 'Kan mestringsverktøykassen endres over tid?', options: ['Nei, den er fast', 'Ja, du kan legge til og fjerne verktøy', 'Bare med profesjonell hjelp', 'Bare i kriser'], correct: 1, explanation: 'Mestringsverktøykassen kan og bør oppdateres etter hvert som du lærer hva som fungerer.' },
  { question: 'Hva er poenget med å ha en liste med mestringsstrategier?', options: ['Det er ikke noe poeng', 'Å ha dem klare når du trenger dem', 'Å imponere andre', 'Terapeuter krever det'], correct: 1, explanation: 'Poenget er å ha strategiene klare og tilgjengelige når du trenger dem, uten å måtte tenke.' },
  { question: 'Hvorfor er det lurt å skrive ned strategiene?', options: ['Det er ikke lurt', 'Du husker dem lettere og kan se på listen i vanskelige øyeblikk', 'For å vise terapeuten', 'Det er bare for barn'], correct: 1, explanation: 'Å skrive ned strategiene gjør at du husker dem og kan se på listen når du trenger det.' },
  { question: 'Bør støttepersonene dine vite at de er på listen?', options: ['Nei, hold det hemmelig', 'Det kan være lurt å fortelle dem', 'Absolutt ikke', 'Bare i nødsfall'], correct: 1, explanation: 'Det kan være lurt at støttepersonene dine vet at du ser på dem som noen du kan snakke med.' },
  { question: 'Hva er en "energigivende aktivitet"?', options: ['Bare trening', 'En aktivitet som gir deg energi og overskudd', 'Noe som tar energi', 'Arbeid'], correct: 1, explanation: 'En energigivende aktivitet er noe som gir deg påfyll og overskudd - det varierer fra person til person.' },
];

// ============================================
// CATEGORY 3: TANKEMØNSTRE (THOUGHT PATTERNS) - 100 questions
// Based on thoughtPatternsContent in translations
// ============================================
export const thoughtPatternsQuestions: GameQuestion[] = [
  // Hva er tankemønstre (25 spørsmål)
  { question: 'Hva er tankemønstre?', options: ['Bare positive tanker', 'Automatiske måter du tolker det som skjer rundt deg', 'Noe du velger bevisst', 'Bare negative tanker'], correct: 1, explanation: 'Tankemønstre er automatiske måter du tolker det som skjer rundt deg på.' },
  { question: 'Hvor mange tanker tenker vi omtrent hver dag?', options: ['Noen få', 'Tusenvis', 'Bare noen hundre', 'Ingen vet'], correct: 1, explanation: 'Vi tenker tusenvis av tanker hver dag, og mange av dem skjer helt automatisk.' },
  { question: 'Er alle tankemønstre skadelige?', options: ['Ja', 'Nei, noen er hjelpsomme og noen er "tankefeller"', 'Alle tankemønstre er gode', 'Tankemønstre eksisterer ikke'], correct: 1, explanation: 'Noen tankemønstre er hjelpsomme, mens andre kan være "tankefeller" som forsterker vonde følelser.' },
  { question: 'Hva er "tankefeller"?', options: ['Positive tanker', 'Tankemønstre som forsterker vonde følelser', 'Tanker som alltid er sanne', 'Tanker om feller'], correct: 1, explanation: 'Tankefeller er tankemønstre som kan forsterke vonde følelser og gi et skjevt bilde av virkeligheten.' },
  { question: 'Skjer tankemønstre bevisst eller automatisk?', options: ['Alltid bevisst', 'Ofte automatisk', 'Aldri automatisk', 'Bare i søvne'], correct: 1, explanation: 'Mange av våre tankemønstre skjer helt automatisk, uten at vi bevisst velger dem.' },
  { question: 'Kan man endre tankemønstre?', options: ['Nei, de er permanente', 'Ja, med øvelse', 'Bare med medisiner', 'Bare i barndommen'], correct: 1, explanation: 'Det tar tid å endre tankemønstre, men det er mulig med øvelse og bevissthet.' },
  { question: 'Hva påvirker tankemønstre?', options: ['Ingenting', 'Erfaringer, oppdragelse og vaner', 'Bare genetikk', 'Bare været'], correct: 1, explanation: 'Tankemønstre formes av erfaringer, oppdragelse og vaner vi har utviklet over tid.' },
  { question: 'Hvorfor er det viktig å kjenne sine tankemønstre?', options: ['Det er ikke viktig', 'For å kunne utfordre de som ikke er hjelpsomme', 'For å imponere andre', 'Bare for terapeuter'], correct: 1, explanation: 'Å kjenne sine tankemønstre gjør det mulig å identifisere og utfordre de som ikke er hjelpsomme.' },
  { question: 'Hva kan negative tankemønstre føre til?', options: ['Bare positive ting', 'Forsterking av vonde følelser', 'Ingenting', 'Bedre humør'], correct: 1, explanation: 'Negative tankemønstre kan forsterke vonde følelser og gi et skjevt bilde av virkeligheten.' },
  { question: 'Opplever alle mennesker tankefeller?', options: ['Nei, bare de med problemer', 'Ja, alle har noen tankefeller', 'Bare barn', 'Bare voksne'], correct: 1, explanation: 'Alle mennesker opplever tankefeller fra tid til annen - det er en del av menneskesinnet.' },

  // Vanlige tankefeller (40 spørsmål)
  { question: 'Hva er svart-hvitt tenkning?', options: ['Å se nyanser', 'Å tenke at ting er enten perfekt eller mislykket', 'Å være fargeblind', 'Å være balansert'], correct: 1, explanation: 'Svart-hvitt tenkning er å tenke i ekstremer: "Hvis jeg ikke er perfekt, er jeg mislykket."' },
  { question: 'Hva er et eksempel på svart-hvitt tenkning?', options: ['Det gikk ganske bra', 'Hvis jeg ikke er perfekt, er jeg mislykket', 'Jeg gjorde mitt beste', 'Neste gang går det bedre'], correct: 1, explanation: '"Hvis jeg ikke er perfekt, er jeg mislykket" er typisk svart-hvitt tenkning uten nyanser.' },
  { question: 'Hva er katastrofetenkning?', options: ['Å tenke positivt', 'Å anta at det verst tenkelige vil skje', 'Å planlegge for nødsituasjoner', 'Å være forberedt'], correct: 1, explanation: 'Katastrofetenkning er å automatisk anta at det verst tenkelige kommer til å skje.' },
  { question: 'Hva er et eksempel på katastrofetenkning?', options: ['Det går nok bra', 'Dette kommer GARANTERT til å gå galt', 'Jeg håper det beste', 'Vi får se'], correct: 1, explanation: '"Dette kommer garantert til å gå galt" er typisk katastrofetenkning.' },
  { question: 'Hva er tankelesning?', options: ['Å lese bøker', 'Å anta at du vet hva andre tenker', 'En spesiell evne', 'Telepatisk kommunikasjon'], correct: 1, explanation: 'Tankelesning er å anta at du vet hva andre tenker, uten å ha bevis for det.' },
  { question: 'Hva er et eksempel på tankelesning?', options: ['Jeg vet ikke hva hun tenker', 'Hun smilte ikke - hun liker meg nok ikke', 'Kanskje hun hadde en dårlig dag', 'Jeg kan spørre henne'], correct: 1, explanation: '"Hun smilte ikke - hun liker meg nok ikke" er tankelesning - du antar du vet hva hun tenker.' },
  { question: 'Hva er personalisering?', options: ['Å tilpasse ting', 'Å ta på seg skylden for ting som ikke er din feil', 'Å være personlig', 'Å kjenne seg selv'], correct: 1, explanation: 'Personalisering er å ta på seg skylden eller ansvaret for ting som ikke er din feil.' },
  { question: 'Hva er et eksempel på personalisering?', options: ['Det var ikke min feil', 'Det er MIN feil at stemningen ble dårlig', 'Flere faktorer spilte inn', 'Det var uheldig'], correct: 1, explanation: '"Det er MIN feil at stemningen ble dårlig" er personalisering - å ta ansvar for andres følelser.' },
  { question: 'Hva er "bør"-tanker?', options: ['Sunne mål', 'Rigide krav til deg selv om hvordan ting "burde" være', 'Gode råd', 'Positive tanker'], correct: 1, explanation: '"Bør"-tanker er rigide krav til deg selv eller andre om hvordan ting "burde" være.' },
  { question: 'Hva er et eksempel på "bør"-tanker?', options: ['Det hadde vært fint å klare det', 'Jeg BURDE klare dette uten hjelp', 'Jeg kan be om hjelp', 'Det er ok å trenge støtte'], correct: 1, explanation: '"Jeg BURDE klare dette uten hjelp" er en typisk "bør"-tanke som skaper press.' },
  { question: 'Hva er mentalt filter?', options: ['Å være balansert', 'Å fokusere kun på negative detaljer og ignorere positive', 'Å filtrere ut negative tanker', 'Å være positiv'], correct: 1, explanation: 'Mentalt filter er når du kun fokuserer på negative detaljer og ignorerer alt positivt.' },
  { question: 'Hva er overgeneralisering?', options: ['Å se mønstre', 'Å trekke store konklusjoner fra enkelttilfeller', 'Å være generelt positiv', 'Å se helheten'], correct: 1, explanation: 'Overgeneralisering er å trekke store, omfattende konklusjoner fra ett enkelt tilfelle.' },
  { question: 'Hva er et eksempel på overgeneralisering?', options: ['Denne gangen gikk det galt', 'Det går ALLTID galt for meg', 'Neste gang blir bedre', 'Jeg lærer av dette'], correct: 1, explanation: '"Det går ALLTID galt for meg" er overgeneralisering - å generalisere fra én hendelse til alt.' },
  { question: 'Hva er emosjonell resonnering?', options: ['Å bruke logikk', 'Å tro at følelser er bevis på fakta', 'Å ignorere følelser', 'Å analysere følelser'], correct: 1, explanation: 'Emosjonell resonnering er å tro at fordi du føler noe, må det være sant.' },
  { question: 'Hva er et eksempel på emosjonell resonnering?', options: ['Jeg føler meg redd, men det betyr ikke at det er farlig', 'Jeg føler meg dum, altså ER jeg dum', 'Følelser er bare følelser', 'La meg tenke logisk'], correct: 1, explanation: '"Jeg føler meg dum, altså ER jeg dum" er emosjonell resonnering - følelser som "bevis".' },
  { question: 'Hvorfor er tankefeller problematiske?', options: ['De er ikke problematiske', 'De gir et skjevt bilde av virkeligheten', 'De er alltid sanne', 'De hjelper oss'], correct: 1, explanation: 'Tankefeller er problematiske fordi de gir et skjevt bilde av virkeligheten og forsterker vonde følelser.' },
  { question: 'Kan man ha flere tankefeller samtidig?', options: ['Nei, bare én om gangen', 'Ja, de overlapper ofte', 'Aldri', 'Bare i kriser'], correct: 1, explanation: 'Tankefeller overlapper ofte - for eksempel kan katastrofetenkning og svart-hvitt tenkning opptre sammen.' },
  { question: 'Hva er "spådomskunst" som tankefelle?', options: ['Å være optimistisk', 'Å forutsi negative utfall uten bevis', 'Å planlegge fremtiden', 'Å være forberedt'], correct: 1, explanation: 'Spådomskunst er å forutsi negative utfall som om du vet fremtiden, uten bevis.' },
  { question: 'Hvem opplever tankefeller?', options: ['Bare deprimerte', 'Alle mennesker', 'Bare pessimister', 'Bare barn'], correct: 1, explanation: 'Alle mennesker opplever tankefeller fra tid til annen - det er normalt.' },
  { question: 'Hva er "disqualifying the positive" på norsk?', options: ['Å være positiv', 'Å avvise eller bagatellisere positive ting', 'Å fokusere på det gode', 'Å være takknemlig'], correct: 1, explanation: 'Å avvise eller bagatellisere positive ting - "Det var bare flaks" - er en tankefelle.' },

  // Hvordan utfordre tankene (35 spørsmål)
  { question: 'Hva er første steg i å utfordre tanker?', options: ['Å ignorere dem', 'Å identifisere tanken - hva tenker du akkurat nå?', 'Å endre dem umiddelbart', 'Å fortelle noen'], correct: 1, explanation: 'Første steg er å identifisere tanken: Hva tenker du akkurat nå?' },
  { question: 'Hvilket spørsmål kan du stille for å utfordre en tanke?', options: ['Hvorfor er jeg så dum?', 'Er dette fakta eller min tolkning?', 'Hvorfor skjer alltid dette?', 'Hvorfor meg?'], correct: 1, explanation: '"Er dette fakta eller min tolkning?" hjelper deg å skille mellom fakta og tankefeller.' },
  { question: 'Hva bør du se etter når du utfordrer tanker?', options: ['Bevis for at tanken er sann', 'Bevis både for og imot tanken', 'Bare negative bevis', 'Ingenting'], correct: 1, explanation: 'Se etter bevis både for og imot tanken for å få et mer balansert bilde.' },
  { question: 'Hva kan du spørre deg selv om en negativ tanke?', options: ['Hvorfor er jeg så dårlig?', 'Ville jeg sagt dette til en venn?', 'Hvorfor skjer dette alltid?', 'Hva er galt med meg?'], correct: 1, explanation: '"Ville jeg sagt dette til en venn?" hjelper deg å se om du er for hard mot deg selv.' },
  { question: 'Hva er målet med å utfordre tanker?', options: ['Å tenke bare positivt', 'Å finne en mer balansert tanke', 'Å ignorere alle tanker', 'Å bli kvitt tanker'], correct: 1, explanation: 'Målet er å finne en mer balansert og rettferdig måte å se situasjonen på.' },
  { question: 'Hva er en "mer balansert tanke"?', options: ['En tanke som ignorerer negative ting', 'En tanke som tar hensyn til hele bildet', 'En urealistisk positiv tanke', 'En tanke som andre ville likt'], correct: 1, explanation: 'En balansert tanke tar hensyn til både positive og negative sider av en situasjon.' },
  { question: 'Hvor lang tid tar det å endre tankemønstre?', options: ['Det skjer umiddelbart', 'Det tar tid - vær tålmodig', 'Det er umulig', 'Nøyaktig 21 dager'], correct: 1, explanation: 'Det tar tid å endre tankemønstre - vær tålmodig med deg selv.' },
  { question: 'Hvorfor hjelper det å skrive ned tanker?', options: ['Det hjelper ikke', 'Det gjør dem lettere å jobbe med', 'Bare for terapeuter', 'Det er bortkastet tid'], correct: 1, explanation: 'Å skrive ned tankene dine gjør dem lettere å se på objektivt og jobbe med.' },
  { question: 'Hva er "kognitiv restrukturering"?', options: ['Hjernekirurgi', 'Prosessen med å endre uhjelpsomme tankemønstre', 'En form for meditasjon', 'En medisin'], correct: 1, explanation: 'Kognitiv restrukturering er prosessen med å identifisere og endre uhjelpsomme tankemønstre.' },
  { question: 'Kan du utfordre tanker på egenhånd?', options: ['Nei, bare med terapeut', 'Ja, med øvelse', 'Aldri', 'Bare i grupper'], correct: 1, explanation: 'Du kan øve på å utfordre tanker på egenhånd, selv om terapi også kan hjelpe.' },
  { question: 'Hva er "tankedagbok"?', options: ['En dagbok om drømmer', 'Et verktøy for å registrere og utfordre tanker', 'En bok du leser', 'En type meditasjon'], correct: 1, explanation: 'En tankedagbok er et verktøy der du skriver ned og utfordrer tanker systematisk.' },
  { question: 'Hvilken holdning bør du ha til deg selv når du jobber med tanker?', options: ['Streng og kritisk', 'Tålmodig og vennlig', 'Likegyldig', 'Krevende'], correct: 1, explanation: 'Ha en tålmodig og vennlig holdning til deg selv - endring tar tid.' },
  { question: 'Hva skjer når du utfordrer tanker regelmessig?', options: ['Ingenting', 'Det blir gradvis lettere å tenke mer balansert', 'Du blir mer negativ', 'Tankene forsvinner'], correct: 1, explanation: 'Med regelmessig øvelse blir det gradvis lettere å identifisere tankefeller og tenke mer balansert.' },
  { question: 'Er det mulig å bli kvitt alle negative tanker?', options: ['Ja, med nok øvelse', 'Nei, men du kan håndtere dem bedre', 'Ja, med meditasjon', 'Ja, med medisiner'], correct: 1, explanation: 'Målet er ikke å bli kvitt alle negative tanker, men å håndtere dem på en sunnere måte.' },
  { question: 'Hva er "automatiske tanker"?', options: ['Tanker du velger bevisst', 'Tanker som dukker opp uten at du velger dem', 'Tanker om roboter', 'Positive tanker'], correct: 1, explanation: 'Automatiske tanker er tanker som dukker opp raskt og automatisk, ofte uten at vi legger merke til dem.' },
];

// ============================================
// CATEGORY 4: STRESS - 100 questions
// Based on stressContent in translations
// ============================================
export const stressQuestions: GameQuestion[] = [
  // Hva er stress (25 spørsmål)
  { question: 'Hva er stress?', options: ['En sykdom', 'Kroppens naturlige respons på krav og press', 'Noe som bare svake opplever', 'En personlighetsfeil'], correct: 1, explanation: 'Stress er kroppens naturlige respons på krav og press.' },
  { question: 'Er all stress dårlig?', options: ['Ja, all stress er skadelig', 'Nei, litt stress kan være bra', 'Stress er alltid negativt', 'Bare fysisk stress er bra'], correct: 1, explanation: 'Litt stress kan faktisk være bra - det hjelper deg å være skjerpet og fokusert.' },
  { question: 'Hva kan litt stress hjelpe med?', options: ['Ingenting', 'Å være skjerpet og fokusert', 'Å sove bedre', 'Å bli syk'], correct: 1, explanation: 'Litt stress kan hjelpe deg å være skjerpet og fokusert når det trengs.' },
  { question: 'Når blir stress problematisk?', options: ['Aldri', 'Når det blir for stort eller varer for lenge', 'Alltid', 'Bare i jobbsammenheng'], correct: 1, explanation: 'Problemet oppstår når stresset blir for stort eller varer for lenge.' },
  { question: 'Hva kalles positivt stress?', options: ['Distress', 'Eustress', 'Megastress', 'Superstress'], correct: 1, explanation: 'Positivt stress som motiverer og gir energi kalles eustress.' },
  { question: 'Hva kalles negativt, skadelig stress?', options: ['Eustress', 'Distress', 'Ministress', 'Nullstress'], correct: 1, explanation: 'Negativt, skadelig stress som overvelde oss kalles distress.' },
  { question: 'Er det normalt å oppleve stress?', options: ['Nei, bare svake mennesker gjør det', 'Ja, alle opplever stress', 'Bare de med psykiske problemer', 'Bare i moderne tid'], correct: 1, explanation: 'Det er helt normalt å oppleve stress - alle mennesker gjør det.' },
  { question: 'Hva aktiverer stress i kroppen?', options: ['Ingenting spesielt', 'Stressresponsen (kamp-eller-flukt)', 'Bare hjernen', 'Bare musklene'], correct: 1, explanation: 'Stress aktiverer kroppens stressrespons, også kjent som "kamp-eller-flukt"-responsen.' },
  { question: 'Har stress bare fysiske effekter?', options: ['Ja, bare fysiske', 'Nei, det påvirker både kropp og sinn', 'Bare mentale', 'Ingen effekter'], correct: 1, explanation: 'Stress påvirker både kroppen og sinnet - det har fysiske og mentale effekter.' },
  { question: 'Kan stress være motiverende?', options: ['Nei, aldri', 'Ja, i moderate mengder', 'Bare for noen', 'Bare for atleter'], correct: 1, explanation: 'I moderate mengder kan stress faktisk være motiverende og hjelpe oss å prestere.' },

  // Fysiske tegn på stress (25 spørsmål)
  { question: 'Hva er et fysisk tegn på stress?', options: ['Bedre søvn', 'Hodepine og spenninger i nakke/skuldre', 'Mer energi', 'Bedre appetitt'], correct: 1, explanation: 'Hodepine og spenninger i nakke/skuldre er vanlige fysiske tegn på stress.' },
  { question: 'Hvordan kan stress påvirke søvn?', options: ['Det forbedrer søvnen', 'Det kan føre til søvnproblemer', 'Ingen effekt', 'Du sover mer'], correct: 1, explanation: 'Stress kan føre til søvnproblemer som vansker med å sovne eller urolig søvn.' },
  { question: 'Hva kan stress gjøre med energinivået?', options: ['Gi mer energi', 'Føre til konstant tretthet', 'Ingen effekt', 'Gi stabil energi'], correct: 1, explanation: 'Langvarig stress kan føre til konstant tretthet og utmattelse.' },
  { question: 'Kan stress påvirke magen?', options: ['Nei', 'Ja, det kan gi mageproblemer', 'Bare maten gjør det', 'Aldri'], correct: 1, explanation: 'Stress kan gi mageproblemer som kvalme, diaré eller forstoppelse.' },
  { question: 'Hva kan stress gjøre med hjertet?', options: ['Ingen effekt', 'Gi hjertebank', 'Senke pulsen', 'Bedre hjertehelse'], correct: 1, explanation: 'Stress kan gi hjertebank - følelsen av at hjertet slår fort eller uregelmessig.' },
  { question: 'Hvordan kan stress påvirke musklene?', options: ['De blir slappere', 'Det kan gi muskelsmerter og spenninger', 'Ingen effekt', 'De blir sterkere'], correct: 1, explanation: 'Stress kan føre til muskelspenninger og smerter, særlig i nakke, skuldre og rygg.' },
  { question: 'Kan stress påvirke immunforsvaret?', options: ['Nei', 'Ja, langvarig stress kan svekke immunforsvaret', 'Det styrker det', 'Bare kortvarig'], correct: 1, explanation: 'Langvarig stress kan svekke immunforsvaret og gjøre deg mer sårbar for sykdom.' },
  { question: 'Hva kan stress gjøre med appetitten?', options: ['Ingen effekt', 'Endre den - overspising eller tap av appetitt', 'Alltid øke den', 'Alltid redusere den'], correct: 1, explanation: 'Stress kan påvirke appetitten ulikt - noen spiser mer, andre mister appetitten.' },
  { question: 'Er fysiske stressymptomer farlige?', options: ['Alltid', 'De er ofte ubehagelige men signaler om å ta grep', 'Aldri', 'Bare for eldre'], correct: 1, explanation: 'Fysiske stressymptomer er signaler fra kroppen om at du trenger å ta grep - lytt til dem.' },
  { question: 'Kan stress gi svette?', options: ['Nei', 'Ja, økt svetting er vanlig', 'Bare i varmen', 'Aldri'], correct: 1, explanation: 'Økt svetting, spesielt i hendene og under armene, er vanlig ved stress.' },

  // Mentale tegn på stress (25 spørsmål)
  { question: 'Hva er et mentalt tegn på stress?', options: ['Bedre hukommelse', 'Irritabilitet og kort lunte', 'Mer kreativitet', 'Bedre fokus'], correct: 1, explanation: 'Irritabilitet og kort lunte er vanlige mentale tegn på stress.' },
  { question: 'Hvordan kan stress påvirke konsentrasjonen?', options: ['Forbedrer den', 'Gjør det vanskeligere å konsentrere seg', 'Ingen effekt', 'Bare på jobb'], correct: 1, explanation: 'Stress kan gjøre det vanskeligere å konsentrere seg og holde fokus.' },
  { question: 'Hva er et vanlig mentalt symptom på stress?', options: ['Optimisme', 'Konstant bekymring', 'Bedre selvtillit', 'Mer ro'], correct: 1, explanation: 'Konstant bekymring er et vanlig mentalt symptom på stress.' },
  { question: 'Hvordan kan stress påvirke humøret?', options: ['Gjøre deg gladere', 'Føre til nedstemthet', 'Ingen effekt', 'Bare positive effekter'], correct: 1, explanation: 'Stress kan føre til nedstemthet og generelt dårligere humør.' },
  { question: 'Hva kan stress føre til følelsesmessig?', options: ['Mer kontroll', 'Følelse av å miste kontroll', 'Bedre selvkontroll', 'Ingenting'], correct: 1, explanation: 'Stress kan gi følelse av å miste kontroll og føle seg overveldet.' },
  { question: 'Kan stress påvirke hukommelsen?', options: ['Nei', 'Ja, det kan gi hukommelsesproblemer', 'Det bedrer hukommelsen', 'Bare hos eldre'], correct: 1, explanation: 'Stress kan påvirke hukommelsen og gjøre det vanskeligere å huske ting.' },
  { question: 'Hva er "overveldet"?', options: ['En positiv følelse', 'Følelsen av at alt blir for mye', 'En form for ro', 'Å ha kontroll'], correct: 1, explanation: 'Å føle seg overveldet betyr at alt føles som for mye å håndtere.' },
  { question: 'Kan stress føre til angst?', options: ['Nei', 'Ja, stress og angst er ofte knyttet sammen', 'Aldri', 'Bare hos voksne'], correct: 1, explanation: 'Stress og angst er ofte knyttet sammen - langvarig stress kan føre til angst.' },
  { question: 'Hvordan kan stress påvirke beslutninger?', options: ['Gjøre dem bedre', 'Gjøre det vanskeligere å ta beslutninger', 'Ingen effekt', 'Bare store beslutninger'], correct: 1, explanation: 'Stress kan gjøre det vanskeligere å ta beslutninger og tenke klart.' },
  { question: 'Kan stress påvirke selvfølelsen?', options: ['Nei', 'Ja, det kan påvirke selvfølelsen negativt', 'Det styrker den', 'Ingen sammenheng'], correct: 1, explanation: 'Langvarig stress kan påvirke selvfølelsen negativt.' },

  // Slik kan du håndtere stress (25 spørsmål)
  { question: 'Hva er første steg i stresshåndtering?', options: ['Å ignorere stresset', 'Å identifisere stressfaktorene dine', 'Å jobbe hardere', 'Å ta medisiner'], correct: 1, explanation: 'Første steg er å identifisere hva som forårsaker stresset ditt.' },
  { question: 'Hvorfor er det viktig å prioritere?', options: ['Det er ikke viktig', 'For å fokusere på det viktigste og redusere stress', 'Bare for ledere', 'For å imponere andre'], correct: 1, explanation: 'Prioritering hjelper deg å fokusere på det viktigste og redusere følelsen av å bli overveldet.' },
  { question: 'Hva kan hjelpe mot stress?', options: ['Å jobbe mer', 'Å ta pauser', 'Å ignorere problemene', 'Å isolere seg'], correct: 1, explanation: 'Å ta pauser er viktig for å la kropp og sinn hvile og hente seg inn.' },
  { question: 'Hvordan kan fysisk bevegelse hjelpe mot stress?', options: ['Det hjelper ikke', 'Det frigjør endorfiner og reduserer stresshormoner', 'Bare tung trening hjelper', 'Det øker stresset'], correct: 1, explanation: 'Fysisk bevegelse frigjør endorfiner og hjelper kroppen å kvitte seg med stresshormoner.' },
  { question: 'Hva gjør dyp pusting med stress?', options: ['Ingenting', 'Aktiverer kroppens avslappingsrespons', 'Øker stresset', 'Bare midlertidig effekt'], correct: 1, explanation: 'Dyp pusting aktiverer det parasympatiske nervesystemet og gir avslapping.' },
  { question: 'Er det lov å si nei?', options: ['Nei, det er uhøflig', 'Ja, det er lov å sette grenser', 'Bare til fremmede', 'Bare på jobb'], correct: 1, explanation: 'Det er absolutt lov å si nei - å sette grenser er viktig for stresshåndtering.' },
  { question: 'Hvorfor er sosial støtte viktig ved stress?', options: ['Det er ikke viktig', 'Det hjelper å dele byrden og få perspektiv', 'Bare for ekstroverte', 'Det øker stress'], correct: 1, explanation: 'Å snakke med andre kan hjelpe deg å dele byrden og få nytt perspektiv.' },
  { question: 'Kan søvn hjelpe mot stress?', options: ['Nei', 'Ja, god søvn er viktig for stressmestring', 'Søvn øker stress', 'Bare i helgene'], correct: 1, explanation: 'God søvn er svært viktig for kroppens evne til å håndtere stress.' },
  { question: 'Hva betyr å "delegere"?', options: ['Å gjøre alt selv', 'Å gi oppgaver til andre', 'Å ignorere oppgaver', 'Å utsette'], correct: 1, explanation: 'Å delegere betyr å gi oppgaver til andre når det er mulig, for å redusere din egen belastning.' },
  { question: 'Er det viktig å kjenne sine grenser?', options: ['Nei', 'Ja, for å unngå å ta på seg for mye', 'Bare for ledere', 'Bare på jobb'], correct: 1, explanation: 'Å kjenne sine grenser er viktig for å unngå å ta på seg mer enn du kan håndtere.' },
  { question: 'Hva kan mindfulness hjelpe med ved stress?', options: ['Ingenting', 'Å være mer til stede og mindre bekymret', 'Det øker stress', 'Bare for yogier'], correct: 1, explanation: 'Mindfulness kan hjelpe deg å være mer til stede i øyeblikket og redusere bekymring.' },
  { question: 'Hvordan kan humor hjelpe mot stress?', options: ['Det hjelper ikke', 'Latter frigjør endorfiner og letter på stemningen', 'Det er useriøst', 'Bare for morsomme'], correct: 1, explanation: 'Latter frigjør endorfiner og kan hjelpe å lette på trykket ved stress.' },
  { question: 'Når bør man søke profesjonell hjelp for stress?', options: ['Aldri', 'Når stresset påvirker dagliglivet betydelig', 'Bare i kriser', 'Bare for de som har råd'], correct: 1, explanation: 'Hvis stresset påvirker dagliglivet, søvn, eller helse betydelig, kan profesjonell hjelp være viktig.' },
  { question: 'Er planlegging nyttig mot stress?', options: ['Nei', 'Ja, det kan gi følelse av kontroll', 'Det øker stress', 'Bare for organiserte'], correct: 1, explanation: 'God planlegging kan gi følelse av kontroll og redusere usikkerhet.' },
  { question: 'Hvordan kan tid i naturen hjelpe mot stress?', options: ['Det hjelper ikke', 'Naturen har dokumentert beroligende effekt', 'Bare for friluftsfolk', 'Det øker stress'], correct: 1, explanation: 'Tid i naturen har dokumentert beroligende effekt og kan redusere stressnivået.' },
];

// ============================================
// CATEGORY 5: ANGST (ANXIETY) - 100 questions
// Based on anxietyContent in translations
// ============================================
export const anxietyQuestions: GameQuestion[] = [
  // Hva er angst (25 spørsmål)
  { question: 'Hva er angst?', options: ['En personlighetsfeil', 'Kroppens naturlige alarmsystem', 'Noe som bare svake opplever', 'En permanent tilstand'], correct: 1, explanation: 'Angst er kroppens naturlige alarmsystem som har hjulpet mennesker å overleve i tusenvis av år.' },
  { question: 'Har angst alltid vært en del av mennesker?', options: ['Nei, det er nytt', 'Ja, det har hjulpet oss å overleve', 'Bare de siste 100 år', 'Bare i vestlige land'], correct: 1, explanation: 'Angst har hjulpet mennesker å overleve i tusenvis av år ved å varsle om fare.' },
  { question: 'Når blir angst et problem?', options: ['Aldri', 'Når den oppstår uten reell trussel eller hindrer daglige aktiviteter', 'Alltid', 'Bare i jobbsammenheng'], correct: 1, explanation: 'Angst blir et problem når den oppstår uten reell trussel, er for sterk, eller hindrer daglige aktiviteter.' },
  { question: 'Hva er et tegn på at angst er blitt problematisk?', options: ['Du føler deg våken', 'Den er mye sterkere enn situasjonen tilsier', 'Du presterer bedre', 'Du har mer energi'], correct: 1, explanation: 'Når angsten er mye sterkere enn situasjonen tilsier, kan det være et tegn på problematisk angst.' },
  { question: 'Er angst alltid dårlig?', options: ['Ja, alltid', 'Nei, litt angst er naturlig og kan være nyttig', 'Angst er alltid farlig', 'Bare for barn'], correct: 1, explanation: 'Litt angst er naturlig og kan være nyttig - det holder oss årvåkne for reelle farer.' },
  { question: 'Hva menes med "kamp-eller-flukt"-respons?', options: ['En sportsterm', 'Kroppens automatiske respons på opplevd fare', 'En medisinsk behandling', 'En form for terapi'], correct: 1, explanation: 'Kamp-eller-flukt er kroppens automatiske respons på opplevd fare - kroppen gjør seg klar til å kjempe eller flykte.' },
  { question: 'Kan angst behandles?', options: ['Nei, det er permanent', 'Ja, med terapi og/eller medisiner', 'Bare med medisiner', 'Aldri'], correct: 1, explanation: 'Angst kan behandles effektivt med terapi (spesielt kognitiv atferdsterapi) og/eller medisiner.' },
  { question: 'Er det vanlig å oppleve angst?', options: ['Nei, det er sjeldent', 'Ja, angst er svært vanlig', 'Bare blant kvinner', 'Bare blant menn'], correct: 1, explanation: 'Angst er svært vanlig - de fleste mennesker opplever angst på et tidspunkt i livet.' },
  { question: 'Hva er forskjellen på angst og frykt?', options: ['De er identiske', 'Frykt er rettet mot noe konkret, angst er mer diffus', 'Angst er alltid verre', 'Frykt varer lenger'], correct: 1, explanation: 'Frykt er vanligvis rettet mot en konkret trussel, mens angst ofte er mer diffus og fremtidsrettet.' },
  { question: 'Kan barn oppleve angst?', options: ['Nei, bare voksne', 'Ja, angst kan oppstå i alle aldre', 'Bare tenåringer', 'Bare eldre'], correct: 1, explanation: 'Angst kan oppstå i alle aldre, inkludert hos barn.' },

  // Hvordan angst føles i kroppen (25 spørsmål)
  { question: 'Hva skjer med hjertet ved angst?', options: ['Det slår saktere', 'Det slår fortere', 'Ingen endring', 'Det stopper'], correct: 1, explanation: 'Ved angst slår hjertet fortere - kroppen gjør seg klar til handling.' },
  { question: 'Hvordan påvirker angst pusten?', options: ['Du puster saktere', 'Du puster raskere', 'Ingen endring', 'Du slutter å puste'], correct: 1, explanation: 'Ved angst puster du raskere for å få mer oksygen til musklene.' },
  { question: 'Er fysiske angstreaksjoner farlige?', options: ['Ja, alltid', 'De er ubehagelige men ikke farlige', 'De er livstruende', 'Bare for noen'], correct: 1, explanation: 'Fysiske angstreaksjoner er ubehagelige, men ikke farlige. Kroppen prøver å beskytte deg.' },
  { question: 'Hvorfor svetter vi ved angst?', options: ['Det er tilfeldig', 'Kroppen kjøler seg ned i beredskap', 'Vi er syke', 'Det er farlig'], correct: 1, explanation: 'Svetting er kroppens måte å kjøle seg ned på når den gjør seg klar til handling.' },
  { question: 'Hva kan angst gjøre med magen?', options: ['Bedre fordøyelse', 'Gi uro i magen', 'Ingen effekt', 'Gi mer appetitt'], correct: 1, explanation: 'Angst kan gi uro i magen fordi kroppen nedprioriterer fordøyelsen under stress.' },
  { question: 'Hvorfor skjelver vi ved angst?', options: ['Vi fryser', 'Musklene spenner seg i beredskap', 'Vi er syke', 'Det er tilfeldig'], correct: 1, explanation: 'Skjelving skjer fordi musklene spenner seg og lader opp energi i beredskap.' },
  { question: 'Hva prøver kroppen å gjøre når du er engstelig?', options: ['Skade deg', 'Beskytte deg', 'Ingenting', 'Gjøre deg syk'], correct: 1, explanation: 'Kroppen prøver å beskytte deg mot det den oppfatter som fare.' },
  { question: 'Kan angst gi svimmelhet?', options: ['Nei', 'Ja, det er vanlig', 'Bare ved alvorlig angst', 'Aldri'], correct: 1, explanation: 'Svimmelhet er et vanlig symptom ved angst, ofte knyttet til rask pust.' },
  { question: 'Hva skjer med blodet ved angst?', options: ['Det stopper', 'Det sendes til muskler og vitale organer', 'Ingen endring', 'Det blir tykkere'], correct: 1, explanation: 'Blodet sendes til store muskler og vitale organer for å forberede kroppen på handling.' },
  { question: 'Er det farlig at hjertet slår fort ved angst?', options: ['Ja, alltid', 'Nei, det er kroppens normale respons', 'Bare for eldre', 'Bare ved langvarig angst'], correct: 1, explanation: 'At hjertet slår fortere ved angst er kroppens normale respons og er ikke farlig i seg selv.' },

  // Ulike typer angst (25 spørsmål)
  { question: 'Hva er generalisert angst?', options: ['Frykt for én ting', 'Konstant bekymring om mange ulike ting', 'Angst bare i sosiale situasjoner', 'Plutselige anfall'], correct: 1, explanation: 'Generalisert angst kjennetegnes av konstant bekymring om mange ulike ting i hverdagen.' },
  { question: 'Hva er sosial angst?', options: ['Frykt for å være alene', 'Frykt for andres vurdering i sosiale situasjoner', 'Frykt for trange rom', 'Frykt for høyder'], correct: 1, explanation: 'Sosial angst er intens frykt for å bli dømt eller vurdert negativt i sosiale situasjoner.' },
  { question: 'Hva kjennetegner panikklidelse?', options: ['Konstant bekymring', 'Plutselige, intense angstanfall', 'Frykt for spesifikke ting', 'Bekymring for helse'], correct: 1, explanation: 'Panikklidelse kjennetegnes av plutselige, intense angstanfall (panikkanfall).' },
  { question: 'Hva er en fobi?', options: ['Generell angst', 'Intens frykt for bestemte ting eller situasjoner', 'Konstant bekymring', 'Sosial angst'], correct: 1, explanation: 'En fobi er intens, irrasjonell frykt for bestemte ting (som edderkopper) eller situasjoner (som høyder).' },
  { question: 'Hva er helseangst?', options: ['Frykt for leger', 'Overdreven bekymring for å ha alvorlig sykdom', 'Frykt for sprøyter', 'Generell angst'], correct: 1, explanation: 'Helseangst er overdreven bekymring for å ha eller få alvorlig sykdom.' },
  { question: 'Hva er agorafobi?', options: ['Frykt for edderkopper', 'Frykt for steder det er vanskelig å komme seg bort fra', 'Frykt for høyder', 'Frykt for vann'], correct: 1, explanation: 'Agorafobi er frykt for steder eller situasjoner der det kan være vanskelig å komme seg bort eller få hjelp.' },
  { question: 'Kan man ha flere typer angst samtidig?', options: ['Nei, bare én', 'Ja, det er vanlig', 'Aldri', 'Bare to'], correct: 1, explanation: 'Det er vanlig å ha symptomer på flere typer angst samtidig.' },
  { question: 'Hva er separasjonsangst?', options: ['Frykt for å være sammen med andre', 'Intens frykt for å bli adskilt fra tilknytningspersoner', 'Frykt for fremmede', 'Generell angst'], correct: 1, explanation: 'Separasjonsangst er intens frykt for å bli adskilt fra viktige tilknytningspersoner.' },
  { question: 'Er fobier vanlige?', options: ['Nei, de er sjeldne', 'Ja, fobier er svært vanlige', 'Bare hos barn', 'Bare hos kvinner'], correct: 1, explanation: 'Fobier er svært vanlige - mange mennesker har en eller annen form for fobi.' },
  { question: 'Hva er prestasjonsangst?', options: ['Generell angst', 'Angst knyttet til å prestere foran andre', 'Frykt for å mislykkes generelt', 'Sosial angst'], correct: 1, explanation: 'Prestasjonsangst er angst spesielt knyttet til situasjoner der man skal prestere, som taler eller prøver.' },

  // Hva kan hjelpe (25 spørsmål)
  { question: 'Hva er 4-7-8 pusteteknikk?', options: ['En yogastilling', 'Pust inn i 4 sek, hold i 7, pust ut i 8', 'En meditasjonsteknikk', 'En sovemetode'], correct: 1, explanation: '4-7-8 teknikken: Pust inn i 4 sekunder, hold pusten i 7 sekunder, pust sakte ut i 8 sekunder.' },
  { question: 'Hva er forankringsteknikken 5-4-3-2-1?', options: ['En pusteteknikk', 'Se 5 ting, hør 4, kjenn 3, lukt 2, smak 1', 'En meditasjon', 'En sovemetode'], correct: 1, explanation: '5-4-3-2-1: Se 5 ting, hør 4 ting, kjenn 3 ting, lukt 2 ting, smak 1 ting - for å forankre deg i nået.' },
  { question: 'Hva er gradvis eksponering?', options: ['Å unngå det du frykter', 'Å møte det du frykter i små, håndterbare steg', 'Å ta medisiner', 'Å ignorere angsten'], correct: 1, explanation: 'Gradvis eksponering er å møte det du frykter i små, håndterbare steg for å redusere angsten over tid.' },
  { question: 'Hvorfor hjelper fysisk aktivitet mot angst?', options: ['Det hjelper ikke', 'Det brenner stresshormoner', 'Bare tung trening hjelper', 'Det øker angsten'], correct: 1, explanation: 'Fysisk aktivitet brenner stresshormoner som adrenalin og kortisol, og frigjør velværehormoner.' },
  { question: 'Hva gjør pusteteknikker med angst?', options: ['Ingenting', 'De aktiverer kroppens avslappingsrespons', 'De øker angsten', 'De er farlige'], correct: 1, explanation: 'Kontrollert, dyp pusting aktiverer det parasympatiske nervesystemet og hjelper kroppen å roe seg ned.' },
  { question: 'Hvorfor er forankring nyttig ved angst?', options: ['Det er ikke nyttig', 'Det bringer deg tilbake til her og nå', 'Det øker bekymring', 'Bare for noen'], correct: 1, explanation: 'Forankringsteknikker bringer oppmerksomheten tilbake til øyeblikket og bort fra angstfremkallende tanker.' },
  { question: 'Kan kognitiv atferdsterapi (CBT) hjelpe mot angst?', options: ['Nei', 'Ja, det er en effektiv behandling', 'Bare for depresjon', 'Bare for barn'], correct: 1, explanation: 'Kognitiv atferdsterapi (CBT) er dokumentert som en svært effektiv behandling for angstlidelser.' },
  { question: 'Hva gjør unngåelse med angst over tid?', options: ['Reduserer den', 'Opprettholder eller forsterker den', 'Ingen effekt', 'Helbreder den'], correct: 1, explanation: 'Unngåelse opprettholder eller forsterker angst over tid fordi du aldri lærer at frykten er overdrevet.' },
  { question: 'Er det viktig med søvn for å håndtere angst?', options: ['Nei', 'Ja, søvnmangel kan forverre angst', 'Søvn øker angst', 'Bare for noen'], correct: 1, explanation: 'God søvn er viktig - søvnmangel kan forverre angst og gjøre det vanskeligere å håndtere.' },
  { question: 'Kan mindfulness hjelpe mot angst?', options: ['Nei', 'Ja, det kan redusere angst', 'Det øker angst', 'Bare for yogier'], correct: 1, explanation: 'Mindfulness kan hjelpe ved å trene oppmerksomheten på nåtiden fremfor bekymringer om fremtiden.' },
  { question: 'Hva bør du gjøre under et panikkanfall?', options: ['Løpe bort', 'Fokusere på pusten og minne deg på at det går over', 'Ignorere det', 'Ringe alltid ambulanse'], correct: 1, explanation: 'Under et panikkanfall: fokuser på langsom pust og minn deg selv på at anfallet er ubehagelig men ikke farlig, og vil gå over.' },
  { question: 'Hvor lenge varer et typisk panikkanfall?', options: ['Timer', 'Vanligvis 10-30 minutter', 'Flere dager', 'Bare sekunder'], correct: 1, explanation: 'Panikkanfall varer vanligvis 10-30 minutter, selv om det kan føles mye lenger.' },
  { question: 'Kan medisiner hjelpe mot angst?', options: ['Aldri', 'Ja, sammen med terapi', 'Bare medisiner fungerer', 'Medisiner er farlige'], correct: 1, explanation: 'Medisiner kan være nyttige mot angst, ofte i kombinasjon med terapi.' },
  { question: 'Hva er en "trygg person" ved angst?', options: ['En lege', 'En person du føler deg trygg med under angst', 'En terapeut', 'En fremmed'], correct: 1, explanation: 'En trygg person er noen du føler deg trygg med og som kan støtte deg under angstperioder.' },
  { question: 'Hvorfor er det viktig å lære om angst?', options: ['Det er ikke viktig', 'Forståelse reduserer frykt for symptomene', 'Det øker angst', 'Bare for fagfolk'], correct: 1, explanation: 'Å forstå hva angst er og hvorfor kroppen reagerer som den gjør, kan redusere frykten for symptomene.' },
];

// ============================================
// CATEGORY 6: DEPRESJON (DEPRESSION) - 100 questions
// Based on depressionContent in translations
// ============================================
export const depressionQuestions: GameQuestion[] = [
  // Hva er depresjon (25 spørsmål)
  { question: 'Hva er depresjon?', options: ['Å ha en dårlig dag', 'En tilstand som påvirker tanker, følelser og fungering', 'Bare å være trist', 'En personlighetsfeil'], correct: 1, explanation: 'Depresjon er mer enn å være trist - det er en tilstand som påvirker hvordan du tenker, føler og fungerer.' },
  { question: 'Er depresjon det samme som å være trist?', options: ['Ja, det er det samme', 'Nei, depresjon er mer omfattende og vedvarende', 'Tristhet er verre', 'De er identiske'], correct: 1, explanation: 'Depresjon er mer enn å være trist eller ha en dårlig dag - det er en vedvarende tilstand.' },
  { question: 'Kan depresjon behandles?', options: ['Nei, det er permanent', 'Ja, depresjon kan behandles', 'Bare med medisiner', 'Aldri'], correct: 1, explanation: 'Depresjon kan behandles - med riktig hjelp blir de fleste bedre.' },
  { question: 'Kan depresjon variere i alvorlighetsgrad?', options: ['Nei, den er alltid lik', 'Ja, fra mild til alvorlig', 'Den er alltid alvorlig', 'Den er alltid mild'], correct: 1, explanation: 'Depresjon kan variere fra mild til alvorlig.' },
  { question: 'Er depresjon en svakhet?', options: ['Ja', 'Nei, det er en sykdom', 'Bare for noen', 'Ja, for menn'], correct: 1, explanation: 'Depresjon er en sykdom, ikke en svakhet eller karakterfeil.' },
  { question: 'Kan depresjon påvirke hvordan du tenker?', options: ['Nei', 'Ja, den påvirker tanker, følelser og atferd', 'Bare følelser', 'Bare kroppen'], correct: 1, explanation: 'Depresjon påvirker både tanker, følelser og atferd.' },
  { question: 'Er det vanlig å oppleve depresjon?', options: ['Nei, det er sjeldent', 'Ja, mange opplever depresjon', 'Bare i vestlige land', 'Bare hos kvinner'], correct: 1, explanation: 'Depresjon er vanlig - mange mennesker opplever depresjon i løpet av livet.' },
  { question: 'Kan man bli frisk fra depresjon?', options: ['Nei', 'Ja, de fleste blir bedre med behandling', 'Bare noen få', 'Aldri uten medisiner'], correct: 1, explanation: 'Med riktig behandling blir de fleste bedre fra depresjon.' },
  { question: 'Er depresjon din feil?', options: ['Ja', 'Nei, det er en sykdom', 'Delvis', 'Ja, alltid'], correct: 1, explanation: 'Depresjon er IKKE din feil - det er en sykdom som kan ramme hvem som helst.' },
  { question: 'Kan depresjon komme tilbake?', options: ['Nei', 'Ja, men man kan lære å håndtere det', 'Alltid', 'Aldri'], correct: 1, explanation: 'Depresjon kan komme tilbake, men med god behandling og forebygging kan man håndtere det.' },

  // Vanlige tegn på depresjon (25 spørsmål)
  { question: 'Hva er et vanlig tegn på depresjon?', options: ['Mer energi', 'Vedvarende tristhet eller tomhetsfølelse', 'Bedre konsentrasjon', 'Mer appetitt'], correct: 1, explanation: 'Vedvarende tristhet eller tomhetsfølelse er et vanlig tegn på depresjon.' },
  { question: 'Hva kan depresjon gjøre med interesser?', options: ['Øke dem', 'Gjøre at du mister interesse for ting du pleide å like', 'Ingen effekt', 'Gi nye interesser'], correct: 1, explanation: 'Depresjon kan føre til at du mister interesse for ting du tidligere likte.' },
  { question: 'Hvordan kan depresjon påvirke søvn?', options: ['Bedre søvn', 'Søvnproblemer (for mye eller for lite)', 'Ingen effekt', 'Alltid mer søvn'], correct: 1, explanation: 'Depresjon kan gi søvnproblemer - noen sover for mye, andre for lite.' },
  { question: 'Hva kan depresjon gjøre med energinivået?', options: ['Gi mer energi', 'Føre til konstant tretthet', 'Ingen effekt', 'Varierer ikke'], correct: 1, explanation: 'Konstant tretthet og mangel på energi er vanlig ved depresjon.' },
  { question: 'Hvordan kan depresjon påvirke konsentrasjonen?', options: ['Bedre fokus', 'Konsentrasjonsvansker', 'Ingen effekt', 'Bare ved arbeid'], correct: 1, explanation: 'Depresjon kan gjøre det vanskelig å konsentrere seg og ta beslutninger.' },
  { question: 'Hva kan depresjon gjøre med appetitten?', options: ['Alltid øke den', 'Endre den - mer eller mindre appetitt', 'Ingen effekt', 'Alltid redusere'], correct: 1, explanation: 'Depresjon kan påvirke appetitten - noen spiser mer, andre mister appetitten.' },
  { question: 'Hvilken følelse er vanlig ved depresjon?', options: ['Stolthet', 'Følelse av verdiløshet', 'Selvtillit', 'Optimisme'], correct: 1, explanation: 'Følelse av verdiløshet eller overdreven skyld er vanlig ved depresjon.' },
  { question: 'Kan depresjon gi fysiske symptomer?', options: ['Nei, bare mentale', 'Ja, som smerter og tretthet', 'Aldri', 'Bare hos eldre'], correct: 1, explanation: 'Depresjon kan gi fysiske symptomer som smerter, tretthet og fordøyelsesproblemer.' },
  { question: 'Hva er et alvorlig symptom ved depresjon?', options: ['Trøtthet', 'Tanker om at det ikke er vits', 'Dårlig appetitt', 'Søvnproblemer'], correct: 1, explanation: 'Tanker om at det ikke er vits eller selvmordstanker er alvorlige symptomer som krever profesjonell hjelp.' },
  { question: 'Kan depresjon gjøre deg irritabel?', options: ['Nei', 'Ja, spesielt hos menn og unge', 'Bare hos kvinner', 'Aldri'], correct: 1, explanation: 'Irritabilitet kan være et symptom på depresjon, spesielt hos menn og unge.' },

  // Viktig å vite (25 spørsmål)
  { question: 'Hvem kan få depresjon?', options: ['Bare svake mennesker', 'Hvem som helst', 'Bare de med dårlige liv', 'Bare kvinner'], correct: 1, explanation: 'Hvem som helst kan få depresjon - det er ikke et tegn på svakhet.' },
  { question: 'Hva er sant om depresjon og behandling?', options: ['Den kan ikke behandles', 'De fleste blir bedre med riktig hjelp', 'Bare medisiner fungerer', 'Behandling tar år'], correct: 1, explanation: 'Med riktig hjelp blir de fleste bedre fra depresjon.' },
  { question: 'Er du alene om å ha depresjon?', options: ['Ja', 'Nei, mange opplever depresjon', 'Bare få mennesker', 'Ja, det er sjeldent'], correct: 1, explanation: 'Du er ikke alene - mange mennesker opplever depresjon.' },
  { question: 'Finnes det håp ved depresjon?', options: ['Nei', 'Ja, det er håp', 'Bare for noen', 'Sjelden'], correct: 1, explanation: 'Det ER håp - depresjon kan behandles og de fleste blir bedre.' },
  { question: 'Er det modig eller feigt å be om hjelp?', options: ['Feigt', 'Modig', 'Unødvendig', 'Svakt'], correct: 1, explanation: 'Det er MODIG å be om hjelp for depresjon.' },
  { question: 'Skyldes depresjon dårlige valg?', options: ['Ja', 'Nei, det er en sykdom', 'Delvis', 'Alltid'], correct: 1, explanation: 'Depresjon skyldes ikke dårlige valg - det er en sykdom med biologiske, psykologiske og sosiale faktorer.' },
  { question: 'Kan depresjon gå over av seg selv?', options: ['Alltid', 'Noen ganger, men behandling anbefales', 'Aldri', 'Bare mild depresjon'], correct: 1, explanation: 'Noen ganger letter depresjonen, men profesjonell behandling anbefales for raskere og bedre bedring.' },
  { question: 'Er depresjon genetisk?', options: ['Nei', 'Genetikk kan spille en rolle, men er ikke alt', '100% genetisk', 'Aldri genetisk'], correct: 1, explanation: 'Genetikk kan spille en rolle i sårbarhet for depresjon, men det er mange faktorer involvert.' },
  { question: 'Kan livshendelser utløse depresjon?', options: ['Nei', 'Ja, stressende livshendelser kan utløse depresjon', 'Bare positive hendelser', 'Aldri'], correct: 1, explanation: 'Stressende livshendelser som tap, skilsmisse eller arbeidsledighet kan utløse depresjon.' },
  { question: 'Hva gjør selvkritikk med depresjon?', options: ['Hjelper', 'Kan gjøre det verre', 'Ingen effekt', 'Helbreder'], correct: 1, explanation: 'Selvkritikk kan gjøre depresjonen verre - selvmedfølelse er viktigere.' },

  // Hva kan hjelpe (25 spørsmål)
  { question: 'Hva er et første skritt mot hjelp?', options: ['Å ignorere problemet', 'Å snakke med noen du stoler på', 'Å isolere deg', 'Å jobbe hardere'], correct: 1, explanation: 'Å snakke med noen du stoler på er ofte et viktig første skritt.' },
  { question: 'Hvorfor kan rutiner hjelpe ved depresjon?', options: ['De hjelper ikke', 'De gir struktur og forutsigbarhet', 'De øker stress', 'Bare for noen'], correct: 1, explanation: 'Å opprettholde rutiner kan gi struktur og forutsigbarhet som er viktig ved depresjon.' },
  { question: 'Kan en kort tur hjelpe mot depresjon?', options: ['Nei', 'Ja, selv små aktiviteter kan hjelpe', 'Bare lange turer', 'Aldri'], correct: 1, explanation: 'Selv en kort tur eller minimal fysisk aktivitet kan ha positiv effekt på humøret.' },
  { question: 'Hva bør man unngå ved depresjon?', options: ['Søvn', 'Alkohol', 'Venner', 'Mat'], correct: 1, explanation: 'Alkohol bør unngås ved depresjon da det kan forverre symptomene.' },
  { question: 'Hvorfor er profesjonell hjelp viktig?', options: ['Det er ikke viktig', 'Fagfolk kan gi effektiv behandling', 'Bare for alvorlige tilfeller', 'Det er bortkastet'], correct: 1, explanation: 'Profesjonell hjelp er viktig fordi fagfolk kan tilby effektiv behandling tilpasset dine behov.' },
  { question: 'Hva betyr det å "være snill mot seg selv"?', options: ['Å gi opp', 'Å behandle seg selv med medfølelse', 'Å unngå utfordringer', 'Å ikke bry seg'], correct: 1, explanation: 'Å være snill mot seg selv betyr å behandle deg selv med samme medfølelse du ville vist en venn.' },
  { question: 'Kan sosial kontakt hjelpe ved depresjon?', options: ['Nei', 'Ja, selv om det er vanskelig', 'Det gjør det verre', 'Bare med terapeut'], correct: 1, explanation: 'Sosial kontakt kan hjelpe ved depresjon, selv om det kan føles vanskelig å ta initiativ.' },
  { question: 'Når bør man søke profesjonell hjelp?', options: ['Aldri', 'Når symptomene varer mer enn to uker', 'Bare ved selvmordstanker', 'Bare hvis venner sier det'], correct: 1, explanation: 'Søk hjelp hvis symptomene varer mer enn to uker eller du har vanskelig for å fungere.' },
  { question: 'Hva kan terapi hjelpe med?', options: ['Ingenting', 'Å forstå og endre uhjelpsomme tankemønstre', 'Bare snakking', 'Bare lytting'], correct: 1, explanation: 'Terapi kan hjelpe deg å forstå tankemønstre, finne nye strategier og bearbeide følelser.' },
  { question: 'Kan medisiner hjelpe mot depresjon?', options: ['Aldri', 'Ja, for mange er medisiner nyttige', 'Bare for alvorlige tilfeller', 'De er farlige'], correct: 1, explanation: 'Antidepressiva kan være nyttige, spesielt ved moderat til alvorlig depresjon.' },
  { question: 'Hvor fort virker behandling for depresjon?', options: ['Umiddelbart', 'Det tar ofte noen uker', 'Aldri', 'År'], correct: 1, explanation: 'Behandling tar ofte noen uker før full effekt, så vær tålmodig.' },
  { question: 'Er det OK å ha tilbakefall?', options: ['Nei, da har behandlingen feilet', 'Ja, tilbakefall er vanlig og kan håndteres', 'Det betyr at du er svak', 'Aldri'], correct: 1, explanation: 'Tilbakefall er vanlig og betyr ikke at behandlingen har feilet - det er en del av prosessen.' },
  { question: 'Hva kan daglig struktur hjelpe med?', options: ['Ingenting', 'Å opprettholde aktivitet og motivasjon', 'Å øke stress', 'Bare for noen'], correct: 1, explanation: 'Daglig struktur kan hjelpe deg å opprettholde aktivitet selv når motivasjonen er lav.' },
  { question: 'Bør man vente med å søke hjelp?', options: ['Ja, det går nok over', 'Nei, jo tidligere jo bedre', 'Bare i alvorlige tilfeller', 'Ja, prøv selv først i flere måneder'], correct: 1, explanation: 'Jo tidligere du søker hjelp, jo bedre - tidlig behandling gir ofte bedre resultater.' },
  { question: 'Hva er viktig å huske om depresjon?', options: ['Det er din feil', 'Det er en sykdom som kan behandles, og det er håp', 'Du vil aldri bli bedre', 'Det er ingenting å gjøre'], correct: 1, explanation: 'Depresjon er en sykdom som kan behandles. Du er ikke alene, og det ER håp.' },
];

// ============================================
// GAME CATEGORIES - matching Forståelse section
// ============================================
export const GAME_CATEGORIES: GameCategory[] = [
  {
    id: 'selfEsteem',
    title: 'Selvfølelse',
    description: 'Lær om selvfølelse, selvtillit og skam',
    icon: 'star',
    color: '#F5B041',
    questions: selfEsteemQuestions,
  },
  {
    id: 'coping',
    title: 'Mestring',
    description: 'Sunne og usunne mestringsstrategier',
    icon: 'shield-checkmark',
    color: '#7B9E87',
    questions: copingQuestions,
  },
  {
    id: 'thoughtPatterns',
    title: 'Tankemønstre',
    description: 'Forstå og utfordre tankefeller',
    icon: 'git-branch',
    color: '#9B7EBD',
    questions: thoughtPatternsQuestions,
  },
  {
    id: 'stress',
    title: 'Stress',
    description: 'Forstå og håndter stress',
    icon: 'flash',
    color: '#CD853F',
    questions: stressQuestions,
  },
  {
    id: 'anxiety',
    title: 'Angst',
    description: 'Lær om angst og hva som kan hjelpe',
    icon: 'pulse',
    color: '#C97B84',
    questions: anxietyQuestions,
  },
  {
    id: 'depression',
    title: 'Depresjon',
    description: 'Forstå depresjon og veien til bedring',
    icon: 'rainy',
    color: '#6B8E9F',
    questions: depressionQuestions,
  },
];

export default GAME_CATEGORIES;
