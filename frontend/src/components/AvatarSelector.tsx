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

// Generate all avatars - Total 180
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // PRETTY WOMEN (30) - Slim face, big eyes, smiling, nice hair
  // ============================================
  const prettySeeds = [
    // Blonde hair - slim, pretty, smiling
    'pretty_blonde_smile1', 'pretty_blonde_cute2', 'pretty_blonde_sweet3', 
    'pretty_blonde_lovely4', 'pretty_blonde_angel5', 'pretty_blonde_beauty6',
    'pretty_blonde_princess7', 'pretty_blonde_sunshine8', 'pretty_blonde_star9',
    'pretty_blonde_dream10', 'pretty_blonde_grace11', 'pretty_blonde_joy12',
    'pretty_blonde_hope13', 'pretty_blonde_faith14', 'pretty_blonde_love15',
    // Dark hair - slim, pretty, smiling  
    'pretty_dark_smile1', 'pretty_dark_elegant2', 'pretty_dark_chic3',
    'pretty_dark_classy4', 'pretty_dark_stunning5', 'pretty_dark_gorgeous6',
    'pretty_dark_radiant7', 'pretty_dark_glow8', 'pretty_dark_shine9',
    'pretty_dark_sparkle10', 'pretty_dark_dazzle11', 'pretty_dark_glimmer12',
    'pretty_dark_twinkle13', 'pretty_dark_bloom14', 'pretty_dark_blossom15'
  ];
  
  prettySeeds.forEach((seed, i) => {
    const isBlonde = i < 15;
    const hairColor = isBlonde ? BLONDE_HAIR[i % BLONDE_HAIR.length] : BLACK_HAIR[i % BLACK_HAIR.length];
    const skinColor = LIGHT_SKIN[i % LIGHT_SKIN.length];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinColor, 
        hairColor,
        { 
          earrings: i % 3 === 0,
          glasses: false,
        },
        BACKGROUND_COLOR
      ),
    });
  });

  // ============================================
  // GLAM WOMEN (30) - Fashionable with accessories
  // ============================================
  const glamSeeds = [
    'glam_isabella', 'glam_sofia', 'glam_olivia', 'glam_emma', 'glam_ava',
    'glam_mia', 'glam_luna', 'glam_camila', 'glam_aria', 'glam_scarlett',
    'glam_penelope', 'glam_layla', 'glam_chloe', 'glam_victoria', 'glam_madison',
    'glam_elena', 'glam_hannah', 'glam_addison', 'glam_eleanor', 'glam_natalie',
    'glam_zoe', 'glam_lily', 'glam_aurora', 'glam_violet', 'glam_stella',
    'glam_ruby', 'glam_hazel', 'glam_ivy', 'glam_willow', 'glam_savannah'
  ];
  
  glamSeeds.forEach((seed, i) => {
    const skinArr = i < 18 ? LIGHT_SKIN : (i < 24 ? MEDIUM_SKIN : DARK_SKIN);
    // Glam women get fashion hair colors, some black/brown
    const hairArr = i < 10 ? BLACK_HAIR : (i < 18 ? BROWN_HAIR : FASHION_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        seed, 
        skinArr[i % skinArr.length], 
        hairArr[i % hairArr.length],
        { 
          earrings: i % 2 === 0, // Half get earrings
          glasses: i % 7 === 0,  // Some get glasses
        },
        BACKGROUND_COLOR
      ),
    });
  });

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
