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
// Closed mouth smile options: happy01-happy08 are closed smiles
// Head variants: variant01 and variant02 tend to be slimmer
const getAvatarUrl = (
  seed: string, 
  skinColor: string, 
  hairColor: string, 
  options: {
    earrings?: boolean;
    glasses?: boolean;
    freckles?: boolean;
    noBeard?: boolean;
    closedSmile?: boolean;
    slimFace?: boolean;
  } = {},
  backgroundColor: string = 'e8f4f8'
) => {
  let url = `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
  
  // Use slimmer head variants
  if (options.slimFace) {
    url += '&head=variant01,variant02';
  }
  
  // Add closed mouth smile for all avatars
  if (options.closedSmile) {
    url += '&mouth=happy01,happy02,happy03,happy04,happy05,happy06,happy07,happy08';
  }
  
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

// Generate all avatars - Organized by hair type
const generateAvatars = () => {
  const categories: { [key: string]: Avatar[] } = {
    blondt: [],
    brunt: [],
    svart: [],
    gratt: [],
    ingen: [],
  };
  
  let idCounter = 1;

  // ============================================
  // BLONDT HÅR (100 avatarer)
  // ============================================
  for (let i = 1; i <= 100; i++) {
    const skinColor = i % 3 === 0 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length];
    categories.blondt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `blonde_person_${i}`,
        skinColor,
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 2 === 0, noBeard: i % 4 !== 0, closedSmile: true, slimFace: i % 2 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // BRUNT HÅR (100 avatarer)
  // ============================================
  for (let i = 1; i <= 100; i++) {
    const skinColor = i % 4 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 4 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]);
    categories.brunt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `brown_hair_person_${i}`,
        skinColor,
        BROWN_HAIR[i % BROWN_HAIR.length],
        { earrings: i % 2 === 0, noBeard: i % 4 !== 0, closedSmile: true, slimFace: i % 2 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SVART HÅR (100 avatarer)
  // ============================================
  for (let i = 1; i <= 100; i++) {
    const skinColor = i % 3 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]);
    categories.svart.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `black_hair_person_${i}`,
        skinColor,
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 2 === 0, noBeard: i % 4 !== 0, closedSmile: true, slimFace: i % 2 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // GRÅTT HÅR (60 avatarer)
  // ============================================
  for (let i = 1; i <= 60; i++) {
    const skinColor = i % 3 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]);
    categories.gratt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `gray_hair_person_${i}`,
        skinColor,
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: i % 2 === 0, noBeard: i % 3 !== 0, closedSmile: true, slimFace: i % 2 === 0, glasses: i % 4 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // INGEN HÅR / SKALLET (60 avatarer)
  // ============================================
  for (let i = 1; i <= 60; i++) {
    const skinColor = i % 4 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 4 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : 
                      (i % 4 === 2 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]));
    categories.ingen.push({
      id: `avatar_${idCounter++}`,
      url: `https://api.dicebear.com/9.x/lorelei/svg?seed=bald_person_${i}&size=80&backgroundColor=${BACKGROUND_COLOR}&skinColor=${skinColor}&hairColor=${skinColor}&beardProbability=${i % 3 === 0 ? 100 : 0}&earringsProbability=${i % 2 === 0 ? 100 : 0}&mouth=happy01,happy02,happy03,happy04,happy05&head=variant01,variant02&hair=variant01&hairProbability=0`,
    });
  }

  return categories;
};

// Pre-generate all avatars by category
const AVATAR_CATEGORIES_DATA = generateAvatars();

// Category definitions
const CATEGORIES = [
  { key: 'blondt', name: 'Blondt', icon: '👱' },
  { key: 'brunt', name: 'Brunt', icon: '👩' },
  { key: 'svart', name: 'Svart', icon: '👩‍🦱' },
  { key: 'gratt', name: 'Grått', icon: '🦳' },
  { key: 'ingen', name: 'Ingen hår', icon: '👨‍🦲' },
];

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
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['blondt']));

  const toggleCategory = (categoryKey: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryKey)) {
        newSet.delete(categoryKey);
      } else {
        newSet.add(categoryKey);
      }
      return newSet;
    });
  };

  const handleSelectAvatar = (avatar: Avatar) => {
    setSelectedAvatar(avatar.id);
  };

  const handleSave = () => {
    if (selectedAvatar) {
      // Find avatar in all categories
      for (const key of Object.keys(AVATAR_CATEGORIES_DATA)) {
        const avatar = AVATAR_CATEGORIES_DATA[key].find(a => a.id === selectedAvatar);
        if (avatar) {
          onSelectAvatar(avatar.url, avatar.id);
          onClose();
          return;
        }
      }
    }
  };

  const getSelectedAvatarUrl = () => {
    if (!selectedAvatar) return null;
    for (const key of Object.keys(AVATAR_CATEGORIES_DATA)) {
      const avatar = AVATAR_CATEGORIES_DATA[key].find(a => a.id === selectedAvatar);
      if (avatar) return avatar.url;
    }
    return null;
  };

  // Reset when modal opens
  React.useEffect(() => {
    if (visible) {
      setExpandedCategories(new Set(['blondt']));
    }
  }, [visible]);

  const totalAvatars = Object.values(AVATAR_CATEGORIES_DATA).reduce((sum, arr) => sum + arr.length, 0);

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

        {/* Avatar Categories */}
        <ScrollView 
          style={styles.avatarGrid}
          contentContainerStyle={styles.avatarGridContent}
          showsVerticalScrollIndicator={false}
        >
          {CATEGORIES.map((category) => {
            const isExpanded = expandedCategories.has(category.key);
            const categoryAvatars = AVATAR_CATEGORIES_DATA[category.key] || [];
            
            return (
              <View key={category.key} style={styles.categorySection}>
                {/* Category Header */}
                <TouchableOpacity 
                  style={styles.categoryHeader}
                  onPress={() => toggleCategory(category.key)}
                >
                  <View style={styles.categoryTitleContainer}>
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text style={styles.categoryTitle}>{category.name}</Text>
                    <Text style={styles.categoryCount}>({categoryAvatars.length})</Text>
                  </View>
                  <Ionicons 
                    name={isExpanded ? "chevron-up" : "chevron-down"} 
                    size={24} 
                    color={colors.text.secondary} 
                  />
                </TouchableOpacity>

                {/* Category Avatars */}
                {isExpanded && (
                  <View style={styles.gridContainer}>
                    {categoryAvatars.map((avatar) => (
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
                )}
              </View>
            );
          })}

          {/* Total count */}
          <Text style={styles.endMessage}>
            Totalt {totalAvatars} avatarer
          </Text>
        </ScrollView>

        {/* Preview */}
        {selectedAvatar && (
          <View style={styles.previewBar}>
            <Image
              source={{ uri: getSelectedAvatarUrl() }}
              style={styles.previewImage}
            />
            <Text style={styles.previewText}>Valgt avatar</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

  // ============================================
  // SECTION 2: CURATED BLONDE WOMEN (20) - Best unique blondes
  // ============================================
  const curatedBlondeSeeds = [
    'blonde_waves_aurora', 'golden_curls_bella', 'sunny_flow_clara',
    'honey_cascade_diana', 'platinum_silk_elena', 'champagne_dream_fiona',
    'butter_cream_grace', 'wheat_field_hannah', 'sand_dune_iris',
    'lemon_drop_julia', 'vanilla_swirl_kate', 'cream_puff_luna',
    'blonde_mermaid_mia', 'golden_fairy_nina', 'sunny_angel_olivia',
    'honey_princess_petra', 'light_goddess_quinn', 'pale_beauty_rose',
    'fair_maiden_sara', 'bright_star_tina'
  ];
  
  curatedBlondeSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 3: CURATED BRUNETTE WOMEN (20) - Best unique brunettes
  // ============================================
  const curatedBrunetteSeeds = [
    'brunette_waves_ada', 'chestnut_curls_bianca', 'chocolate_flow_carmen',
    'coffee_cascade_diana', 'mocha_silk_elena', 'espresso_dream_flora',
    'walnut_cream_gina', 'hazel_field_helena', 'amber_dune_ida',
    'caramel_drop_jasmine', 'toffee_swirl_kira', 'cocoa_puff_lana',
    'brunette_mermaid_maya', 'brown_fairy_nadia', 'dark_angel_ora',
    'raven_princess_pia', 'ebony_goddess_quinn', 'midnight_beauty_rita',
    'obsidian_maiden_sonia', 'jet_star_tara'
  ];
  
  curatedBrunetteSeeds.forEach((seed, i) => {
    const skinArr = i < 10 ? LIGHT_SKIN : (i < 15 ? MEDIUM_SKIN : DARK_SKIN);
    const hairArr = i < 12 ? BROWN_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 4: WOMEN WITH FLOWERS (10) - Special flower avatars
  // ============================================
  const flowerSeeds = [
    'flower_crown_rose_queen', 'flower_wreath_daisy_belle', 'flower_garland_lily_fairy',
    'bloom_tiara_tulip_star', 'petal_crown_orchid_grace',
    'dark_flower_crown_jasmine', 'ebony_bloom_lotus_queen', 'midnight_petal_iris_belle',
    'cocoa_garland_dahlia_star', 'raven_wreath_peony_grace'
  ];
  
  flowerSeeds.forEach((seed, i) => {
    const skinArr = i < 5 ? LIGHT_SKIN : DARK_SKIN;
    const hairArr = i < 5 ? BLONDE_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: true, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 5: MEN (20) - Curated masculine avatars
  // ============================================
  const masculineMenSeeds = [
    // Blonde/light hair men
    'viking_warrior_thor', 'nordic_king_ragnar', 'golden_knight_erik',
    'sun_prince_sven', 'fair_lord_olaf',
    // Brown hair men
    'rugged_hunter_james', 'noble_duke_william', 'brave_knight_michael',
    'wise_king_david', 'strong_lord_robert',
    // Dark hair/skin men
    'ebony_king_malik', 'midnight_prince_jamal', 'dark_warrior_hassan',
    'obsidian_lord_kwame', 'raven_duke_omar',
    // Mixed
    'brave_hero_marcus', 'noble_warrior_leon', 'wise_prince_alexander',
    'strong_king_sebastian', 'mighty_lord_maximus'
  ];
  
  masculineMenSeeds.forEach((seed, i) => {
    const skinArr = i < 10 ? LIGHT_SKIN : DARK_SKIN;
    let hairArr;
    if (i < 5) hairArr = BLONDE_HAIR;
    else if (i < 10) hairArr = BROWN_HAIR;
    else hairArr = BLACK_HAIR;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { glasses: i % 5 === 0, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 6: ELDERLY (10) - Curated elderly avatars
  // ============================================
  const elderlySeeds = [
    'wise_grandmother_agatha', 'kind_grandfather_albert', 'sweet_nana_betty', 
    'loving_granny_dorothy', 'gentle_memaw_florence',
    'noble_grandpa_george', 'graceful_elder_helen', 'warm_senior_ivan',
    'silver_lady_josephine', 'golden_gent_kenneth'
  ];
  
  elderlySeeds.forEach((seed, i) => {
    const skinArr = i < 7 ? LIGHT_SKIN : DARK_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: i % 2 === 0, glasses: i % 2 === 0, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 7: EXTRA LORELEI WOMEN (50) - More unique feminine avatars
  // ============================================
  const extraLoreleiSeeds = [
    // Glamorous & sophisticated
    'glamour_queen_victoria', 'sophisticated_lady_charlotte', 'elegant_duchess_elizabeth',
    'chic_baroness_catherine', 'refined_countess_margaret', 'graceful_princess_amelia',
    'stylish_empress_sophia', 'poised_regent_alexandra', 'regal_dame_isabella',
    'polished_lady_anastasia',
    // Natural & earthy
    'forest_nymph_willow', 'garden_spirit_ivy', 'meadow_fairy_clover',
    'ocean_muse_coral', 'mountain_sprite_aspen', 'river_goddess_brook',
    'prairie_belle_sage', 'woodland_queen_fern', 'valley_princess_meadow',
    'sunset_maiden_amber',
    // Modern & trendy
    'urban_chic_skylar', 'city_girl_madison', 'metro_maven_brooklyn',
    'downtown_diva_savannah', 'uptown_belle_kennedy', 'cosmopolitan_chloe',
    'trendsetter_taylor', 'influencer_quinn', 'fashionista_harper',
    'style_icon_avery',
    // Sweet & cute
    'sugar_plum_candy', 'honey_bee_sweet', 'cherry_blossom_cute',
    'peach_dream_adorable', 'vanilla_cream_lovely', 'strawberry_kiss_darling',
    'caramel_swirl_precious', 'cotton_candy_angel', 'cupcake_princess_tiny',
    'buttercup_fairy_charm',
    // Bold & confident
    'fierce_queen_raven', 'bold_empress_phoenix', 'strong_warrior_athena',
    'brave_heroine_diana', 'powerful_goddess_hera', 'mighty_queen_freya',
    'fearless_princess_xena', 'confident_ruler_cleopatra', 'dynamic_leader_boudicca',
    'unstoppable_force_artemis'
  ];
  
  extraLoreleiSeeds.forEach((seed, i) => {
    let skinColor, hairColor;
    
    // Vary skin and hair based on category
    if (i < 10) {
      // Glamorous - light skin, varied hair
      skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
      hairColor = i % 2 === 0 ? BLONDE_HAIR[i % BLONDE_HAIR.length] : BROWN_HAIR[i % BROWN_HAIR.length];
    } else if (i < 20) {
      // Natural - medium skin, earth tones
      skinColor = i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length];
      hairColor = i % 3 === 0 ? BLONDE_HAIR[i % BLONDE_HAIR.length] : (i % 3 === 1 ? BROWN_HAIR[i % BROWN_HAIR.length] : RED_HAIR[i % RED_HAIR.length]);
    } else if (i < 30) {
      // Modern - varied skin, fashion hair
      skinColor = i % 3 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : DARK_SKIN[i % DARK_SKIN.length]);
      hairColor = i % 2 === 0 ? FASHION_HAIR[i % FASHION_HAIR.length] : BROWN_HAIR[i % BROWN_HAIR.length];
    } else if (i < 40) {
      // Sweet & cute - light/medium skin, soft colors
      skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
      hairColor = i % 3 === 0 ? BLONDE_HAIR[i % BLONDE_HAIR.length] : (i % 3 === 1 ? RED_HAIR[i % RED_HAIR.length] : FASHION_HAIR[i % FASHION_HAIR.length]);
    } else {
      // Bold & confident - varied skin, dark/bold hair
      skinColor = i % 2 === 0 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : DARK_SKIN[i % DARK_SKIN.length];
      hairColor = i % 2 === 0 ? BLACK_HAIR[i % BLACK_HAIR.length] : BROWN_HAIR[i % BROWN_HAIR.length];
    }
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinColor, 
        hairColor,
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true, freckles: i % 7 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 8: BLONDE KVINNER (50)
  // ============================================
  for (let i = 1; i <= 50; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `blonde_lady_${i}`,
        LIGHT_SKIN[i % LIGHT_SKIN.length],
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true, freckles: i % 10 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 9: BRUNETTE/BRUNT HÅR KVINNER (50)
  // ============================================
  for (let i = 1; i <= 50; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `brunette_queen_${i}`,
        i % 3 === 0 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length],
        BROWN_HAIR[i % BROWN_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 10: RØDT HÅR KVINNER (40)
  // ============================================
  for (let i = 1; i <= 40; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `redhead_beauty_${i}`,
        LIGHT_SKIN[i % LIGHT_SKIN.length],
        RED_HAIR[i % RED_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true, freckles: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 11: SVART HÅR KVINNER (50)
  // ============================================
  for (let i = 1; i <= 50; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `dark_hair_beauty_${i}`,
        i % 3 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : DARK_SKIN[i % DARK_SKIN.length]),
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 12: GRÅTT HÅR (40)
  // ============================================
  for (let i = 1; i <= 40; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `silver_elegant_${i}`,
        i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length],
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true, glasses: i % 4 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 13: FASHION/FARGERIKT HÅR (50)
  // ============================================
  for (let i = 1; i <= 50; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `fashion_color_${i}`,
        LIGHT_SKIN[i % LIGHT_SKIN.length],
        FASHION_HAIR[i % FASHION_HAIR.length],
        { earrings: true, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 14: SKALLET / BALD (40)
  // ============================================
  const BALD_COLOR = 'transparent';
  for (let i = 1; i <= 40; i++) {
    const skinColor = i % 4 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 4 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : 
                      (i % 4 === 2 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]));
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: `https://api.dicebear.com/9.x/lorelei/svg?seed=bald_person_${i}&size=80&backgroundColor=${BACKGROUND_COLOR}&skinColor=${skinColor}&hairColor=${skinColor}&beardProbability=0&earringsProbability=${i % 2 === 0 ? 100 : 0}&mouth=happy01,happy02,happy03,happy04,happy05&head=variant01,variant02&hairProbability=0`,
    });
  }

  // ============================================
  // SECTION 15: MØRK HUD - ALLE HÅRFARGER (50)
  // ============================================
  for (let i = 1; i <= 50; i++) {
    let hairColor;
    if (i <= 20) hairColor = BLACK_HAIR[i % BLACK_HAIR.length];
    else if (i <= 30) hairColor = BROWN_HAIR[i % BROWN_HAIR.length];
    else if (i <= 40) hairColor = GRAY_HAIR[i % GRAY_HAIR.length];
    else hairColor = FASHION_HAIR[i % FASHION_HAIR.length];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `melanin_goddess_${i}`,
        DARK_SKIN[i % DARK_SKIN.length],
        hairColor,
        { earrings: i % 2 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 16: MENN - BLONDE (25)
  // ============================================
  for (let i = 1; i <= 25; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `blonde_gentleman_${i}`,
        i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length],
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: false, noBeard: i % 3 === 0, closedSmile: true, slimFace: false },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 17: MENN - BRUNT HÅR (25)
  // ============================================
  for (let i = 1; i <= 25; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `brown_hair_man_${i}`,
        i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length],
        BROWN_HAIR[i % BROWN_HAIR.length],
        { earrings: false, noBeard: i % 3 === 0, closedSmile: true, slimFace: false },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 18: MENN - SVART HÅR (25)
  // ============================================
  for (let i = 1; i <= 25; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `dark_hair_man_${i}`,
        i % 3 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : DARK_SKIN[i % DARK_SKIN.length]),
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: false, noBeard: i % 3 === 0, closedSmile: true, slimFace: false },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 19: MENN - GRÅTT HÅR (20)
  // ============================================
  for (let i = 1; i <= 20; i++) {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `silver_fox_${i}`,
        i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length],
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: false, noBeard: i % 4 === 0, closedSmile: true, slimFace: false, glasses: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // ============================================
  // SECTION 20: MENN - SKALLET (25)
  // ============================================
  for (let i = 1; i <= 25; i++) {
    const skinColor = i % 3 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : 
                      (i % 3 === 1 ? MEDIUM_SKIN[i % MEDIUM_SKIN.length] : LIGHT_SKIN[i % LIGHT_SKIN.length]);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: `https://api.dicebear.com/9.x/lorelei/svg?seed=bald_man_${i}&size=80&backgroundColor=${BACKGROUND_COLOR}&skinColor=${skinColor}&hairColor=${skinColor}&beardProbability=${i % 2 === 0 ? 100 : 0}&earringsProbability=0&mouth=happy01,happy02,happy03,happy04,happy05&head=variant01,variant02&hairProbability=0`,
    });
  }

  return avatars;
};

// Pre-generate all avatars
const ALL_AVATARS = generateAvatars();

// Define categories with ranges
interface AvatarCategory {
  name: string;
  icon: string;
  startIndex: number;
  endIndex: number;
}

// Calculate category ranges based on generation order
const AVATAR_CATEGORIES: AvatarCategory[] = [
  { name: 'Spesielle', icon: '⭐', startIndex: 0, endIndex: 49 },
  { name: 'Kvinner - Diverse', icon: '👩', startIndex: 50, endIndex: 159 },
  { name: 'Eldre', icon: '🧓', startIndex: 160, endIndex: 174 },
  { name: 'Glamorøse', icon: '✨', startIndex: 175, endIndex: 224 },
  { name: 'Blonde Kvinner', icon: '👱‍♀️', startIndex: 225, endIndex: 274 },
  { name: 'Brunette Kvinner', icon: '👩', startIndex: 275, endIndex: 324 },
  { name: 'Rødt Hår', icon: '👩‍🦰', startIndex: 325, endIndex: 364 },
  { name: 'Svart Hår Kvinner', icon: '👩‍🦱', startIndex: 365, endIndex: 414 },
  { name: 'Grått Hår Kvinner', icon: '🦳', startIndex: 415, endIndex: 454 },
  { name: 'Fargerikt Hår', icon: '💜', startIndex: 455, endIndex: 504 },
  { name: 'Skallet Kvinner', icon: '👩‍🦲', startIndex: 505, endIndex: 544 },
  { name: 'Mørk Hud Kvinner', icon: '🌍', startIndex: 545, endIndex: 594 },
  { name: 'Blonde Menn', icon: '👱', startIndex: 595, endIndex: 619 },
  { name: 'Brunt Hår Menn', icon: '👨', startIndex: 620, endIndex: 644 },
  { name: 'Svart Hår Menn', icon: '👨‍🦱', startIndex: 645, endIndex: 669 },
  { name: 'Grått Hår Menn', icon: '🧔‍♂️', startIndex: 670, endIndex: 689 },
  { name: 'Skallet Menn', icon: '👨‍🦲', startIndex: 690, endIndex: 714 },
];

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
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Blonde Kvinner']));

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

  const handleSelectAvatar = (avatar: Avatar) => {
    setSelectedAvatar(avatar.id);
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

  // Reset when modal opens
  React.useEffect(() => {
    if (visible) {
      setExpandedCategories(new Set(['Blonde Kvinner']));
    }
  }, [visible]);

  const getAvatarsForCategory = (category: AvatarCategory) => {
    return ALL_AVATARS.slice(category.startIndex, Math.min(category.endIndex + 1, ALL_AVATARS.length));
  };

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

        {/* Avatar Categories */}
        <ScrollView 
          style={styles.avatarGrid}
          contentContainerStyle={styles.avatarGridContent}
          showsVerticalScrollIndicator={false}
        >
          {AVATAR_CATEGORIES.map((category) => {
            const isExpanded = expandedCategories.has(category.name);
            const categoryAvatars = getAvatarsForCategory(category);
            
            return (
              <View key={category.name} style={styles.categorySection}>
                {/* Category Header */}
                <TouchableOpacity 
                  style={styles.categoryHeader}
                  onPress={() => toggleCategory(category.name)}
                >
                  <View style={styles.categoryTitleContainer}>
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text style={styles.categoryTitle}>{category.name}</Text>
                    <Text style={styles.categoryCount}>({categoryAvatars.length})</Text>
                  </View>
                  <Ionicons 
                    name={isExpanded ? "chevron-up" : "chevron-down"} 
                    size={24} 
                    color={colors.text.secondary} 
                  />
                </TouchableOpacity>

                {/* Category Avatars */}
                {isExpanded && (
                  <View style={styles.gridContainer}>
                    {categoryAvatars.map((avatar) => (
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
                )}
              </View>
            );
          })}

          {/* Total count */}
          <Text style={styles.endMessage}>
            Totalt {ALL_AVATARS.length} avatarer
          </Text>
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
    paddingVertical: spacing.md,
  },
  categorySection: {
    marginBottom: spacing.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  categoryTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  categoryCount: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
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
