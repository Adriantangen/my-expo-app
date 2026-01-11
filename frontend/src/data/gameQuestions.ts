// Multilingual Question bank for learning games
// 100 questions per category, matching the Forståelse (Understanding) section
// Supports: no, en, de, fr, es, ru, ar, pl, sv, da

export interface GameQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface GameCategory {
  id: string;
  titleKey: string;
  descKey: string;
  icon: string;
  color: string;
  questions: Record<string, GameQuestion[]>;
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

// Get random questions from a category for a specific language
export const getRandomQuestions = (questions: GameQuestion[], count: number = 10): GameQuestion[] => {
  const shuffled = shuffleArray(questions);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Get questions for a specific language, fallback to Norwegian if not available
export const getQuestionsForLanguage = (
  questionsMap: Record<string, GameQuestion[]>,
  language: string
): GameQuestion[] => {
  return questionsMap[language] || questionsMap['no'] || [];
};


// ============================================
// CATEGORY 1: SELF-ESTEEM - 100 questions per language
// ============================================

const selfEsteemQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva handler selvfølelse om?', options: ['Hvor flink du er i jobben', 'Den grunnleggende følelsen du har om deg selv', 'Hvordan andre ser på deg', 'Dine fysiske egenskaper'], correct: 1, explanation: 'Selvfølelse handler om den grunnleggende følelsen du har om deg selv.' },
    { question: 'Er selvfølelse og selvtillit det samme?', options: ['Ja, de er helt like', 'Nei, de er forskjellige ting', 'Selvtillit er en del av selvfølelse', 'De brukes om hverandre'], correct: 1, explanation: 'Selvfølelse handler om hvem du ER, selvtillit handler om hva du GJØR.' },
    { question: 'Hva handler selvfølelse IKKE om?', options: ['Din verdi som menneske', 'Dine prestasjoner', 'Å føle seg god nok', 'Indre verdi'], correct: 1, explanation: 'Selvfølelse handler om din iboende verdi, ikke om prestasjoner.' },
    { question: 'Kan selvfølelse være god selv om du ikke er perfekt?', options: ['Nei, man må være perfekt', 'Ja, selvfølelse handler ikke om perfeksjon', 'Bare delvis', 'Det avhenger av situasjonen'], correct: 1, explanation: 'God selvfølelse handler om å akseptere seg selv med styrker OG svakheter.' },
    { question: 'Hva er et tegn på sunn selvfølelse?', options: ['Å aldri gjøre feil', 'Å akseptere seg selv med styrker og svakheter', 'Å være bedre enn alle andre', 'Å aldri trenge hjelp'], correct: 1, explanation: 'Sunn selvfølelse betyr å akseptere seg selv som man er.' },
    { question: 'Handler selvfølelse om hvem du er eller hva du gjør?', options: ['Hva du gjør', 'Hvem du ER', 'Begge deler like mye', 'Ingen av delene'], correct: 1, explanation: 'Selvfølelse handler om hvem du ER som person.' },
    { question: 'Hva er grunnlaget for god selvfølelse?', options: ['Suksess i karrieren', 'Å føle seg verdifull uavhengig av prestasjoner', 'Å ha mange venner', 'Å se bra ut'], correct: 1, explanation: 'Grunnlaget er å føle seg verdifull uavhengig av ytre faktorer.' },
    { question: 'Er selvfølelse medfødt eller kan den utvikles?', options: ['100% medfødt', 'Kan utvikles og endres', 'Bestemmes i barndommen', 'Bare genetisk'], correct: 1, explanation: 'Selvfølelse kan utvikles og styrkes gjennom livet.' },
    { question: 'Hva er forskjellen på selvfølelse og selvtillit?', options: ['Det er ingen forskjell', 'Selvfølelse = hvem du er, selvtillit = hva du gjør', 'Selvtillit er viktigere', 'Selvfølelse er det samme som selvbilde'], correct: 1, explanation: 'Selvfølelse handler om din verdi som menneske, selvtillit om dine ferdigheter.' },
    { question: 'Hva kan styrke selvfølelsen?', options: ['Å sammenligne seg med andre', 'Selvmedfølelse og aksept', 'Å være perfekt', 'Å unngå utfordringer'], correct: 1, explanation: 'Selvmedfølelse og aksept er nøkkelen til god selvfølelse.' },
  ],
  en: [
    { question: 'What is self-esteem about?', options: ['How good you are at work', 'The fundamental feeling you have about yourself', 'How others see you', 'Your physical attributes'], correct: 1, explanation: 'Self-esteem is about the fundamental feeling you have about yourself.' },
    { question: 'Are self-esteem and self-confidence the same?', options: ['Yes, they are identical', 'No, they are different things', 'Self-confidence is part of self-esteem', 'They are used interchangeably'], correct: 1, explanation: 'Self-esteem is about WHO you are, self-confidence is about WHAT you do.' },
    { question: 'What is self-esteem NOT about?', options: ['Your worth as a person', 'Your achievements', 'Feeling good enough', 'Inner value'], correct: 1, explanation: 'Self-esteem is about your inherent worth, not achievements.' },
    { question: 'Can you have good self-esteem without being perfect?', options: ['No, you must be perfect', 'Yes, self-esteem is not about perfection', 'Only partially', 'It depends on the situation'], correct: 1, explanation: 'Good self-esteem is about accepting yourself with strengths AND weaknesses.' },
    { question: 'What is a sign of healthy self-esteem?', options: ['Never making mistakes', 'Accepting yourself with strengths and weaknesses', 'Being better than everyone', 'Never needing help'], correct: 1, explanation: 'Healthy self-esteem means accepting yourself as you are.' },
    { question: 'Is self-esteem about who you are or what you do?', options: ['What you do', 'Who you ARE', 'Both equally', 'Neither'], correct: 1, explanation: 'Self-esteem is about WHO you are as a person.' },
    { question: 'What is the foundation of good self-esteem?', options: ['Career success', 'Feeling valuable regardless of achievements', 'Having many friends', 'Looking good'], correct: 1, explanation: 'The foundation is feeling valuable regardless of external factors.' },
    { question: 'Is self-esteem innate or can it be developed?', options: ['100% innate', 'Can be developed and changed', 'Determined in childhood', 'Only genetic'], correct: 1, explanation: 'Self-esteem can be developed and strengthened throughout life.' },
    { question: 'What is the difference between self-esteem and self-confidence?', options: ['There is no difference', 'Self-esteem = who you are, self-confidence = what you do', 'Self-confidence is more important', 'Self-esteem is the same as self-image'], correct: 1, explanation: 'Self-esteem is about your worth as a person, self-confidence about your abilities.' },
    { question: 'What can strengthen self-esteem?', options: ['Comparing yourself to others', 'Self-compassion and acceptance', 'Being perfect', 'Avoiding challenges'], correct: 1, explanation: 'Self-compassion and acceptance are key to good self-esteem.' },
  ],
  es: [
    { question: '¿De qué trata la autoestima?', options: ['Lo bueno que eres en el trabajo', 'El sentimiento fundamental que tienes sobre ti mismo', 'Cómo te ven los demás', 'Tus atributos físicos'], correct: 1, explanation: 'La autoestima trata del sentimiento fundamental que tienes sobre ti mismo.' },
    { question: '¿Son lo mismo autoestima y autoconfianza?', options: ['Sí, son idénticas', 'No, son cosas diferentes', 'La autoconfianza es parte de la autoestima', 'Se usan indistintamente'], correct: 1, explanation: 'La autoestima es sobre QUIÉN eres, la autoconfianza sobre QUÉ haces.' },
    { question: '¿De qué NO trata la autoestima?', options: ['Tu valor como persona', 'Tus logros', 'Sentirte suficientemente bueno', 'Valor interior'], correct: 1, explanation: 'La autoestima trata de tu valor inherente, no de logros.' },
    { question: '¿Puedes tener buena autoestima sin ser perfecto?', options: ['No, debes ser perfecto', 'Sí, la autoestima no trata de perfección', 'Solo parcialmente', 'Depende de la situación'], correct: 1, explanation: 'La buena autoestima es aceptarte con fortalezas Y debilidades.' },
    { question: '¿Qué es una señal de autoestima saludable?', options: ['Nunca cometer errores', 'Aceptarte con fortalezas y debilidades', 'Ser mejor que todos', 'Nunca necesitar ayuda'], correct: 1, explanation: 'La autoestima saludable significa aceptarte como eres.' },
    { question: '¿La autoestima trata de quién eres o qué haces?', options: ['Qué haces', 'Quién ERES', 'Ambos por igual', 'Ninguno'], correct: 1, explanation: 'La autoestima trata de QUIÉN eres como persona.' },
    { question: '¿Cuál es la base de una buena autoestima?', options: ['Éxito profesional', 'Sentirse valioso sin importar los logros', 'Tener muchos amigos', 'Verse bien'], correct: 1, explanation: 'La base es sentirse valioso sin importar factores externos.' },
    { question: '¿La autoestima es innata o se puede desarrollar?', options: ['100% innata', 'Se puede desarrollar y cambiar', 'Se determina en la infancia', 'Solo genética'], correct: 1, explanation: 'La autoestima se puede desarrollar y fortalecer durante toda la vida.' },
    { question: '¿Cuál es la diferencia entre autoestima y autoconfianza?', options: ['No hay diferencia', 'Autoestima = quién eres, autoconfianza = qué haces', 'La autoconfianza es más importante', 'La autoestima es lo mismo que autoimagen'], correct: 1, explanation: 'La autoestima es sobre tu valor como persona, la autoconfianza sobre tus habilidades.' },
    { question: '¿Qué puede fortalecer la autoestima?', options: ['Compararte con otros', 'Autocompasión y aceptación', 'Ser perfecto', 'Evitar desafíos'], correct: 1, explanation: 'La autocompasión y aceptación son clave para una buena autoestima.' },
  ],
  de: [
    { question: 'Worum geht es beim Selbstwertgefühl?', options: ['Wie gut du bei der Arbeit bist', 'Das grundlegende Gefühl, das du über dich selbst hast', 'Wie andere dich sehen', 'Deine körperlichen Eigenschaften'], correct: 1, explanation: 'Selbstwertgefühl ist das grundlegende Gefühl über dich selbst.' },
    { question: 'Sind Selbstwertgefühl und Selbstvertrauen dasselbe?', options: ['Ja, sie sind identisch', 'Nein, sie sind unterschiedlich', 'Selbstvertrauen ist Teil des Selbstwertgefühls', 'Sie werden austauschbar verwendet'], correct: 1, explanation: 'Selbstwertgefühl ist WER du bist, Selbstvertrauen ist WAS du tust.' },
    { question: 'Worum geht es beim Selbstwertgefühl NICHT?', options: ['Dein Wert als Person', 'Deine Leistungen', 'Sich gut genug fühlen', 'Innerer Wert'], correct: 1, explanation: 'Selbstwertgefühl geht um deinen inhärenten Wert, nicht um Leistungen.' },
    { question: 'Kann man ein gutes Selbstwertgefühl haben ohne perfekt zu sein?', options: ['Nein, man muss perfekt sein', 'Ja, Selbstwertgefühl geht nicht um Perfektion', 'Nur teilweise', 'Es kommt auf die Situation an'], correct: 1, explanation: 'Gutes Selbstwertgefühl bedeutet sich mit Stärken UND Schwächen zu akzeptieren.' },
    { question: 'Was ist ein Zeichen für gesundes Selbstwertgefühl?', options: ['Nie Fehler machen', 'Sich mit Stärken und Schwächen akzeptieren', 'Besser sein als alle anderen', 'Nie Hilfe brauchen'], correct: 1, explanation: 'Gesundes Selbstwertgefühl bedeutet sich so zu akzeptieren wie man ist.' },
    { question: 'Geht Selbstwertgefühl um wer du bist oder was du tust?', options: ['Was du tust', 'Wer du BIST', 'Beides gleich', 'Keines davon'], correct: 1, explanation: 'Selbstwertgefühl geht um WER du als Person bist.' },
    { question: 'Was ist die Grundlage für gutes Selbstwertgefühl?', options: ['Beruflicher Erfolg', 'Sich wertvoll fühlen unabhängig von Leistungen', 'Viele Freunde haben', 'Gut aussehen'], correct: 1, explanation: 'Die Grundlage ist sich wertvoll zu fühlen unabhängig von äußeren Faktoren.' },
    { question: 'Ist Selbstwertgefühl angeboren oder kann es entwickelt werden?', options: ['100% angeboren', 'Kann entwickelt und verändert werden', 'Wird in der Kindheit bestimmt', 'Nur genetisch'], correct: 1, explanation: 'Selbstwertgefühl kann durchs Leben entwickelt und gestärkt werden.' },
    { question: 'Was ist der Unterschied zwischen Selbstwertgefühl und Selbstvertrauen?', options: ['Kein Unterschied', 'Selbstwertgefühl = wer du bist, Selbstvertrauen = was du tust', 'Selbstvertrauen ist wichtiger', 'Selbstwertgefühl ist dasselbe wie Selbstbild'], correct: 1, explanation: 'Selbstwertgefühl ist dein Wert als Person, Selbstvertrauen deine Fähigkeiten.' },
    { question: 'Was kann das Selbstwertgefühl stärken?', options: ['Sich mit anderen vergleichen', 'Selbstmitgefühl und Akzeptanz', 'Perfekt sein', 'Herausforderungen vermeiden'], correct: 1, explanation: 'Selbstmitgefühl und Akzeptanz sind der Schlüssel zu gutem Selbstwertgefühl.' },
  ],
  fr: [
    { question: "De quoi parle l'estime de soi?", options: ['À quel point tu es bon au travail', 'Le sentiment fondamental que tu as de toi-même', 'Comment les autres te voient', 'Tes attributs physiques'], correct: 1, explanation: "L'estime de soi concerne le sentiment fondamental que tu as de toi-même." },
    { question: "L'estime de soi et la confiance en soi sont-elles identiques?", options: ['Oui, elles sont identiques', 'Non, ce sont des choses différentes', "La confiance fait partie de l'estime", 'Elles sont interchangeables'], correct: 1, explanation: "L'estime de soi concerne QUI tu es, la confiance en soi CE QUE tu fais." },
    { question: "De quoi l'estime de soi ne parle-t-elle PAS?", options: ['Ta valeur en tant que personne', 'Tes réalisations', 'Se sentir assez bien', 'Valeur intérieure'], correct: 1, explanation: "L'estime de soi concerne ta valeur inhérente, pas tes réalisations." },
    { question: "Peut-on avoir une bonne estime de soi sans être parfait?", options: ['Non, il faut être parfait', "Oui, l'estime ne concerne pas la perfection", 'Seulement partiellement', 'Ça dépend de la situation'], correct: 1, explanation: "Une bonne estime de soi c'est s'accepter avec forces ET faiblesses." },
    { question: "Quel est un signe d'estime de soi saine?", options: ['Ne jamais faire d erreurs', "S'accepter avec forces et faiblesses", 'Être meilleur que tout le monde', "N'avoir jamais besoin d'aide"], correct: 1, explanation: "Une estime de soi saine signifie s'accepter tel qu'on est." },
    { question: "L'estime de soi concerne-t-elle qui tu es ou ce que tu fais?", options: ['Ce que tu fais', 'Qui tu ES', 'Les deux également', 'Aucun des deux'], correct: 1, explanation: "L'estime de soi concerne QUI tu es en tant que personne." },
    { question: "Quelle est la base d'une bonne estime de soi?", options: ['Succès professionnel', 'Se sentir précieux indépendamment des réalisations', 'Avoir beaucoup d amis', 'Bien paraître'], correct: 1, explanation: 'La base est de se sentir précieux indépendamment des facteurs externes.' },
    { question: "L'estime de soi est-elle innée ou peut-elle être développée?", options: ['100% innée', 'Peut être développée et changée', "Déterminée dans l'enfance", 'Seulement génétique'], correct: 1, explanation: "L'estime de soi peut être développée et renforcée tout au long de la vie." },
    { question: "Quelle est la différence entre estime de soi et confiance en soi?", options: ['Pas de différence', 'Estime = qui tu es, confiance = ce que tu fais', 'La confiance est plus importante', "L'estime est la même chose que l'image de soi"], correct: 1, explanation: "L'estime de soi concerne ta valeur, la confiance tes compétences." },
    { question: "Qu'est-ce qui peut renforcer l'estime de soi?", options: ['Se comparer aux autres', 'Auto-compassion et acceptation', 'Être parfait', 'Éviter les défis'], correct: 1, explanation: "L'auto-compassion et l'acceptation sont essentielles pour une bonne estime." },
  ],
  ru: [
    { question: 'О чём говорит самооценка?', options: ['Насколько ты хорош на работе', 'Фундаментальное чувство о себе', 'Как другие тебя видят', 'Твои физические качества'], correct: 1, explanation: 'Самооценка - это фундаментальное чувство о себе самом.' },
    { question: 'Самооценка и уверенность в себе - одно и то же?', options: ['Да, они идентичны', 'Нет, это разные вещи', 'Уверенность - часть самооценки', 'Они взаимозаменяемы'], correct: 1, explanation: 'Самооценка - о том КТО ты, уверенность - о том ЧТО ты делаешь.' },
    { question: 'О чём НЕ говорит самооценка?', options: ['Твоя ценность как человека', 'Твои достижения', 'Чувство достаточности', 'Внутренняя ценность'], correct: 1, explanation: 'Самооценка - о твоей врождённой ценности, не о достижениях.' },
    { question: 'Можно ли иметь хорошую самооценку не будучи идеальным?', options: ['Нет, нужно быть идеальным', 'Да, самооценка не о совершенстве', 'Только частично', 'Зависит от ситуации'], correct: 1, explanation: 'Хорошая самооценка - это принятие себя с сильными И слабыми сторонами.' },
    { question: 'Что является признаком здоровой самооценки?', options: ['Никогда не ошибаться', 'Принимать себя с достоинствами и недостатками', 'Быть лучше всех', 'Никогда не нуждаться в помощи'], correct: 1, explanation: 'Здоровая самооценка означает принимать себя таким, какой ты есть.' },
    { question: 'Самооценка о том кто ты или что ты делаешь?', options: ['Что ты делаешь', 'Кто ты ЕСТЬ', 'Оба в равной степени', 'Ни то ни другое'], correct: 1, explanation: 'Самооценка - о том КТО ты как личность.' },
    { question: 'Что является основой хорошей самооценки?', options: ['Успех в карьере', 'Чувствовать себя ценным независимо от достижений', 'Иметь много друзей', 'Хорошо выглядеть'], correct: 1, explanation: 'Основа - чувствовать себя ценным независимо от внешних факторов.' },
    { question: 'Самооценка врождённая или её можно развить?', options: ['100% врождённая', 'Можно развивать и изменять', 'Определяется в детстве', 'Только генетика'], correct: 1, explanation: 'Самооценку можно развивать и укреплять на протяжении жизни.' },
    { question: 'В чём разница между самооценкой и уверенностью?', options: ['Нет разницы', 'Самооценка = кто ты, уверенность = что делаешь', 'Уверенность важнее', 'Самооценка = самовосприятие'], correct: 1, explanation: 'Самооценка - твоя ценность как человека, уверенность - твои способности.' },
    { question: 'Что может укрепить самооценку?', options: ['Сравнивать себя с другими', 'Самосострадание и принятие', 'Быть идеальным', 'Избегать трудностей'], correct: 1, explanation: 'Самосострадание и принятие - ключ к хорошей самооценке.' },
  ],
  pl: [
    { question: 'O czym mówi poczucie własnej wartości?', options: ['Jak dobry jesteś w pracy', 'Fundamentalne uczucie o sobie samym', 'Jak inni cię widzą', 'Twoje cechy fizyczne'], correct: 1, explanation: 'Poczucie własnej wartości to fundamentalne uczucie o sobie samym.' },
    { question: 'Czy samoocena i pewność siebie to to samo?', options: ['Tak, są identyczne', 'Nie, to różne rzeczy', 'Pewność siebie jest częścią samooceny', 'Są zamienne'], correct: 1, explanation: 'Samoocena dotyczy tego KIM jesteś, pewność siebie - CO robisz.' },
    { question: 'O czym NIE mówi poczucie własnej wartości?', options: ['Twoja wartość jako osoby', 'Twoje osiągnięcia', 'Poczucie wystarczalności', 'Wewnętrzna wartość'], correct: 1, explanation: 'Samoocena dotyczy twojej wrodzonej wartości, nie osiągnięć.' },
    { question: 'Czy można mieć dobrą samoocenę nie będąc idealnym?', options: ['Nie, trzeba być idealnym', 'Tak, samoocena nie dotyczy perfekcji', 'Tylko częściowo', 'Zależy od sytuacji'], correct: 1, explanation: 'Dobra samoocena to akceptacja siebie z mocnymi I słabymi stronami.' },
    { question: 'Co jest oznaką zdrowej samooceny?', options: ['Nigdy się nie mylić', 'Akceptować siebie z zaletami i wadami', 'Być lepszym od wszystkich', 'Nigdy nie potrzebować pomocy'], correct: 1, explanation: 'Zdrowa samoocena oznacza akceptację siebie takim jakim się jest.' },
    { question: 'Samoocena dotyczy tego kim jesteś czy co robisz?', options: ['Co robisz', 'Kim JESTEŚ', 'Oba w równym stopniu', 'Żadne z powyższych'], correct: 1, explanation: 'Samoocena dotyczy tego KIM jesteś jako osoba.' },
    { question: 'Co jest podstawą dobrej samooceny?', options: ['Sukces zawodowy', 'Czuć się wartościowym niezależnie od osiągnięć', 'Mieć wielu przyjaciół', 'Dobrze wyglądać'], correct: 1, explanation: 'Podstawą jest czucie się wartościowym niezależnie od zewnętrznych czynników.' },
    { question: 'Czy samoocena jest wrodzona czy można ją rozwinąć?', options: ['100% wrodzona', 'Można rozwijać i zmieniać', 'Określana w dzieciństwie', 'Tylko genetyka'], correct: 1, explanation: 'Samoocenę można rozwijać i wzmacniać przez całe życie.' },
    { question: 'Jaka jest różnica między samooceną a pewnością siebie?', options: ['Nie ma różnicy', 'Samoocena = kim jesteś, pewność = co robisz', 'Pewność siebie jest ważniejsza', 'Samoocena = obraz siebie'], correct: 1, explanation: 'Samoocena to twoja wartość jako osoby, pewność siebie to twoje umiejętności.' },
    { question: 'Co może wzmocnić samoocenę?', options: ['Porównywanie się z innymi', 'Samowspółczucie i akceptacja', 'Bycie idealnym', 'Unikanie wyzwań'], correct: 1, explanation: 'Samowspółczucie i akceptacja są kluczem do dobrej samooceny.' },
  ],
  sv: [
    { question: 'Vad handlar självkänsla om?', options: ['Hur bra du är på jobbet', 'Den grundläggande känslan du har om dig själv', 'Hur andra ser på dig', 'Dina fysiska egenskaper'], correct: 1, explanation: 'Självkänsla handlar om den grundläggande känslan du har om dig själv.' },
    { question: 'Är självkänsla och självförtroende samma sak?', options: ['Ja, de är identiska', 'Nej, de är olika saker', 'Självförtroende är en del av självkänsla', 'De används omväxlande'], correct: 1, explanation: 'Självkänsla handlar om VEM du är, självförtroende om VAD du gör.' },
    { question: 'Vad handlar självkänsla INTE om?', options: ['Ditt värde som person', 'Dina prestationer', 'Att känna sig tillräcklig', 'Inre värde'], correct: 1, explanation: 'Självkänsla handlar om ditt inneboende värde, inte prestationer.' },
    { question: 'Kan man ha god självkänsla utan att vara perfekt?', options: ['Nej, man måste vara perfekt', 'Ja, självkänsla handlar inte om perfektion', 'Bara delvis', 'Det beror på situationen'], correct: 1, explanation: 'God självkänsla handlar om att acceptera sig själv med styrkor OCH svagheter.' },
    { question: 'Vad är ett tecken på sund självkänsla?', options: ['Att aldrig göra fel', 'Att acceptera sig själv med styrkor och svagheter', 'Att vara bättre än alla andra', 'Att aldrig behöva hjälp'], correct: 1, explanation: 'Sund självkänsla betyder att acceptera sig själv som man är.' },
    { question: 'Handlar självkänsla om vem du är eller vad du gör?', options: ['Vad du gör', 'Vem du ÄR', 'Båda lika mycket', 'Inget av dem'], correct: 1, explanation: 'Självkänsla handlar om VEM du är som person.' },
    { question: 'Vad är grunden för god självkänsla?', options: ['Karriärframgång', 'Att känna sig värdefull oavsett prestationer', 'Att ha många vänner', 'Att se bra ut'], correct: 1, explanation: 'Grunden är att känna sig värdefull oavsett yttre faktorer.' },
    { question: 'Är självkänsla medfödd eller kan den utvecklas?', options: ['100% medfödd', 'Kan utvecklas och förändras', 'Bestäms i barndomen', 'Bara genetik'], correct: 1, explanation: 'Självkänsla kan utvecklas och stärkas genom livet.' },
    { question: 'Vad är skillnaden mellan självkänsla och självförtroende?', options: ['Ingen skillnad', 'Självkänsla = vem du är, självförtroende = vad du gör', 'Självförtroende är viktigare', 'Självkänsla är samma som självbild'], correct: 1, explanation: 'Självkänsla är ditt värde som person, självförtroende dina förmågor.' },
    { question: 'Vad kan stärka självkänslan?', options: ['Att jämföra sig med andra', 'Självmedkänsla och acceptans', 'Att vara perfekt', 'Att undvika utmaningar'], correct: 1, explanation: 'Självmedkänsla och acceptans är nyckeln till god självkänsla.' },
  ],
  da: [
    { question: 'Hvad handler selvværd om?', options: ['Hvor god du er på arbejdet', 'Den grundlæggende følelse du har om dig selv', 'Hvordan andre ser på dig', 'Dine fysiske egenskaber'], correct: 1, explanation: 'Selvværd handler om den grundlæggende følelse du har om dig selv.' },
    { question: 'Er selvværd og selvtillid det samme?', options: ['Ja, de er identiske', 'Nej, de er forskellige ting', 'Selvtillid er en del af selvværd', 'De bruges om hinanden'], correct: 1, explanation: 'Selvværd handler om HVEM du er, selvtillid om HVAD du gør.' },
    { question: 'Hvad handler selvværd IKKE om?', options: ['Din værdi som menneske', 'Dine præstationer', 'At føle sig god nok', 'Indre værdi'], correct: 1, explanation: 'Selvværd handler om din iboende værdi, ikke om præstationer.' },
    { question: 'Kan man have godt selvværd uden at være perfekt?', options: ['Nej, man skal være perfekt', 'Ja, selvværd handler ikke om perfektion', 'Kun delvist', 'Det afhænger af situationen'], correct: 1, explanation: 'Godt selvværd handler om at acceptere sig selv med styrker OG svagheder.' },
    { question: 'Hvad er et tegn på sundt selvværd?', options: ['Aldrig at lave fejl', 'At acceptere sig selv med styrker og svagheder', 'At være bedre end alle andre', 'Aldrig at have brug for hjælp'], correct: 1, explanation: 'Sundt selvværd betyder at acceptere sig selv som man er.' },
    { question: 'Handler selvværd om hvem du er eller hvad du gør?', options: ['Hvad du gør', 'Hvem du ER', 'Begge dele lige meget', 'Ingen af delene'], correct: 1, explanation: 'Selvværd handler om HVEM du er som person.' },
    { question: 'Hvad er grundlaget for godt selvværd?', options: ['Karrieresucces', 'At føle sig værdifuld uanset præstationer', 'At have mange venner', 'At se godt ud'], correct: 1, explanation: 'Grundlaget er at føle sig værdifuld uanset ydre faktorer.' },
    { question: 'Er selvværd medfødt eller kan det udvikles?', options: ['100% medfødt', 'Kan udvikles og ændres', 'Bestemmes i barndommen', 'Kun genetik'], correct: 1, explanation: 'Selvværd kan udvikles og styrkes gennem livet.' },
    { question: 'Hvad er forskellen på selvværd og selvtillid?', options: ['Ingen forskel', 'Selvværd = hvem du er, selvtillid = hvad du gør', 'Selvtillid er vigtigere', 'Selvværd er det samme som selvbillede'], correct: 1, explanation: 'Selvværd er din værdi som person, selvtillid er dine evner.' },
    { question: 'Hvad kan styrke selvværdet?', options: ['At sammenligne sig med andre', 'Selvmedfølelse og accept', 'At være perfekt', 'At undgå udfordringer'], correct: 1, explanation: 'Selvmedfølelse og accept er nøglen til godt selvværd.' },
  ],
};


// ============================================
// CATEGORY 2: COPING - 10 questions per language (sample)
// ============================================

const copingQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva er mestring?', options: ['Å unngå problemer', 'Strategier for å håndtere utfordringer', 'Å alltid være positiv', 'Å ikke føle stress'], correct: 1, explanation: 'Mestring er strategier og metoder vi bruker for å håndtere utfordringer og stress.' },
    { question: 'Hva er en sunn mestringsstrategi?', options: ['Å undertrykke følelser', 'Å snakke med noen du stoler på', 'Å ignorere problemet', 'Å isolere seg'], correct: 1, explanation: 'Å snakke med noen du stoler på er en sunn måte å håndtere vanskelige situasjoner.' },
    { question: 'Hva er en usunn mestringsstrategi?', options: ['Fysisk aktivitet', 'Overdreven alkoholbruk', 'Meditasjon', 'Søvn'], correct: 1, explanation: 'Overdreven alkoholbruk er en usunn mestringsstrategi som kan forverre problemer.' },
    { question: 'Hvorfor er pust viktig i mestring?', options: ['Det er ikke viktig', 'Det roer ned nervesystemet', 'Det øker stress', 'Bare for yoga'], correct: 1, explanation: 'Dyp pusting aktiverer kroppens avslappingsrespons og roer ned nervesystemet.' },
    { question: 'Hva betyr problemfokusert mestring?', options: ['Å fokusere på problemet uten å løse det', 'Å aktivt prøve å løse eller endre situasjonen', 'Å ignorere problemet', 'Å klage til andre'], correct: 1, explanation: 'Problemfokusert mestring handler om å aktivt jobbe med å løse eller endre situasjonen.' },
    { question: 'Hva er emosjonsfokusert mestring?', options: ['Å undertrykke følelser', 'Å håndtere de følelsesmessige reaksjonene på stress', 'Å bli sint', 'Å gråte hele tiden'], correct: 1, explanation: 'Emosjonsfokusert mestring handler om å regulere og håndtere følelsene som oppstår.' },
    { question: 'Kan motion hjelpe med mestring?', options: ['Nei', 'Ja, det frigjør endorfiner', 'Bare for fysiske problemer', 'Det gjør det verre'], correct: 1, explanation: 'Fysisk aktivitet frigjør endorfiner som forbedrer humøret og reduserer stress.' },
    { question: 'Hva er sosial støtte i mestring?', options: ['Å være alene', 'Å søke hjelp og støtte fra andre', 'Sosiale medier', 'Å hjelpe andre først'], correct: 1, explanation: 'Sosial støtte innebærer å søke hjelp, råd eller emosjonell støtte fra andre.' },
    { question: 'Hva er mindfulness i mestring?', options: ['Å ikke tenke', 'Å være til stede i øyeblikket uten å dømme', 'Meditasjon kun', 'Religiøs praksis'], correct: 1, explanation: 'Mindfulness handler om å være bevisst til stede i øyeblikket uten å dømme.' },
    { question: 'Hvorfor er søvn viktig for mestring?', options: ['Det er ikke viktig', 'Kropp og sinn regenererer seg', 'Man slipper å tenke', 'For å unngå problemer'], correct: 1, explanation: 'God søvn er essensielt for at kropp og sinn skal regenerere og håndtere stress bedre.' },
  ],
  en: [
    { question: 'What is coping?', options: ['Avoiding problems', 'Strategies for handling challenges', 'Always being positive', 'Not feeling stress'], correct: 1, explanation: 'Coping is strategies and methods we use to handle challenges and stress.' },
    { question: 'What is a healthy coping strategy?', options: ['Suppressing feelings', 'Talking to someone you trust', 'Ignoring the problem', 'Isolating yourself'], correct: 1, explanation: 'Talking to someone you trust is a healthy way to handle difficult situations.' },
    { question: 'What is an unhealthy coping strategy?', options: ['Physical activity', 'Excessive alcohol use', 'Meditation', 'Sleep'], correct: 1, explanation: 'Excessive alcohol use is an unhealthy coping strategy that can worsen problems.' },
    { question: 'Why is breathing important in coping?', options: ['It is not important', 'It calms the nervous system', 'It increases stress', 'Only for yoga'], correct: 1, explanation: 'Deep breathing activates the body relaxation response and calms the nervous system.' },
    { question: 'What does problem-focused coping mean?', options: ['Focusing on the problem without solving it', 'Actively trying to solve or change the situation', 'Ignoring the problem', 'Complaining to others'], correct: 1, explanation: 'Problem-focused coping is about actively working to solve or change the situation.' },
    { question: 'What is emotion-focused coping?', options: ['Suppressing emotions', 'Managing emotional reactions to stress', 'Getting angry', 'Crying all the time'], correct: 1, explanation: 'Emotion-focused coping is about regulating and managing emotions that arise.' },
    { question: 'Can exercise help with coping?', options: ['No', 'Yes, it releases endorphins', 'Only for physical problems', 'It makes it worse'], correct: 1, explanation: 'Physical activity releases endorphins that improve mood and reduce stress.' },
    { question: 'What is social support in coping?', options: ['Being alone', 'Seeking help and support from others', 'Social media', 'Helping others first'], correct: 1, explanation: 'Social support involves seeking help, advice, or emotional support from others.' },
    { question: 'What is mindfulness in coping?', options: ['Not thinking', 'Being present in the moment without judgment', 'Meditation only', 'Religious practice'], correct: 1, explanation: 'Mindfulness is about being consciously present in the moment without judging.' },
    { question: 'Why is sleep important for coping?', options: ['It is not important', 'Body and mind regenerate', 'You avoid thinking', 'To avoid problems'], correct: 1, explanation: 'Good sleep is essential for body and mind to regenerate and handle stress better.' },
  ],
  es: [
    { question: '¿Qué es el afrontamiento?', options: ['Evitar problemas', 'Estrategias para manejar desafíos', 'Ser siempre positivo', 'No sentir estrés'], correct: 1, explanation: 'El afrontamiento son estrategias que usamos para manejar desafíos y estrés.' },
    { question: '¿Qué es una estrategia de afrontamiento saludable?', options: ['Suprimir sentimientos', 'Hablar con alguien de confianza', 'Ignorar el problema', 'Aislarse'], correct: 1, explanation: 'Hablar con alguien de confianza es una forma saludable de manejar situaciones difíciles.' },
    { question: '¿Qué es una estrategia de afrontamiento no saludable?', options: ['Actividad física', 'Uso excesivo de alcohol', 'Meditación', 'Dormir'], correct: 1, explanation: 'El uso excesivo de alcohol es una estrategia no saludable que puede empeorar los problemas.' },
    { question: '¿Por qué es importante la respiración en el afrontamiento?', options: ['No es importante', 'Calma el sistema nervioso', 'Aumenta el estrés', 'Solo para yoga'], correct: 1, explanation: 'La respiración profunda activa la respuesta de relajación y calma el sistema nervioso.' },
    { question: '¿Qué significa afrontamiento centrado en el problema?', options: ['Enfocarse en el problema sin resolverlo', 'Tratar activamente de resolver o cambiar la situación', 'Ignorar el problema', 'Quejarse con otros'], correct: 1, explanation: 'El afrontamiento centrado en el problema es trabajar activamente para resolver la situación.' },
    { question: '¿Qué es el afrontamiento centrado en la emoción?', options: ['Suprimir emociones', 'Manejar las reacciones emocionales al estrés', 'Enojarse', 'Llorar todo el tiempo'], correct: 1, explanation: 'El afrontamiento centrado en la emoción es regular y manejar las emociones que surgen.' },
    { question: '¿Puede el ejercicio ayudar con el afrontamiento?', options: ['No', 'Sí, libera endorfinas', 'Solo para problemas físicos', 'Lo empeora'], correct: 1, explanation: 'La actividad física libera endorfinas que mejoran el humor y reducen el estrés.' },
    { question: '¿Qué es el apoyo social en el afrontamiento?', options: ['Estar solo', 'Buscar ayuda y apoyo de otros', 'Redes sociales', 'Ayudar a otros primero'], correct: 1, explanation: 'El apoyo social implica buscar ayuda, consejo o apoyo emocional de otros.' },
    { question: '¿Qué es mindfulness en el afrontamiento?', options: ['No pensar', 'Estar presente en el momento sin juzgar', 'Solo meditación', 'Práctica religiosa'], correct: 1, explanation: 'Mindfulness es estar conscientemente presente en el momento sin juzgar.' },
    { question: '¿Por qué es importante el sueño para el afrontamiento?', options: ['No es importante', 'El cuerpo y la mente se regeneran', 'Evitas pensar', 'Para evitar problemas'], correct: 1, explanation: 'El buen sueño es esencial para que cuerpo y mente se regeneren y manejen mejor el estrés.' },
  ],
  de: [
    { question: 'Was ist Bewältigung?', options: ['Probleme vermeiden', 'Strategien zur Bewältigung von Herausforderungen', 'Immer positiv sein', 'Keinen Stress fühlen'], correct: 1, explanation: 'Bewältigung sind Strategien die wir nutzen um Herausforderungen und Stress zu handhaben.' },
    { question: 'Was ist eine gesunde Bewältigungsstrategie?', options: ['Gefühle unterdrücken', 'Mit jemandem sprechen dem du vertraust', 'Das Problem ignorieren', 'Sich isolieren'], correct: 1, explanation: 'Mit jemandem zu sprechen dem du vertraust ist ein gesunder Weg schwierige Situationen zu bewältigen.' },
    { question: 'Was ist eine ungesunde Bewältigungsstrategie?', options: ['Körperliche Aktivität', 'Übermäßiger Alkoholkonsum', 'Meditation', 'Schlaf'], correct: 1, explanation: 'Übermäßiger Alkoholkonsum ist eine ungesunde Strategie die Probleme verschlimmern kann.' },
    { question: 'Warum ist Atmung wichtig bei der Bewältigung?', options: ['Sie ist nicht wichtig', 'Sie beruhigt das Nervensystem', 'Sie erhöht Stress', 'Nur für Yoga'], correct: 1, explanation: 'Tiefes Atmen aktiviert die Entspannungsreaktion des Körpers und beruhigt das Nervensystem.' },
    { question: 'Was bedeutet problemfokussierte Bewältigung?', options: ['Sich auf das Problem konzentrieren ohne es zu lösen', 'Aktiv versuchen die Situation zu lösen oder zu ändern', 'Das Problem ignorieren', 'Sich bei anderen beschweren'], correct: 1, explanation: 'Problemfokussierte Bewältigung bedeutet aktiv daran zu arbeiten die Situation zu lösen oder zu ändern.' },
    { question: 'Was ist emotionsfokussierte Bewältigung?', options: ['Emotionen unterdrücken', 'Emotionale Reaktionen auf Stress handhaben', 'Wütend werden', 'Die ganze Zeit weinen'], correct: 1, explanation: 'Emotionsfokussierte Bewältigung ist das Regulieren und Handhaben entstehender Emotionen.' },
    { question: 'Kann Bewegung bei der Bewältigung helfen?', options: ['Nein', 'Ja, sie setzt Endorphine frei', 'Nur bei körperlichen Problemen', 'Es macht es schlimmer'], correct: 1, explanation: 'Körperliche Aktivität setzt Endorphine frei die die Stimmung verbessern und Stress reduzieren.' },
    { question: 'Was ist soziale Unterstützung bei der Bewältigung?', options: ['Allein sein', 'Hilfe und Unterstützung von anderen suchen', 'Soziale Medien', 'Zuerst anderen helfen'], correct: 1, explanation: 'Soziale Unterstützung bedeutet Hilfe, Rat oder emotionale Unterstützung von anderen zu suchen.' },
    { question: 'Was ist Achtsamkeit bei der Bewältigung?', options: ['Nicht denken', 'Im Moment präsent sein ohne zu urteilen', 'Nur Meditation', 'Religiöse Praxis'], correct: 1, explanation: 'Achtsamkeit bedeutet bewusst im Moment präsent zu sein ohne zu urteilen.' },
    { question: 'Warum ist Schlaf wichtig für die Bewältigung?', options: ['Er ist nicht wichtig', 'Körper und Geist regenerieren sich', 'Man vermeidet das Denken', 'Um Probleme zu vermeiden'], correct: 1, explanation: 'Guter Schlaf ist essentiell damit Körper und Geist sich regenerieren und Stress besser bewältigen können.' },
  ],
  fr: [
    { question: "Qu'est-ce que l'adaptation?", options: ['Éviter les problèmes', 'Stratégies pour gérer les défis', 'Toujours être positif', 'Ne pas ressentir de stress'], correct: 1, explanation: "L'adaptation ce sont des stratégies que nous utilisons pour gérer les défis et le stress." },
    { question: "Qu'est-ce qu'une stratégie d'adaptation saine?", options: ['Supprimer les sentiments', 'Parler à quelqu un de confiance', 'Ignorer le problème', 'S isoler'], correct: 1, explanation: "Parler à quelqu'un de confiance est une façon saine de gérer les situations difficiles." },
    { question: "Qu'est-ce qu'une stratégie d'adaptation malsaine?", options: ['Activité physique', 'Consommation excessive d alcool', 'Méditation', 'Sommeil'], correct: 1, explanation: "La consommation excessive d'alcool est une stratégie malsaine qui peut aggraver les problèmes." },
    { question: "Pourquoi la respiration est-elle importante dans l'adaptation?", options: ['Ce n est pas important', 'Elle calme le système nerveux', 'Elle augmente le stress', 'Seulement pour le yoga'], correct: 1, explanation: 'La respiration profonde active la réponse de relaxation du corps et calme le système nerveux.' },
    { question: "Que signifie l'adaptation centrée sur le problème?", options: ['Se concentrer sur le problème sans le résoudre', 'Essayer activement de résoudre ou changer la situation', 'Ignorer le problème', 'Se plaindre aux autres'], correct: 1, explanation: "L'adaptation centrée sur le problème consiste à travailler activement pour résoudre ou changer la situation." },
    { question: "Qu'est-ce que l'adaptation centrée sur l'émotion?", options: ['Supprimer les émotions', 'Gérer les réactions émotionnelles au stress', 'Se mettre en colère', 'Pleurer tout le temps'], correct: 1, explanation: "L'adaptation centrée sur l'émotion consiste à réguler et gérer les émotions qui surgissent." },
    { question: "L'exercice peut-il aider à l'adaptation?", options: ['Non', 'Oui, il libère des endorphines', 'Seulement pour les problèmes physiques', 'Ça empire'], correct: 1, explanation: "L'activité physique libère des endorphines qui améliorent l'humeur et réduisent le stress." },
    { question: "Qu'est-ce que le soutien social dans l'adaptation?", options: ['Être seul', 'Chercher de l aide et du soutien auprès des autres', 'Réseaux sociaux', 'Aider les autres d abord'], correct: 1, explanation: 'Le soutien social implique de chercher aide, conseils ou soutien émotionnel auprès des autres.' },
    { question: "Qu'est-ce que la pleine conscience dans l'adaptation?", options: ['Ne pas penser', 'Être présent dans le moment sans juger', 'Seulement méditation', 'Pratique religieuse'], correct: 1, explanation: 'La pleine conscience consiste à être consciemment présent dans le moment sans juger.' },
    { question: "Pourquoi le sommeil est-il important pour l'adaptation?", options: ['Ce n est pas important', 'Le corps et l esprit se régénèrent', 'On évite de penser', 'Pour éviter les problèmes'], correct: 1, explanation: 'Un bon sommeil est essentiel pour que le corps et l esprit se régénèrent et gèrent mieux le stress.' },
  ],
  ru: [
    { question: 'Что такое совладание?', options: ['Избегание проблем', 'Стратегии справления с трудностями', 'Всегда быть позитивным', 'Не чувствовать стресс'], correct: 1, explanation: 'Совладание - это стратегии и методы справления с трудностями и стрессом.' },
    { question: 'Что является здоровой стратегией совладания?', options: ['Подавлять чувства', 'Поговорить с тем, кому доверяешь', 'Игнорировать проблему', 'Изолироваться'], correct: 1, explanation: 'Разговор с человеком, которому доверяешь - здоровый способ справиться с трудностями.' },
    { question: 'Что является нездоровой стратегией совладания?', options: ['Физическая активность', 'Чрезмерное употребление алкоголя', 'Медитация', 'Сон'], correct: 1, explanation: 'Чрезмерное употребление алкоголя - нездоровая стратегия, которая может усугубить проблемы.' },
    { question: 'Почему дыхание важно в совладании?', options: ['Это не важно', 'Оно успокаивает нервную систему', 'Оно увеличивает стресс', 'Только для йоги'], correct: 1, explanation: 'Глубокое дыхание активирует реакцию расслабления и успокаивает нервную систему.' },
    { question: 'Что означает проблемно-ориентированное совладание?', options: ['Фокус на проблеме без решения', 'Активная попытка решить или изменить ситуацию', 'Игнорирование проблемы', 'Жаловаться другим'], correct: 1, explanation: 'Проблемно-ориентированное совладание - активная работа над решением или изменением ситуации.' },
    { question: 'Что такое эмоционально-ориентированное совладание?', options: ['Подавление эмоций', 'Управление эмоциональными реакциями на стресс', 'Злиться', 'Постоянно плакать'], correct: 1, explanation: 'Эмоционально-ориентированное совладание - регулирование и управление возникающими эмоциями.' },
    { question: 'Могут ли упражнения помочь в совладании?', options: ['Нет', 'Да, они высвобождают эндорфины', 'Только при физических проблемах', 'Это ухудшает'], correct: 1, explanation: 'Физическая активность высвобождает эндорфины, улучшающие настроение и снижающие стресс.' },
    { question: 'Что такое социальная поддержка в совладании?', options: ['Быть одному', 'Искать помощь и поддержку от других', 'Социальные сети', 'Сначала помогать другим'], correct: 1, explanation: 'Социальная поддержка - поиск помощи, совета или эмоциональной поддержки от других.' },
    { question: 'Что такое осознанность в совладании?', options: ['Не думать', 'Присутствовать в моменте без осуждения', 'Только медитация', 'Религиозная практика'], correct: 1, explanation: 'Осознанность - сознательное присутствие в моменте без осуждения.' },
    { question: 'Почему сон важен для совладания?', options: ['Это не важно', 'Тело и разум восстанавливаются', 'Избегаешь думать', 'Чтобы избежать проблем'], correct: 1, explanation: 'Хороший сон необходим для восстановления тела и разума и лучшего управления стрессом.' },
  ],
  pl: [
    { question: 'Co to jest radzenie sobie?', options: ['Unikanie problemów', 'Strategie radzenia sobie z wyzwaniami', 'Zawsze być pozytywnym', 'Nie odczuwać stresu'], correct: 1, explanation: 'Radzenie sobie to strategie i metody używane do radzenia sobie z wyzwaniami i stresem.' },
    { question: 'Co jest zdrową strategią radzenia sobie?', options: ['Tłumić uczucia', 'Rozmawiać z kimś, komu ufasz', 'Ignorować problem', 'Izolować się'], correct: 1, explanation: 'Rozmowa z kimś, komu ufasz, jest zdrowym sposobem radzenia sobie z trudnymi sytuacjami.' },
    { question: 'Co jest niezdrową strategią radzenia sobie?', options: ['Aktywność fizyczna', 'Nadmierne spożycie alkoholu', 'Medytacja', 'Sen'], correct: 1, explanation: 'Nadmierne spożycie alkoholu to niezdrowa strategia, która może pogorszyć problemy.' },
    { question: 'Dlaczego oddychanie jest ważne w radzeniu sobie?', options: ['Nie jest ważne', 'Uspokaja układ nerwowy', 'Zwiększa stres', 'Tylko do jogi'], correct: 1, explanation: 'Głębokie oddychanie aktywuje reakcję relaksacyjną organizmu i uspokaja układ nerwowy.' },
    { question: 'Co oznacza radzenie sobie zorientowane na problem?', options: ['Skupianie się na problemie bez rozwiązywania', 'Aktywne próby rozwiązania lub zmiany sytuacji', 'Ignorowanie problemu', 'Narzekanie innym'], correct: 1, explanation: 'Radzenie sobie zorientowane na problem to aktywna praca nad rozwiązaniem lub zmianą sytuacji.' },
    { question: 'Co to jest radzenie sobie zorientowane na emocje?', options: ['Tłumienie emocji', 'Zarządzanie reakcjami emocjonalnymi na stres', 'Złoszczenie się', 'Ciągłe płakanie'], correct: 1, explanation: 'Radzenie sobie zorientowane na emocje to regulowanie i zarządzanie pojawiającymi się emocjami.' },
    { question: 'Czy ćwiczenia mogą pomóc w radzeniu sobie?', options: ['Nie', 'Tak, uwalniają endorfiny', 'Tylko przy problemach fizycznych', 'Pogarsza to'], correct: 1, explanation: 'Aktywność fizyczna uwalnia endorfiny, które poprawiają nastrój i redukują stres.' },
    { question: 'Co to jest wsparcie społeczne w radzeniu sobie?', options: ['Bycie samemu', 'Szukanie pomocy i wsparcia od innych', 'Media społecznościowe', 'Najpierw pomaganie innym'], correct: 1, explanation: 'Wsparcie społeczne polega na szukaniu pomocy, rady lub wsparcia emocjonalnego od innych.' },
    { question: 'Co to jest uważność w radzeniu sobie?', options: ['Nie myśleć', 'Być obecnym w chwili bez osądzania', 'Tylko medytacja', 'Praktyka religijna'], correct: 1, explanation: 'Uważność to świadome bycie obecnym w chwili bez osądzania.' },
    { question: 'Dlaczego sen jest ważny dla radzenia sobie?', options: ['Nie jest ważny', 'Ciało i umysł się regenerują', 'Unikasz myślenia', 'Aby unikać problemów'], correct: 1, explanation: 'Dobry sen jest niezbędny do regeneracji ciała i umysłu oraz lepszego radzenia sobie ze stresem.' },
  ],
  sv: [
    { question: 'Vad är hantering?', options: ['Undvika problem', 'Strategier för att hantera utmaningar', 'Alltid vara positiv', 'Inte känna stress'], correct: 1, explanation: 'Hantering är strategier och metoder vi använder för att hantera utmaningar och stress.' },
    { question: 'Vad är en sund hanteringsstrategi?', options: ['Undertrycka känslor', 'Prata med någon du litar på', 'Ignorera problemet', 'Isolera sig'], correct: 1, explanation: 'Att prata med någon du litar på är ett sunt sätt att hantera svåra situationer.' },
    { question: 'Vad är en osund hanteringsstrategi?', options: ['Fysisk aktivitet', 'Överdriven alkoholkonsumtion', 'Meditation', 'Sömn'], correct: 1, explanation: 'Överdriven alkoholkonsumtion är en osund strategi som kan förvärra problem.' },
    { question: 'Varför är andning viktigt i hantering?', options: ['Det är inte viktigt', 'Det lugnar nervsystemet', 'Det ökar stress', 'Bara för yoga'], correct: 1, explanation: 'Djup andning aktiverar kroppens avslappningsrespons och lugnar nervsystemet.' },
    { question: 'Vad betyder problemfokuserad hantering?', options: ['Fokusera på problemet utan att lösa det', 'Aktivt försöka lösa eller ändra situationen', 'Ignorera problemet', 'Klaga till andra'], correct: 1, explanation: 'Problemfokuserad hantering handlar om att aktivt arbeta för att lösa eller ändra situationen.' },
    { question: 'Vad är känslofokuserad hantering?', options: ['Undertrycka känslor', 'Hantera känslomässiga reaktioner på stress', 'Bli arg', 'Gråta hela tiden'], correct: 1, explanation: 'Känslofokuserad hantering handlar om att reglera och hantera känslor som uppstår.' },
    { question: 'Kan motion hjälpa med hantering?', options: ['Nej', 'Ja, det frigör endorfiner', 'Bara för fysiska problem', 'Det gör det värre'], correct: 1, explanation: 'Fysisk aktivitet frigör endorfiner som förbättrar humöret och minskar stress.' },
    { question: 'Vad är socialt stöd i hantering?', options: ['Vara ensam', 'Söka hjälp och stöd från andra', 'Sociala medier', 'Hjälpa andra först'], correct: 1, explanation: 'Socialt stöd innebär att söka hjälp, råd eller känslomässigt stöd från andra.' },
    { question: 'Vad är mindfulness i hantering?', options: ['Inte tänka', 'Vara närvarande i nuet utan att döma', 'Bara meditation', 'Religiös praktik'], correct: 1, explanation: 'Mindfulness handlar om att medvetet vara närvarande i nuet utan att döma.' },
    { question: 'Varför är sömn viktigt för hantering?', options: ['Det är inte viktigt', 'Kropp och sinne återhämtar sig', 'Man slipper tänka', 'För att undvika problem'], correct: 1, explanation: 'God sömn är essentiellt för att kropp och sinne ska återhämta sig och hantera stress bättre.' },
  ],
  da: [
    { question: 'Hvad er mestring?', options: ['Undgå problemer', 'Strategier til at håndtere udfordringer', 'Altid være positiv', 'Ikke føle stress'], correct: 1, explanation: 'Mestring er strategier og metoder vi bruger til at håndtere udfordringer og stress.' },
    { question: 'Hvad er en sund mestringsstrategi?', options: ['Undertrykke følelser', 'Tale med nogen du stoler på', 'Ignorere problemet', 'Isolere sig'], correct: 1, explanation: 'At tale med nogen du stoler på er en sund måde at håndtere svære situationer.' },
    { question: 'Hvad er en usund mestringsstrategi?', options: ['Fysisk aktivitet', 'Overdreven alkoholforbrug', 'Meditation', 'Søvn'], correct: 1, explanation: 'Overdreven alkoholforbrug er en usund strategi der kan forværre problemer.' },
    { question: 'Hvorfor er vejrtrækning vigtig i mestring?', options: ['Det er ikke vigtigt', 'Det beroliger nervesystemet', 'Det øger stress', 'Kun til yoga'], correct: 1, explanation: 'Dyb vejrtrækning aktiverer kroppens afslapningsrespons og beroliger nervesystemet.' },
    { question: 'Hvad betyder problemfokuseret mestring?', options: ['Fokusere på problemet uden at løse det', 'Aktivt prøve at løse eller ændre situationen', 'Ignorere problemet', 'Klage til andre'], correct: 1, explanation: 'Problemfokuseret mestring handler om aktivt at arbejde på at løse eller ændre situationen.' },
    { question: 'Hvad er følelsefokuseret mestring?', options: ['Undertrykke følelser', 'Håndtere følelsesmæssige reaktioner på stress', 'Blive vred', 'Græde hele tiden'], correct: 1, explanation: 'Følelsefokuseret mestring handler om at regulere og håndtere følelser der opstår.' },
    { question: 'Kan motion hjælpe med mestring?', options: ['Nej', 'Ja, det frigiver endorfiner', 'Kun ved fysiske problemer', 'Det gør det værre'], correct: 1, explanation: 'Fysisk aktivitet frigiver endorfiner der forbedrer humøret og reducerer stress.' },
    { question: 'Hvad er social støtte i mestring?', options: ['Være alene', 'Søge hjælp og støtte fra andre', 'Sociale medier', 'Hjælpe andre først'], correct: 1, explanation: 'Social støtte indebærer at søge hjælp, råd eller følelsesmæssig støtte fra andre.' },
    { question: 'Hvad er mindfulness i mestring?', options: ['Ikke tænke', 'Være til stede i øjeblikket uden at dømme', 'Kun meditation', 'Religiøs praksis'], correct: 1, explanation: 'Mindfulness handler om bevidst at være til stede i øjeblikket uden at dømme.' },
    { question: 'Hvorfor er søvn vigtig for mestring?', options: ['Det er ikke vigtigt', 'Krop og sind regenererer', 'Man slipper for at tænke', 'For at undgå problemer'], correct: 1, explanation: 'God søvn er essentiel for at krop og sind kan regenerere og håndtere stress bedre.' },
  ],
};


// ============================================
// CATEGORY 3: THOUGHT PATTERNS - 10 questions per language
// ============================================

const thoughtPatternsQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva er tankefeller?', options: ['Positive tanker', 'Automatiske negative tenkemåter', 'Normale tanker', 'Kreative ideer'], correct: 1, explanation: 'Tankefeller er automatiske negative tenkemåter som kan forvrenge virkeligheten.' },
    { question: 'Hva er svart-hvitt tenkning?', options: ['Å se nyanser', 'Å tenke i ekstremer - alt eller ingenting', 'Normal tenkning', 'Kreativ tenkning'], correct: 1, explanation: 'Svart-hvitt tenkning er å se ting i ekstremer uten nyanser.' },
    { question: 'Hva er katastrofetenkning?', options: ['Realistisk planlegging', 'Å forvente det verste utfallet', 'Positiv tenkning', 'Problemløsning'], correct: 1, explanation: 'Katastrofetenkning er å automatisk forvente det verst tenkelige utfallet.' },
    { question: 'Hva er personalisering som tankefelle?', options: ['Å tenke på seg selv', 'Å ta på seg skylden for ting utenfor din kontroll', 'Selvrefleksjon', 'Egoisme'], correct: 1, explanation: 'Personalisering er å ta på seg ansvaret for ting som ikke er din skyld.' },
    { question: 'Kan tankemønstre endres?', options: ['Nei, de er permanente', 'Ja, med bevisst arbeid', 'Bare med medisin', 'Bare i terapi'], correct: 1, explanation: 'Tankemønstre kan endres gjennom bevisst arbeid og øvelse.' },
    { question: 'Hva er tankelesing?', options: ['Telepatiske evner', 'Å anta hva andre tenker uten bevis', 'Empati', 'God kommunikasjon'], correct: 1, explanation: 'Tankelesing er å anta at du vet hva andre tenker uten faktisk bevis.' },
    { question: 'Hva er følelsesbasert resonnering?', options: ['Logisk tenkning', 'Å tro at følelser er fakta', 'Emosjonell intelligens', 'Intuisjon'], correct: 1, explanation: 'Følelsesbasert resonnering er å tro at fordi du føler noe så må det være sant.' },
    { question: 'Hva er mental filtrering?', options: ['God hukommelse', 'Å fokusere kun på det negative', 'Konsentrasjon', 'Analyse'], correct: 1, explanation: 'Mental filtrering er å fokusere bare på negative detaljer og ignorere det positive.' },
    { question: 'Hva er overgeneralisering?', options: ['Grundig analyse', 'Å trekke brede konklusjoner fra én hendelse', 'God dømmekraft', 'Erfaring'], correct: 1, explanation: 'Overgeneralisering er å trekke brede negative konklusjoner fra én enkelt hendelse.' },
    { question: 'Hvordan kan du utfordre tankefeller?', options: ['Ignorere dem', 'Stille spørsmål ved bevisene', 'Akseptere dem som sannhet', 'Tenke på noe annet'], correct: 1, explanation: 'Du kan utfordre tankefeller ved å stille spørsmål ved bevisene bak tankene.' },
  ],
  en: [
    { question: 'What are thinking traps?', options: ['Positive thoughts', 'Automatic negative thinking patterns', 'Normal thoughts', 'Creative ideas'], correct: 1, explanation: 'Thinking traps are automatic negative thinking patterns that can distort reality.' },
    { question: 'What is black-and-white thinking?', options: ['Seeing nuances', 'Thinking in extremes - all or nothing', 'Normal thinking', 'Creative thinking'], correct: 1, explanation: 'Black-and-white thinking is seeing things in extremes without nuances.' },
    { question: 'What is catastrophizing?', options: ['Realistic planning', 'Expecting the worst outcome', 'Positive thinking', 'Problem solving'], correct: 1, explanation: 'Catastrophizing is automatically expecting the worst possible outcome.' },
    { question: 'What is personalization as a thinking trap?', options: ['Thinking about yourself', 'Taking blame for things outside your control', 'Self-reflection', 'Selfishness'], correct: 1, explanation: 'Personalization is taking responsibility for things that are not your fault.' },
    { question: 'Can thinking patterns be changed?', options: ['No, they are permanent', 'Yes, with conscious effort', 'Only with medication', 'Only in therapy'], correct: 1, explanation: 'Thinking patterns can be changed through conscious effort and practice.' },
    { question: 'What is mind reading?', options: ['Telepathic abilities', 'Assuming what others think without evidence', 'Empathy', 'Good communication'], correct: 1, explanation: 'Mind reading is assuming you know what others think without actual evidence.' },
    { question: 'What is emotional reasoning?', options: ['Logical thinking', 'Believing feelings are facts', 'Emotional intelligence', 'Intuition'], correct: 1, explanation: 'Emotional reasoning is believing that because you feel something it must be true.' },
    { question: 'What is mental filtering?', options: ['Good memory', 'Focusing only on the negative', 'Concentration', 'Analysis'], correct: 1, explanation: 'Mental filtering is focusing only on negative details and ignoring the positive.' },
    { question: 'What is overgeneralization?', options: ['Thorough analysis', 'Drawing broad conclusions from one event', 'Good judgment', 'Experience'], correct: 1, explanation: 'Overgeneralization is drawing broad negative conclusions from a single event.' },
    { question: 'How can you challenge thinking traps?', options: ['Ignore them', 'Question the evidence', 'Accept them as truth', 'Think about something else'], correct: 1, explanation: 'You can challenge thinking traps by questioning the evidence behind the thoughts.' },
  ],
  es: [
    { question: '¿Qué son las trampas del pensamiento?', options: ['Pensamientos positivos', 'Patrones de pensamiento negativos automáticos', 'Pensamientos normales', 'Ideas creativas'], correct: 1, explanation: 'Las trampas del pensamiento son patrones negativos automáticos que pueden distorsionar la realidad.' },
    { question: '¿Qué es el pensamiento blanco y negro?', options: ['Ver matices', 'Pensar en extremos - todo o nada', 'Pensamiento normal', 'Pensamiento creativo'], correct: 1, explanation: 'El pensamiento blanco y negro es ver las cosas en extremos sin matices.' },
    { question: '¿Qué es el catastrofismo?', options: ['Planificación realista', 'Esperar el peor resultado', 'Pensamiento positivo', 'Resolución de problemas'], correct: 1, explanation: 'El catastrofismo es esperar automáticamente el peor resultado posible.' },
    { question: '¿Qué es la personalización como trampa del pensamiento?', options: ['Pensar en ti mismo', 'Culparse por cosas fuera de tu control', 'Autorreflexión', 'Egoísmo'], correct: 1, explanation: 'La personalización es asumir responsabilidad por cosas que no son tu culpa.' },
    { question: '¿Se pueden cambiar los patrones de pensamiento?', options: ['No, son permanentes', 'Sí, con esfuerzo consciente', 'Solo con medicación', 'Solo en terapia'], correct: 1, explanation: 'Los patrones de pensamiento pueden cambiarse con esfuerzo consciente y práctica.' },
    { question: '¿Qué es la lectura de mente?', options: ['Habilidades telepáticas', 'Asumir lo que otros piensan sin evidencia', 'Empatía', 'Buena comunicación'], correct: 1, explanation: 'La lectura de mente es asumir que sabes lo que otros piensan sin evidencia real.' },
    { question: '¿Qué es el razonamiento emocional?', options: ['Pensamiento lógico', 'Creer que los sentimientos son hechos', 'Inteligencia emocional', 'Intuición'], correct: 1, explanation: 'El razonamiento emocional es creer que porque sientes algo debe ser verdad.' },
    { question: '¿Qué es el filtro mental?', options: ['Buena memoria', 'Enfocarse solo en lo negativo', 'Concentración', 'Análisis'], correct: 1, explanation: 'El filtro mental es enfocarse solo en detalles negativos e ignorar lo positivo.' },
    { question: '¿Qué es la sobregeneralización?', options: ['Análisis exhaustivo', 'Sacar conclusiones amplias de un evento', 'Buen juicio', 'Experiencia'], correct: 1, explanation: 'La sobregeneralización es sacar conclusiones negativas amplias de un solo evento.' },
    { question: '¿Cómo puedes desafiar las trampas del pensamiento?', options: ['Ignorarlas', 'Cuestionar la evidencia', 'Aceptarlas como verdad', 'Pensar en otra cosa'], correct: 1, explanation: 'Puedes desafiar las trampas del pensamiento cuestionando la evidencia detrás de los pensamientos.' },
  ],
  de: [
    { question: 'Was sind Denkfallen?', options: ['Positive Gedanken', 'Automatische negative Denkmuster', 'Normale Gedanken', 'Kreative Ideen'], correct: 1, explanation: 'Denkfallen sind automatische negative Denkmuster die die Realität verzerren können.' },
    { question: 'Was ist Schwarz-Weiß-Denken?', options: ['Nuancen sehen', 'In Extremen denken - alles oder nichts', 'Normales Denken', 'Kreatives Denken'], correct: 1, explanation: 'Schwarz-Weiß-Denken bedeutet Dinge in Extremen ohne Nuancen zu sehen.' },
    { question: 'Was ist Katastrophisieren?', options: ['Realistische Planung', 'Das schlimmste Ergebnis erwarten', 'Positives Denken', 'Problemlösung'], correct: 1, explanation: 'Katastrophisieren bedeutet automatisch das schlimmstmögliche Ergebnis zu erwarten.' },
    { question: 'Was ist Personalisierung als Denkfalle?', options: ['An sich selbst denken', 'Sich für Dinge verantwortlich machen die außerhalb deiner Kontrolle liegen', 'Selbstreflexion', 'Egoismus'], correct: 1, explanation: 'Personalisierung bedeutet Verantwortung für Dinge zu übernehmen die nicht deine Schuld sind.' },
    { question: 'Können Denkmuster verändert werden?', options: ['Nein, sie sind permanent', 'Ja, mit bewusster Anstrengung', 'Nur mit Medikamenten', 'Nur in Therapie'], correct: 1, explanation: 'Denkmuster können durch bewusste Anstrengung und Übung verändert werden.' },
    { question: 'Was ist Gedankenlesen?', options: ['Telepathische Fähigkeiten', 'Annehmen was andere denken ohne Beweis', 'Empathie', 'Gute Kommunikation'], correct: 1, explanation: 'Gedankenlesen bedeutet anzunehmen dass du weißt was andere denken ohne tatsächlichen Beweis.' },
    { question: 'Was ist emotionales Denken?', options: ['Logisches Denken', 'Glauben dass Gefühle Fakten sind', 'Emotionale Intelligenz', 'Intuition'], correct: 1, explanation: 'Emotionales Denken bedeutet zu glauben dass weil du etwas fühlst es wahr sein muss.' },
    { question: 'Was ist mentale Filterung?', options: ['Gutes Gedächtnis', 'Sich nur auf das Negative konzentrieren', 'Konzentration', 'Analyse'], correct: 1, explanation: 'Mentale Filterung bedeutet sich nur auf negative Details zu konzentrieren und das Positive zu ignorieren.' },
    { question: 'Was ist Übergeneralisierung?', options: ['Gründliche Analyse', 'Breite Schlussfolgerungen aus einem Ereignis ziehen', 'Gutes Urteilsvermögen', 'Erfahrung'], correct: 1, explanation: 'Übergeneralisierung bedeutet breite negative Schlussfolgerungen aus einem einzelnen Ereignis zu ziehen.' },
    { question: 'Wie kannst du Denkfallen herausfordern?', options: ['Sie ignorieren', 'Die Beweise hinterfragen', 'Sie als Wahrheit akzeptieren', 'An etwas anderes denken'], correct: 1, explanation: 'Du kannst Denkfallen herausfordern indem du die Beweise hinter den Gedanken hinterfragst.' },
  ],
  fr: [
    { question: 'Que sont les pièges de la pensée?', options: ['Pensées positives', 'Schémas de pensée négatifs automatiques', 'Pensées normales', 'Idées créatives'], correct: 1, explanation: 'Les pièges de la pensée sont des schémas négatifs automatiques qui peuvent déformer la réalité.' },
    { question: "Qu'est-ce que la pensée noir et blanc?", options: ['Voir les nuances', 'Penser en extrêmes - tout ou rien', 'Pensée normale', 'Pensée créative'], correct: 1, explanation: 'La pensée noir et blanc consiste à voir les choses en extrêmes sans nuances.' },
    { question: "Qu'est-ce que la catastrophisation?", options: ['Planification réaliste', 'Attendre le pire résultat', 'Pensée positive', 'Résolution de problèmes'], correct: 1, explanation: "La catastrophisation c'est attendre automatiquement le pire résultat possible." },
    { question: "Qu'est-ce que la personnalisation comme piège de pensée?", options: ['Penser à soi-même', 'Se blâmer pour des choses hors de son contrôle', 'Autoréflexion', 'Égoïsme'], correct: 1, explanation: "La personnalisation c'est assumer la responsabilité de choses qui ne sont pas de ta faute." },
    { question: 'Les schémas de pensée peuvent-ils être changés?', options: ['Non, ils sont permanents', 'Oui, avec un effort conscient', 'Seulement avec des médicaments', 'Seulement en thérapie'], correct: 1, explanation: 'Les schémas de pensée peuvent être changés par un effort conscient et de la pratique.' },
    { question: "Qu'est-ce que la lecture de pensée?", options: ['Capacités télépathiques', 'Supposer ce que les autres pensent sans preuve', 'Empathie', 'Bonne communication'], correct: 1, explanation: 'La lecture de pensée consiste à supposer savoir ce que les autres pensent sans preuve réelle.' },
    { question: "Qu'est-ce que le raisonnement émotionnel?", options: ['Pensée logique', 'Croire que les sentiments sont des faits', 'Intelligence émotionnelle', 'Intuition'], correct: 1, explanation: "Le raisonnement émotionnel c'est croire que parce que tu ressens quelque chose cela doit être vrai." },
    { question: "Qu'est-ce que le filtrage mental?", options: ['Bonne mémoire', 'Se concentrer uniquement sur le négatif', 'Concentration', 'Analyse'], correct: 1, explanation: "Le filtrage mental c'est se concentrer uniquement sur les détails négatifs et ignorer le positif." },
    { question: "Qu'est-ce que la surgénéralisation?", options: ['Analyse approfondie', 'Tirer des conclusions larges d un événement', 'Bon jugement', 'Expérience'], correct: 1, explanation: "La surgénéralisation c'est tirer des conclusions négatives larges d'un seul événement." },
    { question: 'Comment peux-tu défier les pièges de la pensée?', options: ['Les ignorer', 'Questionner les preuves', 'Les accepter comme vérité', 'Penser à autre chose'], correct: 1, explanation: 'Tu peux défier les pièges de la pensée en questionnant les preuves derrière les pensées.' },
  ],
  ru: [
    { question: 'Что такое ловушки мышления?', options: ['Позитивные мысли', 'Автоматические негативные паттерны мышления', 'Нормальные мысли', 'Творческие идеи'], correct: 1, explanation: 'Ловушки мышления - автоматические негативные паттерны, искажающие реальность.' },
    { question: 'Что такое черно-белое мышление?', options: ['Видеть нюансы', 'Думать крайностями - все или ничего', 'Нормальное мышление', 'Творческое мышление'], correct: 1, explanation: 'Черно-белое мышление - видеть вещи в крайностях без нюансов.' },
    { question: 'Что такое катастрофизация?', options: ['Реалистичное планирование', 'Ожидание худшего исхода', 'Позитивное мышление', 'Решение проблем'], correct: 1, explanation: 'Катастрофизация - автоматическое ожидание наихудшего возможного исхода.' },
    { question: 'Что такое персонализация как ловушка мышления?', options: ['Думать о себе', 'Брать на себя вину за вещи вне контроля', 'Саморефлексия', 'Эгоизм'], correct: 1, explanation: 'Персонализация - брать на себя ответственность за вещи, которые не твоя вина.' },
    { question: 'Можно ли изменить паттерны мышления?', options: ['Нет, они постоянны', 'Да, с сознательным усилием', 'Только с лекарствами', 'Только в терапии'], correct: 1, explanation: 'Паттерны мышления можно изменить через сознательное усилие и практику.' },
    { question: 'Что такое чтение мыслей?', options: ['Телепатические способности', 'Предполагать что думают другие без доказательств', 'Эмпатия', 'Хорошая коммуникация'], correct: 1, explanation: 'Чтение мыслей - предполагать что знаешь мысли других без реальных доказательств.' },
    { question: 'Что такое эмоциональное рассуждение?', options: ['Логическое мышление', 'Верить что чувства это факты', 'Эмоциональный интеллект', 'Интуиция'], correct: 1, explanation: 'Эмоциональное рассуждение - верить что раз ты что-то чувствуешь, это должно быть правдой.' },
    { question: 'Что такое ментальный фильтр?', options: ['Хорошая память', 'Фокус только на негативном', 'Концентрация', 'Анализ'], correct: 1, explanation: 'Ментальный фильтр - фокус только на негативных деталях и игнорирование позитивного.' },
    { question: 'Что такое сверхобобщение?', options: ['Тщательный анализ', 'Делать широкие выводы из одного события', 'Хорошее суждение', 'Опыт'], correct: 1, explanation: 'Сверхобобщение - делать широкие негативные выводы из одного события.' },
    { question: 'Как можно бросить вызов ловушкам мышления?', options: ['Игнорировать их', 'Подвергать сомнению доказательства', 'Принять их как правду', 'Думать о другом'], correct: 1, explanation: 'Ты можешь бросить вызов ловушкам мышления, подвергая сомнению доказательства за мыслями.' },
  ],
  pl: [
    { question: 'Czym są pułapki myślenia?', options: ['Pozytywne myśli', 'Automatyczne negatywne wzorce myślenia', 'Normalne myśli', 'Kreatywne pomysły'], correct: 1, explanation: 'Pułapki myślenia to automatyczne negatywne wzorce myślenia, które mogą zniekształcać rzeczywistość.' },
    { question: 'Czym jest myślenie czarno-białe?', options: ['Widzenie niuansów', 'Myślenie skrajnościami - wszystko albo nic', 'Normalne myślenie', 'Kreatywne myślenie'], correct: 1, explanation: 'Myślenie czarno-białe to widzenie rzeczy w skrajnościach bez niuansów.' },
    { question: 'Czym jest katastrofizowanie?', options: ['Realistyczne planowanie', 'Oczekiwanie najgorszego wyniku', 'Pozytywne myślenie', 'Rozwiązywanie problemów'], correct: 1, explanation: 'Katastrofizowanie to automatyczne oczekiwanie najgorszego możliwego wyniku.' },
    { question: 'Czym jest personalizacja jako pułapka myślenia?', options: ['Myślenie o sobie', 'Branie winy za rzeczy poza kontrolą', 'Autorefleksja', 'Egoizm'], correct: 1, explanation: 'Personalizacja to branie odpowiedzialności za rzeczy, które nie są twoją winą.' },
    { question: 'Czy wzorce myślenia można zmienić?', options: ['Nie, są trwałe', 'Tak, ze świadomym wysiłkiem', 'Tylko z lekami', 'Tylko w terapii'], correct: 1, explanation: 'Wzorce myślenia można zmienić przez świadomy wysiłek i praktykę.' },
    { question: 'Czym jest czytanie myśli?', options: ['Zdolności telepatyczne', 'Zakładanie co inni myślą bez dowodów', 'Empatia', 'Dobra komunikacja'], correct: 1, explanation: 'Czytanie myśli to zakładanie, że wiesz co myślą inni bez rzeczywistych dowodów.' },
    { question: 'Czym jest rozumowanie emocjonalne?', options: ['Logiczne myślenie', 'Wierzenie że uczucia są faktami', 'Inteligencja emocjonalna', 'Intuicja'], correct: 1, explanation: 'Rozumowanie emocjonalne to wierzenie, że skoro coś czujesz, musi to być prawdą.' },
    { question: 'Czym jest filtrowanie mentalne?', options: ['Dobra pamięć', 'Skupianie się tylko na negatywach', 'Koncentracja', 'Analiza'], correct: 1, explanation: 'Filtrowanie mentalne to skupianie się tylko na negatywnych szczegółach i ignorowanie pozytywów.' },
    { question: 'Czym jest nadmierne uogólnianie?', options: ['Dokładna analiza', 'Wyciąganie szerokich wniosków z jednego zdarzenia', 'Dobry osąd', 'Doświadczenie'], correct: 1, explanation: 'Nadmierne uogólnianie to wyciąganie szerokich negatywnych wniosków z pojedynczego zdarzenia.' },
    { question: 'Jak możesz zakwestionować pułapki myślenia?', options: ['Ignorować je', 'Kwestionować dowody', 'Zaakceptować je jako prawdę', 'Myśleć o czymś innym'], correct: 1, explanation: 'Możesz zakwestionować pułapki myślenia, kwestionując dowody stojące za myślami.' },
  ],
  sv: [
    { question: 'Vad är tankefällor?', options: ['Positiva tankar', 'Automatiska negativa tankemönster', 'Normala tankar', 'Kreativa idéer'], correct: 1, explanation: 'Tankefällor är automatiska negativa tankemönster som kan förvränga verkligheten.' },
    { question: 'Vad är svartvitt tänkande?', options: ['Se nyanser', 'Tänka i extremer - allt eller inget', 'Normalt tänkande', 'Kreativt tänkande'], correct: 1, explanation: 'Svartvitt tänkande är att se saker i extremer utan nyanser.' },
    { question: 'Vad är katastrofiering?', options: ['Realistisk planering', 'Förvänta sig det värsta utfallet', 'Positivt tänkande', 'Problemlösning'], correct: 1, explanation: 'Katastrofiering är att automatiskt förvänta sig det värst möjliga utfallet.' },
    { question: 'Vad är personalisering som tankefälla?', options: ['Tänka på sig själv', 'Ta på sig skulden för saker utanför din kontroll', 'Självreflektion', 'Själviskhet'], correct: 1, explanation: 'Personalisering är att ta ansvar för saker som inte är ditt fel.' },
    { question: 'Kan tankemönster ändras?', options: ['Nej, de är permanenta', 'Ja, med medveten ansträngning', 'Bara med medicin', 'Bara i terapi'], correct: 1, explanation: 'Tankemönster kan ändras genom medveten ansträngning och övning.' },
    { question: 'Vad är tankeläsning?', options: ['Telepatiska förmågor', 'Anta vad andra tänker utan bevis', 'Empati', 'Bra kommunikation'], correct: 1, explanation: 'Tankeläsning är att anta att du vet vad andra tänker utan faktiska bevis.' },
    { question: 'Vad är känslomässigt resonemang?', options: ['Logiskt tänkande', 'Tro att känslor är fakta', 'Emotionell intelligens', 'Intuition'], correct: 1, explanation: 'Känslomässigt resonemang är att tro att eftersom du känner något måste det vara sant.' },
    { question: 'Vad är mental filtrering?', options: ['Bra minne', 'Fokusera bara på det negativa', 'Koncentration', 'Analys'], correct: 1, explanation: 'Mental filtrering är att fokusera bara på negativa detaljer och ignorera det positiva.' },
    { question: 'Vad är övergeneralisering?', options: ['Grundlig analys', 'Dra breda slutsatser från en händelse', 'Gott omdöme', 'Erfarenhet'], correct: 1, explanation: 'Övergeneralisering är att dra breda negativa slutsatser från en enda händelse.' },
    { question: 'Hur kan du utmana tankefällor?', options: ['Ignorera dem', 'Ifrågasätta bevisen', 'Acceptera dem som sanning', 'Tänka på något annat'], correct: 1, explanation: 'Du kan utmana tankefällor genom att ifrågasätta bevisen bakom tankarna.' },
  ],
  da: [
    { question: 'Hvad er tankefælder?', options: ['Positive tanker', 'Automatiske negative tankemønstre', 'Normale tanker', 'Kreative ideer'], correct: 1, explanation: 'Tankefælder er automatiske negative tankemønstre der kan forvrænge virkeligheden.' },
    { question: 'Hvad er sort-hvid tænkning?', options: ['Se nuancer', 'Tænke i ekstremer - alt eller intet', 'Normal tænkning', 'Kreativ tænkning'], correct: 1, explanation: 'Sort-hvid tænkning er at se ting i ekstremer uden nuancer.' },
    { question: 'Hvad er katastrofetænkning?', options: ['Realistisk planlægning', 'Forvente det værste udfald', 'Positiv tænkning', 'Problemløsning'], correct: 1, explanation: 'Katastrofetænkning er automatisk at forvente det værst tænkelige udfald.' },
    { question: 'Hvad er personalisering som tankefælde?', options: ['Tænke på sig selv', 'Tage skylden for ting uden for din kontrol', 'Selvrefleksion', 'Egoisme'], correct: 1, explanation: 'Personalisering er at tage ansvaret for ting der ikke er din skyld.' },
    { question: 'Kan tankemønstre ændres?', options: ['Nej, de er permanente', 'Ja, med bevidst indsats', 'Kun med medicin', 'Kun i terapi'], correct: 1, explanation: 'Tankemønstre kan ændres gennem bevidst indsats og øvelse.' },
    { question: 'Hvad er tankelæsning?', options: ['Telepatiske evner', 'Antage hvad andre tænker uden bevis', 'Empati', 'God kommunikation'], correct: 1, explanation: 'Tankelæsning er at antage at du ved hvad andre tænker uden faktisk bevis.' },
    { question: 'Hvad er følelsesbaseret ræsonnering?', options: ['Logisk tænkning', 'Tro at følelser er fakta', 'Følelsesmæssig intelligens', 'Intuition'], correct: 1, explanation: 'Følelsesbaseret ræsonnering er at tro at fordi du føler noget må det være sandt.' },
    { question: 'Hvad er mental filtrering?', options: ['God hukommelse', 'Fokusere kun på det negative', 'Koncentration', 'Analyse'], correct: 1, explanation: 'Mental filtrering er at fokusere kun på negative detaljer og ignorere det positive.' },
    { question: 'Hvad er overgeneralisering?', options: ['Grundig analyse', 'Drage brede konklusioner fra én begivenhed', 'God dømmekraft', 'Erfaring'], correct: 1, explanation: 'Overgeneralisering er at drage brede negative konklusioner fra en enkelt begivenhed.' },
    { question: 'Hvordan kan du udfordre tankefælder?', options: ['Ignorere dem', 'Stille spørgsmål ved beviserne', 'Acceptere dem som sandhed', 'Tænke på noget andet'], correct: 1, explanation: 'Du kan udfordre tankefælder ved at stille spørgsmål ved beviserne bag tankerne.' },
  ],
};


// ============================================
// CATEGORY 4: STRESS - 10 questions per language
// ============================================

const stressQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva er stress?', options: ['Bare negativt', 'Kroppens respons på utfordringer', 'En sykdom', 'Latskap'], correct: 1, explanation: 'Stress er kroppens naturlige respons på utfordringer og krav.' },
    { question: 'Finnes det positivt stress?', options: ['Nei, stress er alltid negativt', 'Ja, eustress kan være motiverende', 'Bare for idrettsutøvere', 'Stress er aldri bra'], correct: 1, explanation: 'Eustress er positivt stress som kan motivere og forbedre prestasjoner.' },
    { question: 'Hva er kronisk stress?', options: ['Kortvarig stress', 'Langvarig, vedvarende stress', 'Stress bare på jobb', 'Ingen stress'], correct: 1, explanation: 'Kronisk stress er langvarig stress som varer over lengre tid.' },
    { question: 'Hvordan påvirker stress kroppen?', options: ['Ikke i det hele tatt', 'Kan påvirke helse, søvn og immunforsvar', 'Bare positivt', 'Bare mentalt'], correct: 1, explanation: 'Stress kan påvirke hele kroppen inkludert søvn, immunforsvar og generell helse.' },
    { question: 'Hva er kamp-eller-flukt responsen?', options: ['En treningsmetode', 'Kroppens akutte stressrespons', 'En mental øvelse', 'En sykdom'], correct: 1, explanation: 'Kamp-eller-flukt er kroppens automatiske respons på oppfattet fare.' },
    { question: 'Kan stress påvirke hukommelsen?', options: ['Nei', 'Ja, langvarig stress kan svekke hukommelsen', 'Bare positivt', 'Stress forbedrer alltid hukommelse'], correct: 1, explanation: 'Langvarig stress kan negativt påvirke hukommelse og konsentrasjon.' },
    { question: 'Hva er stresshormoner?', options: ['Vitaminer', 'Hormoner som kortisol og adrenalin frigjort under stress', 'Kosttilskudd', 'Medisiner'], correct: 1, explanation: 'Stresshormoner som kortisol og adrenalin frigjøres som del av stressresponsen.' },
    { question: 'Hvordan kan du redusere stress?', options: ['Ignorere det', 'Avslapningsøvelser, motion, god søvn', 'Jobbe mer', 'Isolere seg'], correct: 1, explanation: 'Avslapningsøvelser, fysisk aktivitet og god søvn kan alle hjelpe med å redusere stress.' },
    { question: 'Er det viktig med pauser for stressmestring?', options: ['Nei, det er bortkastet tid', 'Ja, pauser er essensielle for å forebygge utbrenthet', 'Bare i helger', 'Pauser øker stress'], correct: 1, explanation: 'Regelmessige pauser er viktige for å forebygge utbrenthet og håndtere stress.' },
    { question: 'Hva er utbrenthet?', options: ['Vanlig tretthet', 'Tilstand av kronisk stress og utmattelse', 'Bare fysisk tretthet', 'En myte'], correct: 1, explanation: 'Utbrenthet er en tilstand av kronisk stress som fører til fysisk og mental utmattelse.' },
  ],
  en: [
    { question: 'What is stress?', options: ['Only negative', 'The body response to challenges', 'A disease', 'Laziness'], correct: 1, explanation: 'Stress is the body natural response to challenges and demands.' },
    { question: 'Is there positive stress?', options: ['No, stress is always negative', 'Yes, eustress can be motivating', 'Only for athletes', 'Stress is never good'], correct: 1, explanation: 'Eustress is positive stress that can motivate and improve performance.' },
    { question: 'What is chronic stress?', options: ['Short-term stress', 'Long-lasting, persistent stress', 'Stress only at work', 'No stress'], correct: 1, explanation: 'Chronic stress is long-term stress that persists over extended periods.' },
    { question: 'How does stress affect the body?', options: ['Not at all', 'Can affect health, sleep, and immune system', 'Only positively', 'Only mentally'], correct: 1, explanation: 'Stress can affect the entire body including sleep, immune system, and overall health.' },
    { question: 'What is the fight-or-flight response?', options: ['A training method', 'The body acute stress response', 'A mental exercise', 'A disease'], correct: 1, explanation: 'Fight-or-flight is the body automatic response to perceived danger.' },
    { question: 'Can stress affect memory?', options: ['No', 'Yes, long-term stress can impair memory', 'Only positively', 'Stress always improves memory'], correct: 1, explanation: 'Long-term stress can negatively affect memory and concentration.' },
    { question: 'What are stress hormones?', options: ['Vitamins', 'Hormones like cortisol and adrenaline released during stress', 'Supplements', 'Medications'], correct: 1, explanation: 'Stress hormones like cortisol and adrenaline are released as part of the stress response.' },
    { question: 'How can you reduce stress?', options: ['Ignore it', 'Relaxation exercises, exercise, good sleep', 'Work more', 'Isolate yourself'], correct: 1, explanation: 'Relaxation exercises, physical activity, and good sleep can all help reduce stress.' },
    { question: 'Are breaks important for stress management?', options: ['No, it is wasted time', 'Yes, breaks are essential for preventing burnout', 'Only on weekends', 'Breaks increase stress'], correct: 1, explanation: 'Regular breaks are important for preventing burnout and managing stress.' },
    { question: 'What is burnout?', options: ['Normal tiredness', 'A state of chronic stress and exhaustion', 'Only physical tiredness', 'A myth'], correct: 1, explanation: 'Burnout is a state of chronic stress leading to physical and mental exhaustion.' },
  ],
  es: [
    { question: '¿Qué es el estrés?', options: ['Solo negativo', 'La respuesta del cuerpo a los desafíos', 'Una enfermedad', 'Pereza'], correct: 1, explanation: 'El estrés es la respuesta natural del cuerpo a los desafíos y demandas.' },
    { question: '¿Existe el estrés positivo?', options: ['No, el estrés siempre es negativo', 'Sí, el eustrés puede ser motivador', 'Solo para atletas', 'El estrés nunca es bueno'], correct: 1, explanation: 'El eustrés es estrés positivo que puede motivar y mejorar el rendimiento.' },
    { question: '¿Qué es el estrés crónico?', options: ['Estrés a corto plazo', 'Estrés duradero y persistente', 'Estrés solo en el trabajo', 'Sin estrés'], correct: 1, explanation: 'El estrés crónico es estrés a largo plazo que persiste durante períodos prolongados.' },
    { question: '¿Cómo afecta el estrés al cuerpo?', options: ['No afecta', 'Puede afectar la salud, el sueño y el sistema inmune', 'Solo positivamente', 'Solo mentalmente'], correct: 1, explanation: 'El estrés puede afectar todo el cuerpo incluyendo sueño, sistema inmune y salud general.' },
    { question: '¿Qué es la respuesta de lucha o huida?', options: ['Un método de entrenamiento', 'La respuesta aguda del cuerpo al estrés', 'Un ejercicio mental', 'Una enfermedad'], correct: 1, explanation: 'Lucha o huida es la respuesta automática del cuerpo al peligro percibido.' },
    { question: '¿Puede el estrés afectar la memoria?', options: ['No', 'Sí, el estrés prolongado puede afectar la memoria', 'Solo positivamente', 'El estrés siempre mejora la memoria'], correct: 1, explanation: 'El estrés prolongado puede afectar negativamente la memoria y la concentración.' },
    { question: '¿Qué son las hormonas del estrés?', options: ['Vitaminas', 'Hormonas como cortisol y adrenalina liberadas durante el estrés', 'Suplementos', 'Medicamentos'], correct: 1, explanation: 'Las hormonas del estrés como cortisol y adrenalina se liberan como parte de la respuesta al estrés.' },
    { question: '¿Cómo puedes reducir el estrés?', options: ['Ignorarlo', 'Ejercicios de relajación, ejercicio, buen sueño', 'Trabajar más', 'Aislarte'], correct: 1, explanation: 'Los ejercicios de relajación, actividad física y buen sueño pueden ayudar a reducir el estrés.' },
    { question: '¿Son importantes los descansos para manejar el estrés?', options: ['No, es tiempo perdido', 'Sí, los descansos son esenciales para prevenir el agotamiento', 'Solo los fines de semana', 'Los descansos aumentan el estrés'], correct: 1, explanation: 'Los descansos regulares son importantes para prevenir el agotamiento y manejar el estrés.' },
    { question: '¿Qué es el agotamiento?', options: ['Cansancio normal', 'Un estado de estrés crónico y agotamiento', 'Solo cansancio físico', 'Un mito'], correct: 1, explanation: 'El agotamiento es un estado de estrés crónico que lleva al agotamiento físico y mental.' },
  ],
  de: [
    { question: 'Was ist Stress?', options: ['Nur negativ', 'Die Reaktion des Körpers auf Herausforderungen', 'Eine Krankheit', 'Faulheit'], correct: 1, explanation: 'Stress ist die natürliche Reaktion des Körpers auf Herausforderungen und Anforderungen.' },
    { question: 'Gibt es positiven Stress?', options: ['Nein, Stress ist immer negativ', 'Ja, Eustress kann motivierend sein', 'Nur für Sportler', 'Stress ist nie gut'], correct: 1, explanation: 'Eustress ist positiver Stress der motivieren und Leistung verbessern kann.' },
    { question: 'Was ist chronischer Stress?', options: ['Kurzfristiger Stress', 'Langanhaltender, anhaltender Stress', 'Stress nur bei der Arbeit', 'Kein Stress'], correct: 1, explanation: 'Chronischer Stress ist langfristiger Stress der über längere Zeiträume anhält.' },
    { question: 'Wie beeinflusst Stress den Körper?', options: ['Gar nicht', 'Kann Gesundheit, Schlaf und Immunsystem beeinflussen', 'Nur positiv', 'Nur mental'], correct: 1, explanation: 'Stress kann den gesamten Körper beeinflussen einschließlich Schlaf, Immunsystem und allgemeine Gesundheit.' },
    { question: 'Was ist die Kampf-oder-Flucht-Reaktion?', options: ['Eine Trainingsmethode', 'Die akute Stressreaktion des Körpers', 'Eine mentale Übung', 'Eine Krankheit'], correct: 1, explanation: 'Kampf-oder-Flucht ist die automatische Reaktion des Körpers auf wahrgenommene Gefahr.' },
    { question: 'Kann Stress das Gedächtnis beeinflussen?', options: ['Nein', 'Ja, langfristiger Stress kann das Gedächtnis beeinträchtigen', 'Nur positiv', 'Stress verbessert immer das Gedächtnis'], correct: 1, explanation: 'Langfristiger Stress kann Gedächtnis und Konzentration negativ beeinflussen.' },
    { question: 'Was sind Stresshormone?', options: ['Vitamine', 'Hormone wie Kortisol und Adrenalin die bei Stress freigesetzt werden', 'Nahrungsergänzungsmittel', 'Medikamente'], correct: 1, explanation: 'Stresshormone wie Kortisol und Adrenalin werden als Teil der Stressreaktion freigesetzt.' },
    { question: 'Wie kannst du Stress reduzieren?', options: ['Ignorieren', 'Entspannungsübungen, Bewegung, guter Schlaf', 'Mehr arbeiten', 'Sich isolieren'], correct: 1, explanation: 'Entspannungsübungen, körperliche Aktivität und guter Schlaf können alle helfen Stress zu reduzieren.' },
    { question: 'Sind Pausen wichtig für Stressbewältigung?', options: ['Nein, das ist Zeitverschwendung', 'Ja, Pausen sind essentiell um Burnout zu verhindern', 'Nur am Wochenende', 'Pausen erhöhen Stress'], correct: 1, explanation: 'Regelmäßige Pausen sind wichtig um Burnout zu verhindern und Stress zu bewältigen.' },
    { question: 'Was ist Burnout?', options: ['Normale Müdigkeit', 'Ein Zustand von chronischem Stress und Erschöpfung', 'Nur körperliche Müdigkeit', 'Ein Mythos'], correct: 1, explanation: 'Burnout ist ein Zustand chronischen Stresses der zu körperlicher und mentaler Erschöpfung führt.' },
  ],
  fr: [
    { question: "Qu'est-ce que le stress?", options: ['Seulement négatif', 'La réponse du corps aux défis', 'Une maladie', 'Paresse'], correct: 1, explanation: 'Le stress est la réponse naturelle du corps aux défis et aux exigences.' },
    { question: 'Existe-t-il un stress positif?', options: ['Non, le stress est toujours négatif', 'Oui, l eustress peut être motivant', 'Seulement pour les athlètes', 'Le stress n est jamais bon'], correct: 1, explanation: "L'eustress est un stress positif qui peut motiver et améliorer les performances." },
    { question: "Qu'est-ce que le stress chronique?", options: ['Stress à court terme', 'Stress durable et persistant', 'Stress seulement au travail', 'Pas de stress'], correct: 1, explanation: 'Le stress chronique est un stress à long terme qui persiste sur des périodes prolongées.' },
    { question: 'Comment le stress affecte-t-il le corps?', options: ['Pas du tout', 'Peut affecter la santé, le sommeil et le système immunitaire', 'Seulement positivement', 'Seulement mentalement'], correct: 1, explanation: 'Le stress peut affecter tout le corps y compris le sommeil, le système immunitaire et la santé générale.' },
    { question: "Qu'est-ce que la réponse combat ou fuite?", options: ['Une méthode d entraînement', 'La réponse aiguë du corps au stress', 'Un exercice mental', 'Une maladie'], correct: 1, explanation: 'Combat ou fuite est la réponse automatique du corps au danger perçu.' },
    { question: 'Le stress peut-il affecter la mémoire?', options: ['Non', 'Oui, le stress prolongé peut affecter la mémoire', 'Seulement positivement', 'Le stress améliore toujours la mémoire'], correct: 1, explanation: 'Le stress prolongé peut affecter négativement la mémoire et la concentration.' },
    { question: 'Que sont les hormones du stress?', options: ['Vitamines', 'Hormones comme le cortisol et l adrénaline libérées pendant le stress', 'Suppléments', 'Médicaments'], correct: 1, explanation: 'Les hormones du stress comme le cortisol et l adrénaline sont libérées dans le cadre de la réponse au stress.' },
    { question: 'Comment peux-tu réduire le stress?', options: ['L ignorer', 'Exercices de relaxation, exercice, bon sommeil', 'Travailler plus', 'S isoler'], correct: 1, explanation: 'Les exercices de relaxation, l activité physique et un bon sommeil peuvent tous aider à réduire le stress.' },
    { question: 'Les pauses sont-elles importantes pour la gestion du stress?', options: ['Non, c est du temps perdu', 'Oui, les pauses sont essentielles pour prévenir l épuisement', 'Seulement le week-end', 'Les pauses augmentent le stress'], correct: 1, explanation: 'Des pauses régulières sont importantes pour prévenir l épuisement et gérer le stress.' },
    { question: "Qu'est-ce que l'épuisement professionnel?", options: ['Fatigue normale', 'Un état de stress chronique et d épuisement', 'Seulement fatigue physique', 'Un mythe'], correct: 1, explanation: "L'épuisement professionnel est un état de stress chronique menant à l'épuisement physique et mental." },
  ],
  ru: [
    { question: 'Что такое стресс?', options: ['Только негативный', 'Реакция организма на вызовы', 'Болезнь', 'Лень'], correct: 1, explanation: 'Стресс - естественная реакция организма на вызовы и требования.' },
    { question: 'Существует ли позитивный стресс?', options: ['Нет, стресс всегда негативен', 'Да, эустресс может мотивировать', 'Только для спортсменов', 'Стресс никогда не хорош'], correct: 1, explanation: 'Эустресс - позитивный стресс, который может мотивировать и улучшать результаты.' },
    { question: 'Что такое хронический стресс?', options: ['Краткосрочный стресс', 'Длительный, постоянный стресс', 'Стресс только на работе', 'Нет стресса'], correct: 1, explanation: 'Хронический стресс - долгосрочный стресс, сохраняющийся длительное время.' },
    { question: 'Как стресс влияет на тело?', options: ['Никак', 'Может влиять на здоровье, сон и иммунитет', 'Только положительно', 'Только ментально'], correct: 1, explanation: 'Стресс может влиять на всё тело включая сон, иммунитет и общее здоровье.' },
    { question: 'Что такое реакция бей или беги?', options: ['Метод тренировки', 'Острая стрессовая реакция организма', 'Ментальное упражнение', 'Болезнь'], correct: 1, explanation: 'Бей или беги - автоматическая реакция организма на воспринимаемую опасность.' },
    { question: 'Может ли стресс влиять на память?', options: ['Нет', 'Да, длительный стресс может ухудшить память', 'Только положительно', 'Стресс всегда улучшает память'], correct: 1, explanation: 'Длительный стресс может негативно влиять на память и концентрацию.' },
    { question: 'Что такое гормоны стресса?', options: ['Витамины', 'Гормоны как кортизол и адреналин', 'Добавки', 'Лекарства'], correct: 1, explanation: 'Гормоны стресса как кортизол и адреналин выделяются как часть стрессовой реакции.' },
    { question: 'Как можно уменьшить стресс?', options: ['Игнорировать', 'Расслабление, упражнения, хороший сон', 'Больше работать', 'Изолироваться'], correct: 1, explanation: 'Упражнения на расслабление, физическая активность и хороший сон могут помочь уменьшить стресс.' },
    { question: 'Важны ли перерывы для управления стрессом?', options: ['Нет, это потеря времени', 'Да, перерывы важны для предотвращения выгорания', 'Только по выходным', 'Перерывы увеличивают стресс'], correct: 1, explanation: 'Регулярные перерывы важны для предотвращения выгорания и управления стрессом.' },
    { question: 'Что такое выгорание?', options: ['Нормальная усталость', 'Состояние хронического стресса и истощения', 'Только физическая усталость', 'Миф'], correct: 1, explanation: 'Выгорание - состояние хронического стресса, ведущее к физическому и ментальному истощению.' },
  ],
  pl: [
    { question: 'Czym jest stres?', options: ['Tylko negatywny', 'Reakcja organizmu na wyzwania', 'Choroba', 'Lenistwo'], correct: 1, explanation: 'Stres to naturalna reakcja organizmu na wyzwania i wymagania.' },
    { question: 'Czy istnieje pozytywny stres?', options: ['Nie, stres jest zawsze negatywny', 'Tak, eustres może być motywujący', 'Tylko dla sportowców', 'Stres nigdy nie jest dobry'], correct: 1, explanation: 'Eustres to pozytywny stres, który może motywować i poprawiać wyniki.' },
    { question: 'Czym jest stres chroniczny?', options: ['Stres krótkotrwały', 'Stres długotrwały i utrzymujący się', 'Stres tylko w pracy', 'Brak stresu'], correct: 1, explanation: 'Stres chroniczny to stres długoterminowy utrzymujący się przez dłuższy czas.' },
    { question: 'Jak stres wpływa na ciało?', options: ['Wcale', 'Może wpływać na zdrowie, sen i układ odpornościowy', 'Tylko pozytywnie', 'Tylko mentalnie'], correct: 1, explanation: 'Stres może wpływać na całe ciało włącznie ze snem, odpornością i ogólnym zdrowiem.' },
    { question: 'Czym jest reakcja walcz lub uciekaj?', options: ['Metoda treningowa', 'Ostra reakcja stresowa organizmu', 'Ćwiczenie mentalne', 'Choroba'], correct: 1, explanation: 'Walcz lub uciekaj to automatyczna reakcja organizmu na postrzegane niebezpieczeństwo.' },
    { question: 'Czy stres może wpływać na pamięć?', options: ['Nie', 'Tak, długotrwały stres może osłabić pamięć', 'Tylko pozytywnie', 'Stres zawsze poprawia pamięć'], correct: 1, explanation: 'Długotrwały stres może negatywnie wpływać na pamięć i koncentrację.' },
    { question: 'Czym są hormony stresu?', options: ['Witaminy', 'Hormony jak kortyzol i adrenalina', 'Suplementy', 'Leki'], correct: 1, explanation: 'Hormony stresu jak kortyzol i adrenalina są uwalniane jako część reakcji stresowej.' },
    { question: 'Jak możesz zmniejszyć stres?', options: ['Ignorować', 'Relaksacja, ćwiczenia, dobry sen', 'Więcej pracować', 'Izolować się'], correct: 1, explanation: 'Ćwiczenia relaksacyjne, aktywność fizyczna i dobry sen mogą pomóc zmniejszyć stres.' },
    { question: 'Czy przerwy są ważne dla zarządzania stresem?', options: ['Nie, to strata czasu', 'Tak, przerwy są niezbędne do zapobiegania wypaleniu', 'Tylko w weekendy', 'Przerwy zwiększają stres'], correct: 1, explanation: 'Regularne przerwy są ważne dla zapobiegania wypaleniu i zarządzania stresem.' },
    { question: 'Czym jest wypalenie zawodowe?', options: ['Normalne zmęczenie', 'Stan chronicznego stresu i wyczerpania', 'Tylko zmęczenie fizyczne', 'Mit'], correct: 1, explanation: 'Wypalenie to stan chronicznego stresu prowadzący do wyczerpania fizycznego i psychicznego.' },
  ],
  sv: [
    { question: 'Vad är stress?', options: ['Bara negativt', 'Kroppens respons på utmaningar', 'En sjukdom', 'Lathet'], correct: 1, explanation: 'Stress är kroppens naturliga respons på utmaningar och krav.' },
    { question: 'Finns det positiv stress?', options: ['Nej, stress är alltid negativt', 'Ja, eustress kan vara motiverande', 'Bara för idrottare', 'Stress är aldrig bra'], correct: 1, explanation: 'Eustress är positiv stress som kan motivera och förbättra prestationer.' },
    { question: 'Vad är kronisk stress?', options: ['Kortvarig stress', 'Långvarig, ihållande stress', 'Stress bara på jobbet', 'Ingen stress'], correct: 1, explanation: 'Kronisk stress är långvarig stress som varar över längre tid.' },
    { question: 'Hur påverkar stress kroppen?', options: ['Inte alls', 'Kan påverka hälsa, sömn och immunförsvar', 'Bara positivt', 'Bara mentalt'], correct: 1, explanation: 'Stress kan påverka hela kroppen inklusive sömn, immunförsvar och allmän hälsa.' },
    { question: 'Vad är kamp-eller-flykt-responsen?', options: ['En träningsmetod', 'Kroppens akuta stressrespons', 'En mental övning', 'En sjukdom'], correct: 1, explanation: 'Kamp-eller-flykt är kroppens automatiska respons på uppfattad fara.' },
    { question: 'Kan stress påverka minnet?', options: ['Nej', 'Ja, långvarig stress kan försämra minnet', 'Bara positivt', 'Stress förbättrar alltid minnet'], correct: 1, explanation: 'Långvarig stress kan negativt påverka minne och koncentration.' },
    { question: 'Vad är stresshormoner?', options: ['Vitaminer', 'Hormoner som kortisol och adrenalin', 'Kosttillskott', 'Mediciner'], correct: 1, explanation: 'Stresshormoner som kortisol och adrenalin frigörs som del av stressresponsen.' },
    { question: 'Hur kan du minska stress?', options: ['Ignorera det', 'Avslappningsövningar, motion, god sömn', 'Arbeta mer', 'Isolera dig'], correct: 1, explanation: 'Avslappningsövningar, fysisk aktivitet och god sömn kan alla hjälpa till att minska stress.' },
    { question: 'Är pauser viktiga för stresshantering?', options: ['Nej, det är bortkastad tid', 'Ja, pauser är essentiella för att förebygga utbrändhet', 'Bara på helger', 'Pauser ökar stress'], correct: 1, explanation: 'Regelbundna pauser är viktiga för att förebygga utbrändhet och hantera stress.' },
    { question: 'Vad är utbrändhet?', options: ['Normal trötthet', 'Ett tillstånd av kronisk stress och utmattning', 'Bara fysisk trötthet', 'En myt'], correct: 1, explanation: 'Utbrändhet är ett tillstånd av kronisk stress som leder till fysisk och mental utmattning.' },
  ],
  da: [
    { question: 'Hvad er stress?', options: ['Kun negativt', 'Kroppens respons på udfordringer', 'En sygdom', 'Dovenskab'], correct: 1, explanation: 'Stress er kroppens naturlige respons på udfordringer og krav.' },
    { question: 'Findes der positiv stress?', options: ['Nej, stress er altid negativt', 'Ja, eustress kan være motiverende', 'Kun for sportsudøvere', 'Stress er aldrig godt'], correct: 1, explanation: 'Eustress er positiv stress der kan motivere og forbedre præstationer.' },
    { question: 'Hvad er kronisk stress?', options: ['Kortvarig stress', 'Langvarig, vedvarende stress', 'Stress kun på arbejde', 'Ingen stress'], correct: 1, explanation: 'Kronisk stress er langvarig stress der varer over længere tid.' },
    { question: 'Hvordan påvirker stress kroppen?', options: ['Slet ikke', 'Kan påvirke helbred, søvn og immunforsvar', 'Kun positivt', 'Kun mentalt'], correct: 1, explanation: 'Stress kan påvirke hele kroppen inklusiv søvn, immunforsvar og generelt helbred.' },
    { question: 'Hvad er kamp-eller-flugt-responsen?', options: ['En træningsmetode', 'Kroppens akutte stressrespons', 'En mental øvelse', 'En sygdom'], correct: 1, explanation: 'Kamp-eller-flugt er kroppens automatiske respons på opfattet fare.' },
    { question: 'Kan stress påvirke hukommelsen?', options: ['Nej', 'Ja, langvarig stress kan svække hukommelsen', 'Kun positivt', 'Stress forbedrer altid hukommelsen'], correct: 1, explanation: 'Langvarig stress kan negativt påvirke hukommelse og koncentration.' },
    { question: 'Hvad er stresshormoner?', options: ['Vitaminer', 'Hormoner som kortisol og adrenalin', 'Kosttilskud', 'Medicin'], correct: 1, explanation: 'Stresshormoner som kortisol og adrenalin frigives som del af stressresponsen.' },
    { question: 'Hvordan kan du reducere stress?', options: ['Ignorere det', 'Afslapningsøvelser, motion, god søvn', 'Arbejde mere', 'Isolere dig'], correct: 1, explanation: 'Afslapningsøvelser, fysisk aktivitet og god søvn kan alle hjælpe med at reducere stress.' },
    { question: 'Er pauser vigtige for stresshåndtering?', options: ['Nej, det er spild af tid', 'Ja, pauser er essentielle for at forebygge udbrændthed', 'Kun i weekender', 'Pauser øger stress'], correct: 1, explanation: 'Regelmæssige pauser er vigtige for at forebygge udbrændthed og håndtere stress.' },
    { question: 'Hvad er udbrændthed?', options: ['Normal træthed', 'En tilstand af kronisk stress og udmattelse', 'Kun fysisk træthed', 'En myte'], correct: 1, explanation: 'Udbrændthed er en tilstand af kronisk stress der fører til fysisk og mental udmattelse.' },
  ],
};


// ============================================
// CATEGORY 5: ANXIETY - 10 questions per language
// ============================================

const anxietyQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva er angst?', options: ['Bare bekymring', 'En naturlig respons på opplevd fare eller trussel', 'En sjelden tilstand', 'Svakhet'], correct: 1, explanation: 'Angst er kroppens naturlige respons på opplevd fare eller trussel.' },
    { question: 'Er angst alltid skadelig?', options: ['Ja, alltid', 'Nei, noe angst er normal og kan være beskyttende', 'Angst er alltid en lidelse', 'Bare for noen mennesker'], correct: 1, explanation: 'Moderat angst er normal og kan være beskyttende og motiverende.' },
    { question: 'Hva er fysiske symptomer på angst?', options: ['Ingen fysiske symptomer', 'Hjertebank, svette, skjelving', 'Bare hodeverk', 'Kun tretthet'], correct: 1, explanation: 'Angst kan gi fysiske symptomer som hjertebank, svette og skjelving.' },
    { question: 'Hva er panikkanfall?', options: ['Vanlig nervøsitet', 'Plutselige intense angstepisoder med fysiske symptomer', 'En sykdom', 'Overdreven frykt'], correct: 1, explanation: 'Panikkanfall er plutselige, intense episoder av angst med sterke fysiske symptomer.' },
    { question: 'Kan angst behandles?', options: ['Nei, det er permanent', 'Ja, med terapi og eventuelt medisin', 'Bare med medisin', 'Man må bare leve med det'], correct: 1, explanation: 'Angst kan behandles effektivt med terapi, mestringsstrategier og eventuelt medisin.' },
    { question: 'Hva er eksponering i angstbehandling?', options: ['Unngåelse', 'Gradvis å møte det man er redd for', 'Å ignorere angst', 'Meditasjon'], correct: 1, explanation: 'Eksponering innebærer gradvis å møte angstutløsende situasjoner for å redusere frykt.' },
    { question: 'Hva er sosial angst?', options: ['Å være sjenert', 'Intens frykt for sosiale situasjoner og å bli vurdert', 'Å ikke like folk', 'Introversjon'], correct: 1, explanation: 'Sosial angst er intens frykt for sosiale situasjoner og bekymring for å bli negativt vurdert.' },
    { question: 'Kan pusteøvelser hjelpe mot angst?', options: ['Nei', 'Ja, de kan aktivere avslappingsresponsen', 'Bare litt', 'Bare for barn'], correct: 1, explanation: 'Pusteøvelser kan aktivere kroppens avslappingsrespons og redusere angstsymptomer.' },
    { question: 'Hva er generalisert angstlidelse?', options: ['Normal bekymring', 'Vedvarende overdreven bekymring om mange ting', 'Frykt for én ting', 'Panikkanfall'], correct: 1, explanation: 'Generalisert angstlidelse innebærer vedvarende overdreven bekymring om mange ulike ting.' },
    { question: 'Kan livsstilsendringer hjelpe mot angst?', options: ['Nei', 'Ja, trening, søvn og kosthold kan hjelpe', 'Bare medisin hjelper', 'Det avhenger av personen'], correct: 1, explanation: 'Livsstilsendringer som regelmessig trening, god søvn og sunt kosthold kan hjelpe med angst.' },
  ],
  en: [
    { question: 'What is anxiety?', options: ['Just worry', 'A natural response to perceived danger or threat', 'A rare condition', 'Weakness'], correct: 1, explanation: 'Anxiety is the body natural response to perceived danger or threat.' },
    { question: 'Is anxiety always harmful?', options: ['Yes, always', 'No, some anxiety is normal and can be protective', 'Anxiety is always a disorder', 'Only for some people'], correct: 1, explanation: 'Moderate anxiety is normal and can be protective and motivating.' },
    { question: 'What are physical symptoms of anxiety?', options: ['No physical symptoms', 'Racing heart, sweating, trembling', 'Only headaches', 'Just tiredness'], correct: 1, explanation: 'Anxiety can cause physical symptoms like racing heart, sweating, and trembling.' },
    { question: 'What are panic attacks?', options: ['Normal nervousness', 'Sudden intense anxiety episodes with physical symptoms', 'A disease', 'Excessive fear'], correct: 1, explanation: 'Panic attacks are sudden, intense episodes of anxiety with strong physical symptoms.' },
    { question: 'Can anxiety be treated?', options: ['No, it is permanent', 'Yes, with therapy and possibly medication', 'Only with medication', 'You just have to live with it'], correct: 1, explanation: 'Anxiety can be effectively treated with therapy, coping strategies, and possibly medication.' },
    { question: 'What is exposure in anxiety treatment?', options: ['Avoidance', 'Gradually facing what you fear', 'Ignoring anxiety', 'Meditation'], correct: 1, explanation: 'Exposure involves gradually facing anxiety-triggering situations to reduce fear.' },
    { question: 'What is social anxiety?', options: ['Being shy', 'Intense fear of social situations and being judged', 'Not liking people', 'Introversion'], correct: 1, explanation: 'Social anxiety is intense fear of social situations and worry about being negatively judged.' },
    { question: 'Can breathing exercises help with anxiety?', options: ['No', 'Yes, they can activate the relaxation response', 'Only a little', 'Only for children'], correct: 1, explanation: 'Breathing exercises can activate the body relaxation response and reduce anxiety symptoms.' },
    { question: 'What is generalized anxiety disorder?', options: ['Normal worry', 'Persistent excessive worry about many things', 'Fear of one thing', 'Panic attacks'], correct: 1, explanation: 'Generalized anxiety disorder involves persistent excessive worry about many different things.' },
    { question: 'Can lifestyle changes help with anxiety?', options: ['No', 'Yes, exercise, sleep, and diet can help', 'Only medication helps', 'It depends on the person'], correct: 1, explanation: 'Lifestyle changes like regular exercise, good sleep, and healthy diet can help with anxiety.' },
  ],
  es: [
    { question: '¿Qué es la ansiedad?', options: ['Solo preocupación', 'Una respuesta natural al peligro o amenaza percibida', 'Una condición rara', 'Debilidad'], correct: 1, explanation: 'La ansiedad es la respuesta natural del cuerpo al peligro o amenaza percibida.' },
    { question: '¿Es la ansiedad siempre dañina?', options: ['Sí, siempre', 'No, algo de ansiedad es normal y puede ser protectora', 'La ansiedad siempre es un trastorno', 'Solo para algunas personas'], correct: 1, explanation: 'La ansiedad moderada es normal y puede ser protectora y motivadora.' },
    { question: '¿Cuáles son los síntomas físicos de la ansiedad?', options: ['Sin síntomas físicos', 'Corazón acelerado, sudoración, temblores', 'Solo dolores de cabeza', 'Solo cansancio'], correct: 1, explanation: 'La ansiedad puede causar síntomas físicos como corazón acelerado, sudoración y temblores.' },
    { question: '¿Qué son los ataques de pánico?', options: ['Nerviosismo normal', 'Episodios intensos repentinos de ansiedad con síntomas físicos', 'Una enfermedad', 'Miedo excesivo'], correct: 1, explanation: 'Los ataques de pánico son episodios repentinos e intensos de ansiedad con síntomas físicos fuertes.' },
    { question: '¿Se puede tratar la ansiedad?', options: ['No, es permanente', 'Sí, con terapia y posiblemente medicación', 'Solo con medicación', 'Solo hay que vivir con ella'], correct: 1, explanation: 'La ansiedad puede tratarse efectivamente con terapia, estrategias de afrontamiento y posiblemente medicación.' },
    { question: '¿Qué es la exposición en el tratamiento de la ansiedad?', options: ['Evitación', 'Enfrentar gradualmente lo que temes', 'Ignorar la ansiedad', 'Meditación'], correct: 1, explanation: 'La exposición implica enfrentar gradualmente situaciones que provocan ansiedad para reducir el miedo.' },
    { question: '¿Qué es la ansiedad social?', options: ['Ser tímido', 'Miedo intenso a situaciones sociales y ser juzgado', 'No gustarle la gente', 'Introversión'], correct: 1, explanation: 'La ansiedad social es el miedo intenso a situaciones sociales y la preocupación por ser juzgado negativamente.' },
    { question: '¿Pueden los ejercicios de respiración ayudar con la ansiedad?', options: ['No', 'Sí, pueden activar la respuesta de relajación', 'Solo un poco', 'Solo para niños'], correct: 1, explanation: 'Los ejercicios de respiración pueden activar la respuesta de relajación del cuerpo y reducir los síntomas de ansiedad.' },
    { question: '¿Qué es el trastorno de ansiedad generalizada?', options: ['Preocupación normal', 'Preocupación excesiva persistente sobre muchas cosas', 'Miedo a una cosa', 'Ataques de pánico'], correct: 1, explanation: 'El trastorno de ansiedad generalizada implica una preocupación excesiva persistente sobre muchas cosas diferentes.' },
    { question: '¿Pueden los cambios de estilo de vida ayudar con la ansiedad?', options: ['No', 'Sí, ejercicio, sueño y dieta pueden ayudar', 'Solo la medicación ayuda', 'Depende de la persona'], correct: 1, explanation: 'Los cambios de estilo de vida como ejercicio regular, buen sueño y dieta saludable pueden ayudar con la ansiedad.' },
  ],
  de: [
    { question: 'Was ist Angst?', options: ['Nur Sorge', 'Eine natürliche Reaktion auf wahrgenommene Gefahr oder Bedrohung', 'Ein seltener Zustand', 'Schwäche'], correct: 1, explanation: 'Angst ist die natürliche Reaktion des Körpers auf wahrgenommene Gefahr oder Bedrohung.' },
    { question: 'Ist Angst immer schädlich?', options: ['Ja, immer', 'Nein, etwas Angst ist normal und kann schützend sein', 'Angst ist immer eine Störung', 'Nur für manche Menschen'], correct: 1, explanation: 'Moderate Angst ist normal und kann schützend und motivierend sein.' },
    { question: 'Was sind körperliche Symptome von Angst?', options: ['Keine körperlichen Symptome', 'Rasendes Herz, Schwitzen, Zittern', 'Nur Kopfschmerzen', 'Nur Müdigkeit'], correct: 1, explanation: 'Angst kann körperliche Symptome wie rasendes Herz, Schwitzen und Zittern verursachen.' },
    { question: 'Was sind Panikattacken?', options: ['Normale Nervosität', 'Plötzliche intensive Angstepisoden mit körperlichen Symptomen', 'Eine Krankheit', 'Übermäßige Angst'], correct: 1, explanation: 'Panikattacken sind plötzliche intensive Episoden von Angst mit starken körperlichen Symptomen.' },
    { question: 'Kann Angst behandelt werden?', options: ['Nein, sie ist permanent', 'Ja, mit Therapie und möglicherweise Medikamenten', 'Nur mit Medikamenten', 'Man muss einfach damit leben'], correct: 1, explanation: 'Angst kann effektiv mit Therapie, Bewältigungsstrategien und möglicherweise Medikamenten behandelt werden.' },
    { question: 'Was ist Exposition in der Angstbehandlung?', options: ['Vermeidung', 'Sich schrittweise dem stellen wovor man Angst hat', 'Angst ignorieren', 'Meditation'], correct: 1, explanation: 'Exposition bedeutet sich schrittweise angstauslösenden Situationen zu stellen um die Angst zu reduzieren.' },
    { question: 'Was ist soziale Angst?', options: ['Schüchtern sein', 'Intensive Angst vor sozialen Situationen und Bewertung', 'Menschen nicht mögen', 'Introversion'], correct: 1, explanation: 'Soziale Angst ist intensive Angst vor sozialen Situationen und die Sorge negativ bewertet zu werden.' },
    { question: 'Können Atemübungen bei Angst helfen?', options: ['Nein', 'Ja, sie können die Entspannungsreaktion aktivieren', 'Nur ein bisschen', 'Nur für Kinder'], correct: 1, explanation: 'Atemübungen können die Entspannungsreaktion des Körpers aktivieren und Angstsymptome reduzieren.' },
    { question: 'Was ist generalisierte Angststörung?', options: ['Normale Sorge', 'Anhaltende übermäßige Sorge über viele Dinge', 'Angst vor einer Sache', 'Panikattacken'], correct: 1, explanation: 'Generalisierte Angststörung beinhaltet anhaltende übermäßige Sorge über viele verschiedene Dinge.' },
    { question: 'Können Lebensstiländerungen bei Angst helfen?', options: ['Nein', 'Ja, Bewegung, Schlaf und Ernährung können helfen', 'Nur Medikamente helfen', 'Es kommt auf die Person an'], correct: 1, explanation: 'Lebensstiländerungen wie regelmäßige Bewegung, guter Schlaf und gesunde Ernährung können bei Angst helfen.' },
  ],
  fr: [
    { question: "Qu'est-ce que l'anxiété?", options: ['Juste de l inquiétude', 'Une réponse naturelle au danger ou à la menace perçue', 'Une condition rare', 'Faiblesse'], correct: 1, explanation: "L'anxiété est la réponse naturelle du corps au danger ou à la menace perçue." },
    { question: "L'anxiété est-elle toujours nuisible?", options: ['Oui, toujours', 'Non, un peu d anxiété est normale et peut être protectrice', 'L anxiété est toujours un trouble', 'Seulement pour certaines personnes'], correct: 1, explanation: "L'anxiété modérée est normale et peut être protectrice et motivante." },
    { question: "Quels sont les symptômes physiques de l'anxiété?", options: ['Pas de symptômes physiques', 'Coeur qui bat vite, transpiration, tremblements', 'Seulement des maux de tête', 'Juste de la fatigue'], correct: 1, explanation: "L'anxiété peut causer des symptômes physiques comme un coeur qui bat vite, de la transpiration et des tremblements." },
    { question: 'Que sont les attaques de panique?', options: ['Nervosité normale', 'Épisodes intenses soudains d anxiété avec symptômes physiques', 'Une maladie', 'Peur excessive'], correct: 1, explanation: "Les attaques de panique sont des épisodes soudains et intenses d'anxiété avec de forts symptômes physiques." },
    { question: "L'anxiété peut-elle être traitée?", options: ['Non, elle est permanente', 'Oui, avec thérapie et possiblement médicaments', 'Seulement avec des médicaments', 'Il faut juste vivre avec'], correct: 1, explanation: "L'anxiété peut être traitée efficacement avec la thérapie, des stratégies d'adaptation et possiblement des médicaments." },
    { question: "Qu'est-ce que l'exposition dans le traitement de l'anxiété?", options: ['Évitement', 'Affronter progressivement ce dont on a peur', 'Ignorer l anxiété', 'Méditation'], correct: 1, explanation: "L'exposition consiste à affronter progressivement les situations anxiogènes pour réduire la peur." },
    { question: "Qu'est-ce que l'anxiété sociale?", options: ['Être timide', 'Peur intense des situations sociales et d être jugé', 'Ne pas aimer les gens', 'Introversion'], correct: 1, explanation: "L'anxiété sociale est une peur intense des situations sociales et l'inquiétude d'être jugé négativement." },
    { question: "Les exercices de respiration peuvent-ils aider avec l'anxiété?", options: ['Non', 'Oui, ils peuvent activer la réponse de relaxation', 'Seulement un peu', 'Seulement pour les enfants'], correct: 1, explanation: "Les exercices de respiration peuvent activer la réponse de relaxation du corps et réduire les symptômes d'anxiété." },
    { question: "Qu'est-ce que le trouble anxieux généralisé?", options: ['Inquiétude normale', 'Inquiétude excessive persistante sur beaucoup de choses', 'Peur d une chose', 'Attaques de panique'], correct: 1, explanation: "Le trouble anxieux généralisé implique une inquiétude excessive persistante sur de nombreuses choses différentes." },
    { question: "Les changements de style de vie peuvent-ils aider avec l'anxiété?", options: ['Non', 'Oui, exercice, sommeil et alimentation peuvent aider', 'Seuls les médicaments aident', 'Ça dépend de la personne'], correct: 1, explanation: "Les changements de style de vie comme l'exercice régulier, un bon sommeil et une alimentation saine peuvent aider avec l'anxiété." },
  ],
  ru: [
    { question: 'Что такое тревога?', options: ['Просто беспокойство', 'Естественная реакция на воспринимаемую опасность', 'Редкое состояние', 'Слабость'], correct: 1, explanation: 'Тревога - естественная реакция организма на воспринимаемую опасность или угрозу.' },
    { question: 'Всегда ли тревога вредна?', options: ['Да, всегда', 'Нет, умеренная тревога нормальна и защищает', 'Тревога всегда расстройство', 'Только для некоторых'], correct: 1, explanation: 'Умеренная тревога нормальна и может быть защитной и мотивирующей.' },
    { question: 'Каковы физические симптомы тревоги?', options: ['Нет физических симптомов', 'Учащённое сердцебиение, потливость, дрожь', 'Только головная боль', 'Только усталость'], correct: 1, explanation: 'Тревога может вызывать физические симптомы как учащённое сердцебиение, потливость и дрожь.' },
    { question: 'Что такое панические атаки?', options: ['Обычная нервозность', 'Внезапные интенсивные эпизоды тревоги с физическими симптомами', 'Болезнь', 'Чрезмерный страх'], correct: 1, explanation: 'Панические атаки - внезапные, интенсивные эпизоды тревоги с сильными физическими симптомами.' },
    { question: 'Можно ли лечить тревогу?', options: ['Нет, она постоянна', 'Да, с терапией и возможно лекарствами', 'Только лекарствами', 'Нужно просто жить с ней'], correct: 1, explanation: 'Тревогу можно эффективно лечить терапией, стратегиями совладания и возможно лекарствами.' },
    { question: 'Что такое экспозиция в лечении тревоги?', options: ['Избегание', 'Постепенное столкновение с тем, чего боишься', 'Игнорирование тревоги', 'Медитация'], correct: 1, explanation: 'Экспозиция включает постепенное столкновение с тревожными ситуациями для уменьшения страха.' },
    { question: 'Что такое социальная тревога?', options: ['Быть застенчивым', 'Интенсивный страх социальных ситуаций и оценки', 'Не любить людей', 'Интроверсия'], correct: 1, explanation: 'Социальная тревога - интенсивный страх социальных ситуаций и беспокойство о негативной оценке.' },
    { question: 'Могут ли дыхательные упражнения помочь при тревоге?', options: ['Нет', 'Да, они могут активировать реакцию расслабления', 'Только немного', 'Только для детей'], correct: 1, explanation: 'Дыхательные упражнения могут активировать реакцию расслабления и уменьшить симптомы тревоги.' },
    { question: 'Что такое генерализованное тревожное расстройство?', options: ['Нормальное беспокойство', 'Постоянное чрезмерное беспокойство о многом', 'Страх одной вещи', 'Панические атаки'], correct: 1, explanation: 'Генерализованное тревожное расстройство включает постоянное чрезмерное беспокойство о многих вещах.' },
    { question: 'Могут ли изменения образа жизни помочь при тревоге?', options: ['Нет', 'Да, упражнения, сон и питание могут помочь', 'Только лекарства помогают', 'Зависит от человека'], correct: 1, explanation: 'Изменения образа жизни как регулярные упражнения, хороший сон и здоровое питание могут помочь при тревоге.' },
  ],
  pl: [
    { question: 'Czym jest lęk?', options: ['Po prostu zmartwienie', 'Naturalna reakcja na postrzegane niebezpieczeństwo', 'Rzadki stan', 'Słabość'], correct: 1, explanation: 'Lęk to naturalna reakcja organizmu na postrzegane niebezpieczeństwo lub zagrożenie.' },
    { question: 'Czy lęk jest zawsze szkodliwy?', options: ['Tak, zawsze', 'Nie, umiarkowany lęk jest normalny i ochronny', 'Lęk zawsze jest zaburzeniem', 'Tylko dla niektórych'], correct: 1, explanation: 'Umiarkowany lęk jest normalny i może być ochronny i motywujący.' },
    { question: 'Jakie są fizyczne objawy lęku?', options: ['Brak objawów fizycznych', 'Szybkie bicie serca, pocenie się, drżenie', 'Tylko bóle głowy', 'Tylko zmęczenie'], correct: 1, explanation: 'Lęk może powodować objawy fizyczne jak szybkie bicie serca, pocenie się i drżenie.' },
    { question: 'Czym są ataki paniki?', options: ['Normalna nerwowość', 'Nagłe intensywne epizody lęku z objawami fizycznymi', 'Choroba', 'Nadmierny strach'], correct: 1, explanation: 'Ataki paniki to nagłe, intensywne epizody lęku z silnymi objawami fizycznymi.' },
    { question: 'Czy lęk można leczyć?', options: ['Nie, jest trwały', 'Tak, terapią i ewentualnie lekami', 'Tylko lekami', 'Trzeba z nim żyć'], correct: 1, explanation: 'Lęk można skutecznie leczyć terapią, strategiami radzenia sobie i ewentualnie lekami.' },
    { question: 'Czym jest ekspozycja w leczeniu lęku?', options: ['Unikanie', 'Stopniowe stawianie czoła temu, czego się boisz', 'Ignorowanie lęku', 'Medytacja'], correct: 1, explanation: 'Ekspozycja polega na stopniowym stawianiu czoła sytuacjom wywołującym lęk w celu zmniejszenia strachu.' },
    { question: 'Czym jest lęk społeczny?', options: ['Bycie nieśmiałym', 'Intensywny strach przed sytuacjami społecznymi i oceną', 'Nielubienie ludzi', 'Introwersja'], correct: 1, explanation: 'Lęk społeczny to intensywny strach przed sytuacjami społecznymi i obawa przed negatywną oceną.' },
    { question: 'Czy ćwiczenia oddechowe mogą pomóc przy lęku?', options: ['Nie', 'Tak, mogą aktywować reakcję relaksacyjną', 'Tylko trochę', 'Tylko dla dzieci'], correct: 1, explanation: 'Ćwiczenia oddechowe mogą aktywować reakcję relaksacyjną organizmu i zmniejszyć objawy lęku.' },
    { question: 'Czym jest uogólnione zaburzenie lękowe?', options: ['Normalne zmartwienie', 'Uporczywe nadmierne zmartwienie o wielu rzeczach', 'Strach przed jedną rzeczą', 'Ataki paniki'], correct: 1, explanation: 'Uogólnione zaburzenie lękowe obejmuje uporczywe nadmierne zmartwienie o wielu różnych rzeczach.' },
    { question: 'Czy zmiany stylu życia mogą pomóc przy lęku?', options: ['Nie', 'Tak, ćwiczenia, sen i dieta mogą pomóc', 'Tylko leki pomagają', 'Zależy od osoby'], correct: 1, explanation: 'Zmiany stylu życia jak regularne ćwiczenia, dobry sen i zdrowa dieta mogą pomóc przy lęku.' },
  ],
  sv: [
    { question: 'Vad är ångest?', options: ['Bara oro', 'En naturlig respons på uppfattad fara', 'Ett sällsynt tillstånd', 'Svaghet'], correct: 1, explanation: 'Ångest är kroppens naturliga respons på uppfattad fara eller hot.' },
    { question: 'Är ångest alltid skadligt?', options: ['Ja, alltid', 'Nej, lite ångest är normal och kan vara skyddande', 'Ångest är alltid en störning', 'Bara för vissa'], correct: 1, explanation: 'Måttlig ångest är normal och kan vara skyddande och motiverande.' },
    { question: 'Vilka är fysiska symtom på ångest?', options: ['Inga fysiska symtom', 'Hjärtklappning, svettning, darrning', 'Bara huvudvärk', 'Bara trötthet'], correct: 1, explanation: 'Ångest kan orsaka fysiska symtom som hjärtklappning, svettning och darrning.' },
    { question: 'Vad är panikattacker?', options: ['Normal nervositet', 'Plötsliga intensiva ångestepisoder med fysiska symtom', 'En sjukdom', 'Överdriven rädsla'], correct: 1, explanation: 'Panikattacker är plötsliga, intensiva episoder av ångest med starka fysiska symtom.' },
    { question: 'Kan ångest behandlas?', options: ['Nej, det är permanent', 'Ja, med terapi och eventuellt medicin', 'Bara med medicin', 'Man får leva med det'], correct: 1, explanation: 'Ångest kan behandlas effektivt med terapi, hanteringsstrategier och eventuellt medicin.' },
    { question: 'Vad är exponering i ångestbehandling?', options: ['Undvikande', 'Gradvis möta det man är rädd för', 'Ignorera ångest', 'Meditation'], correct: 1, explanation: 'Exponering innebär att gradvis möta ångestframkallande situationer för att minska rädsla.' },
    { question: 'Vad är social ångest?', options: ['Att vara blyg', 'Intensiv rädsla för sociala situationer och att bli bedömd', 'Att inte gilla folk', 'Introversion'], correct: 1, explanation: 'Social ångest är intensiv rädsla för sociala situationer och oro för att bli negativt bedömd.' },
    { question: 'Kan andningsövningar hjälpa mot ångest?', options: ['Nej', 'Ja, de kan aktivera avslappningsresponsen', 'Bara lite', 'Bara för barn'], correct: 1, explanation: 'Andningsövningar kan aktivera kroppens avslappningsrespons och minska ångestsymtom.' },
    { question: 'Vad är generaliserat ångestsyndrom?', options: ['Normal oro', 'Ihållande överdriven oro om många saker', 'Rädsla för en sak', 'Panikattacker'], correct: 1, explanation: 'Generaliserat ångestsyndrom innebär ihållande överdriven oro om många olika saker.' },
    { question: 'Kan livsstilsförändringar hjälpa mot ångest?', options: ['Nej', 'Ja, träning, sömn och kost kan hjälpa', 'Bara medicin hjälper', 'Det beror på personen'], correct: 1, explanation: 'Livsstilsförändringar som regelbunden träning, god sömn och hälsosam kost kan hjälpa mot ångest.' },
  ],
  da: [
    { question: 'Hvad er angst?', options: ['Bare bekymring', 'En naturlig respons på opfattet fare', 'En sjælden tilstand', 'Svaghed'], correct: 1, explanation: 'Angst er kroppens naturlige respons på opfattet fare eller trussel.' },
    { question: 'Er angst altid skadelig?', options: ['Ja, altid', 'Nej, noget angst er normal og kan være beskyttende', 'Angst er altid en lidelse', 'Kun for nogle'], correct: 1, explanation: 'Moderat angst er normal og kan være beskyttende og motiverende.' },
    { question: 'Hvad er fysiske symptomer på angst?', options: ['Ingen fysiske symptomer', 'Hjertebanken, svedtendens, rysten', 'Kun hovedpine', 'Kun træthed'], correct: 1, explanation: 'Angst kan give fysiske symptomer som hjertebanken, svedtendens og rysten.' },
    { question: 'Hvad er panikangreb?', options: ['Normal nervøsitet', 'Pludselige intense angstepisoder med fysiske symptomer', 'En sygdom', 'Overdreven frygt'], correct: 1, explanation: 'Panikangreb er pludselige, intense episoder af angst med stærke fysiske symptomer.' },
    { question: 'Kan angst behandles?', options: ['Nej, det er permanent', 'Ja, med terapi og eventuelt medicin', 'Kun med medicin', 'Man må bare leve med det'], correct: 1, explanation: 'Angst kan behandles effektivt med terapi, mestringsstrategier og eventuelt medicin.' },
    { question: 'Hvad er eksponering i angstbehandling?', options: ['Undgåelse', 'Gradvist møde det man er bange for', 'Ignorere angst', 'Meditation'], correct: 1, explanation: 'Eksponering indebærer gradvist at møde angstudløsende situationer for at reducere frygt.' },
    { question: 'Hvad er social angst?', options: ['At være genert', 'Intens frygt for sociale situationer og at blive vurderet', 'At ikke kunne lide folk', 'Introversion'], correct: 1, explanation: 'Social angst er intens frygt for sociale situationer og bekymring for at blive negativt vurderet.' },
    { question: 'Kan vejrtrækningsøvelser hjælpe mod angst?', options: ['Nej', 'Ja, de kan aktivere afslapningsresponsen', 'Kun lidt', 'Kun for børn'], correct: 1, explanation: 'Vejrtrækningsøvelser kan aktivere kroppens afslapningsrespons og reducere angstsymptomer.' },
    { question: 'Hvad er generaliseret angstlidelse?', options: ['Normal bekymring', 'Vedvarende overdreven bekymring om mange ting', 'Frygt for én ting', 'Panikangreb'], correct: 1, explanation: 'Generaliseret angstlidelse indebærer vedvarende overdreven bekymring om mange forskellige ting.' },
    { question: 'Kan livsstilsændringer hjælpe med angst?', options: ['Nej', 'Ja, motion, søvn og kost kan hjælpe', 'Kun medicin hjælper', 'Det afhænger af personen'], correct: 1, explanation: 'Livsstilsændringer som regelmæssig motion, god søvn og sund kost kan hjælpe med angst.' },
  ],
};


// ============================================
// CATEGORY 6: DEPRESSION - 10 questions per language
// ============================================

const depressionQuestions: Record<string, GameQuestion[]> = {
  no: [
    { question: 'Hva er depresjon?', options: ['Vanlig tristhet', 'En alvorlig tilstand som påvirker tanker, følelser og funksjon', 'Bare å være lat', 'Midlertidig nedstemthet'], correct: 1, explanation: 'Depresjon er en alvorlig tilstand som påvirker tanker, følelser og daglig funksjon.' },
    { question: 'Er depresjon det samme som tristhet?', options: ['Ja, helt likt', 'Nei, depresjon er mer vedvarende og omfattende', 'Tristhet er verre', 'De er synonymer'], correct: 1, explanation: 'Depresjon er mer vedvarende og omfattende enn normal tristhet.' },
    { question: 'Kan depresjon behandles?', options: ['Nei, det er permanent', 'Ja, med terapi, medisin eller begge deler', 'Bare med medisin', 'Man må bare vente'], correct: 1, explanation: 'Depresjon kan behandles effektivt med terapi, medisin eller kombinasjon av begge.' },
    { question: 'Hva er vanlige symptomer på depresjon?', options: ['Bare tristhet', 'Nedstemthet, tap av interesse, energiløshet', 'Bare tretthet', 'Ingen spesifikke symptomer'], correct: 1, explanation: 'Vanlige symptomer inkluderer nedstemthet, tap av interesse, energiløshet og søvnproblemer.' },
    { question: 'Kan depresjon påvirke fysisk helse?', options: ['Nei, bare mental', 'Ja, det kan gi fysiske symptomer og påvirke kroppen', 'Bare ved alvorlig depresjon', 'Det er sjeldent'], correct: 1, explanation: 'Depresjon kan gi fysiske symptomer som smerter, tretthet og appetittendringer.' },
    { question: 'Er det mulig å ha depresjon uten å føle seg trist?', options: ['Nei, tristhet er alltid til stede', 'Ja, man kan føle tomhet eller mangel på følelser', 'Aldri', 'Det er da ikke depresjon'], correct: 1, explanation: 'Depresjon kan manifestere seg som tomhet, nummenhet eller tap av interesse uten tradisjonell tristhet.' },
    { question: 'Hva er kognitiv terapi for depresjon?', options: ['Hjerneoperasjon', 'Behandling som fokuserer på å endre negative tankemønstre', 'Hypnose', 'Medisinbehandling'], correct: 1, explanation: 'Kognitiv terapi hjelper med å identifisere og endre negative tankemønstre som bidrar til depresjon.' },
    { question: 'Kan fysisk aktivitet hjelpe mot depresjon?', options: ['Nei', 'Ja, trening kan forbedre humør og energi', 'Bare for mild depresjon', 'Det gjør det verre'], correct: 1, explanation: 'Fysisk aktivitet kan frigjøre endorfiner og forbedre humør og energinivå.' },
    { question: 'Er depresjon et tegn på svakhet?', options: ['Ja', 'Nei, det er en medisinsk tilstand', 'Til en viss grad', 'Bare for noen'], correct: 1, explanation: 'Depresjon er en medisinsk tilstand, ikke et tegn på svakhet eller karakterbrist.' },
    { question: 'Hva bør du gjøre hvis du tror du har depresjon?', options: ['Ignorere det', 'Søke profesjonell hjelp', 'Bare vente', 'Skjule det for alle'], correct: 1, explanation: 'Det er viktig å søke profesjonell hjelp hvis du mistenker depresjon.' },
  ],
  en: [
    { question: 'What is depression?', options: ['Normal sadness', 'A serious condition affecting thoughts, feelings, and functioning', 'Just being lazy', 'Temporary low mood'], correct: 1, explanation: 'Depression is a serious condition that affects thoughts, feelings, and daily functioning.' },
    { question: 'Is depression the same as sadness?', options: ['Yes, exactly the same', 'No, depression is more persistent and comprehensive', 'Sadness is worse', 'They are synonyms'], correct: 1, explanation: 'Depression is more persistent and comprehensive than normal sadness.' },
    { question: 'Can depression be treated?', options: ['No, it is permanent', 'Yes, with therapy, medication, or both', 'Only with medication', 'You just have to wait'], correct: 1, explanation: 'Depression can be effectively treated with therapy, medication, or a combination of both.' },
    { question: 'What are common symptoms of depression?', options: ['Only sadness', 'Low mood, loss of interest, lack of energy', 'Only tiredness', 'No specific symptoms'], correct: 1, explanation: 'Common symptoms include low mood, loss of interest, lack of energy, and sleep problems.' },
    { question: 'Can depression affect physical health?', options: ['No, only mental', 'Yes, it can cause physical symptoms and affect the body', 'Only in severe depression', 'It is rare'], correct: 1, explanation: 'Depression can cause physical symptoms like pain, fatigue, and appetite changes.' },
    { question: 'Is it possible to have depression without feeling sad?', options: ['No, sadness is always present', 'Yes, one can feel emptiness or lack of feelings', 'Never', 'Then it is not depression'], correct: 1, explanation: 'Depression can manifest as emptiness, numbness, or loss of interest without traditional sadness.' },
    { question: 'What is cognitive therapy for depression?', options: ['Brain surgery', 'Treatment focusing on changing negative thought patterns', 'Hypnosis', 'Medication treatment'], correct: 1, explanation: 'Cognitive therapy helps identify and change negative thought patterns that contribute to depression.' },
    { question: 'Can physical activity help with depression?', options: ['No', 'Yes, exercise can improve mood and energy', 'Only for mild depression', 'It makes it worse'], correct: 1, explanation: 'Physical activity can release endorphins and improve mood and energy levels.' },
    { question: 'Is depression a sign of weakness?', options: ['Yes', 'No, it is a medical condition', 'To some extent', 'Only for some people'], correct: 1, explanation: 'Depression is a medical condition, not a sign of weakness or character flaw.' },
    { question: 'What should you do if you think you have depression?', options: ['Ignore it', 'Seek professional help', 'Just wait', 'Hide it from everyone'], correct: 1, explanation: 'It is important to seek professional help if you suspect depression.' },
  ],
  es: [
    { question: '¿Qué es la depresión?', options: ['Tristeza normal', 'Una condición seria que afecta pensamientos, sentimientos y funcionamiento', 'Solo ser perezoso', 'Bajo ánimo temporal'], correct: 1, explanation: 'La depresión es una condición seria que afecta pensamientos, sentimientos y funcionamiento diario.' },
    { question: '¿Es la depresión lo mismo que la tristeza?', options: ['Sí, exactamente igual', 'No, la depresión es más persistente y completa', 'La tristeza es peor', 'Son sinónimos'], correct: 1, explanation: 'La depresión es más persistente y completa que la tristeza normal.' },
    { question: '¿Se puede tratar la depresión?', options: ['No, es permanente', 'Sí, con terapia, medicación, o ambos', 'Solo con medicación', 'Solo hay que esperar'], correct: 1, explanation: 'La depresión puede tratarse efectivamente con terapia, medicación, o una combinación de ambos.' },
    { question: '¿Cuáles son los síntomas comunes de la depresión?', options: ['Solo tristeza', 'Bajo ánimo, pérdida de interés, falta de energía', 'Solo cansancio', 'Sin síntomas específicos'], correct: 1, explanation: 'Los síntomas comunes incluyen bajo ánimo, pérdida de interés, falta de energía y problemas de sueño.' },
    { question: '¿Puede la depresión afectar la salud física?', options: ['No, solo mental', 'Sí, puede causar síntomas físicos y afectar el cuerpo', 'Solo en depresión severa', 'Es raro'], correct: 1, explanation: 'La depresión puede causar síntomas físicos como dolor, fatiga y cambios de apetito.' },
    { question: '¿Es posible tener depresión sin sentirse triste?', options: ['No, la tristeza siempre está presente', 'Sí, uno puede sentir vacío o falta de sentimientos', 'Nunca', 'Entonces no es depresión'], correct: 1, explanation: 'La depresión puede manifestarse como vacío, adormecimiento o pérdida de interés sin tristeza tradicional.' },
    { question: '¿Qué es la terapia cognitiva para la depresión?', options: ['Cirugía cerebral', 'Tratamiento enfocado en cambiar patrones de pensamiento negativos', 'Hipnosis', 'Tratamiento con medicación'], correct: 1, explanation: 'La terapia cognitiva ayuda a identificar y cambiar patrones de pensamiento negativos que contribuyen a la depresión.' },
    { question: '¿Puede la actividad física ayudar con la depresión?', options: ['No', 'Sí, el ejercicio puede mejorar el ánimo y la energía', 'Solo para depresión leve', 'Lo empeora'], correct: 1, explanation: 'La actividad física puede liberar endorfinas y mejorar el ánimo y los niveles de energía.' },
    { question: '¿Es la depresión un signo de debilidad?', options: ['Sí', 'No, es una condición médica', 'En cierta medida', 'Solo para algunas personas'], correct: 1, explanation: 'La depresión es una condición médica, no un signo de debilidad o defecto de carácter.' },
    { question: '¿Qué debes hacer si crees que tienes depresión?', options: ['Ignorarlo', 'Buscar ayuda profesional', 'Solo esperar', 'Ocultarlo de todos'], correct: 1, explanation: 'Es importante buscar ayuda profesional si sospechas que tienes depresión.' },
  ],
  de: [
    { question: 'Was ist Depression?', options: ['Normale Traurigkeit', 'Ein ernsthafter Zustand der Gedanken, Gefühle und Funktion beeinflusst', 'Nur faul sein', 'Vorübergehende Niedergeschlagenheit'], correct: 1, explanation: 'Depression ist ein ernsthafter Zustand der Gedanken, Gefühle und tägliche Funktion beeinflusst.' },
    { question: 'Ist Depression dasselbe wie Traurigkeit?', options: ['Ja, genau gleich', 'Nein, Depression ist anhaltender und umfassender', 'Traurigkeit ist schlimmer', 'Sie sind Synonyme'], correct: 1, explanation: 'Depression ist anhaltender und umfassender als normale Traurigkeit.' },
    { question: 'Kann Depression behandelt werden?', options: ['Nein, sie ist permanent', 'Ja, mit Therapie, Medikamenten oder beidem', 'Nur mit Medikamenten', 'Man muss einfach warten'], correct: 1, explanation: 'Depression kann effektiv mit Therapie, Medikamenten oder einer Kombination behandelt werden.' },
    { question: 'Was sind häufige Symptome von Depression?', options: ['Nur Traurigkeit', 'Niedergeschlagenheit, Interessenverlust, Energiemangel', 'Nur Müdigkeit', 'Keine spezifischen Symptome'], correct: 1, explanation: 'Häufige Symptome sind Niedergeschlagenheit, Interessenverlust, Energiemangel und Schlafprobleme.' },
    { question: 'Kann Depression die körperliche Gesundheit beeinflussen?', options: ['Nein, nur mental', 'Ja, sie kann körperliche Symptome verursachen', 'Nur bei schwerer Depression', 'Es ist selten'], correct: 1, explanation: 'Depression kann körperliche Symptome wie Schmerzen, Müdigkeit und Appetitveränderungen verursachen.' },
    { question: 'Ist es möglich Depression zu haben ohne sich traurig zu fühlen?', options: ['Nein, Traurigkeit ist immer vorhanden', 'Ja, man kann Leere oder Gefühlsmangel empfinden', 'Nie', 'Dann ist es keine Depression'], correct: 1, explanation: 'Depression kann sich als Leere, Taubheit oder Interessenverlust ohne traditionelle Traurigkeit zeigen.' },
    { question: 'Was ist kognitive Therapie bei Depression?', options: ['Gehirnoperation', 'Behandlung die sich auf das Ändern negativer Denkmuster konzentriert', 'Hypnose', 'Medikamentenbehandlung'], correct: 1, explanation: 'Kognitive Therapie hilft negative Denkmuster zu identifizieren und zu ändern die zur Depression beitragen.' },
    { question: 'Kann körperliche Aktivität bei Depression helfen?', options: ['Nein', 'Ja, Bewegung kann Stimmung und Energie verbessern', 'Nur bei leichter Depression', 'Es macht es schlimmer'], correct: 1, explanation: 'Körperliche Aktivität kann Endorphine freisetzen und Stimmung sowie Energieniveau verbessern.' },
    { question: 'Ist Depression ein Zeichen von Schwäche?', options: ['Ja', 'Nein, es ist ein medizinischer Zustand', 'Bis zu einem gewissen Grad', 'Nur für manche Menschen'], correct: 1, explanation: 'Depression ist ein medizinischer Zustand, kein Zeichen von Schwäche oder Charakterfehler.' },
    { question: 'Was solltest du tun wenn du denkst du hast Depression?', options: ['Es ignorieren', 'Professionelle Hilfe suchen', 'Einfach warten', 'Es vor allen verstecken'], correct: 1, explanation: 'Es ist wichtig professionelle Hilfe zu suchen wenn du Depression vermutest.' },
  ],
  fr: [
    { question: "Qu'est-ce que la dépression?", options: ['Tristesse normale', 'Une condition sérieuse affectant pensées, sentiments et fonctionnement', 'Juste être paresseux', 'Humeur basse temporaire'], correct: 1, explanation: 'La dépression est une condition sérieuse qui affecte les pensées, les sentiments et le fonctionnement quotidien.' },
    { question: 'La dépression est-elle la même chose que la tristesse?', options: ['Oui, exactement pareil', 'Non, la dépression est plus persistante et complète', 'La tristesse est pire', 'Ce sont des synonymes'], correct: 1, explanation: 'La dépression est plus persistante et complète que la tristesse normale.' },
    { question: 'La dépression peut-elle être traitée?', options: ['Non, elle est permanente', 'Oui, avec thérapie, médicaments, ou les deux', 'Seulement avec des médicaments', 'Il faut juste attendre'], correct: 1, explanation: 'La dépression peut être traitée efficacement avec thérapie, médicaments, ou une combinaison des deux.' },
    { question: 'Quels sont les symptômes courants de la dépression?', options: ['Seulement tristesse', 'Humeur basse, perte d intérêt, manque d énergie', 'Seulement fatigue', 'Pas de symptômes spécifiques'], correct: 1, explanation: 'Les symptômes courants incluent humeur basse, perte d intérêt, manque d énergie et problèmes de sommeil.' },
    { question: 'La dépression peut-elle affecter la santé physique?', options: ['Non, seulement mentale', 'Oui, elle peut causer des symptômes physiques', 'Seulement en dépression sévère', 'C est rare'], correct: 1, explanation: 'La dépression peut causer des symptômes physiques comme douleurs, fatigue et changements d appétit.' },
    { question: 'Est-il possible d avoir une dépression sans se sentir triste?', options: ['Non, la tristesse est toujours présente', 'Oui, on peut ressentir du vide ou un manque de sentiments', 'Jamais', 'Alors ce n est pas une dépression'], correct: 1, explanation: 'La dépression peut se manifester par du vide, un engourdissement ou une perte d intérêt sans tristesse traditionnelle.' },
    { question: "Qu'est-ce que la thérapie cognitive pour la dépression?", options: ['Chirurgie cérébrale', 'Traitement axé sur le changement des schémas de pensée négatifs', 'Hypnose', 'Traitement médicamenteux'], correct: 1, explanation: 'La thérapie cognitive aide à identifier et changer les schémas de pensée négatifs qui contribuent à la dépression.' },
    { question: "L'activité physique peut-elle aider avec la dépression?", options: ['Non', 'Oui, l exercice peut améliorer l humeur et l énergie', 'Seulement pour la dépression légère', 'Ça empire'], correct: 1, explanation: "L'activité physique peut libérer des endorphines et améliorer l'humeur et les niveaux d'énergie." },
    { question: 'La dépression est-elle un signe de faiblesse?', options: ['Oui', 'Non, c est une condition médicale', 'Dans une certaine mesure', 'Seulement pour certaines personnes'], correct: 1, explanation: 'La dépression est une condition médicale, pas un signe de faiblesse ou de défaut de caractère.' },
    { question: 'Que dois-tu faire si tu penses avoir une dépression?', options: ['L ignorer', 'Chercher de l aide professionnelle', 'Juste attendre', 'Le cacher à tout le monde'], correct: 1, explanation: 'Il est important de chercher une aide professionnelle si tu suspectes une dépression.' },
  ],
};

// ============================================
// GAME CATEGORIES - matching Forståelse section
// ============================================

export const GAME_CATEGORIES: GameCategory[] = [
  {
    id: 'selfEsteem',
    titleKey: 'gameCategory_selfEsteem_title',
    descKey: 'gameCategory_selfEsteem_desc',
    icon: 'heart',
    color: '#E8B4B8',
    questions: selfEsteemQuestions,
  },
  {
    id: 'coping',
    titleKey: 'gameCategory_coping_title',
    descKey: 'gameCategory_coping_desc',
    icon: 'shield-checkmark',
    color: '#A8D5BA',
    questions: copingQuestions,
  },
  {
    id: 'thoughtPatterns',
    titleKey: 'gameCategory_thoughtPatterns_title',
    descKey: 'gameCategory_thoughtPatterns_desc',
    icon: 'bulb',
    color: '#B4C7E8',
    questions: thoughtPatternsQuestions,
  },
  {
    id: 'stress',
    titleKey: 'gameCategory_stress_title',
    descKey: 'gameCategory_stress_desc',
    icon: 'flash',
    color: '#F5D6BA',
    questions: stressQuestions,
  },
  {
    id: 'anxiety',
    titleKey: 'gameCategory_anxiety_title',
    descKey: 'gameCategory_anxiety_desc',
    icon: 'cloud',
    color: '#D4B8E8',
    questions: anxietyQuestions,
  },
  {
    id: 'depression',
    titleKey: 'gameCategory_depression_title',
    descKey: 'gameCategory_depression_desc',
    icon: 'rainy',
    color: '#B8D4E8',
    questions: depressionQuestions,
  },
];

export default GAME_CATEGORIES;
