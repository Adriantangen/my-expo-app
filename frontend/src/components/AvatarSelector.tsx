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

// Using DiceBear Avataaars style
const getAvatarUrl = (seed: string, options: {
  skinColor?: string;
  hairColor?: string;
  top?: string;
  accessories?: string;
  accessoriesProbability?: number;
  facialHair?: string;
  facialHairProbability?: number;
  clothing?: string;
  clothingColor?: string;
  eyes?: string;
  eyebrows?: string;
  mouth?: string;
  backgroundColor?: string;
}) => {
  const params = new URLSearchParams();
  params.append('seed', seed);
  params.append('size', '128'); // Reduced for faster loading
  params.append('scale', '90');
  
  if (options.skinColor) params.append('skinColor', options.skinColor);
  if (options.hairColor) params.append('hairColor', options.hairColor);
  if (options.top) params.append('top', options.top);
  if (options.accessories) params.append('accessories', options.accessories);
  if (options.accessoriesProbability !== undefined) params.append('accessoriesProbability', options.accessoriesProbability.toString());
  if (options.facialHair) params.append('facialHair', options.facialHair);
  if (options.facialHairProbability !== undefined) params.append('facialHairProbability', options.facialHairProbability.toString());
  if (options.clothing) params.append('clothing', options.clothing);
  if (options.clothingColor) params.append('clothingColor', options.clothingColor);
  if (options.eyes) params.append('eyes', options.eyes);
  if (options.eyebrows) params.append('eyebrows', options.eyebrows);
  if (options.mouth) params.append('mouth', options.mouth);
  if (options.backgroundColor) params.append('backgroundColor', options.backgroundColor);
  
  return `https://api.dicebear.com/9.x/avataaars/svg?${params.toString()}`;
};

// Skin tones
const LIGHT_SKIN = ['f2d3b1', 'edb98a', 'd08b5b', 'ffdbb4'];
const DARK_SKIN = ['614335', 'ae5d29', 'c68642', '724133'];

// Hair colors
const BLONDE_HAIR = ['e8d5b5', 'd6b370', 'c9a857', 'f5deb3'];
const BROWN_HAIR = ['4a312c', '724133', '6b4423', '8b4513'];
const BLACK_HAIR = ['1a1a1a', '2c1810', '090806'];
const GRAY_HAIR = ['808080', 'a9a9a9', 'c0c0c0', 'd3d3d3'];

// Female hairstyles
const FEMALE_TOPS = ['longHair', 'straightAndStrand', 'curly', 'bob', 'bun', 'frizzle', 'straight01', 'straight02', 'dreads01', 'dreads02'];
// Glam hairstyles - more dramatic
const GLAM_TOPS = ['longHair', 'straightAndStrand', 'curly', 'straight01', 'straight02', 'bob'];
// Male hairstyles
const MALE_TOPS = ['shortFlat', 'shortCurly', 'shortRound', 'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'frizzle'];

// Other options
const EYES = ['default', 'happy', 'wink', 'hearts', 'side'];
// Glam eyes - more dramatic with hearts and wink
const GLAM_EYES = ['hearts', 'wink', 'happy', 'side', 'default'];
const EYEBROWS = ['default', 'defaultNatural', 'flatNatural', 'raisedExcited'];
// Glam eyebrows - more arched/dramatic
const GLAM_EYEBROWS = ['raisedExcited', 'upDown', 'defaultNatural'];
const MOUTHS = ['default', 'smile', 'twinkle', 'serious'];
// Glam mouths - pouty/glossy look
const GLAM_MOUTHS = ['twinkle', 'smile', 'default'];
const CLOTHING = ['blazerAndShirt', 'blazerAndSweater', 'collarAndSweater', 'hoodie', 'shirtCrewNeck', 'shirtScoopNeck', 'shirtVNeck'];
// Glam clothing - more fashionable
const GLAM_CLOTHING = ['blazerAndShirt', 'blazerAndSweater', 'shirtScoopNeck', 'shirtVNeck'];
const CLOTHING_COLORS = ['65c9ff', '5199e4', '929598', 'a7ffc4', 'e6e6e6', 'ff5c5c', 'ffafb9', 'b1e2ff'];
// Glam clothing colors - bold pink, red, black, gold
const GLAM_CLOTHING_COLORS = ['ff69b4', 'ff1493', 'ff5c5c', '000000', 'ffd700', 'e6e6fa', 'ff00ff', 'c71585', 'dc143c', 'ff6347'];
const FACIAL_HAIR = ['beardLight', 'beardMedium', 'moustacheFancy', 'moustacheMagnum'];
const ACCESSORIES = ['prescription01', 'prescription02', 'round', 'sunglasses'];
// Glam accessories - stylish sunglasses
const GLAM_ACCESSORIES = ['sunglasses', 'wayfarers', 'kurt'];
// Glam hair colors - includes bold colors
const GLAM_HAIR_COLORS = ['1a1a1a', '4a312c', 'e8d5b5', 'ff69b4', 'c71585', 'ffd700', 'b8860b'];

// Common background for all avatars
const BACKGROUND_COLOR = 'e8f4f8';

// Generate all avatars - Total 100
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // ISABEL RAAD STYLE (3)
  // ============================================
  avatars.push({
    id: `avatar_${idCounter++}`,
    url: getAvatarUrl('isabel_raad_glam_v3', {
      skinColor: 'd08b5b',
      hairColor: '1a1a1a',
      top: 'straight01',
      eyes: 'hearts',
      eyebrows: 'raisedExcited',
      mouth: 'twinkle',
      clothing: 'blazerAndShirt',
      clothingColor: '000000',
      facialHairProbability: 0,
      accessoriesProbability: 0,
      backgroundColor: BACKGROUND_COLOR,
    }),
  });

  avatars.push({
    id: `avatar_${idCounter++}`,
    url: getAvatarUrl('isabel_raad_style_sunglasses', {
      skinColor: 'd08b5b',
      hairColor: '2c1810',
      top: 'straightAndStrand',
      eyes: 'default',
      eyebrows: 'raisedExcited',
      mouth: 'smile',
      clothing: 'shirtScoopNeck',
      clothingColor: 'ff1493',
      facialHairProbability: 0,
      accessories: 'sunglasses',
      accessoriesProbability: 100,
      backgroundColor: BACKGROUND_COLOR,
    }),
  });

  avatars.push({
    id: `avatar_${idCounter++}`,
    url: getAvatarUrl('isabel_raad_natural', {
      skinColor: 'edb98a',
      hairColor: '1a1a1a',
      top: 'bun', // Hestehale/oppsatt
      eyes: 'wink',
      eyebrows: 'defaultNatural',
      mouth: 'twinkle',
      clothing: 'blazerAndSweater',
      clothingColor: 'c71585',
      facialHairProbability: 0,
      accessoriesProbability: 0,
      backgroundColor: BACKGROUND_COLOR,
    }),
  });

  // ============================================
  // GLAM WOMEN (12) - with ponytails and side bangs
  // ============================================
  // 'straightAndStrand' has long side bangs, 'bun' is ponytail
  const glamTopsWithSideBangs = ['straightAndStrand', 'bun', 'straightAndStrand', 'straight01', 'straightAndStrand', 'bun'];
  for (let i = 0; i < 12; i++) {
    const seed = `glam_woman_${i}_v4`;
    const skinArr = i < 7 ? LIGHT_SKIN : DARK_SKIN;
    const hasAccessories = i % 4 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: skinArr[i % skinArr.length],
        hairColor: GLAM_HAIR_COLORS[i % GLAM_HAIR_COLORS.length],
        top: glamTopsWithSideBangs[i % glamTopsWithSideBangs.length],
        eyes: GLAM_EYES[i % GLAM_EYES.length],
        eyebrows: GLAM_EYEBROWS[i % GLAM_EYEBROWS.length],
        mouth: GLAM_MOUTHS[i % GLAM_MOUTHS.length],
        clothing: GLAM_CLOTHING[i % GLAM_CLOTHING.length],
        clothingColor: GLAM_CLOTHING_COLORS[i % GLAM_CLOTHING_COLORS.length],
        facialHairProbability: 0,
        accessories: hasAccessories ? GLAM_ACCESSORIES[i % GLAM_ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // WOMEN - LIGHT SKIN (20) - ponytails with side bangs
  // ============================================
  // Mix of 'straightAndStrand' (side bangs) and 'bun' (ponytail)
  const femaleTopsWithSideBangs = ['straightAndStrand', 'bun', 'straightAndStrand', 'curly', 'straightAndStrand', 'bob', 'bun', 'straightAndStrand', 'straight02', 'straightAndStrand'];
  for (let i = 0; i < 20; i++) {
    const seed = `woman_light_${i}_v3`;
    const hairColorArr = i < 8 ? BLONDE_HAIR : (i < 16 ? BROWN_HAIR : BLACK_HAIR);
    const hasAccessories = i % 8 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[i % LIGHT_SKIN.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        top: femaleTopsWithSideBangs[i % femaleTopsWithSideBangs.length],
        eyes: EYES[i % EYES.length],
        eyebrows: EYEBROWS[i % EYEBROWS.length],
        mouth: MOUTHS[i % MOUTHS.length],
        clothing: CLOTHING[i % CLOTHING.length],
        clothingColor: CLOTHING_COLORS[i % CLOTHING_COLORS.length],
        facialHairProbability: 0,
        accessories: hasAccessories ? ACCESSORIES[i % ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // WOMEN - DARK SKIN (15) - ponytails with side bangs
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `woman_dark_${i}_v3`;
    const hairColorArr = i < 10 ? BLACK_HAIR : BROWN_HAIR;
    const hasAccessories = i % 6 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[i % DARK_SKIN.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        top: femaleTopsWithSideBangs[i % femaleTopsWithSideBangs.length],
        eyes: EYES[i % EYES.length],
        eyebrows: EYEBROWS[i % EYEBROWS.length],
        mouth: MOUTHS[i % MOUTHS.length],
        clothing: CLOTHING[i % CLOTHING.length],
        clothingColor: CLOTHING_COLORS[i % CLOTHING_COLORS.length],
        facialHairProbability: 0,
        accessories: hasAccessories ? ACCESSORIES[i % ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // MEN - LIGHT SKIN (20)
  // ============================================
  for (let i = 0; i < 20; i++) {
    const seed = `man_light_${i}_v2`;
    const hairColorArr = i < 7 ? BLONDE_HAIR : (i < 15 ? BROWN_HAIR : BLACK_HAIR);
    const hasBeard = i % 3 !== 0;
    const hasAccessories = i % 9 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[i % LIGHT_SKIN.length],
        hairColor: hairColorArr[i % hairColorArr.length],
        top: MALE_TOPS[i % MALE_TOPS.length],
        eyes: EYES[i % EYES.length],
        eyebrows: EYEBROWS[i % EYEBROWS.length],
        mouth: MOUTHS[i % MOUTHS.length],
        clothing: CLOTHING[i % CLOTHING.length],
        clothingColor: CLOTHING_COLORS[i % CLOTHING_COLORS.length],
        facialHair: hasBeard ? FACIAL_HAIR[i % FACIAL_HAIR.length] : undefined,
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? ACCESSORIES[i % ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // MEN - DARK SKIN (15)
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `man_dark_${i}_v2`;
    const hasBeard = i % 3 !== 0;
    const hasAccessories = i % 7 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[i % DARK_SKIN.length],
        hairColor: BLACK_HAIR[i % BLACK_HAIR.length],
        top: MALE_TOPS[i % MALE_TOPS.length],
        eyes: EYES[i % EYES.length],
        eyebrows: EYEBROWS[i % EYEBROWS.length],
        mouth: MOUTHS[i % MOUTHS.length],
        clothing: CLOTHING[i % CLOTHING.length],
        clothingColor: CLOTHING_COLORS[i % CLOTHING_COLORS.length],
        facialHair: hasBeard ? FACIAL_HAIR[i % FACIAL_HAIR.length] : undefined,
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? ACCESSORIES[i % ACCESSORIES.length] : undefined,
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: BACKGROUND_COLOR,
      }),
    });
  }

  // ============================================
  // ELDERLY - GRAY HAIR (15)
  // ============================================
  for (let i = 0; i < 15; i++) {
    const seed = `elderly_${i}_v2`;
    const isFemale = i % 2 === 0;
    const skinArr = i < 10 ? LIGHT_SKIN : DARK_SKIN;
    const topArr = isFemale ? femaleTopsWithSideBangs : MALE_TOPS;
    const hasBeard = !isFemale && i % 3 === 0;
    const hasAccessories = i % 3 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: skinArr[i % skinArr.length],
        hairColor: GRAY_HAIR[i % GRAY_HAIR.length],
        top: topArr[i % topArr.length],
        eyes: EYES[i % EYES.length],
        eyebrows: EYEBROWS[i % EYEBROWS.length],
        mouth: ['default', 'smile', 'serious'][i % 3],
        clothing: CLOTHING[i % CLOTHING.length],
        clothingColor: CLOTHING_COLORS[i % CLOTHING_COLORS.length],
        facialHair: hasBeard ? FACIAL_HAIR[i % FACIAL_HAIR.length] : undefined,
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? ['prescription01', 'prescription02', 'round'][i % 3] : undefined,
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
