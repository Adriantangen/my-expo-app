/**
 * Guidet refleksjonschat
 * En strukturert samtale med knapper - trygg og veiledende
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Linking,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatOption {
  id: string;
  label: string;
  value: string;
  mood?: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive';
}

type ConversationStep = 
  | 'idle' 
  | 'greeting' 
  | 'mood_check' 
  | 'mood_followup' 
  | 'deeper_question'
  | 'reflection'
  | 'topic_selection'
  | 'topic_followup'
  | 'closing';

// Samtaleflyt med oversettelser
const getConversationData = (t: (key: string) => string, lang: string) => ({
  greeting: {
    messages: [
      t('chatGreeting') || 'Hei! 👋 Så fint å se deg! Hvordan har du det i dag?',
      t('chatGreeting2') || 'Hei der! 🌟 Hyggelig at du er her. Hvordan går det med deg?',
      t('chatGreeting3') || 'Velkommen tilbake! 💙 Hvordan føler du deg akkurat nå?',
      t('chatGreeting4') || 'Hei! ☀️ Godt å se deg. Hvordan har dagen din vært så langt?',
    ],
  },
  moodOptions: [
    { id: 'terrible', label: t('moodTerrible') || 'Forferdelig', value: 'terrible', mood: 'very_negative' as const },
    { id: 'really_bad', label: t('moodReallyBad') || 'Veldig dårlig', value: 'really_bad', mood: 'very_negative' as const },
    { id: 'not_good', label: t('moodNotGood') || 'Ikke så bra', value: 'not_good', mood: 'negative' as const },
    { id: 'a_bit_down', label: t('moodABitDown') || 'Litt nedfor', value: 'a_bit_down', mood: 'negative' as const },
    { id: 'okay', label: t('moodOkay') || 'Helt greit', value: 'okay', mood: 'neutral' as const },
    { id: 'so_so', label: t('moodSoSo') || 'Sånn passe', value: 'so_so', mood: 'neutral' as const },
    { id: 'good', label: t('moodGood') || 'Bra', value: 'good', mood: 'positive' as const },
    { id: 'quite_good', label: t('moodQuiteGood') || 'Ganske bra', value: 'quite_good', mood: 'positive' as const },
    { id: 'very_good', label: t('moodVeryGood') || 'Veldig bra', value: 'very_good', mood: 'very_positive' as const },
    { id: 'fantastic', label: t('moodFantastic') || 'Fantastisk', value: 'fantastic', mood: 'very_positive' as const },
    { id: 'amazing', label: t('moodAmazing') || 'Helt utrolig', value: 'amazing', mood: 'very_positive' as const },
  ],
  moodResponses: {
    very_negative: {
      messages: [
        t('moodResponseVeryNegative1') || 'Jeg er lei for at du har det så vanskelig. 💙 Det tar mot å innrømme det.',
        t('moodResponseVeryNegative2') || 'Takk for at du er ærlig med meg. Du fortjener støtte akkurat nå.',
        t('moodResponseVeryNegative3') || 'Det høres virkelig tungt ut. 💙 Jeg er glad du valgte å sjekke inn her.',
        t('moodResponseVeryNegative4') || 'Å ha det så vanskelig er smertefullt. 💙 Du er ikke alene i dette.',
        t('moodResponseVeryNegative5') || 'Noen dager er bare ekstra tøffe. 💙 Det er ok å ikke være ok.',
      ],
      followUpQuestions: [
        t('moodFollowUpVeryNegative') || 'Vil du fortelle mer om hva som gjør at du har det slik?',
        t('moodFollowUpVeryNegative2') || 'Hva tror du ligger bak disse følelsene?',
        t('moodFollowUpVeryNegative3') || 'Er det noe spesielt som har skjedd?',
      ],
      followUpOptions: [
        { id: 'stress', label: t('reasonStress') || 'Stress og press', value: 'stress' },
        { id: 'lonely', label: t('reasonLonely') || 'Føler meg ensom', value: 'lonely' },
        { id: 'anxiety', label: t('reasonAnxiety') || 'Angst eller bekymring', value: 'anxiety' },
        { id: 'sad', label: t('reasonSad') || 'Trist eller nedstemt', value: 'sad' },
        { id: 'tired', label: t('reasonTired') || 'Utmattet og sliten', value: 'tired' },
        { id: 'overwhelmed', label: t('reasonOverwhelmed') || 'Overveldet', value: 'overwhelmed' },
        { id: 'hopeless', label: t('reasonHopeless') || 'Føler håpløshet', value: 'hopeless' },
        { id: 'angry', label: t('reasonAngry') || 'Sint eller frustrert', value: 'angry' },
        { id: 'scared', label: t('reasonScared') || 'Redd eller usikker', value: 'scared' },
        { id: 'other', label: t('reasonOther') || 'Noe annet', value: 'other' },
        { id: 'not_share', label: t('reasonNotShare') || 'Vil ikke dele', value: 'not_share' },
      ],
    },
    negative: {
      messages: [
        t('moodResponseNegative1') || 'Det høres ut som du har en tung dag. 💙 Det er helt greit å ikke ha det bra.',
        t('moodResponseNegative2') || 'Noen dager er bare vanskeligere enn andre. Du gjør så godt du kan.',
        t('moodResponseNegative3') || 'Jeg hører deg. 💙 Vanskelige følelser er en del av livet.',
        t('moodResponseNegative4') || 'Det er modig av deg å kjenne på dette. 💙 Følelser forteller oss noe viktig.',
        t('moodResponseNegative5') || 'Takk for at du deler. 💙 Å anerkjenne hvordan vi har det er viktig.',
      ],
      followUpQuestions: [
        t('moodFollowUpNegative') || 'Er det noe spesielt som tynger deg?',
        t('moodFollowUpNegative2') || 'Hva tror du påvirker humøret ditt mest?',
        t('moodFollowUpNegative3') || 'Vil du fortelle litt mer om hva som skjer?',
      ],
      followUpOptions: [
        { id: 'work', label: t('reasonWork') || 'Jobb eller skole', value: 'work' },
        { id: 'relationships', label: t('reasonRelationships') || 'Relasjoner', value: 'relationships' },
        { id: 'health', label: t('reasonHealth') || 'Helse', value: 'health' },
        { id: 'sleep', label: t('reasonSleep') || 'Dårlig søvn', value: 'sleep' },
        { id: 'money', label: t('reasonMoney') || 'Økonomi', value: 'money' },
        { id: 'family', label: t('reasonFamily') || 'Familie', value: 'family' },
        { id: 'future', label: t('reasonFuture') || 'Usikker på fremtiden', value: 'future' },
        { id: 'self_doubt', label: t('reasonSelfDoubt') || 'Tviler på meg selv', value: 'self_doubt' },
        { id: 'general', label: t('reasonGeneral') || 'Bare en dårlig dag', value: 'general' },
        { id: 'not_share', label: t('reasonNotShare') || 'Vil ikke dele', value: 'not_share' },
      ],
    },
    neutral: {
      messages: [
        t('moodResponseNeutral1') || 'Helt greit er også helt greit! 🌿 Ikke alle dager trenger å være fantastiske.',
        t('moodResponseNeutral2') || 'Noen ganger er "okay" akkurat det vi trenger. Balanse er viktig.',
        t('moodResponseNeutral3') || 'En stabil dag har også verdi! 🌿 Rolige dager gir rom for refleksjon.',
        t('moodResponseNeutral4') || 'Det er fint å lande midt på treet innimellom. 🌿 Livet trenger ikke alltid være intenst.',
        t('moodResponseNeutral5') || 'Nøytrale dager er undervurdert! 🌿 De gir oss pusterom.',
      ],
      followUpQuestions: [
        t('moodFollowUpNeutral') || 'Er det noe du har lyst til å snakke om?',
        t('moodFollowUpNeutral2') || 'Hva kunne gjort dagen din enda bedre?',
        t('moodFollowUpNeutral3') || 'Er det noe på hjertet ditt akkurat nå?',
      ],
      followUpOptions: [
        { id: 'reflect', label: t('optionReflect') || 'Vil reflektere litt', value: 'reflect' },
        { id: 'gratitude', label: t('optionGratitude') || 'Tenke på det positive', value: 'gratitude' },
        { id: 'goals', label: t('optionGoals') || 'Snakke om mål', value: 'goals' },
        { id: 'mindfulness', label: t('optionMindfulness') || 'Øve på nærvær', value: 'mindfulness' },
        { id: 'energy', label: t('optionEnergy') || 'Få mer energi', value: 'energy' },
        { id: 'motivation', label: t('optionMotivation') || 'Finne motivasjon', value: 'motivation' },
        { id: 'just_chat', label: t('optionJustChat') || 'Bare slappe av her', value: 'just_chat' },
        { id: 'end', label: t('optionEnd') || 'Det var godt å sjekke inn', value: 'end' },
      ],
    },
    positive: {
      messages: [
        t('moodResponsePositive1') || 'Så fint å høre! 😊 Det varmer å vite at du har det bra.',
        t('moodResponsePositive2') || 'Flott! Gode dager fortjener å bli lagt merke til. 🌟',
        t('moodResponsePositive3') || 'Det gleder meg! 😊 Det er viktig å verdsette de gode øyeblikkene.',
        t('moodResponsePositive4') || 'Herlig! 🌟 Gode følelser er verdt å dvele ved.',
        t('moodResponsePositive5') || 'Så bra! 😊 Hva skulle livet vært uten slike dager?',
      ],
      followUpQuestions: [
        t('moodFollowUpPositive') || 'Hva har bidratt til den gode følelsen?',
        t('moodFollowUpPositive2') || 'Hva gjør at du har det så bra i dag?',
        t('moodFollowUpPositive3') || 'Hva vil du takke deg selv for i dag?',
      ],
      followUpOptions: [
        { id: 'people', label: t('positiveReasonPeople') || 'Gode mennesker rundt meg', value: 'people' },
        { id: 'achievement', label: t('positiveReasonAchievement') || 'Fikk til noe bra', value: 'achievement' },
        { id: 'rest', label: t('positiveReasonRest') || 'Fikk hvilt godt', value: 'rest' },
        { id: 'nature', label: t('positiveReasonNature') || 'Tid i naturen', value: 'nature' },
        { id: 'exercise', label: t('positiveReasonExercise') || 'Trente eller beveget meg', value: 'exercise' },
        { id: 'hobby', label: t('positiveReasonHobby') || 'Drev med en hobby', value: 'hobby' },
        { id: 'food', label: t('positiveReasonFood') || 'God mat eller drikke', value: 'food' },
        { id: 'music', label: t('positiveReasonMusic') || 'Musikk eller kunst', value: 'music' },
        { id: 'weather', label: t('positiveReasonWeather') || 'Fint vær', value: 'weather' },
        { id: 'general', label: t('positiveReasonGeneral') || 'Bare en fin dag', value: 'general' },
      ],
    },
    very_positive: {
      messages: [
        t('moodResponseVeryPositive1') || 'Fantastisk! 🎉 Det er herlig å høre at du har det så bra!',
        t('moodResponseVeryPositive2') || 'Wow! Det lyser av deg! ✨ Slike dager er verdifulle.',
        t('moodResponseVeryPositive3') || 'Så fantastisk! 🎉 Dette er verdt å feire!',
        t('moodResponseVeryPositive4') || 'Utrolig! ✨ Nyt hvert øyeblikk av denne følelsen.',
        t('moodResponseVeryPositive5') || 'Dette gjør meg så glad! 🎉 Strålende dager som dette huskes.',
      ],
      followUpQuestions: [
        t('moodFollowUpVeryPositive') || 'Hva gjør denne dagen så spesiell?',
        t('moodFollowUpVeryPositive2') || 'Hva er det som får deg til å stråle sånn?',
        t('moodFollowUpVeryPositive3') || 'Fortell meg mer om hva som gjør deg så glad!',
      ],
      followUpOptions: [
        { id: 'celebration', label: t('positiveReasonCelebration') || 'Noe å feire', value: 'celebration' },
        { id: 'love', label: t('positiveReasonLove') || 'Kjærlighet og varme', value: 'love' },
        { id: 'success', label: t('positiveReasonSuccess') || 'Oppnådd et mål', value: 'success' },
        { id: 'grateful', label: t('positiveReasonGrateful') || 'Føler meg takknemlig', value: 'grateful' },
        { id: 'adventure', label: t('positiveReasonAdventure') || 'Et eventyr eller opplevelse', value: 'adventure' },
        { id: 'connection', label: t('positiveReasonConnection') || 'Dypt møte med noen', value: 'connection' },
        { id: 'breakthrough', label: t('positiveReasonBreakthrough') || 'Et gjennombrudd', value: 'breakthrough' },
        { id: 'peace', label: t('positiveReasonPeace') || 'Indre ro og fred', value: 'peace' },
        { id: 'life', label: t('positiveReasonLife') || 'Livet er bare bra', value: 'life' },
      ],
    },
  },
  deeperResponses: {
    // Negative reasons - expanded
    stress: {
      messages: [
        t('deeperStress') || 'Stress kan være så utmattende. 💙 Kroppen og sinnet trenger pauser. Hva tror du ville hjulpet deg mest akkurat nå?',
        t('deeperStress2') || 'Stress tærer på oss over tid. 💙 Det er viktig å finne måter å lette på trykket. Hva pleier å hjelpe deg?',
        t('deeperStress3') || 'Jeg forstår at stress er krevende. 💙 La oss se på hva som kunne lettet byrden din.',
      ],
      options: [
        { id: 'rest', label: t('needRest') || 'Hvile og ro', value: 'rest' },
        { id: 'talk', label: t('needTalk') || 'Noen å snakke med', value: 'talk' },
        { id: 'break', label: t('needBreak') || 'En pause fra det hele', value: 'break' },
        { id: 'exercise', label: t('needExercise') || 'Fysisk aktivitet', value: 'exercise' },
        { id: 'nature', label: t('needNature') || 'Tid i naturen', value: 'nature' },
        { id: 'boundaries', label: t('needBoundaries') || 'Sette grenser', value: 'boundaries' },
        { id: 'delegate', label: t('needDelegate') || 'Delegere oppgaver', value: 'delegate' },
        { id: 'unclear', label: t('needUnclear') || 'Vet ikke helt', value: 'unclear' },
      ],
    },
    lonely: {
      messages: [
        t('deeperLonely') || 'Ensomhet er en av de tyngste følelsene. 💙 Du fortjener å føle tilhørighet. Er det noen du kunne tatt kontakt med?',
        t('deeperLonely2') || 'Å føle seg ensom er virkelig vondt. 💙 Selv i ensomhet er du verdig kjærlighet og forbindelse.',
        t('deeperLonely3') || 'Ensomhet kan føles isolerende. 💙 Husk at mange andre føler det samme, selv om det ikke alltid synes.',
      ],
      options: [
        { id: 'yes_someone', label: t('yesSomeone') || 'Ja, kanskje', value: 'yes_someone' },
        { id: 'hard_to', label: t('hardTo') || 'Det er vanskelig', value: 'hard_to' },
        { id: 'no_one', label: t('noOne') || 'Føler jeg ikke har noen', value: 'no_one' },
        { id: 'prefer_alone', label: t('preferAlone') || 'Trenger egentlig alenetid', value: 'prefer_alone' },
        { id: 'social_anxiety', label: t('socialAnxiety') || 'Sosial angst holder meg tilbake', value: 'social_anxiety' },
        { id: 'new_place', label: t('newPlace') || 'Ny på stedet', value: 'new_place' },
        { id: 'lost_touch', label: t('lostTouch') || 'Mistet kontakten med folk', value: 'lost_touch' },
      ],
    },
    anxiety: {
      messages: [
        t('deeperAnxiety') || 'Angst kan føles overveldende. 💙 Husk at du har kommet gjennom vanskelige ting før. Hva hjelper deg vanligvis når du er engstelig?',
        t('deeperAnxiety2') || 'Engstelse er kroppens måte å beskytte deg på - men noen ganger overreagerer den. 💙 La oss finne det som roer deg.',
        t('deeperAnxiety3') || 'Angst løgner ofte for oss om fremtiden. 💙 Du er sterkere enn du tror.',
      ],
      options: [
        { id: 'breathing', label: t('helpBreathing') || 'Puste dypt', value: 'breathing' },
        { id: 'distraction', label: t('helpDistraction') || 'Avledning', value: 'distraction' },
        { id: 'talking', label: t('helpTalking') || 'Snakke om det', value: 'talking' },
        { id: 'grounding', label: t('helpGrounding') || 'Grounding-øvelser', value: 'grounding' },
        { id: 'movement', label: t('helpMovement') || 'Bevege meg', value: 'movement' },
        { id: 'journaling', label: t('helpJournaling') || 'Skrive ned tankene', value: 'journaling' },
        { id: 'music', label: t('helpMusic') || 'Beroligende musikk', value: 'music' },
        { id: 'nothing', label: t('helpNothing') || 'Vet ikke hva som hjelper', value: 'nothing' },
      ],
    },
    sad: {
      messages: [
        t('deeperSad') || 'Tristhet er tungt å bære. 💙 Det er ok å være lei seg - følelser kommer og går. Vil du gi deg selv lov til å kjenne på det?',
        t('deeperSad2') || 'Sorg og tristhet er naturlige deler av livet. 💙 Det er ok å ta seg tid til å føle.',
        t('deeperSad3') || 'Noen ganger trenger vi bare å være triste en stund. 💙 Det er en del av helbredelsen.',
      ],
      options: [
        { id: 'yes_feel', label: t('yesFeel') || 'Ja, det hjelper å kjenne på det', value: 'yes_feel' },
        { id: 'want_distraction', label: t('wantDistraction') || 'Vil heller tenke på noe annet', value: 'want_distraction' },
        { id: 'need_comfort', label: t('needComfort') || 'Trenger trøst', value: 'need_comfort' },
        { id: 'cry', label: t('needCry') || 'Trenger å gråte', value: 'cry' },
        { id: 'hug', label: t('needHug') || 'Trenger en klem', value: 'hug' },
        { id: 'understand', label: t('needUnderstand') || 'Trenger å forstå hvorfor', value: 'understand' },
      ],
    },
    tired: {
      messages: [
        t('deeperTired') || 'Utmattelse påvirker alt - humør, tanker, energi. 💙 Kroppen din forteller deg noe viktig. Får du nok hvile?',
        t('deeperTired2') || 'Å være sliten er mer enn bare fysisk - det påvirker hele oss. 💙 La oss se på hva du trenger.',
        t('deeperTired3') || 'Utbrenthet sniker seg på oss. 💙 Det er viktig å lytte til kroppens signaler.',
      ],
      options: [
        { id: 'no_sleep', label: t('noSleep') || 'Sover for lite', value: 'no_sleep' },
        { id: 'bad_sleep', label: t('badSleep') || 'Sover dårlig', value: 'bad_sleep' },
        { id: 'mental_tired', label: t('mentalTired') || 'Mentalt utslitt', value: 'mental_tired' },
        { id: 'emotional_tired', label: t('emotionalTired') || 'Emosjonelt utmattet', value: 'emotional_tired' },
        { id: 'burnout', label: t('burnout') || 'Føler meg utbrent', value: 'burnout' },
        { id: 'chronic', label: t('chronicTired') || 'Alltid sliten', value: 'chronic' },
        { id: 'both', label: t('bothTired') || 'Alt på en gang', value: 'both' },
      ],
    },
    overwhelmed: {
      messages: [
        t('deeperOverwhelmed') || 'Å føle seg overveldet er så slitsomt. 💙 Det er for mye på en gang. La oss bryte det ned sammen.',
        t('deeperOverwhelmed2') || 'Når alt føles for mye, er det ok å stoppe opp. 💙 En ting av gangen.',
        t('deeperOverwhelmed3') || 'Overveldelse er et tegn på at grensene dine er nådd. 💙 Det er ok å si stopp.',
      ],
      options: [
        { id: 'too_much', label: t('tooMuchToDo') || 'For mye å gjøre', value: 'too_much' },
        { id: 'decisions', label: t('tooManyDecisions') || 'For mange beslutninger', value: 'decisions' },
        { id: 'emotions', label: t('tooManyEmotions') || 'For mange følelser', value: 'emotions' },
        { id: 'expectations', label: t('tooManyExpectations') || 'For mange forventninger', value: 'expectations' },
        { id: 'changes', label: t('tooManyChanges') || 'For mange endringer', value: 'changes' },
        { id: 'all', label: t('allOfAbove') || 'Alt sammen', value: 'all' },
      ],
    },
    hopeless: {
      messages: [
        t('deeperHopeless') || 'Håpløshet er en tung følelse. 💙 Men følelser er ikke fakta - situasjoner kan endre seg.',
        t('deeperHopeless2') || 'Jeg hører at ting føles mørkt akkurat nå. 💙 Selv det minste lyset kan gjøre en forskjell.',
        t('deeperHopeless3') || 'Når håpet forsvinner, er det ekstra viktig å søke støtte. 💙 Du trenger ikke bære dette alene.',
      ],
      options: [
        { id: 'long_time', label: t('feelingLongTime') || 'Har følt det lenge', value: 'long_time' },
        { id: 'recent', label: t('feelingRecent') || 'Nylig begynt å føle det', value: 'recent' },
        { id: 'comes_goes', label: t('comesAndGoes') || 'Kommer og går', value: 'comes_goes' },
        { id: 'need_help', label: t('needProfHelp') || 'Tror jeg trenger hjelp', value: 'need_help' },
      ],
    },
    angry: {
      messages: [
        t('deeperAngry') || 'Sinne er en naturlig følelse som forteller oss at en grense er krysset. 💙 Hva tror du ligger bak sinnet?',
        t('deeperAngry2') || 'Det er ok å være sint - det er hva vi gjør med sinnet som teller. 💙 La oss utforske det sammen.',
        t('deeperAngry3') || 'Sinne kan være en maske for andre følelser. 💙 Hva ligger egentlig under?',
      ],
      options: [
        { id: 'unfair', label: t('unfairTreatment') || 'Urettferdig behandling', value: 'unfair' },
        { id: 'hurt', label: t('someoneHurtMe') || 'Noen såret meg', value: 'hurt' },
        { id: 'frustrated', label: t('frustratedSituation') || 'Frustrert over situasjonen', value: 'frustrated' },
        { id: 'myself', label: t('angryAtMyself') || 'Sint på meg selv', value: 'myself' },
        { id: 'boundaries', label: t('crossedBoundaries') || 'Noen krysset grensene mine', value: 'boundaries' },
        { id: 'dont_know', label: t('dontKnowWhy') || 'Vet ikke hvorfor', value: 'dont_know' },
      ],
    },
    scared: {
      messages: [
        t('deeperScared') || 'Frykt er kroppens alarm-system. 💙 Det er der for å beskytte oss, men noen ganger overreagerer det.',
        t('deeperScared2') || 'Å være redd er menneskelig. 💙 Hva er det du frykter mest akkurat nå?',
        t('deeperScared3') || 'Frykt kan føles lammende. 💙 La oss se på det sammen.',
      ],
      options: [
        { id: 'future', label: t('afraidOfFuture') || 'Redd for fremtiden', value: 'future' },
        { id: 'failure', label: t('afraidOfFailure') || 'Redd for å mislykkes', value: 'failure' },
        { id: 'rejection', label: t('afraidOfRejection') || 'Redd for avvisning', value: 'rejection' },
        { id: 'unknown', label: t('afraidOfUnknown') || 'Redd for det ukjente', value: 'unknown' },
        { id: 'loss', label: t('afraidOfLoss') || 'Redd for tap', value: 'loss' },
        { id: 'specific', label: t('specificFear') || 'Noe spesifikt', value: 'specific' },
      ],
    },
    // Work-related
    work: {
      messages: [
        t('deeperWork') || 'Jobb kan være en stor kilde til stress. 💙 Hva er det ved jobben som tynger deg mest?',
        t('deeperWork2') || 'Arbeidslivet påvirker så mye av hverdagen vår. 💙 La oss se nærmere på det.',
        t('deeperWork3') || 'Jobbrelatert stress er så vanlig - og så belastende. 💙 Hva plager deg mest?',
      ],
      options: [
        { id: 'workload', label: t('workload') || 'For mye å gjøre', value: 'workload' },
        { id: 'colleagues', label: t('colleagues') || 'Kolleger eller sjef', value: 'colleagues' },
        { id: 'meaning', label: t('meaningless') || 'Føles meningsløst', value: 'meaning' },
        { id: 'insecurity', label: t('jobInsecurity') || 'Utrygg jobb', value: 'insecurity' },
        { id: 'balance', label: t('workLifeBalance') || 'Dårlig balanse jobb/fritid', value: 'balance' },
        { id: 'performance', label: t('performance') || 'Press om å prestere', value: 'performance' },
      ],
    },
    // Positive reasons - expanded
    people: {
      messages: [
        t('deeperPeople') || 'Gode relasjoner er noe av det viktigste vi har! 💛 Hvem har gjort dagen din bedre?',
        t('deeperPeople2') || 'Mennesker vi bryr oss om beriker livene våre. 💛 Fortell meg mer!',
        t('deeperPeople3') || 'Forbindelse med andre er så viktig for oss. 💛 Hvem har vært der for deg?',
      ],
      options: [
        { id: 'family', label: t('peoplFamily') || 'Familie', value: 'family' },
        { id: 'friends', label: t('peopleFriends') || 'Venner', value: 'friends' },
        { id: 'partner', label: t('peoplePartner') || 'Partner', value: 'partner' },
        { id: 'colleagues', label: t('peopleColleagues') || 'Kolleger', value: 'colleagues' },
        { id: 'children', label: t('peopleChildren') || 'Barn', value: 'children' },
        { id: 'pets', label: t('peoplePets') || 'Kjæledyr', value: 'pets' },
        { id: 'stranger', label: t('peopleStranger') || 'En snill fremmed', value: 'stranger' },
        { id: 'community', label: t('peopleCommunity') || 'Et fellesskap', value: 'community' },
      ],
    },
    achievement: {
      messages: [
        t('deeperAchievement') || 'Så flott at du fikk til noe! 🎉 Det er viktig å feire fremskrittene sine. Hva mestret du?',
        t('deeperAchievement2') || 'Prestasjoner, store og små, fortjener anerkjennelse! 🎉 Hva oppnådde du?',
        t('deeperAchievement3') || 'Å mestre noe gir en fantastisk følelse! 🎉 Del gjerne med meg.',
      ],
      options: [
        { id: 'work_task', label: t('achieveWork') || 'Noe på jobb/skole', value: 'work_task' },
        { id: 'personal', label: t('achievePersonal') || 'Personlig mål', value: 'personal' },
        { id: 'challenge', label: t('achieveChallenge') || 'Overvant en utfordring', value: 'challenge' },
        { id: 'small_win', label: t('achieveSmall') || 'En liten seier', value: 'small_win' },
        { id: 'habit', label: t('achieveHabit') || 'Holdt en god vane', value: 'habit' },
        { id: 'learning', label: t('achieveLearning') || 'Lærte noe nytt', value: 'learning' },
        { id: 'helping', label: t('achieveHelping') || 'Hjalp noen andre', value: 'helping' },
        { id: 'creative', label: t('achieveCreative') || 'Skapte noe', value: 'creative' },
      ],
    },
    // More positive topics
    gratitude: {
      messages: [
        t('deeperGratitude') || 'Takknemlighet er en superkraft! 💛 Hva setter du mest pris på akkurat nå?',
        t('deeperGratitude2') || 'Å fokusere på det vi er takknemlige for endrer perspektivet. 💛 Hva er du glad for?',
        t('deeperGratitude3') || 'Takknemlighet åpner hjertet. 💛 La oss dvele ved det gode.',
      ],
      options: [
        { id: 'health', label: t('gratefulHealth') || 'Helsen min', value: 'health' },
        { id: 'people', label: t('gratefulPeople') || 'Mennesker i livet mitt', value: 'people' },
        { id: 'home', label: t('gratefulHome') || 'Et trygt hjem', value: 'home' },
        { id: 'nature', label: t('gratefulNature') || 'Naturen', value: 'nature' },
        { id: 'opportunities', label: t('gratefulOpportunities') || 'Mulighetene mine', value: 'opportunities' },
        { id: 'small_things', label: t('gratefulSmallThings') || 'De små tingene', value: 'small_things' },
        { id: 'growth', label: t('gratefulGrowth') || 'Min personlige vekst', value: 'growth' },
      ],
    },
    goals: {
      messages: [
        t('deeperGoals') || 'Mål gir oss retning og mening. 💛 Hva jobber du mot?',
        t('deeperGoals2') || 'Drømmer og mål holder oss motiverte. 💛 Fortell meg om dine!',
        t('deeperGoals3') || 'Hva er viktig for deg å oppnå? 💛 La oss snakke om det.',
      ],
      options: [
        { id: 'career', label: t('goalCareer') || 'Karrieremål', value: 'career' },
        { id: 'health_goal', label: t('goalHealth') || 'Helsemål', value: 'health_goal' },
        { id: 'relationship', label: t('goalRelationship') || 'Relasjonsmål', value: 'relationship' },
        { id: 'personal_growth', label: t('goalPersonalGrowth') || 'Personlig utvikling', value: 'personal_growth' },
        { id: 'financial', label: t('goalFinancial') || 'Økonomiske mål', value: 'financial' },
        { id: 'creative_goal', label: t('goalCreative') || 'Kreative mål', value: 'creative_goal' },
        { id: 'adventure', label: t('goalAdventure') || 'Opplevelser og eventyr', value: 'adventure' },
      ],
    },
    reflect: {
      messages: [
        t('deeperReflect') || 'Refleksjon er viktig for selvforståelse. 💛 Hva vil du tenke over?',
        t('deeperReflect2') || 'Å stoppe opp og reflektere gir oss innsikt. 💛 Hva er på hjertet ditt?',
        t('deeperReflect3') || 'Tid til refleksjon er en gave til oss selv. 💛 Hva vil du utforske?',
      ],
      options: [
        { id: 'past', label: t('reflectPast') || 'Noe fra fortiden', value: 'past' },
        { id: 'present', label: t('reflectPresent') || 'Livet nå', value: 'present' },
        { id: 'future', label: t('reflectFuture') || 'Fremtiden', value: 'future' },
        { id: 'relationships', label: t('reflectRelationships') || 'Mine relasjoner', value: 'relationships' },
        { id: 'myself', label: t('reflectMyself') || 'Meg selv', value: 'myself' },
        { id: 'values', label: t('reflectValues') || 'Mine verdier', value: 'values' },
        { id: 'nothing_specific', label: t('nothingSpecific') || 'Bare generelt', value: 'nothing_specific' },
      ],
    },
  },
  reflectionMessages: {
    comfort: [
      t('reflectionComfort') || 'Du fortjener omsorg og støtte. 💙 Husk at det å be om hjelp er en styrke, ikke en svakhet.',
      t('reflectionComfort2') || 'Vær snill med deg selv. 💙 Du gjør så godt du kan under vanskelige omstendigheter.',
      t('reflectionComfort3') || 'Det er ok å ikke ha alle svarene. 💙 Ta en dag av gangen.',
      t('reflectionComfort4') || 'Følelsene dine er gyldige. 💙 Gi deg selv rom til å kjenne på dem.',
    ],
    encouragement: [
      t('reflectionEncouragement') || 'Du gjør så godt du kan, og det er nok. 💙 En dag av gangen.',
      t('reflectionEncouragement2') || 'Hver dag er en ny mulighet. 💙 Du har styrke i deg.',
      t('reflectionEncouragement3') || 'Selv små skritt fremover teller. 💙 Vær stolt av deg selv.',
      t('reflectionEncouragement4') || 'Du har overlevd 100% av dine verste dager. 💙 Det sier noe om styrken din.',
    ],
    gratitude: [
      t('reflectionGratitude') || 'Å legge merke til det gode i livet er en superkraft. 💛 Takk for at du delte det med meg!',
      t('reflectionGratitude2') || 'Det er vakkert at du verdsetter de gode øyeblikkene. 💛 La dem fylle deg med varme.',
      t('reflectionGratitude3') || 'Takknemlighet endrer alt. 💛 Fortsett å legge merke til det gode!',
      t('reflectionGratitude4') || 'Å feire glede er like viktig som å bearbeide sorg. 💛 Nyt dette!',
    ],
    closing: [
      t('reflectionClosing') || 'Takk for denne samtalen. 💙 Husk at du alltid kan komme tilbake hit for å sjekke inn med deg selv.',
      t('reflectionClosing2') || 'Det var godt å snakke med deg. 💙 Ta vare på deg selv.',
      t('reflectionClosing3') || 'Jeg er her når du trenger det. 💙 Ha en fin dag videre.',
      t('reflectionClosing4') || 'Takk for at du delte med meg. 💙 Lykke til fremover!',
    ],
    validation: [
      t('reflectionValidation') || 'Det du føler er helt forståelig. 💙',
      t('reflectionValidation2') || 'Følelsene dine gir mening. 💙',
      t('reflectionValidation3') || 'Det er normalt å reagere slik. 💙',
      t('reflectionValidation4') || 'Du har rett til å føle det du føler. 💙',
    ],
    hope: [
      t('reflectionHope') || 'Ting kan og vil bli bedre. 💙 Hold ut.',
      t('reflectionHope2') || 'Selv de mørkeste nettene ender med daggry. 💙',
      t('reflectionHope3') || 'Du har kommet gjennom vanskelige ting før. 💙 Du kan klare dette også.',
      t('reflectionHope4') || 'Det finnes alltid håp, selv når det er vanskelig å se. 💙',
    ],
  },
  closingOptions: [
    { id: 'thanks', label: t('closingThanks') || 'Takk, det var godt å prate', value: 'thanks' },
    { id: 'better', label: t('closingBetter') || 'Jeg føler meg litt bedre', value: 'better' },
    { id: 'helped', label: t('closingHelped') || 'Dette hjalp', value: 'helped' },
    { id: 'continue', label: t('closingContinue') || 'Vil snakke mer', value: 'continue' },
    { id: 'different_topic', label: t('closingDifferentTopic') || 'Vil snakke om noe annet', value: 'different_topic' },
    { id: 'restart', label: t('closingRestart') || 'Start på nytt', value: 'restart' },
  ],
  // Topic options when user wants to continue talking
  topicOptions: [
    { id: 'check_mood', label: t('topicCheckMood') || 'Sjekke hvordan jeg har det', value: 'check_mood' },
    { id: 'topic_stress', label: t('topicStress') || 'Stress og bekymringer', value: 'topic_stress' },
    { id: 'topic_relationships', label: t('topicRelationships') || 'Relasjoner og mennesker', value: 'topic_relationships' },
    { id: 'topic_work', label: t('topicWork') || 'Jobb eller skole', value: 'topic_work' },
    { id: 'topic_gratitude', label: t('topicGratitude') || 'Det jeg er takknemlig for', value: 'topic_gratitude' },
    { id: 'topic_goals', label: t('topicGoals') || 'Mål og drømmer', value: 'topic_goals' },
    { id: 'topic_feelings', label: t('topicFeelings') || 'Følelsene mine', value: 'topic_feelings' },
    { id: 'topic_selfcare', label: t('topicSelfcare') || 'Selvpleie og hvile', value: 'topic_selfcare' },
    { id: 'topic_positive', label: t('topicPositive') || 'Noe positivt som skjedde', value: 'topic_positive' },
    { id: 'topic_other', label: t('topicOther') || 'Noe annet', value: 'topic_other' },
  ],
  // Topic responses
  topicResponses: {
    topic_stress: {
      messages: [
        t('topicResponseStress') || 'La oss snakke om stress. 💙 Hva er det som stresser deg mest akkurat nå?',
        t('topicResponseStress2') || 'Stress kan være så tungt. 💙 Fortell meg hva som tynger deg.',
      ],
      options: [
        { id: 'work_stress', label: t('stressWork') || 'Jobb eller skole', value: 'work_stress' },
        { id: 'relationship_stress', label: t('stressRelationship') || 'Relasjoner', value: 'relationship_stress' },
        { id: 'money_stress', label: t('stressMoney') || 'Økonomi', value: 'money_stress' },
        { id: 'health_stress', label: t('stressHealth') || 'Helse', value: 'health_stress' },
        { id: 'future_stress', label: t('stressFuture') || 'Fremtiden', value: 'future_stress' },
        { id: 'everything_stress', label: t('stressEverything') || 'Alt på en gang', value: 'everything_stress' },
      ],
    },
    topic_relationships: {
      messages: [
        t('topicResponseRelationships') || 'Relasjoner er så viktige for oss. 💙 Hva vil du snakke om?',
        t('topicResponseRelationships2') || 'Mennesker betyr mye. 💙 Hva er på hjertet ditt?',
      ],
      options: [
        { id: 'rel_family', label: t('relFamily') || 'Familie', value: 'rel_family' },
        { id: 'rel_friends', label: t('relFriends') || 'Venner', value: 'rel_friends' },
        { id: 'rel_partner', label: t('relPartner') || 'Partner eller dating', value: 'rel_partner' },
        { id: 'rel_colleagues', label: t('relColleagues') || 'Kolleger', value: 'rel_colleagues' },
        { id: 'rel_loneliness', label: t('relLoneliness') || 'Ensomhet', value: 'rel_loneliness' },
        { id: 'rel_conflict', label: t('relConflict') || 'Konflikter', value: 'rel_conflict' },
      ],
    },
    topic_gratitude: {
      messages: [
        t('topicResponseGratitude') || 'Takknemlighet er en superkraft! 💛 Hva setter du pris på akkurat nå?',
        t('topicResponseGratitude2') || 'Å fokusere på det gode gjør underverker. 💛 Hva er du takknemlig for?',
      ],
      options: [
        { id: 'grat_people', label: t('gratPeople') || 'Mennesker i livet mitt', value: 'grat_people' },
        { id: 'grat_health', label: t('gratHealth') || 'Helsen min', value: 'grat_health' },
        { id: 'grat_home', label: t('gratHome') || 'Hjemmet mitt', value: 'grat_home' },
        { id: 'grat_small', label: t('gratSmall') || 'De små tingene', value: 'grat_small' },
        { id: 'grat_opportunities', label: t('gratOpportunities') || 'Mulighetene mine', value: 'grat_opportunities' },
        { id: 'grat_nature', label: t('gratNature') || 'Naturen', value: 'grat_nature' },
      ],
    },
    topic_goals: {
      messages: [
        t('topicResponseGoals') || 'Mål gir oss retning! 💛 Hva jobber du mot?',
        t('topicResponseGoals2') || 'Drømmer er viktige. 💛 Fortell meg om målene dine!',
      ],
      options: [
        { id: 'goal_career', label: t('goalCareerTopic') || 'Karriere', value: 'goal_career' },
        { id: 'goal_health', label: t('goalHealthTopic') || 'Helse og trening', value: 'goal_health' },
        { id: 'goal_personal', label: t('goalPersonalTopic') || 'Personlig utvikling', value: 'goal_personal' },
        { id: 'goal_creative', label: t('goalCreativeTopic') || 'Kreative prosjekter', value: 'goal_creative' },
        { id: 'goal_relationship', label: t('goalRelationshipTopic') || 'Relasjoner', value: 'goal_relationship' },
        { id: 'goal_financial', label: t('goalFinancialTopic') || 'Økonomi', value: 'goal_financial' },
      ],
    },
    topic_feelings: {
      messages: [
        t('topicResponseFeelings') || 'Følelser er viktige å utforske. 💙 Hva føler du mest på akkurat nå?',
        t('topicResponseFeelings2') || 'Alle følelser har noe å si oss. 💙 Hva kjenner du på?',
      ],
      options: [
        { id: 'feel_anxious', label: t('feelAnxious') || 'Engstelig eller urolig', value: 'feel_anxious' },
        { id: 'feel_sad', label: t('feelSad') || 'Trist eller lei meg', value: 'feel_sad' },
        { id: 'feel_angry', label: t('feelAngry') || 'Sint eller frustrert', value: 'feel_angry' },
        { id: 'feel_happy', label: t('feelHappy') || 'Glad eller fornøyd', value: 'feel_happy' },
        { id: 'feel_confused', label: t('feelConfused') || 'Forvirret eller usikker', value: 'feel_confused' },
        { id: 'feel_mixed', label: t('feelMixed') || 'Blandede følelser', value: 'feel_mixed' },
      ],
    },
    topic_selfcare: {
      messages: [
        t('topicResponseSelfcare') || 'Selvpleie er så viktig! 💙 Hvordan tar du vare på deg selv?',
        t('topicResponseSelfcare2') || 'Du fortjener omsorg. 💙 La oss snakke om selvpleie.',
      ],
      options: [
        { id: 'self_sleep', label: t('selfSleep') || 'Søvn og hvile', value: 'self_sleep' },
        { id: 'self_exercise', label: t('selfExercise') || 'Trening og bevegelse', value: 'self_exercise' },
        { id: 'self_nutrition', label: t('selfNutrition') || 'Mat og ernæring', value: 'self_nutrition' },
        { id: 'self_hobbies', label: t('selfHobbies') || 'Hobbyer og glede', value: 'self_hobbies' },
        { id: 'self_boundaries', label: t('selfBoundaries') || 'Grenser og nei', value: 'self_boundaries' },
        { id: 'self_relaxation', label: t('selfRelaxation') || 'Avslapning', value: 'self_relaxation' },
      ],
    },
    topic_positive: {
      messages: [
        t('topicResponsePositive') || 'Så fint at du vil dele noe positivt! 💛 Hva skjedde?',
        t('topicResponsePositive2') || 'Gode øyeblikk fortjener oppmerksomhet! 💛 Fortell meg!',
      ],
      options: [
        { id: 'pos_achievement', label: t('posAchievement') || 'Noe jeg fikk til', value: 'pos_achievement' },
        { id: 'pos_people', label: t('posPeople') || 'Et fint møte med noen', value: 'pos_people' },
        { id: 'pos_surprise', label: t('posSurprise') || 'En hyggelig overraskelse', value: 'pos_surprise' },
        { id: 'pos_nature', label: t('posNature') || 'Noe vakkert jeg så', value: 'pos_nature' },
        { id: 'pos_small', label: t('posSmall') || 'En liten glede', value: 'pos_small' },
        { id: 'pos_milestone', label: t('posMilestone') || 'En milepæl', value: 'pos_milestone' },
      ],
    },
  },
});

export default function ChatScreen() {
  const { t, i18n } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<ConversationStep>('idle');
  const [currentOptions, setCurrentOptions] = useState<ChatOption[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Get conversation data for current language
  const conversationData = useMemo(() => {
    return getConversationData(t, i18n.language);
  }, [t, i18n.language]);

  // Reset when language changes
  useEffect(() => {
    setMessages([]);
    setCurrentStep('idle');
    setCurrentOptions([]);
    setSelectedMood(null);
    setMessageCount(0);
  }, [i18n.language]);

  // Auto-scroll
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Animate options appearing
  useEffect(() => {
    if (currentOptions.length > 0) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [currentOptions]);

  const addBotMessage = (text: string, delay: number = 500) => {
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text,
        isUser: false,
        timestamp: new Date(),
      }]);
    }, delay);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
    }]);
    setMessageCount(prev => prev + 1);
  };

  const startChat = () => {
    setCurrentStep('greeting');
    const greetings = conversationData.greeting.messages;
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    addBotMessage(randomGreeting, 300);
    setTimeout(() => {
      setCurrentStep('mood_check');
      setCurrentOptions(conversationData.moodOptions);
    }, 1000);
  };

  const handleMoodSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setSelectedMood(option.mood || 'neutral');
    setCurrentOptions([]);

    const moodData = conversationData.moodResponses[option.mood as keyof typeof conversationData.moodResponses];
    if (moodData) {
      const randomMessage = moodData.messages[Math.floor(Math.random() * moodData.messages.length)];
      addBotMessage(randomMessage, 500);
      
      const followUpQuestions = moodData.followUpQuestions;
      const randomFollowUp = followUpQuestions[Math.floor(Math.random() * followUpQuestions.length)];
      
      setTimeout(() => {
        addBotMessage(randomFollowUp, 1500);
        setCurrentStep('mood_followup');
        setCurrentOptions(moodData.followUpOptions);
      }, 500);
    }
  };

  const getRandomMessage = (messages: string[]) => {
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const handleFollowUpSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    if (option.value === 'not_share' || option.value === 'end') {
      // User doesn't want to share more
      addBotMessage(getRandomMessage(conversationData.reflectionMessages.comfort), 500);
      setTimeout(() => {
        setCurrentStep('closing');
        setCurrentOptions(conversationData.closingOptions);
      }, 2000);
      return;
    }

    // Check if we have a deeper response for this option
    const deeperData = conversationData.deeperResponses[option.value as keyof typeof conversationData.deeperResponses];
    if (deeperData) {
      const randomMessage = getRandomMessage(deeperData.messages);
      addBotMessage(randomMessage, 500);
      setTimeout(() => {
        setCurrentStep('deeper_question');
        setCurrentOptions(deeperData.options);
      }, 1500);
    } else {
      // Generic supportive response
      const isPositive = selectedMood === 'positive' || selectedMood === 'very_positive';
      const message = isPositive 
        ? getRandomMessage(conversationData.reflectionMessages.gratitude)
        : getRandomMessage(conversationData.reflectionMessages.encouragement);
      
      addBotMessage(message, 500);
      setTimeout(() => {
        setCurrentStep('closing');
        setCurrentOptions(conversationData.closingOptions);
      }, 2000);
    }
  };

  const handleDeeperSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    // Supportive closing message
    const isPositive = selectedMood === 'positive' || selectedMood === 'very_positive';
    const message = isPositive 
      ? getRandomMessage(conversationData.reflectionMessages.gratitude)
      : getRandomMessage(conversationData.reflectionMessages.comfort);
    
    addBotMessage(message, 500);
    
    // Add a validation message for negative moods
    if (!isPositive && conversationData.reflectionMessages.validation) {
      setTimeout(() => {
        addBotMessage(getRandomMessage(conversationData.reflectionMessages.validation), 1500);
      }, 1000);
    }
    
    setTimeout(() => {
      addBotMessage(getRandomMessage(conversationData.reflectionMessages.closing), 2500);
      setCurrentStep('closing');
      setCurrentOptions(conversationData.closingOptions);
    }, isPositive ? 1000 : 2000);
  };

  const handleClosingSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    if (option.value === 'continue' || option.value === 'different_topic') {
      // Show topic selection instead of mood check
      addBotMessage(t('chatContinueMessage') || 'Selvfølgelig! Hva vil du snakke om?', 500);
      setTimeout(() => {
        setCurrentStep('topic_selection');
        setCurrentOptions(conversationData.topicOptions);
      }, 1000);
    } else if (option.value === 'restart') {
      // Restart
      setMessages([]);
      setCurrentStep('idle');
      setSelectedMood(null);
      setMessageCount(0);
    } else {
      // Thanks/better/helped - end conversation
      const hopefulMessage = selectedMood === 'very_negative' || selectedMood === 'negative'
        ? getRandomMessage(conversationData.reflectionMessages.hope)
        : null;
      
      if (hopefulMessage) {
        addBotMessage(hopefulMessage, 500);
        setTimeout(() => {
          addBotMessage(t('chatGoodbye') || 'Ha det bra! 💙 Kom gjerne tilbake når du trenger en prat.', 1500);
        }, 1000);
      } else {
        addBotMessage(t('chatGoodbye') || 'Ha det bra! 💙 Kom gjerne tilbake når du trenger en prat.', 500);
      }
      
      setTimeout(() => {
        setCurrentStep('idle');
      }, hopefulMessage ? 3000 : 2000);
    }
  };

  const handleTopicSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    if (option.value === 'check_mood') {
      // Go back to mood check
      const greetings = conversationData.greeting.messages;
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      addBotMessage(randomGreeting, 500);
      setTimeout(() => {
        setCurrentStep('mood_check');
        setCurrentOptions(conversationData.moodOptions);
      }, 1000);
      return;
    }

    // Check if we have specific topic responses
    const topicData = conversationData.topicResponses[option.value as keyof typeof conversationData.topicResponses];
    if (topicData) {
      const randomMessage = getRandomMessage(topicData.messages);
      addBotMessage(randomMessage, 500);
      setTimeout(() => {
        setCurrentStep('topic_followup');
        setCurrentOptions(topicData.options);
      }, 1500);
    } else {
      // Generic response for other topics
      addBotMessage(t('topicGenericResponse') || 'Fortell meg mer om det. 💙 Jeg lytter.', 500);
      setTimeout(() => {
        setCurrentStep('closing');
        setCurrentOptions(conversationData.closingOptions);
      }, 2000);
    }
  };

  const handleTopicFollowUp = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    // Give a supportive response based on the topic
    const isPositiveTopic = option.value.startsWith('grat_') || option.value.startsWith('pos_') || option.value.startsWith('goal_');
    const message = isPositiveTopic 
      ? getRandomMessage(conversationData.reflectionMessages.gratitude)
      : getRandomMessage(conversationData.reflectionMessages.comfort);
    
    addBotMessage(message, 500);
    
    setTimeout(() => {
      addBotMessage(getRandomMessage(conversationData.reflectionMessages.closing), 2000);
      setCurrentStep('closing');
      setCurrentOptions(conversationData.closingOptions);
    }, 1500);
  };

  const handleOptionPress = (option: ChatOption) => {
    switch (currentStep) {
      case 'mood_check':
        handleMoodSelection(option);
        break;
      case 'mood_followup':
        handleFollowUpSelection(option);
        break;
      case 'deeper_question':
        handleDeeperSelection(option);
        break;
      case 'topic_selection':
        handleTopicSelection(option);
        break;
      case 'topic_followup':
        handleTopicFollowUp(option);
        break;
      case 'closing':
        handleClosingSelection(option);
        break;
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentStep('idle');
    setCurrentOptions([]);
    setSelectedMood(null);
    setMessageCount(0);
  };

  const getMoodColor = (mood?: string) => {
    switch (mood) {
      case 'very_negative': return '#E57373';
      case 'negative': return '#FFB74D';
      case 'neutral': return '#90CAF9';
      case 'positive': return '#81C784';
      case 'very_positive': return '#4CAF50';
      default: return colors.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="chatbubbles" size={24} color={colors.primary} />
          <Text style={styles.headerTitle}>{t('reflectionChat') || 'Refleksjon'}</Text>
        </View>
        {messages.length > 0 && (
          <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
            <Ionicons name="refresh" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Chat Area */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Idle State - Start Button */}
        {currentStep === 'idle' && messages.length === 0 && (
          <View style={styles.idleContainer}>
            <View style={styles.welcomeCard}>
              <Ionicons name="heart" size={48} color={colors.primary} style={styles.welcomeIcon} />
              <Text style={styles.welcomeTitle}>{t('chatWelcomeTitle') || 'Hei der! 👋'}</Text>
              <Text style={styles.welcomeText}>
                {t('chatWelcomeText') || 'Dette er et trygt sted for refleksjon og å sjekke inn med deg selv.'}
              </Text>
              <TouchableOpacity style={styles.startButton} onPress={startChat}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
                <Text style={styles.startButtonText}>{t('startChat') || 'Start samtale'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.isUser ? styles.userBubble : styles.botBubble,
            ]}
          >
            <Text style={[
              styles.messageText,
              message.isUser ? styles.userText : styles.botText,
            ]}>
              {message.text}
            </Text>
          </View>
        ))}

        {/* Option Buttons */}
        {currentOptions.length > 0 && (
          <Animated.View style={[styles.optionsContainer, { opacity: fadeAnim }]}>
            {currentOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionButton,
                  option.mood && { borderColor: getMoodColor(option.mood) }
                ]}
                onPress={() => handleOptionPress(option)}
              >
                <Text style={[
                  styles.optionText,
                  option.mood && { color: getMoodColor(option.mood) }
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}

        {/* Conversation ended - restart option */}
        {currentStep === 'idle' && messages.length > 0 && currentOptions.length === 0 && (
          <View style={styles.restartContainer}>
            <TouchableOpacity style={styles.restartButton} onPress={startChat}>
              <Ionicons name="refresh" size={18} color={colors.primary} />
              <Text style={styles.restartText}>{t('startNewChat') || 'Start ny samtale'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Crisis Modal */}
      <Modal
        visible={showCrisisModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCrisisModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="heart" size={40} color={colors.primary} />
            <Text style={styles.modalTitle}>{t('crisisTitle') || 'Du er ikke alene'}</Text>
            <Text style={styles.modalText}>
              {t('crisisText') || 'Hvis du har det veldig vanskelig, er det hjelp å få.'}
            </Text>
            <TouchableOpacity 
              style={styles.crisisButton}
              onPress={() => Linking.openURL('tel:116123')}
            >
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.crisisButtonText}>{t('callHelpline') || 'Ring Mental Helse: 116 123'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.closeModalButton}
              onPress={() => setShowCrisisModal(false)}
            >
              <Text style={styles.closeModalText}>{t('close') || 'Lukk'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  clearButton: {
    padding: spacing.sm,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  idleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  welcomeCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    maxWidth: 320,
  },
  welcomeIcon: {
    marginBottom: spacing.md,
  },
  welcomeTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
  },
  startButtonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },
  messageBubble: {
    maxWidth: '85%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageText: {
    fontSize: typography.sizes.md,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  botText: {
    color: colors.text,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  optionButton: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 100,
    alignItems: 'center',
  },
  optionText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  restartContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  restartText: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    maxWidth: 340,
    width: '100%',
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  modalText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  crisisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E53935',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginBottom: spacing.md,
  },
  crisisButtonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },
  closeModalButton: {
    paddingVertical: spacing.sm,
  },
  closeModalText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
  },
});
