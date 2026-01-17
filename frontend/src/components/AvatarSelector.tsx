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

// Generate all avatars - BLONDE WOMEN first, then BRUNETTES, then MEN, then ELDERLY
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // SECTION 1: ELEGANT MODEL FACES (20) - Sharp jaw, big eyes, long wavy hair
  // ============================================
  const elegantModelSeeds = [
    // Light skin - sharp elegant features
    'model_sharp_jaw_wavy_one', 'elegant_big_eyes_waves_two', 'sharp_face_long_hair_three',
    'model_wavy_blonde_four', 'elegant_waves_light_five',
    // Medium skin - sharp elegant features  
    'model_sharp_tan_wavy_one', 'elegant_big_eyes_tan_two', 'sharp_face_medium_three',
    'model_wavy_olive_four', 'elegant_waves_golden_five',
    // Tan/olive skin - sharp elegant features
    'model_sharp_olive_wavy_one', 'elegant_big_eyes_olive_two', 'sharp_face_bronze_three',
    'model_wavy_caramel_four', 'elegant_waves_honey_five',
    // Dark skin - sharp elegant features
    'model_sharp_dark_wavy_one', 'elegant_big_eyes_dark_two', 'sharp_face_ebony_three',
    'model_wavy_cocoa_four', 'elegant_waves_mahogany_five'
  ];
  
  elegantModelSeeds.forEach((seed, i) => {
    let skinColor;
    if (i < 5) skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
    else if (i < 10) skinColor = MEDIUM_SKIN[i % MEDIUM_SKIN.length];
    else if (i < 15) skinColor = 'd4a574'; // Tan/olive
    else skinColor = DARK_SKIN[i % DARK_SKIN.length];
    
    // Mix of blonde and dark wavy hair
    let hairColor;
    if (i < 7) hairColor = BLONDE_HAIR[i % BLONDE_HAIR.length];
    else if (i < 14) hairColor = BROWN_HAIR[i % BROWN_HAIR.length];
    else hairColor = BLACK_HAIR[i % BLACK_HAIR.length];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinColor, 
        hairColor,
        { earrings: true, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 2: BLONDE WOMEN (30 total) - Reduced, focus on longer hair
  // ============================================

  // --- UNIQUE BLONDE WOMEN (30) - removed short hair ones ---
  const uniqueBlondeSeeds = [
    // Long hair blondes
    'blonde_bella_waves', 'blonde_claire_curls', 'blonde_emma_ponytail', 
    'blonde_fiona_braid', 'golden_lady_hannah', 'sunny_woman_iris',
    // Harper variations with long hair
    'harper_longhair_one', 'harper_wavy_two', 'harper_curly_three',
    'harper_flow_six', 'harper_long_seven', 'harper_waves_eight',
    // More long hair blondes
    'sweet_blonde_olivia', 'lovely_blonde_ava', 'pretty_blonde_sophia', 
    'nice_blonde_isabella', 'dear_blonde_mia', 'kind_blonde_charlotte', 
    'warm_blonde_amelia', 'soft_blonde_evelyn', 'gentle_blonde_harper',
    // Wavy and curly blondes
    'wavy_blonde_one', 'wavy_blonde_two', 'curly_blonde_three',
    'flowing_blonde_four', 'long_blonde_five', 'cascade_blonde_six',
    'mermaid_blonde_seven', 'princess_blonde_eight', 'fairy_blonde_nine',
    'angel_blonde_ten'
  ];
  
  uniqueBlondeSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 3 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // --- LIGHT SKIN WITH LIGHT WAVY HAIR (2) ---
  const lightWavySeeds = ['light_wavy_hair_beauty_one', 'light_wavy_hair_beauty_two'];
  
  lightWavySeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[0], 
        BLONDE_HAIR[0],
        { earrings: true, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 2: BRUNETTE/DARK HAIR WOMEN (58 total) - Expanded
  // ============================================

  // --- UNIQUE BRUNETTE WOMEN (58) - Added 20 more ---
  const uniqueBrunetteSeeds = [
    // Pretty unique brunettes with long hair
    'brunette_bella_waves', 'brunette_claire_curls', 'brunette_emma_ponytail',
    'brunette_fiona_braid', 'brunette_grace_long', 'brunette_hannah_flow',
    'raven_iris_waves', 'raven_julia_curls', 'dark_kate_long',
    'dark_luna_flow', 'ebony_maya_wavy', 'ebony_nadia_curly',
    // Harper brunette variations
    'harper_brown_long', 'harper_dark_waves', 'harper_raven_curls',
    'harper_ebony_flow', 'harper_chestnut_long', 'harper_cocoa_waves',
    // More brunettes with different long styles  
    'sweet_brunette_olivia', 'lovely_brunette_ava', 'pretty_brunette_sophia', 
    'nice_brunette_isabella', 'dear_brunette_mia', 'kind_brunette_charlotte', 
    'warm_brunette_amelia', 'soft_brunette_evelyn', 'gentle_brunette_harper',
    'fair_brunette_aria', 'bright_brunette_chloe', 'dark_brunette_diana',
    // Dark skin beauties
    'beauty_amara_long', 'queen_binta_waves', 'star_chiamaka_curls',
    'grace_ebony_flow', 'divine_fatima_long', 'royal_halima_waves',
    'joy_imani_curls', 'love_jasmine_flow',
    // NEW: 20 more dark hair women
    'dark_hair_woman_one', 'dark_hair_woman_two', 'dark_hair_woman_three',
    'dark_hair_woman_four', 'dark_hair_woman_five', 'dark_hair_woman_six',
    'dark_hair_woman_seven', 'dark_hair_woman_eight', 'dark_hair_woman_nine',
    'dark_hair_woman_ten', 'raven_beauty_one', 'raven_beauty_two',
    'raven_beauty_three', 'raven_beauty_four', 'raven_beauty_five',
    'midnight_hair_one', 'midnight_hair_two', 'midnight_hair_three',
    'midnight_hair_four', 'midnight_hair_five'
  ];
  
  uniqueBrunetteSeeds.forEach((seed, i) => {
    const skinArr = i < 20 ? LIGHT_SKIN : (i < 32 ? MEDIUM_SKIN : DARK_SKIN);
    const hairArr = i < 20 ? BROWN_HAIR : BLACK_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 3 === 0, noBeard: true, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 3: FEMININE WITH FLOWERS (10) - Extra pretty with flowers
  // ============================================
  const feminineFlowerSeeds = [
    // Blonde with flowers
    'flower_girl_blonde_rose', 'flower_lady_golden_daisy', 'flower_woman_sunny_lily',
    'flower_miss_honey_tulip', 'flower_belle_light_orchid',
    // Dark hair with flowers
    'flower_girl_dark_rose', 'flower_lady_raven_daisy', 'flower_woman_ebony_lily',
    'flower_miss_brunette_tulip', 'flower_belle_black_orchid'
  ];
  
  feminineFlowerSeeds.forEach((seed, i) => {
    const skinArr = i < 5 ? LIGHT_SKIN : (i < 8 ? MEDIUM_SKIN : DARK_SKIN);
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
  // SECTION 4: MEN - ALL TOGETHER (30) - More masculine seeds
  // ============================================
  
  // --- MASCULINE MEN (30) - Strong, rugged seeds ---
  const masculineMenSeeds = [
    // Blonde/light hair men - masculine
    'strong_viking_thor', 'warrior_ragnar_bold', 'nordic_sven_fierce',
    'brave_erik_strong', 'mighty_olaf_power', 'hunter_bjorn_wild',
    'captain_alex_stern', 'chief_karl_proud',
    // Brown hair men - masculine
    'rugged_james_tough', 'bold_michael_strong', 'stern_david_firm',
    'brave_robert_hard', 'tough_william_grit', 'strong_john_power',
    'chief_daniel_proud', 'warrior_mark_fierce',
    // Dark hair/skin men - masculine
    'king_malik_power', 'warrior_jamal_strong', 'chief_abdul_proud',
    'brave_omar_fierce', 'mighty_hassan_bold', 'hunter_ahmed_wild',
    'strong_kwame_tough', 'bold_kofi_stern', 'fierce_amara_chief',
    'proud_bakari_king', 'stern_darius_lord', 'tough_emmanuel_guard',
    'rugged_marcus_rock', 'brave_tyrone_lion'
  ];
  
  masculineMenSeeds.forEach((seed, i) => {
    const skinArr = i < 8 ? LIGHT_SKIN : (i < 16 ? LIGHT_SKIN : DARK_SKIN);
    let hairArr;
    if (i < 8) hairArr = BLONDE_HAIR;
    else if (i < 16) hairArr = BROWN_HAIR;
    else hairArr = BLACK_HAIR;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { glasses: i % 6 === 0, closedSmile: true, slimFace: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // SECTION 5: ELDERLY (15 total)
  // ============================================
  const uniqueElderlySeeds = [
    'wise_grandma_agatha', 'kind_grandpa_albert', 'sweet_nana_betty', 
    'loving_granny_dorothy', 'caring_memaw_florence', 'funny_pops_george',
    'graceful_grandmother_helen', 'noble_grandfather_ivan', 'elder_josephine', 
    'lady_lillian', 'gent_martin', 'golden_pauline', 
    'silver_richard', 'wise_sylvia', 'kind_thomas'
  ];
  
  uniqueElderlySeeds.forEach((seed, i) => {
    const skinArr = i < 10 ? LIGHT_SKIN : DARK_SKIN;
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
