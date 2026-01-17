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
const getAvatarUrl = (
  seed: string, 
  skinColor: string, 
  hairColor: string, 
  options: {
    earrings?: boolean;
    glasses?: boolean;
    freckles?: boolean;
  } = {},
  backgroundColor: string = 'e8f4f8'
) => {
  let url = `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
  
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

// Generate all avatars - Total 180 (optimized, no duplicates)
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // PRETTY WOMEN SET 1 (30) - Blonde & light brown hair
  // ============================================
  const prettyBlondeSeeds = [
    'cute_anna_ponytail', 'sweet_bella_curls', 'lovely_claire_waves', 
    'angel_diana_straight', 'beauty_emma_bun', 'princess_fiona_braids',
    'sunshine_grace_long', 'star_hannah_short', 'dream_iris_bangs',
    'joy_julia_updo', 'hope_kate_side', 'faith_luna_messy',
    'love_mia_sleek', 'charm_nina_bob', 'glow_olivia_layered',
    'shine_petra_wavy', 'sparkle_quinn_curly', 'dazzle_rose_pixie',
    'twinkle_sara_elegant', 'bloom_tina_casual', 'blossom_uma_chic',
    'radiant_vera_modern', 'stunning_wendy_classic', 'gorgeous_xena_trendy',
    'elegant_yara_soft', 'classy_zoe_volume', 'chic_amy_flow',
    'lovely_beth_bounce', 'sweet_cora_shine', 'pretty_dana_glow'
  ];
  
  prettyBlondeSeeds.forEach((seed, i) => {
    const hairColors = [...BLONDE_HAIR, ...BROWN_HAIR.slice(0, 2)];
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairColors[i % hairColors.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // PRETTY WOMEN SET 2 (30) - Dark hair, elegant styles
  // ============================================
  const prettyDarkSeeds = [
    'elegant_ada_long', 'sophisticated_bianca_waves', 'refined_carmen_curls',
    'polished_delia_straight', 'graceful_elisa_bun', 'poised_flora_braids',
    'cultured_gina_updo', 'stylish_helena_bob', 'tasteful_ida_bangs',
    'classy_jasmine_sleek', 'chic_kira_layered', 'smart_lana_pixie',
    'sharp_maya_modern', 'neat_nadia_classic', 'trim_ora_trendy',
    'fine_pia_soft', 'dainty_queen_volume', 'delicate_rita_flow',
    'exquisite_sonia_bounce', 'lovely_tara_shine', 'fair_ursula_glow',
    'comely_viola_elegant', 'bonny_willa_chic', 'handsome_xyla_style',
    'fetching_yolanda_grace', 'winsome_zelda_poise', 'alluring_abby_charm',
    'captivating_brooke_allure', 'enchanting_cleo_magic', 'bewitching_daphne_spell'
  ];
  
  prettyDarkSeeds.forEach((seed, i) => {
    const skinArr = i < 20 ? LIGHT_SKIN : MEDIUM_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // GLAM WOMEN (20) - Fashion colors, accessories
  // ============================================
  const glamSeeds = [
    'glam_star_pink', 'glam_diva_purple', 'glam_queen_teal', 'glam_icon_coral',
    'glam_celeb_rose', 'glam_model_violet', 'glam_runway_aqua', 'glam_vogue_magenta',
    'glam_fashion_blue', 'glam_style_red', 'glam_trend_gold', 'glam_haute_silver',
    'glam_luxe_bronze', 'glam_elite_copper', 'glam_prime_pearl', 'glam_top_onyx',
    'glam_ace_ruby', 'glam_best_emerald', 'glam_fine_sapphire', 'glam_rare_diamond'
  ];
  
  glamSeeds.forEach((seed, i) => {
    const skinArr = i < 12 ? LIGHT_SKIN : (i < 16 ? MEDIUM_SKIN : DARK_SKIN);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        FASHION_HAIR[i % FASHION_HAIR.length],
        { earrings: true, glasses: i % 5 === 0 },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // WOMEN - DARK SKIN (20) - Beautiful variety
  // ============================================
  const womenDarkSeeds = [
    'beauty_amara', 'queen_binta', 'star_chiamaka', 'shine_dalia', 'grace_ebony',
    'light_fatima', 'divine_gia', 'moon_halima', 'faith_imani', 'flower_jasmine',
    'joy_keisha', 'night_lila', 'royal_makeda', 'purpose_nia', 'spirit_oni',
    'love_penda', 'crown_queen', 'wise_rashida', 'honor_sade', 'sweet_tanika'
  ];
  
  womenDarkSeeds.forEach((seed, i) => {
    const hairArr = i < 15 ? BLACK_HAIR : BROWN_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        hairArr[i % hairArr.length],
        { earrings: i % 2 === 0, glasses: i % 6 === 0 },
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

  // ============================================
  // WOMEN - LIGHT SKIN (25) - Blonde and brown hair
  // ============================================
  const womenLightSeeds = [
    'woman_anna', 'woman_bella', 'woman_clara', 'woman_diana', 'woman_eva',
    'woman_fiona', 'woman_grace', 'woman_heidi', 'woman_iris', 'woman_julia',
    'woman_karen', 'woman_linda', 'woman_maria', 'woman_nina', 'woman_olga',
    'woman_petra', 'woman_quinn', 'woman_rosa', 'woman_sara', 'woman_tina',
    'woman_uma', 'woman_vera', 'woman_wendy', 'woman_yara', 'woman_zara'
  ];
  
  womenLightSeeds.forEach((seed, i) => {
    const hairArr = i < 10 ? BLONDE_HAIR : (i < 18 ? BROWN_HAIR : BLACK_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairArr[i % hairArr.length],
        { 
          earrings: i % 3 === 0,
          glasses: i % 8 === 0,
          freckles: i % 6 === 0,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // WOMEN - MEDIUM SKIN (15) - Various hair
  // ============================================
  const womenMediumSeeds = [
    'woman_aaliyah', 'woman_bianca', 'woman_carmen', 'woman_daniela', 'woman_elena',
    'woman_fernanda', 'woman_gabriela', 'woman_helena', 'woman_isabella', 'woman_juliana',
    'woman_katarina', 'woman_lucia', 'woman_monica', 'woman_natasha', 'woman_olivia'
  ];
  
  womenMediumSeeds.forEach((seed, i) => {
    const hairArr = i < 5 ? BLACK_HAIR : (i < 10 ? BROWN_HAIR : RED_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        MEDIUM_SKIN[i % MEDIUM_SKIN.length], 
        hairArr[i % hairArr.length],
        { 
          earrings: i % 3 === 0,
          glasses: i % 6 === 0,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // WOMEN - DARK SKIN (20) - Black and brown hair
  // ============================================
  const womenDarkSeeds = [
    'woman_amara', 'woman_binta', 'woman_chiamaka', 'woman_dalia', 'woman_ebony',
    'woman_fatima', 'woman_grace2', 'woman_halima', 'woman_imani', 'woman_jasmine',
    'woman_keisha', 'woman_lila', 'woman_makeda', 'woman_nia', 'woman_oni',
    'woman_penda', 'woman_queen', 'woman_rashida', 'woman_sade', 'woman_tanika'
  ];
  
  womenDarkSeeds.forEach((seed, i) => {
    const hairArr = i < 15 ? BLACK_HAIR : BROWN_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        hairArr[i % hairArr.length],
        { 
          earrings: i % 3 === 0,
          glasses: i % 7 === 0,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // MEN - LIGHT SKIN (25)
  // ============================================
  const menLightSeeds = [
    'man_anders', 'man_bjorn', 'man_carl', 'man_david', 'man_erik',
    'man_fredrik', 'man_gustav', 'man_henrik', 'man_ivar', 'man_johan',
    'man_karl', 'man_lars', 'man_magnus', 'man_nils', 'man_olav',
    'man_per', 'man_quentin', 'man_ragnar', 'man_sven', 'man_tor',
    'man_ulf', 'man_viktor', 'man_william', 'man_yngve', 'man_zander'
  ];
  
  menLightSeeds.forEach((seed, i) => {
    const hairArr = i < 8 ? BLONDE_HAIR : (i < 18 ? BROWN_HAIR : BLACK_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        LIGHT_SKIN[i % LIGHT_SKIN.length], 
        hairArr[i % hairArr.length],
        { 
          glasses: i % 5 === 0,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // MEN - DARK SKIN (15)
  // ============================================
  const menDarkSeeds = [
    'man_abdul', 'man_bakari', 'man_chioke', 'man_darius', 'man_emmanuel',
    'man_frank', 'man_gerald', 'man_hakeem', 'man_isaiah', 'man_jamal',
    'man_kwame', 'man_leron', 'man_malik', 'man_nelson', 'man_omar'
  ];
  
  menDarkSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        DARK_SKIN[i % DARK_SKIN.length], 
        BLACK_HAIR[i % BLACK_HAIR.length],
        { 
          glasses: i % 4 === 0,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // ELDERLY (20) - Gray hair with glasses
  // ============================================
  const elderlySeeds = [
    'elder_agatha', 'elder_albert', 'elder_betty', 'elder_charles', 'elder_dorothy',
    'elder_edward', 'elder_florence', 'elder_george', 'elder_helen', 'elder_ivan',
    'elder_josephine', 'elder_kenneth', 'elder_lillian', 'elder_martin', 'elder_norma',
    'elder_oscar', 'elder_pauline', 'elder_richard', 'elder_sylvia', 'elder_thomas'
  ];
  
  elderlySeeds.forEach((seed, i) => {
    const skinArr = i < 12 ? LIGHT_SKIN : (i < 16 ? MEDIUM_SKIN : DARK_SKIN);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        GRAY_HAIR[i % GRAY_HAIR.length],
        { 
          earrings: i % 2 === 0, // Women get earrings
          glasses: i % 2 === 0, // Half get glasses
        },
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
