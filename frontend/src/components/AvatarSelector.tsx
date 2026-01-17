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

// Using DiceBear Lorelei style WITH COLORS and more options
// Use lorelei-neutral for feminine avatars (no beard possible)
// Use lorelei for masculine avatars
const getAvatarUrl = (
  seed: string, 
  skinColor: string, 
  hairColor: string, 
  options: {
    earrings?: boolean;
    glasses?: boolean;
    freckles?: boolean;
    feminine?: boolean; // Use neutral style for feminine look
  } = {},
  backgroundColor: string = 'e8f4f8'
) => {
  // Use lorelei-neutral for feminine avatars (cleaner, no beard)
  const style = options.feminine ? 'lorelei-neutral' : 'lorelei';
  let url = `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
  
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

// Generate all avatars - Total 210 (optimized, no duplicates)
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // EXTRA PRETTY WOMEN (50) - Slim face, big eyes, smile, pretty hair
  // Seeds optimized for feminine, pretty results
  // ============================================
  const extraPrettySeeds = [
    // Smiling beauties with pretty hair (10)
    'smile_lily_pretty', 'happy_rose_cute', 'joy_daisy_sweet', 
    'glow_violet_lovely', 'shine_iris_beauty', 'spark_poppy_charm',
    'beam_jasmine_grace', 'bright_orchid_fair', 'sunny_tulip_dear',
    'warm_lotus_nice',
    // Elegant ladies (10)
    'lady_grace_smile', 'miss_hope_glow', 'dame_faith_shine',
    'madam_joy_beam', 'belle_love_bright', 'femme_light_warm',
    'donna_star_sweet', 'frau_moon_cute', 'senora_sun_pretty',
    'signorina_sky_lovely',
    // Cute feminine (10)
    'cutie_pie_smile', 'sweetie_heart_glow', 'honey_bee_shine',
    'sugar_plum_beam', 'candy_cane_bright', 'cookie_cream_warm',
    'cupcake_dream_sweet', 'muffin_cloud_cute', 'brownie_star_pretty',
    'truffle_moon_lovely',
    // Pretty princesses (10)
    'princess_smile_one', 'princess_glow_two', 'princess_shine_three',
    'princess_beam_four', 'princess_bright_five', 'princess_warm_six',
    'princess_sweet_seven', 'princess_cute_eight', 'princess_pretty_nine',
    'princess_lovely_ten',
    // Angel faces (10)
    'angel_face_smile', 'angel_eyes_glow', 'angel_hair_shine',
    'angel_lips_beam', 'angel_cheeks_bright', 'angel_skin_warm',
    'angel_look_sweet', 'angel_style_cute', 'angel_charm_pretty',
    'angel_grace_lovely'
  ];
  
  extraPrettySeeds.forEach((seed, i) => {
    // Mix of hair colors: blonde (50%), brown (25%), black (15%), red (10%)
    let hairArr;
    if (i < 25) hairArr = BLONDE_HAIR;
    else if (i < 38) hairArr = BROWN_HAIR;
    else if (i < 45) hairArr = BLACK_HAIR;
    else hairArr = RED_HAIR;
    
    // Mostly light/medium skin for feminine look
    let skinArr;
    if (i < 35) skinArr = LIGHT_SKIN;
    else if (i < 45) skinArr = MEDIUM_SKIN;
    else skinArr = DARK_SKIN;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, feminine: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // PRETTY WOMEN SET 1 (30) - Blonde & light brown hair, smiling
  // ============================================
  const prettyBlondeSeeds = [
    'blonde_smile_anna', 'blonde_cute_bella', 'blonde_sweet_claire', 
    'blonde_lovely_diana', 'blonde_pretty_emma', 'blonde_fair_fiona',
    'blonde_nice_grace', 'blonde_dear_hannah', 'blonde_kind_iris',
    'blonde_warm_julia', 'blonde_soft_kate', 'blonde_gentle_luna',
    'golden_smile_mia', 'golden_cute_nina', 'golden_sweet_olivia',
    'golden_lovely_petra', 'golden_pretty_quinn', 'golden_fair_rose',
    'sunny_smile_sara', 'sunny_cute_tina', 'sunny_sweet_uma',
    'sunny_lovely_vera', 'sunny_pretty_wendy', 'sunny_fair_xena',
    'honey_smile_yara', 'honey_cute_zoe', 'honey_sweet_amy',
    'honey_lovely_beth', 'honey_pretty_cora', 'honey_fair_dana'
  ];
  
  prettyBlondeSeeds.forEach((seed, i) => {
    const hairColors = [...BLONDE_HAIR, ...BROWN_HAIR.slice(0, 2)];
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairColors[i % hairColors.length],
        { earrings: i % 3 === 0, feminine: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // PRETTY WOMEN SET 2 (30) - Dark hair, elegant, smiling
  // ============================================
  const prettyDarkSeeds = [
    'brunette_smile_ada', 'brunette_cute_bianca', 'brunette_sweet_carmen',
    'brunette_lovely_delia', 'brunette_pretty_elisa', 'brunette_fair_flora',
    'brunette_nice_gina', 'brunette_dear_helena', 'brunette_kind_ida',
    'brunette_warm_jasmine', 'brunette_soft_kira', 'brunette_gentle_lana',
    'raven_smile_maya', 'raven_cute_nadia', 'raven_sweet_ora',
    'raven_lovely_pia', 'raven_pretty_queen', 'raven_fair_rita',
    'dark_smile_sonia', 'dark_cute_tara', 'dark_sweet_ursula',
    'dark_lovely_viola', 'dark_pretty_willa', 'dark_fair_xyla',
    'ebony_smile_yolanda', 'ebony_cute_zelda', 'ebony_sweet_abby',
    'ebony_lovely_brooke', 'ebony_pretty_cleo', 'ebony_fair_daphne'
  ];
  
  prettyDarkSeeds.forEach((seed, i) => {
    const skinArr = i < 20 ? LIGHT_SKIN : MEDIUM_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 3 === 0, feminine: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // GLAM WOMEN (20) - Fashion colors, pretty faces, no beard
  // ============================================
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
        { earrings: true, glasses: i % 5 === 0, feminine: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // WOMEN - DARK SKIN (20) - Beautiful, feminine, smiling
  // ============================================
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
        { earrings: i % 2 === 0, glasses: i % 6 === 0, feminine: true },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // MEN - LIGHT SKIN (25)
  // ============================================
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

  // ============================================
  // MEN - DARK SKIN (15)
  // ============================================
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
  // ELDERLY (20) - Gray hair, wisdom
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
