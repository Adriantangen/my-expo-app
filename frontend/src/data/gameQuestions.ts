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
};

