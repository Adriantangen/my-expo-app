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

// Norsk (nb) - Hovedspråk
const nb: ChatResponsesType = {
  crisisKeywords: [
    'vil ikke leve', 'vil dø', 'ta livet mitt', 'ta mitt eget liv',
    'hater livet', 'vil ikke være her', 'vil forsvinne', 'selvmord',
    'suicid', 'ende livet', 'orker ikke mer', 'ingen vits', 'gir opp',
    'vil bare sove for alltid', 'ingen savner meg', 'bedre uten meg',
    'vil skade meg selv', 'kutte meg', 'skade meg', 'dø', 'ta mitt liv',
  ],
  responsePatterns: [
    // TRISTHET
    {
      keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'sorg', 'tom', 'håpløs'],
      responses: [
        'Det høres ut som du har det vanskelig akkurat nå. Det er helt greit å føle seg trist. 💙',
        'Jeg hører deg. Tristhet er tungt å bære, men du trenger ikke bære det alene.',
        'Det tar mot å dele at du føler deg nedfor. Takk for at du stoler på meg.',
        'Noen dager er bare tunge. Det er lov å ikke være okay.',
        'Det du føler er helt forståelig. Tristhet er en del av det å være menneske.',
      ],
      reflectionQuestions: [
        'Hva tror du utløste denne følelsen?',
        'Har du følt deg slik lenge?',
        'Er det noe som kunne gjort det lettere akkurat nå?',
      ],
    },
    // ANGST
    {
      keywords: ['angst', 'engstelig', 'bekymret', 'redd', 'panikk', 'nervøs', 'urolig', 'spent'],
      responses: [
        'Angst er utfordrende. Du er modig som deler dette. 💜',
        'Det er forståelig å føle seg engstelig. Du er ikke alene.',
        'Kroppen din prøver å fortelle deg noe. La oss utforske det sammen.',
        'Jeg hører at du kjenner på uro. Det er helt normalt å føle sånn av og til.',
        'Bekymringer kan føles overveldende. Ta et pust - du takler dette.',
      ],
      reflectionQuestions: [
        'Hva er det som bekymrer deg mest akkurat nå?',
        'Hvor i kroppen kjenner du angsten?',
        'Hva har hjulpet deg tidligere når du følte deg slik?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stresset', 'overveldet', 'mye å gjøre', 'press', 'utbrent', 'sliten', 'utmattet'],
      responses: [
        'Det høres ut som du har mye på skuldrene dine. Det er tungt.',
        'Stress kan være utmattende. Husk å puste.',
        'Du gjør så godt du kan. Det er nok.',
        'Det er lov å sette grenser. Du trenger ikke klare alt.',
        'Kroppen din trenger hvile. Hør på den.',
      ],
      reflectionQuestions: [
        'Hva er den største stressfaktoren for deg akkurat nå?',
        'Er det noe du kan delegere eller si nei til?',
        'Hva ville hjulpet deg å slappe av?',
      ],
    },
    // SINNE
    {
      keywords: ['sint', 'irritert', 'frustrert', 'forbanna', 'rasende', 'arg', 'lei', 'oppgitt'],
      responses: [
        'Sinne er en gyldig følelse. Det er lov å være frustrert.',
        'Jeg hører at du er opprørt. Det er forståelig.',
        'Det er modig å innrømme at man er sint.',
        'Sinne forteller oss ofte at noe er viktig for oss.',
        'La sinnet komme ut - det er bedre enn å holde det inne.',
      ],
      reflectionQuestions: [
        'Hva utløste denne følelsen?',
        'Hva ligger under sinnet tror du?',
        'Hva trenger du for å føle deg bedre?',
      ],
    },
    // ENSOMHET
    {
      keywords: ['ensom', 'alene', 'isolert', 'ingen å snakke med', 'savner', 'utenfor', 'ekskludert'],
      responses: [
        'Ensomhet kan være veldig vondt. Jeg er her for deg. 💙',
        'Du er ikke alene, selv om det kan føles sånn.',
        'Det tar mot å innrømme at man føler seg ensom.',
        'Jeg hører deg. Du fortjener tilhørighet og varme.',
        'Noen ganger er vi omgitt av folk, men føler oss fortsatt alene. Det er helt normalt.',
      ],
      reflectionQuestions: [
        'Når følte du deg sist virkelig sett av noen?',
        'Er det noen du kunne tatt kontakt med?',
        'Hva ville gjort deg mindre ensom akkurat nå?',
      ],
    },
    // GLEDE
    {
      keywords: ['glad', 'lykkelig', 'fornøyd', 'takknemlig', 'positiv', 'god', 'fantastisk', 'bra'],
      responses: [
        'Så fint å høre! Del gjerne mer om hva som gjør deg glad! 🌟',
        'Det varmer å høre at du har det bra! ☀️',
        'Glede fortjener også oppmerksomhet. Nyt øyeblikket!',
        'Fantastisk! Hva har bidratt til denne gode følelsen?',
        'Det er så viktig å legge merke til de gode stundene. 💛',
      ],
      reflectionQuestions: [
        'Hva har gjort deg glad i dag?',
        'Hvordan kan du ta vare på denne følelsen?',
        'Hvem vil du dele gleden med?',
      ],
    },
    // JOBB/SKOLE
    {
      keywords: ['jobb', 'arbeid', 'sjef', 'kollega', 'skole', 'studie', 'eksamen', 'karakter', 'karriere'],
      responses: [
        'Jobb og skole kan være krevende. Du gjør det bedre enn du tror.',
        'Det er normalt å føle press fra jobb eller studier.',
        'Husk at du er mer enn jobben din.',
        'Prestasjoner definerer ikke verdien din som menneske.',
        'Det er lov å ha dårlige dager på jobb/skole.',
      ],
      reflectionQuestions: [
        'Hva er det mest utfordrende akkurat nå?',
        'Hva liker du best med det du gjør?',
        'Hvordan kan du skape bedre balanse?',
      ],
    },
    // RELASJONER
    {
      keywords: ['kjæreste', 'partner', 'forhold', 'venn', 'familie', 'foreldre', 'barn', 'ektefelle', 'samboer'],
      responses: [
        'Relasjoner kan være kompliserte. Det er modig å reflektere over dem.',
        'Jeg hører at det er noe med relasjonene dine som opptar deg.',
        'Det er normalt å ha utfordringer i forhold.',
        'Gode relasjoner krever arbeid fra begge sider.',
        'Du fortjener å bli behandlet med respekt og kjærlighet.',
      ],
      reflectionQuestions: [
        'Hva er det viktigste for deg i denne relasjonen?',
        'Hvordan kommuniserer dere sammen?',
        'Hva kunne gjort forholdet bedre?',
      ],
    },
    // TAKK/AVSLUTNING
    {
      keywords: ['takk', 'tusen takk', 'takker', 'ha det', 'hade', 'snakkes', 'vi ses'],
      responses: [
        'Takk for at du delte med meg i dag! Ta vare på deg selv. 💚',
        'Det var fint å snakke med deg. Kom gjerne tilbake når du vil! 🌿',
        'Ha det bra! Husk at jeg er her når du trenger det. 😊',
        'Takk for praten! Håper du får en fin dag/kveld. ✨',
        'Vi snakkes! Ta vare på deg selv til neste gang. 💛',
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
    'Jeg setter pris på tilliten din.',
  ],
  defaultQuestions: [
    'Hva er det viktigste for deg akkurat nå?',
    'Hvordan har du det egentlig - helt ærlig?',
    'Hva ville hjulpet deg å føle deg bedre?',
    'Er det noe spesielt du har lyst til å snakke om?',
    'Hva trenger du mest akkurat nå?',
  ],
};

// Engelsk (en)
const en: ChatResponsesType = {
  crisisKeywords: [
    'don\'t want to live', 'want to die', 'take my life', 'end my life',
    'hate life', 'don\'t want to be here', 'want to disappear', 'suicide',
    'suicidal', 'end it all', 'can\'t take it anymore', 'no point', 'give up',
    'just want to sleep forever', 'no one would miss me', 'better off without me',
    'want to hurt myself', 'cut myself', 'harm myself', 'die', 'kill myself',
  ],
  responsePatterns: [
    // SADNESS
    {
      keywords: ['sad', 'down', 'depressed', 'unhappy', 'crying', 'grief', 'empty', 'hopeless', 'blue'],
      responses: [
        'It sounds like you\'re going through a difficult time. It\'s okay to feel sad. 💙',
        'I hear you. Sadness is heavy to carry, but you don\'t have to carry it alone.',
        'It takes courage to share that you\'re feeling down. Thank you for trusting me.',
        'Some days are just hard. It\'s okay not to be okay.',
        'What you\'re feeling is completely understandable. Sadness is part of being human.',
      ],
      reflectionQuestions: [
        'What do you think triggered this feeling?',
        'Have you been feeling like this for long?',
        'Is there something that could make it easier right now?',
      ],
    },
    // ANXIETY
    {
      keywords: ['anxious', 'anxiety', 'worried', 'scared', 'panic', 'nervous', 'uneasy', 'tense', 'fear'],
      responses: [
        'Anxiety is challenging. You\'re brave for sharing this. 💜',
        'It\'s understandable to feel anxious. You\'re not alone.',
        'Your body is trying to tell you something. Let\'s explore it together.',
        'I hear that you\'re feeling uneasy. It\'s completely normal to feel this way sometimes.',
        'Worries can feel overwhelming. Take a breath - you can handle this.',
      ],
      reflectionQuestions: [
        'What\'s worrying you the most right now?',
        'Where in your body do you feel the anxiety?',
        'What has helped you before when you felt like this?',
      ],
    },
    // STRESS
    {
      keywords: ['stress', 'stressed', 'overwhelmed', 'too much', 'pressure', 'burnout', 'tired', 'exhausted'],
      responses: [
        'It sounds like you have a lot on your shoulders. That\'s heavy.',
        'Stress can be exhausting. Remember to breathe.',
        'You\'re doing the best you can. That\'s enough.',
        'It\'s okay to set boundaries. You don\'t have to do everything.',
        'Your body needs rest. Listen to it.',
      ],
      reflectionQuestions: [
        'What\'s the biggest stressor for you right now?',
        'Is there something you can delegate or say no to?',
        'What would help you relax?',
      ],
    },
    // ANGER
    {
      keywords: ['angry', 'irritated', 'frustrated', 'mad', 'furious', 'annoyed', 'upset', 'resentful'],
      responses: [
        'Anger is a valid emotion. It\'s okay to be frustrated.',
        'I hear that you\'re upset. That\'s understandable.',
        'It\'s brave to admit that you\'re angry.',
        'Anger often tells us that something is important to us.',
        'Let the anger out - it\'s better than keeping it inside.',
      ],
      reflectionQuestions: [
        'What triggered this feeling?',
        'What do you think is underneath the anger?',
        'What do you need to feel better?',
      ],
    },
    // LONELINESS
    {
      keywords: ['lonely', 'alone', 'isolated', 'no one to talk to', 'miss', 'excluded', 'left out'],
      responses: [
        'Loneliness can be very painful. I\'m here for you. 💙',
        'You\'re not alone, even though it may feel that way.',
        'It takes courage to admit that you feel lonely.',
        'I hear you. You deserve belonging and warmth.',
        'Sometimes we\'re surrounded by people but still feel alone. That\'s completely normal.',
      ],
      reflectionQuestions: [
        'When did you last feel truly seen by someone?',
        'Is there someone you could reach out to?',
        'What would make you feel less lonely right now?',
      ],
    },
    // HAPPINESS
    {
      keywords: ['happy', 'glad', 'content', 'grateful', 'positive', 'good', 'great', 'fantastic', 'wonderful'],
      responses: [
        'So nice to hear! Please share more about what makes you happy! 🌟',
        'It warms my heart to hear you\'re doing well! ☀️',
        'Joy deserves attention too. Enjoy the moment!',
        'Fantastic! What has contributed to this good feeling?',
        'It\'s so important to notice the good moments. 💛',
      ],
      reflectionQuestions: [
        'What made you happy today?',
        'How can you nurture this feeling?',
        'Who would you like to share your joy with?',
      ],
    },
    // WORK/SCHOOL
    {
      keywords: ['job', 'work', 'boss', 'colleague', 'school', 'study', 'exam', 'grade', 'career', 'coworker'],
      responses: [
        'Work and school can be demanding. You\'re doing better than you think.',
        'It\'s normal to feel pressure from work or studies.',
        'Remember that you are more than your job.',
        'Achievements don\'t define your worth as a person.',
        'It\'s okay to have bad days at work or school.',
      ],
      reflectionQuestions: [
        'What\'s the most challenging thing right now?',
        'What do you like best about what you do?',
        'How can you create better balance?',
      ],
    },
    // RELATIONSHIPS
    {
      keywords: ['boyfriend', 'girlfriend', 'partner', 'relationship', 'friend', 'family', 'parents', 'children', 'spouse', 'husband', 'wife'],
      responses: [
        'Relationships can be complicated. It\'s brave to reflect on them.',
        'I hear that there\'s something about your relationships that\'s on your mind.',
        'It\'s normal to have challenges in relationships.',
        'Good relationships require effort from both sides.',
        'You deserve to be treated with respect and love.',
      ],
      reflectionQuestions: [
        'What\'s most important to you in this relationship?',
        'How do you communicate together?',
        'What could make the relationship better?',
      ],
    },
    // THANKS/GOODBYE
    {
      keywords: ['thanks', 'thank you', 'bye', 'goodbye', 'see you', 'later', 'take care'],
      responses: [
        'Thank you for sharing with me today! Take care of yourself. 💚',
        'It was nice talking to you. Come back whenever you want! 🌿',
        'Goodbye! Remember I\'m here when you need me. 😊',
        'Thanks for the chat! Hope you have a great day/evening. ✨',
        'See you! Take care of yourself until next time. 💛',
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
    'I appreciate your trust.',
  ],
  defaultQuestions: [
    'What\'s most important to you right now?',
    'How are you really feeling - honestly?',
    'What would help you feel better?',
    'Is there something specific you\'d like to talk about?',
    'What do you need most right now?',
  ],
};

// Tysk (de)
const de: ChatResponsesType = {
  crisisKeywords: [
    'will nicht leben', 'sterben', 'mein Leben beenden', 'Selbstmord',
    'Suizid', 'aufgeben', 'keinen Sinn', 'mir selbst schaden',
  ],
  responsePatterns: [
    {
      keywords: ['traurig', 'niedergeschlagen', 'deprimiert', 'unglücklich', 'weinen', 'leer', 'hoffnungslos'],
      responses: [
        'Es klingt, als hättest du gerade eine schwere Zeit. Es ist okay, traurig zu sein. 💙',
        'Ich höre dich. Traurigkeit ist schwer zu tragen, aber du musst sie nicht allein tragen.',
        'Es braucht Mut zu teilen, dass du dich niedergeschlagen fühlst. Danke für dein Vertrauen.',
        'Manche Tage sind einfach schwer. Es ist okay, nicht okay zu sein.',
      ],
      reflectionQuestions: [
        'Was glaubst du, hat dieses Gefühl ausgelöst?',
        'Fühlst du dich schon lange so?',
      ],
    },
    {
      keywords: ['ängstlich', 'Angst', 'besorgt', 'Panik', 'nervös', 'unruhig'],
      responses: [
        'Angst ist herausfordernd. Du bist mutig, das zu teilen. 💜',
        'Es ist verständlich, sich ängstlich zu fühlen. Du bist nicht allein.',
        'Ich höre, dass du dich unruhig fühlst. Das ist völlig normal.',
      ],
      reflectionQuestions: [
        'Was besorgt dich am meisten gerade?',
        'Wo in deinem Körper spürst du die Angst?',
      ],
    },
    {
      keywords: ['danke', 'tschüss', 'auf wiedersehen', 'bis bald'],
      responses: [
        'Danke fürs Teilen! Pass auf dich auf. 💚',
        'Es war schön mit dir zu sprechen. Komm gerne wieder! 🌿',
        'Tschüss! Denk daran, ich bin hier wenn du mich brauchst. 😊',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Danke, dass du das mit mir teilst.',
    'Ich höre dich.',
    'Es klingt, als hättest du viel im Kopf.',
    'Ich höre zu. Nimm dir Zeit.',
  ],
  defaultQuestions: [
    'Was ist dir gerade am wichtigsten?',
    'Wie geht es dir wirklich - ehrlich?',
    'Was würde dir helfen, dich besser zu fühlen?',
  ],
};

// Fransk (fr)
const fr: ChatResponsesType = {
  crisisKeywords: [
    'ne veux pas vivre', 'mourir', 'mettre fin', 'suicide',
    'suicidaire', 'abandonner', 'aucun sens', 'me faire du mal',
  ],
  responsePatterns: [
    {
      keywords: ['triste', 'déprimé', 'malheureux', 'pleurer', 'vide', 'désespéré'],
      responses: [
        'On dirait que tu traverses un moment difficile. C\'est normal de se sentir triste. 💙',
        'Je t\'entends. La tristesse est lourde à porter, mais tu n\'as pas à la porter seul(e).',
        'Il faut du courage pour partager que tu te sens mal. Merci de me faire confiance.',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui a déclenché ce sentiment selon toi?',
        'Te sens-tu ainsi depuis longtemps?',
      ],
    },
    {
      keywords: ['anxieux', 'anxiété', 'inquiet', 'panique', 'nerveux', 'peur'],
      responses: [
        'L\'anxiété est difficile. Tu es courageux(se) de partager cela. 💜',
        'C\'est compréhensible de se sentir anxieux(se). Tu n\'es pas seul(e).',
      ],
      reflectionQuestions: [
        'Qu\'est-ce qui t\'inquiète le plus en ce moment?',
      ],
    },
    {
      keywords: ['merci', 'au revoir', 'à bientôt', 'salut'],
      responses: [
        'Merci d\'avoir partagé avec moi aujourd\'hui! Prends soin de toi. 💚',
        'C\'était agréable de parler avec toi. Reviens quand tu veux! 🌿',
      ],
      reflectionQuestions: [],
    },
  ],
  defaultResponses: [
    'Merci de partager cela avec moi.',
    'Je t\'entends.',
    'On dirait qu\'il y a beaucoup de choses dans ton esprit.',
    'J\'écoute. Prends ton temps.',
  ],
  defaultQuestions: [
    'Qu\'est-ce qui est le plus important pour toi en ce moment?',
    'Comment vas-tu vraiment - honnêtement?',
    'Qu\'est-ce qui t\'aiderait à te sentir mieux?',
  ],
};

// Spansk (es)
const es: ChatResponsesType = {
  crisisKeywords: [
    'no quiero vivir', 'morir', 'terminar con mi vida', 'suicidio',
    'suicida', 'rendirme', 'sin sentido', 'hacerme daño',
  ],
  responsePatterns: [
    {
      keywords: ['triste', 'deprimido', 'infeliz', 'llorar', 'vacío', 'desesperado'],
      responses: [
        'Parece que estás pasando por un momento difícil. Está bien sentirse triste. 💙',
        'Te escucho. La tristeza es pesada, pero no tienes que cargarla solo/a.',
        'Se necesita valor para compartir que te sientes mal. Gracias por confiar en mí.',
      ],
      reflectionQuestions: [
        '¿Qué crees que provocó este sentimiento?',
        '¿Te has sentido así por mucho tiempo?',
      ],
    },
    {
      keywords: ['ansioso', 'ansiedad', 'preocupado', 'pánico', 'nervioso', 'miedo'],
      responses: [
        'La ansiedad es difícil. Eres valiente por compartir esto. 💜',
        'Es comprensible sentirse ansioso/a. No estás solo/a.',
      ],
      reflectionQuestions: [
        '¿Qué te preocupa más en este momento?',
      ],
    },
    {
      keywords: ['gracias', 'adiós', 'hasta luego', 'nos vemos'],
      responses: [
        '¡Gracias por compartir conmigo hoy! Cuídate. 💚',
        'Fue agradable hablar contigo. ¡Vuelve cuando quieras! 🌿',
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

// Svenska (sv)
const sv: ChatResponsesType = {
  crisisKeywords: [
    'vill inte leva', 'dö', 'ta mitt liv', 'självmord',
    'suicid', 'ge upp', 'ingen mening', 'skada mig själv',
  ],
  responsePatterns: [
    {
      keywords: ['ledsen', 'nere', 'deprimerad', 'olycklig', 'gråter', 'tom', 'hopplös'],
      responses: [
        'Det låter som att du har det svårt just nu. Det är okej att vara ledsen. 💙',
        'Jag hör dig. Sorg är tungt att bära, men du behöver inte bära det ensam.',
        'Det krävs mod att dela att du mår dåligt. Tack för ditt förtroende.',
      ],
      reflectionQuestions: [
        'Vad tror du utlöste denna känsla?',
        'Har du känt så här länge?',
      ],
    },
    {
      keywords: ['orolig', 'ångest', 'rädd', 'panik', 'nervös', 'ängslig'],
      responses: [
        'Ångest är utmanande. Du är modig som delar detta. 💜',
        'Det är förståeligt att känna sig orolig. Du är inte ensam.',
      ],
      reflectionQuestions: [
        'Vad oroar dig mest just nu?',
      ],
    },
    {
      keywords: ['tack', 'hejdå', 'vi ses', 'ha det'],
      responses: [
        'Tack för att du delade med mig idag! Ta hand om dig. 💚',
        'Det var trevligt att prata med dig. Kom tillbaka när du vill! 🌿',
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

// Dansk (da)
const da: ChatResponsesType = {
  crisisKeywords: [
    'vil ikke leve', 'dø', 'tage mit liv', 'selvmord',
    'suicid', 'give op', 'ingen mening', 'skade mig selv',
  ],
  responsePatterns: [
    {
      keywords: ['trist', 'nede', 'deprimeret', 'ulykkelig', 'græder', 'tom', 'håbløs'],
      responses: [
        'Det lyder som om du har det svært lige nu. Det er okay at være trist. 💙',
        'Jeg hører dig. Tristhed er tungt at bære, men du behøver ikke bære det alene.',
        'Det kræver mod at dele, at du føler dig nede. Tak for din tillid.',
      ],
      reflectionQuestions: [
        'Hvad tror du udløste denne følelse?',
        'Har du følt sådan længe?',
      ],
    },
    {
      keywords: ['angst', 'bekymret', 'bange', 'panik', 'nervøs', 'urolig'],
      responses: [
        'Angst er udfordrende. Du er modig, der deler dette. 💜',
        'Det er forståeligt at føle sig angst. Du er ikke alene.',
      ],
      reflectionQuestions: [
        'Hvad bekymrer dig mest lige nu?',
      ],
    },
    {
      keywords: ['tak', 'farvel', 'vi ses', 'hej hej'],
      responses: [
        'Tak fordi du delte med mig i dag! Pas på dig selv. 💚',
        'Det var dejligt at tale med dig. Kom gerne tilbage når du vil! 🌿',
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

// Export all languages
export const chatResponses: Record<string, ChatResponsesType> = {
  nb,
  en,
  de,
  fr,
  es,
  sv,
  da,
  // Fallback to English for languages not yet fully translated
  ru: en,
  ar: en,
  pl: en,
  it: en,
  fi: en,
  nl: en,
};

export const getChatResponses = (languageCode: string): ChatResponsesType => {
  return chatResponses[languageCode] || chatResponses.en;
};
