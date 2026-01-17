import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AVATAR_SIZE = (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm * 3) / 4;
const AVATARS_PER_PAGE = 20;

interface Avatar {
  id: string;
  url: string;
}

// Using DiceBear Lorelei style WITH COLORS - artistic and pretty
const getAvatarUrl = (
  seed: string, 
  skinColor: string, 
  hairColor: string, 
  options: {
    earrings?: boolean;
    glasses?: boolean;
    freckles?: boolean;
    noBeard?: boolean;
  } = {},
  backgroundColor: string = 'e8f4f8'
) => {
  let url = `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
  
  // Remove beard for feminine avatars
  if (options.noBeard) {
    url += '&beardProbability=0';
  }
  if (options.earrings) {
    url += '&earringsProbability=100';
  }
  if (options.glasses) {
    url += '&glassesProbability=100';
  }
  if (options.freckles) {
    url += '&frecklesProbability=100';
  }
  
  return url;
};

// Using DiceBear Avataaars style - Full control over feminine features
// Long hair options: longHairBigHair, longHairBob, longHairBun, longHairCurly, longHairCurvy, longHairDreads, longHairFrida, longHairFro, longHairFroBand, longHairMiaWallace, longHairNotTooLong, longHairShavedSides, longHairStraight, longHairStraight02, longHairStraightStrand
// Eyes options: default, happy, hearts, side, wink, winkWacky, squint, surprised, cry, eyeRoll, close
// Mouth options: smile, twinkle, default, eating, grimace, sad, screamOpen, serious, tongue, concerned, disbelief
const getFeminineAvatarUrl = (
  seed: string,
  skinColor: string,
  hairColor: string,
  hairStyle: string,
  eyeStyle: string = 'happy',
  mouthStyle: string = 'smile',
  backgroundColor: string = 'e8f4f8'
) => {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}&top=${hairStyle}&eyes=${eyeStyle}&mouth=${mouthStyle}&facialHairProbability=0&eyebrows=default`;
};

// Skin colors - more variety
const LIGHT_SKIN = ['f8d9c4', 'eac393', 'd5a87c', 'f5d0c5', 'ffe0bd'];
const MEDIUM_SKIN = ['d5a87c', 'c99e6f', 'b8865c', 'a67c52'];
const DARK_SKIN = ['8d5524', 'a56b3a', 'c68642', '6b4423', '5c3317'];

// Hair colors - more variety
const BLONDE_HAIR = ['f2d388', 'e8c36a', 'd4a843', 'fff8dc', 'f5deb3'];
const BROWN_HAIR = ['5a3825', '6b4423', '8b4513', 'a0522d', '654321'];
const BLACK_HAIR = ['1a1a1a', '2c1810', '090806', '000000'];
const RED_HAIR = ['b55239', 'a24936', '8b3a2f', 'cd5c5c', 'dc143c'];
const GRAY_HAIR = ['9e9e9e', 'b0b0b0', 'c4c4c4', 'd3d3d3', 'a9a9a9'];
const FASHION_HAIR = ['ff69b4', 'ff1493', '9370db', '00ced1', 'da70d6', '8a2be2', 'ff6347', '20b2aa'];

// Common background
const BACKGROUND_COLOR = 'e8f4f8';

// Generate all avatars - BLONDE WOMEN first, then BRUNETTES, then MEN, then ELDERLY
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // SECTION 1: BLONDE WOMEN (80 total)
  // ============================================

  // --- PRETTY BLONDES (20) ---
  const prettyBlondeSeeds = [
    'blonde_smile_anna', 'blonde_cute_bella', 'blonde_sweet_claire', 
    'blonde_lovely_diana', 'blonde_pretty_emma', 'blonde_fair_fiona',
    'blonde_nice_grace', 'blonde_dear_hannah', 'blonde_kind_iris',
    'blonde_warm_julia', 'golden_smile_mia', 'golden_cute_nina', 
    'golden_sweet_olivia', 'golden_lovely_petra', 'golden_pretty_quinn', 
    'golden_fair_rose', 'sunny_smile_sara', 'sunny_cute_tina', 
    'sunny_sweet_uma', 'sunny_lovely_vera'
  ];
  
  prettyBlondeSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 3 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- BLONDE HARPER VARIATIONS (20) ---
  const blondeHarperSeeds = [
    'woman_harper_longhair', 'woman_harper_wavyhair', 'woman_harper_curlyhair',
    'woman_harper_straighthair', 'woman_harper_ponytail', 'woman_harper_braid',
    'woman_harper_updo', 'woman_harper_sidelocks', 'woman_harper_bangs',
    'woman_harper_flowyhair', 'woman_harper_blonde1', 'woman_harper_blonde2',
    'woman_harper_blonde3', 'woman_harper_blonde4', 'woman_harper_blonde5',
    'woman_harper_golden1', 'woman_harper_golden2', 'woman_harper_golden3',
    'woman_harper_sunny1', 'woman_harper_sunny2'
  ];
  
  blondeHarperSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- MORE BLONDE WOMEN (20) ---
  const moreBlondeSeeds = [
    'pretty_girl_blonde_sarah', 'pretty_girl_blonde_emma', 'pretty_girl_blonde_olivia',
    'pretty_girl_blonde_ava', 'pretty_girl_blonde_sophia', 'pretty_girl_blonde_isabella',
    'pretty_girl_blonde_mia', 'pretty_girl_blonde_charlotte', 'pretty_girl_blonde_amelia',
    'pretty_girl_blonde_evelyn', 'cute_blonde_girl_one', 'cute_blonde_girl_two',
    'cute_blonde_girl_three', 'cute_blonde_girl_four', 'cute_blonde_girl_five',
    'sweet_blonde_lady_one', 'sweet_blonde_lady_two', 'sweet_blonde_lady_three',
    'lovely_blonde_woman_one', 'lovely_blonde_woman_two'
  ];
  
  moreBlondeSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- BLONDE SMILING (20) ---
  const blondeSmilingSeeds = [
    'happy_smile_blonde_cute', 'joy_smile_blonde_sweet', 'cheerful_smile_blonde_pretty',
    'bright_smile_blonde_lovely', 'sunny_smile_blonde_nice', 'warm_smile_blonde_dear',
    'kind_smile_blonde_fair', 'gentle_smile_blonde_soft', 'sweet_smile_blonde_charm',
    'lovely_smile_blonde_grace', 'pretty_smile_blonde_one', 'pretty_smile_blonde_two',
    'pretty_smile_blonde_three', 'pretty_smile_blonde_four', 'pretty_smile_blonde_five',
    'cute_smile_blonde_six', 'cute_smile_blonde_seven', 'cute_smile_blonde_eight',
    'nice_smile_blonde_nine', 'fair_smile_blonde_ten'
  ];
  
  blondeSmilingSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 2: BRUNETTE WOMEN (80 total)
  // ============================================

  // --- PRETTY BRUNETTES (20) ---
  const prettyBrunetteSeeds = [
    'brunette_smile_ada', 'brunette_cute_bianca', 'brunette_sweet_carmen',
    'brunette_lovely_delia', 'brunette_pretty_elisa', 'brunette_fair_flora',
    'brunette_nice_gina', 'brunette_dear_helena', 'brunette_kind_ida',
    'brunette_warm_jasmine', 'raven_smile_maya', 'raven_cute_nadia', 
    'raven_sweet_ora', 'raven_lovely_pia', 'raven_pretty_queen', 
    'raven_fair_rita', 'dark_smile_sonia', 'dark_cute_tara', 
    'dark_sweet_ursula', 'dark_lovely_viola'
  ];
  
  prettyBrunetteSeeds.forEach((seed, i) => {
    const skinArr = i < 12 ? LIGHT_SKIN : MEDIUM_SKIN;
    const hairArr = i < 10 ? BROWN_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 3 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- BRUNETTE HARPER VARIATIONS (20) ---
  const brunetteHarperSeeds = [
    'woman_harper_med_longhair', 'woman_harper_med_wavyhair', 'woman_harper_med_curlyhair',
    'woman_harper_med_straighthair', 'woman_harper_med_ponytail', 'woman_harper_med_braid',
    'woman_harper_med_updo', 'woman_harper_med_sidelocks', 'woman_harper_med_bangs',
    'woman_harper_med_flowyhair', 'woman_harper_dark_longhair', 'woman_harper_dark_wavyhair',
    'woman_harper_dark_curlyhair', 'woman_harper_dark_straighthair', 'woman_harper_dark_ponytail',
    'woman_harper_dark_braid', 'woman_harper_dark_updo', 'woman_harper_dark_sidelocks',
    'woman_harper_dark_bangs', 'woman_harper_dark_flowyhair'
  ];
  
  brunetteHarperSeeds.forEach((seed, i) => {
    const skinArr = i < 10 ? MEDIUM_SKIN : DARK_SKIN;
    const hairArr = i < 10 ? BROWN_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- MORE BRUNETTE WOMEN (20) ---
  const moreBrunetteSeeds = [
    'pretty_girl_brunette_sarah', 'pretty_girl_brunette_emma', 'pretty_girl_brunette_olivia',
    'pretty_girl_brunette_ava', 'pretty_girl_brunette_sophia', 'pretty_girl_brunette_isabella',
    'pretty_girl_brunette_mia', 'pretty_girl_brunette_charlotte', 'pretty_girl_brunette_amelia',
    'pretty_girl_brunette_evelyn', 'cute_brunette_girl_one', 'cute_brunette_girl_two',
    'cute_brunette_girl_three', 'cute_brunette_girl_four', 'cute_brunette_girl_five',
    'sweet_brunette_lady_one', 'sweet_brunette_lady_two', 'sweet_brunette_lady_three',
    'lovely_brunette_woman_one', 'lovely_brunette_woman_two'
  ];
  
  moreBrunetteSeeds.forEach((seed, i) => {
    const skinArr = i < 10 ? LIGHT_SKIN : MEDIUM_SKIN;
    const hairArr = i < 10 ? BROWN_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- WOMEN DARK SKIN (20) ---
  const womenDarkSeeds = [
    'beauty_smile_amara', 'queen_cute_binta', 'star_sweet_chiamaka', 'shine_lovely_dalia', 'grace_pretty_ebony',
    'light_fair_fatima', 'divine_nice_gia', 'moon_dear_halima', 'faith_kind_imani', 'flower_warm_jasmine',
    'joy_soft_keisha', 'night_gentle_lila', 'royal_smile_makeda', 'purpose_cute_nia', 'spirit_sweet_oni',
    'love_lovely_penda', 'crown_pretty_queen', 'wise_fair_rashida', 'honor_nice_sade', 'sweet_dear_tanika'
  ];
  
  womenDarkSeeds.forEach((seed, i) => {
    const hairArr = i < 15 ? BLACK_HAIR : BROWN_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 3: MEN (40 total)
  // ============================================
    'beautiful_smile_dark_one', 'beautiful_smile_dark_two', 'beautiful_smile_dark_three',
    'gorgeous_smile_dark_one', 'gorgeous_smile_dark_two'
  ];
  
  smilingFaceSeeds.forEach((seed, i) => {
    let skinColor;
    if (i < 5) skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
    else if (i < 10) skinColor = MEDIUM_SKIN[i % MEDIUM_SKIN.length];
    else if (i < 15) skinColor = 'd4a574'; // Tan
    else skinColor = DARK_SKIN[i % DARK_SKIN.length];
    
    let hairColor;
    if (i < 5) hairColor = BLONDE_HAIR[i % BLONDE_HAIR.length];
    else if (i < 10) hairColor = BROWN_HAIR[i % BROWN_HAIR.length];
    else if (i < 15) hairColor = BLACK_HAIR[i % BLACK_HAIR.length];
    else hairColor = i % 2 === 0 ? BLACK_HAIR[0] : BROWN_HAIR[0];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinColor, 
        hairColor,
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- FAVORITE FACE VARIATIONS (40) - Based on user's favorite avatar ---
  // Same face style with different skin tones and hair
  const favoriteFaceSeeds = [
    // Light skin variations with different hair lengths/styles
    'woman_harper_longhair', 'woman_harper_wavyhair', 'woman_harper_curlyhair',
    'woman_harper_straighthair', 'woman_harper_ponytail', 'woman_harper_braid',
    'woman_harper_updo', 'woman_harper_sidelocks', 'woman_harper_bangs',
    'woman_harper_flowyhair',
    // Medium skin variations
    'woman_harper_med_longhair', 'woman_harper_med_wavyhair', 'woman_harper_med_curlyhair',
    'woman_harper_med_straighthair', 'woman_harper_med_ponytail', 'woman_harper_med_braid',
    'woman_harper_med_updo', 'woman_harper_med_sidelocks', 'woman_harper_med_bangs',
    'woman_harper_med_flowyhair',
    // Tan skin variations
    'woman_harper_tan_longhair', 'woman_harper_tan_wavyhair', 'woman_harper_tan_curlyhair',
    'woman_harper_tan_straighthair', 'woman_harper_tan_ponytail', 'woman_harper_tan_braid',
    'woman_harper_tan_updo', 'woman_harper_tan_sidelocks', 'woman_harper_tan_bangs',
    'woman_harper_tan_flowyhair',
    // Dark skin variations
    'woman_harper_dark_longhair', 'woman_harper_dark_wavyhair', 'woman_harper_dark_curlyhair',
    'woman_harper_dark_straighthair', 'woman_harper_dark_ponytail', 'woman_harper_dark_braid',
    'woman_harper_dark_updo', 'woman_harper_dark_sidelocks', 'woman_harper_dark_bangs',
    'woman_harper_dark_flowyhair'
  ];
  
  favoriteFaceSeeds.forEach((seed, i) => {
    // Determine skin color based on position
    let skinColor;
    if (i < 10) skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
    else if (i < 20) skinColor = MEDIUM_SKIN[i % MEDIUM_SKIN.length];
    else if (i < 30) skinColor = 'd4a574'; // Tan
    else skinColor = DARK_SKIN[i % DARK_SKIN.length];
    
    // Varied hair colors
    let hairColor;
    if (i < 10) hairColor = BLONDE_HAIR[i % BLONDE_HAIR.length];
    else if (i < 20) hairColor = BROWN_HAIR[i % BROWN_HAIR.length];
    else if (i < 30) hairColor = BLACK_HAIR[i % BLACK_HAIR.length];
    else hairColor = i % 2 === 0 ? BLACK_HAIR[0] : BROWN_HAIR[0];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinColor, 
        hairColor,
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- MORE PRETTY FEMININE (30) - Various pretty faces ---
  const superFeminineSeeds = [
    'pretty_girl_sarah', 'pretty_girl_emma', 'pretty_girl_olivia',
    'pretty_girl_ava', 'pretty_girl_sophia', 'pretty_girl_isabella',
    'pretty_girl_mia', 'pretty_girl_charlotte', 'pretty_girl_amelia',
    'pretty_girl_evelyn', 'pretty_girl_abigail', 'pretty_girl_emily',
    'pretty_girl_elizabeth', 'pretty_girl_sofia', 'pretty_girl_ella',
    'pretty_girl_madison', 'pretty_girl_scarlett', 'pretty_girl_victoria',
    'pretty_girl_aria', 'pretty_girl_grace', 'pretty_girl_chloe',
    'pretty_girl_camila', 'pretty_girl_penelope', 'pretty_girl_riley',
    'pretty_girl_layla', 'pretty_girl_zoey', 'pretty_girl_nora',
    'pretty_girl_lily', 'pretty_girl_eleanor', 'pretty_girl_hannah'
  ];
  
  superFeminineSeeds.forEach((seed, i) => {
    const hairArr = i < 10 ? BLONDE_HAIR : (i < 20 ? BROWN_HAIR : BLACK_HAIR);
    const skinArr = i < 20 ? LIGHT_SKIN : MEDIUM_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: true, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- PRETTY BLONDES (20) - reduced ---
  const prettyBlondeSeeds = [
    'blonde_smile_anna', 'blonde_cute_bella', 'blonde_sweet_claire', 
    'blonde_lovely_diana', 'blonde_pretty_emma', 'blonde_fair_fiona',
    'blonde_nice_grace', 'blonde_dear_hannah', 'blonde_kind_iris',
    'blonde_warm_julia', 'golden_smile_mia', 'golden_cute_nina', 
    'golden_sweet_olivia', 'golden_lovely_petra', 'golden_pretty_quinn', 
    'golden_fair_rose', 'sunny_smile_sara', 'sunny_cute_tina', 
    'sunny_sweet_uma', 'sunny_lovely_vera'
  ];
  
  prettyBlondeSeeds.forEach((seed, i) => {
    const hairColors = [...BLONDE_HAIR, ...BROWN_HAIR.slice(0, 2)];
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairColors[i % hairColors.length],
        { earrings: i % 3 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- PRETTY BRUNETTES (20) - reduced ---
  const prettyDarkSeeds = [
    'brunette_smile_ada', 'brunette_cute_bianca', 'brunette_sweet_carmen',
    'brunette_lovely_delia', 'brunette_pretty_elisa', 'brunette_fair_flora',
    'brunette_nice_gina', 'brunette_dear_helena', 'brunette_kind_ida',
    'brunette_warm_jasmine', 'raven_smile_maya', 'raven_cute_nadia', 
    'raven_sweet_ora', 'raven_lovely_pia', 'raven_pretty_queen', 
    'raven_fair_rita', 'dark_smile_sonia', 'dark_cute_tara', 
    'dark_sweet_ursula', 'dark_lovely_viola'
  ];
  
  prettyDarkSeeds.forEach((seed, i) => {
    const skinArr = i < 20 ? LIGHT_SKIN : MEDIUM_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 3 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- GLAM WOMEN (20) - Fashion hair colors ---
  const glamSeeds = [
    'glam_smile_pink', 'glam_cute_purple', 'glam_sweet_teal', 'glam_lovely_coral',
    'glam_pretty_rose', 'glam_fair_violet', 'glam_nice_aqua', 'glam_dear_magenta',
    'glam_kind_blue', 'glam_warm_red', 'glam_soft_gold', 'glam_gentle_silver',
    'diva_smile_bronze', 'diva_cute_copper', 'diva_sweet_pearl', 'diva_lovely_onyx',
    'queen_smile_ruby', 'queen_cute_emerald', 'queen_sweet_sapphire', 'queen_lovely_diamond'
  ];
  
  glamSeeds.forEach((seed, i) => {
    const skinArr = i < 12 ? LIGHT_SKIN : (i < 16 ? MEDIUM_SKIN : DARK_SKIN);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        FASHION_HAIR[i % FASHION_HAIR.length],
        { earrings: true, glasses: i % 5 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- WOMEN DARK SKIN (20) ---
  const womenDarkSeeds = [
    'beauty_smile_amara', 'queen_cute_binta', 'star_sweet_chiamaka', 'shine_lovely_dalia', 'grace_pretty_ebony',
    'light_fair_fatima', 'divine_nice_gia', 'moon_dear_halima', 'faith_kind_imani', 'flower_warm_jasmine',
    'joy_soft_keisha', 'night_gentle_lila', 'royal_smile_makeda', 'purpose_cute_nia', 'spirit_sweet_oni',
    'love_lovely_penda', 'crown_pretty_queen', 'wise_fair_rashida', 'honor_nice_sade', 'sweet_dear_tanika'
  ];
  
  womenDarkSeeds.forEach((seed, i) => {
    const hairArr = i < 15 ? BLACK_HAIR : BROWN_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, noBeard: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 2: ALL MEN (40 total)
  // ============================================

  // --- MEN LIGHT SKIN (25) ---
  const menLightSeeds = [
    'guy_alex', 'dude_ben', 'man_carl', 'male_dan', 'he_erik',
    'him_finn', 'mr_george', 'sir_hans', 'fellow_igor', 'chap_jake',
    'gent_karl', 'lad_leo', 'great_max', 'guy_nick', 'king_oscar',
    'man_paul', 'cool_quinn', 'viking_ragnar', 'nord_sven', 'thunder_thor',
    'wolf_ulf', 'winner_victor', 'will_walter', 'x_xavier', 'young_yuri'
  ];
  
  menLightSeeds.forEach((seed, i) => {
    const hairArr = i < 8 ? BLONDE_HAIR : (i < 18 ? BROWN_HAIR : BLACK_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairArr[i % hairArr.length],
        { glasses: i % 5 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- MEN DARK SKIN (15) ---
  const menDarkSeeds = [
    'king_abdul', 'blessed_bakari', 'gift_chioke', 'wealth_darius', 'god_emmanuel',
    'free_frank', 'spear_gerald', 'wise_hakeem', 'salvation_isaiah', 'handsome_jamal',
    'born_kwame', 'lion_leron', 'king_malik', 'champion_nelson', 'life_omar'
  ];
  
  menDarkSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        BLACK_HAIR[i % BLACK_HAIR.length],
        { glasses: i % 4 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 3: ELDERLY (20 total)
  // ============================================
  const elderlySeeds = [
    'wise_grandma_agatha', 'kind_grandpa_albert', 'sweet_nana_betty', 'gentle_papa_charles',
    'loving_granny_dorothy', 'strong_granddad_edward', 'caring_memaw_florence', 'funny_pops_george',
    'graceful_grandmother_helen', 'noble_grandfather_ivan', 'elder_josephine', 'senior_kenneth',
    'lady_lillian', 'gent_martin', 'woman_norma', 'man_oscar',
    'golden_pauline', 'silver_richard', 'wise_sylvia', 'kind_thomas'
  ];
  
  elderlySeeds.forEach((seed, i) => {
    const skinArr = i < 14 ? LIGHT_SKIN : DARK_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: i % 2 === 0, glasses: i % 2 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  return avatars;
};

// Pre-generate all avatars
const ALL_AVATARS = generateAvatars();

interface AvatarSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarUrl: string, avatarId: string) => void;
  currentAvatarId?: string;
}

export default function AvatarSelector({ 
  visible, 
  onClose, 
  onSelectAvatar,
  currentAvatarId 
}: AvatarSelectorProps) {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatarId || null);
  const [visibleCount, setVisibleCount] = useState(AVATARS_PER_PAGE);

  const visibleAvatars = ALL_AVATARS.slice(0, visibleCount);
  const hasMore = visibleCount < ALL_AVATARS.length;

  const handleSelectAvatar = (avatar: Avatar) => {
    setSelectedAvatar(avatar.id);
  };

  const handleLoadMore = () => {
    setVisibleCount(prev => Math.min(prev + AVATARS_PER_PAGE, ALL_AVATARS.length));
  };

  const handleSave = () => {
    if (selectedAvatar) {
      const avatar = ALL_AVATARS.find(a => a.id === selectedAvatar);
      if (avatar) {
        onSelectAvatar(avatar.url, avatar.id);
        onClose();
      }
    }
  };

  // Reset visible count when modal opens
  React.useEffect(() => {
    if (visible) {
      setVisibleCount(AVATARS_PER_PAGE);
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Velg avatar</Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={[styles.saveButton, !selectedAvatar && styles.saveButtonDisabled]}
            disabled={!selectedAvatar}
          >
            <Text style={styles.saveText}>Lagre</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar Grid */}
        <ScrollView 
          style={styles.avatarGrid}
          contentContainerStyle={styles.avatarGridContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gridContainer}>
            {visibleAvatars.map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedAvatar === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelectAvatar(avatar)}
              >
                <Image
                  source={{ uri: avatar.url }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
                {selectedAvatar === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={24} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Load More Button */}
          {hasMore && (
            <TouchableOpacity style={styles.loadMoreButton} onPress={handleLoadMore}>
              <Text style={styles.loadMoreText}>
                Vis flere ({ALL_AVATARS.length - visibleCount} igjen)
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.accent.primary} />
            </TouchableOpacity>
          )}

          {/* End message */}
          {!hasMore && (
            <Text style={styles.endMessage}>
              Alle {ALL_AVATARS.length} avatarer vist
            </Text>
          )}
        </ScrollView>

        {/* Preview */}
        {selectedAvatar && (
          <View style={styles.previewBar}>
            <Image
              source={{ uri: ALL_AVATARS.find(a => a.id === selectedAvatar)?.url }}
              style={styles.previewImage}
            />
            <Text style={styles.previewText}>Valgt avatar</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  closeButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
  avatarGrid: {
    flex: 1,
  },
  avatarGridContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  avatarItem: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: colors.background.card,
    ...shadows.sm,
  },
  avatarItemSelected: {
    borderColor: colors.accent.primary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  checkmark: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.background.card,
    borderRadius: 12,
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  loadMoreText: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium as any,
  },
  endMessage: {
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  previewBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    ...shadows.lg,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: spacing.md,
  },
  previewText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    fontWeight: typography.weights.medium as any,
  },
});
