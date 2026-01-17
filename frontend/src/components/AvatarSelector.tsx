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

// Using DiceBear Big Smile style
const getAvatarUrl = (seed: string, options: {
  skinColor?: string;
  hair?: string;
  hairColor?: string;
  eyes?: string;
  mouth?: string;
  accessories?: string;
  accessoriesProbability?: number;
  backgroundColor?: string;
}) => {
  const params = new URLSearchParams();
  params.append('seed', seed);
  params.append('size', '128');
  
  if (options.skinColor) params.append('skinColor', options.skinColor);
  if (options.hair) params.append('hair', options.hair);
  if (options.hairColor) params.append('hairColor', options.hairColor);
  if (options.eyes) params.append('eyes', options.eyes);
  if (options.mouth) params.append('mouth', options.mouth);
  if (options.accessories) params.append('accessories', options.accessories);
  if (options.accessoriesProbability !== undefined) params.append('accessoriesProbability', options.accessoriesProbability.toString());
  if (options.backgroundColor) params.append('backgroundColor', options.backgroundColor);
  
  return `https://api.dicebear.com/9.x/big-smile/svg?${params.toString()}`;
};

// Skin tones
const LIGHT_SKIN = ['f8d9c4', 'eac393', 'd5a87c', 'c99e6f'];
const DARK_SKIN = ['8d5524', 'a56b3a', 'c68642', '6b4423'];

// Hair colors
const BLONDE_HAIR = ['f2d388', 'e8c36a', 'd4a843', 'c9a857'];
const BROWN_HAIR = ['5a3825', '6b4423', '4a2912', '3d2314'];
const BLACK_HAIR = ['1a1a1a', '2c1810', '090806'];
const RED_HAIR = ['b55239', 'a24936', '8b3a2f'];
const GRAY_HAIR = ['9e9e9e', 'b0b0b0', 'c4c4c4', 'd8d8d8'];
const FASHION_HAIR = ['ff69b4', 'ff1493', '9370db', '00ced1', 'ffd700'];

// Big Smile hair styles - verified names
const FEMALE_HAIR = ['bangs', 'bunHair', 'froBun', 'straightHair', 'shortHair', 'wavyBob', 'curlyBob', 'braids', 'halfShavedHead'];
const MALE_HAIR = ['shortHair', 'mohawk', 'bowlCutHair', 'curlyShortHair', 'shavedHead'];

// Eye styles
const EYES = ['cheery', 'normal', 'confused', 'starstruck', 'winking', 'sleepy', 'sad'];
const FEMALE_EYES = ['cheery', 'normal', 'starstruck', 'winking'];

// Mouth styles  
const MOUTHS = ['openedSmile', 'unimpressed', 'kawpikaou', 'braces', 'gapGin', 'nervous', 'openSad', 'teethSmile', 'awkwardSmile'];
const HAPPY_MOUTHS = ['openedSmile', 'teethSmile', 'kawpikaou'];

// Accessories
const ACCESSORIES = ['catEars', 'glasses', 'sailormoonCrown', 'clownNose', 'sleepMask', 'sunglasses', 'faceMask', 'mustache'];
const FEMALE_ACCESSORIES = ['catEars', 'glasses', 'sailormoonCrown', 'sunglasses'];

// Common background
const BACKGROUND_COLOR = 'e8f4f8';

// Generate all avatars - Total 100
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // GLAM/ISABEL STYLE WOMEN (15) - Fashionable with accessories
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `glam_woman_bigsmile_${i}`;
    const skinArr = i < 9 ? LIGHT_SKIN : DARK_SKIN;
    const hairColorArr = i < 5 ? BLACK_HAIR : (i < 10 ? BROWN_HAIR : FASHION_HAIR);
    const hasAccessories = i % 3 === 0;
    
    // Use feminine hair styles with bangs and buns
    const glamHair = ['bangs', 'bunHair', 'straightHair', 'wavyBob', 'froBun', 'curlyBob', 'braids'];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: skinArr[i % skinArr.length],
        hair: glamHair[i % glamHair.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        eyes: FEMALE_EYES[i % FEMALE_EYES.length],
        mouth: HAPPY_MOUTHS[i % HAPPY_MOUTHS.length],
        accessories: hasAccessories ? FEMALE_ACCESSORIES[i % FEMALE_ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // WOMEN - LIGHT SKIN (20) - Various styles with bangs
  // ============================================
  for (let i = 0; i < 20; i++) {
    const seed = `woman_light_bigsmile_${i}`;
    const hairColorArr = i < 7 ? BLONDE_HAIR : (i < 14 ? BROWN_HAIR : BLACK_HAIR);
    const hasAccessories = i % 6 === 0;
    
    // Mix of hair with bangs, buns, and long styles
    const womenHair = ['bangs', 'bunHair', 'straightHair', 'wavyBob', 'curlyBob', 'froBun', 'braids', 'shortHair'];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[i % LIGHT_SKIN.length],
        hair: womenHair[i % womenHair.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        eyes: FEMALE_EYES[i % FEMALE_EYES.length],
        mouth: HAPPY_MOUTHS[i % HAPPY_MOUTHS.length],
        accessories: hasAccessories ? FEMALE_ACCESSORIES[i % FEMALE_ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // WOMEN - DARK SKIN (15)
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `woman_dark_bigsmile_${i}`;
    const hairColorArr = i < 10 ? BLACK_HAIR : BROWN_HAIR;
    const hasAccessories = i % 5 === 0;
    
    const womenHairDark = ['bangs', 'bunHair', 'straightHair', 'froBun', 'curlyBob', 'wavyBob', 'braids'];
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[i % DARK_SKIN.length],
        hair: womenHairDark[i % womenHairDark.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        eyes: FEMALE_EYES[i % FEMALE_EYES.length],
        mouth: HAPPY_MOUTHS[i % HAPPY_MOUTHS.length],
        accessories: hasAccessories ? FEMALE_ACCESSORIES[i % FEMALE_ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // MEN - LIGHT SKIN (20)
  // ============================================
  for (let i = 0; i < 20; i++) {
    const seed = `man_light_bigsmile_${i}`;
    const hairColorArr = i < 6 ? BLONDE_HAIR : (i < 14 ? BROWN_HAIR : BLACK_HAIR);
    const hasAccessories = i % 7 === 0;
    const hasMustache = i % 4 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[i % LIGHT_SKIN.length],
        hair: MALE_HAIR[i % MALE_HAIR.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        eyes: EYES[i % EYES.length],
        mouth: MOUTHS[i % MOUTHS.length],
        accessories: hasMustache ? 'mustache' : (hasAccessories ? 'glasses' : undefined),
        accessoriesProbability: (hasMustache || hasAccessories) ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // MEN - DARK SKIN (15)
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `man_dark_bigsmile_${i}`;
    const hasAccessories = i % 5 === 0;
    const hasMustache = i % 4 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[i % DARK_SKIN.length],
        hair: MALE_HAIR[i % MALE_HAIR.length],
        hairColor: BLACK_HAIR[i % BLACK_HAIR.length],
        eyes: EYES[i % EYES.length],
        mouth: MOUTHS[i % MOUTHS.length],
        accessories: hasMustache ? 'mustache' : (hasAccessories ? 'glasses' : undefined),
        accessoriesProbability: (hasMustache || hasAccessories) ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // ELDERLY - GRAY HAIR (15)
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `elderly_bigsmile_${i}`;
    const isFemale = i % 2 === 0;
    const skinArr = i < 10 ? LIGHT_SKIN : DARK_SKIN;
    const hairArr = isFemale ? ['bunHair', 'shortHair', 'curlyBob', 'straightBob'] : MALE_HAIR;
    const hasAccessories = i % 2 === 0; // More elderly with glasses
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: skinArr[i % skinArr.length],
        hair: hairArr[i % hairArr.length],
        hairColor: GRAY_HAIR[i % GRAY_HAIR.length],
        eyes: ['normal', 'cheery', 'sleepy'][i % 3],
        mouth: ['openedSmile', 'teethSmile', 'unimpressed'][i % 3],
        accessories: hasAccessories ? 'glasses' : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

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
