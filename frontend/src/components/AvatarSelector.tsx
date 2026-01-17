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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AVATAR_SIZE = (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm * 3) / 4;

// Avatar categories
type AvatarCategory = 'women_light' | 'men_light' | 'women_dark' | 'men_dark' | 'elderly';

interface Avatar {
  id: string;
  url: string;
  category: AvatarCategory;
}

// Using DiceBear Avataaars style - more reliable and customizable
const getAvatarUrl = (seed: string, options: {
  skinColor?: string[];
  hairColor?: string[];
  top?: string[];
  accessories?: string[];
  accessoriesProbability?: number;
  facialHair?: string[];
  facialHairProbability?: number;
  clothing?: string[];
  clothingColor?: string[];
  eyes?: string[];
  eyebrows?: string[];
  mouth?: string[];
  backgroundColor?: string[];
}) => {
  const params = new URLSearchParams();
  params.append('seed', seed);
  params.append('size', '256');
  params.append('scale', '90');
  
  if (options.skinColor && options.skinColor.length > 0) params.append('skinColor', options.skinColor.join(','));
  if (options.hairColor && options.hairColor.length > 0) params.append('hairColor', options.hairColor.join(','));
  if (options.top && options.top.length > 0) params.append('top', options.top.join(','));
  if (options.accessories && options.accessories.length > 0) params.append('accessories', options.accessories.join(','));
  if (options.accessoriesProbability !== undefined) params.append('accessoriesProbability', options.accessoriesProbability.toString());
  if (options.facialHair && options.facialHair.length > 0) params.append('facialHair', options.facialHair.join(','));
  if (options.facialHairProbability !== undefined) params.append('facialHairProbability', options.facialHairProbability.toString());
  if (options.clothing && options.clothing.length > 0) params.append('clothing', options.clothing.join(','));
  if (options.clothingColor && options.clothingColor.length > 0) params.append('clothingColor', options.clothingColor.join(','));
  if (options.eyes && options.eyes.length > 0) params.append('eyes', options.eyes.join(','));
  if (options.eyebrows && options.eyebrows.length > 0) params.append('eyebrows', options.eyebrows.join(','));
  if (options.mouth && options.mouth.length > 0) params.append('mouth', options.mouth.join(','));
  if (options.backgroundColor && options.backgroundColor.length > 0) params.append('backgroundColor', options.backgroundColor.join(','));
  
  return `https://api.dicebear.com/9.x/avataaars/svg?${params.toString()}`;
};

// Light skin tones for Avataaars
const LIGHT_SKIN = ['f2d3b1', 'edb98a', 'd08b5b', 'ffdbb4'];
// Dark skin tones
const DARK_SKIN = ['614335', 'ae5d29', 'c68642', '724133'];
// Hair colors
const BLONDE_HAIR = ['e8d5b5', 'd6b370', 'c9a857', 'f5deb3', 'daa520'];
const BROWN_HAIR = ['4a312c', '724133', '6b4423', '8b4513', '654321'];
const BLACK_HAIR = ['1a1a1a', '2c1810', '090806'];
const GRAY_HAIR = ['808080', 'a9a9a9', 'c0c0c0', 'd3d3d3', 'b8b8b8'];

// Female hairstyles 
const FEMALE_TOPS = ['longHair', 'straightAndStrand', 'dreads01', 'curly', 'bob', 'bun', 'frizzle', 'shavedSides', 'straight01', 'straight02'];
// Male hairstyles
const MALE_TOPS = ['shortFlat', 'shortCurly', 'shortRound', 'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'frizzle'];

// Eye types
const EYES = ['default', 'happy', 'wink', 'hearts', 'side'];
// Eyebrow types  
const EYEBROWS = ['default', 'defaultNatural', 'flatNatural', 'raisedExcited', 'upDown'];
// Mouth types
const MOUTHS = ['default', 'smile', 'twinkle', 'serious', 'tongue'];
// Clothing
const CLOTHING = ['blazerAndShirt', 'blazerAndSweater', 'collarAndSweater', 'hoodie', 'overall', 'shirtCrewNeck', 'shirtScoopNeck', 'shirtVNeck'];
const CLOTHING_COLORS = ['65c9ff', '5199e4', '25557c', '929598', 'a7ffc4', 'e6e6e6', 'ff5c5c', 'ffafb9', 'ffdeb5', 'b1e2ff', 'd1d5db', '96d1dc'];

// Facial hair types
const FACIAL_HAIR = ['beardLight', 'beardMedium', 'beardMajestic', 'moustacheFancy', 'moustacheMagnum'];

// Accessories
const ACCESSORIES = ['prescription01', 'prescription02', 'round', 'sunglasses', 'wayfarers'];

// Generate avatars with deterministic seeds
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // 1. LIGHT-SKINNED WOMEN (30)
  // ============================================
  for (let i = 0; i < 30; i++) {
    const seed = `woman_light_${i}_v3`;
    const hairColorArr = i < 12 ? BLONDE_HAIR : (i < 24 ? BROWN_HAIR : BLACK_HAIR);
    const topIndex = i % FEMALE_TOPS.length;
    const hasAccessories = i % 7 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: [LIGHT_SKIN[i % LIGHT_SKIN.length]],
        hairColor: [hairColorArr[i % hairColorArr.length]],
        top: [FEMALE_TOPS[topIndex]],
        eyes: [EYES[i % EYES.length]],
        eyebrows: [EYEBROWS[i % EYEBROWS.length]],
        mouth: [MOUTHS[i % MOUTHS.length]],
        clothing: [CLOTHING[i % CLOTHING.length]],
        clothingColor: [CLOTHING_COLORS[i % CLOTHING_COLORS.length]],
        facialHairProbability: 0,
        accessories: hasAccessories ? [ACCESSORIES[i % ACCESSORIES.length]] : [],
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: ['b6e3f4'],
      }),
      category: 'women_light',
    });
  }

  // ============================================
  // 2. LIGHT-SKINNED MEN (30)
  // ============================================
  for (let i = 0; i < 30; i++) {
    const seed = `man_light_${i}_v3`;
    const hairColorArr = i < 10 ? BLONDE_HAIR : (i < 22 ? BROWN_HAIR : BLACK_HAIR);
    const topIndex = i % MALE_TOPS.length;
    const hasBeard = i % 3 !== 0; // 2/3 have beard
    const hasAccessories = i % 8 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: [LIGHT_SKIN[i % LIGHT_SKIN.length]],
        hairColor: [hairColorArr[i % hairColorArr.length]],
        top: [MALE_TOPS[topIndex]],
        eyes: [EYES[i % EYES.length]],
        eyebrows: [EYEBROWS[i % EYEBROWS.length]],
        mouth: [MOUTHS[i % MOUTHS.length]],
        clothing: [CLOTHING[i % CLOTHING.length]],
        clothingColor: [CLOTHING_COLORS[i % CLOTHING_COLORS.length]],
        facialHair: hasBeard ? [FACIAL_HAIR[i % FACIAL_HAIR.length]] : [],
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? [ACCESSORIES[i % ACCESSORIES.length]] : [],
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: ['c0e8d5'],
      }),
      category: 'men_light',
    });
  }

  // ============================================
  // 3. DARK-SKINNED WOMEN (30)
  // ============================================
  for (let i = 0; i < 30; i++) {
    const seed = `woman_dark_${i}_v3`;
    const hairColorArr = i < 20 ? BLACK_HAIR : BROWN_HAIR;
    const topIndex = i % FEMALE_TOPS.length;
    const hasAccessories = i % 6 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: [DARK_SKIN[i % DARK_SKIN.length]],
        hairColor: [hairColorArr[i % hairColorArr.length]],
        top: [FEMALE_TOPS[topIndex]],
        eyes: [EYES[i % EYES.length]],
        eyebrows: [EYEBROWS[i % EYEBROWS.length]],
        mouth: [MOUTHS[i % MOUTHS.length]],
        clothing: [CLOTHING[i % CLOTHING.length]],
        clothingColor: [CLOTHING_COLORS[i % CLOTHING_COLORS.length]],
        facialHairProbability: 0,
        accessories: hasAccessories ? [ACCESSORIES[i % ACCESSORIES.length]] : [],
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: ['ffd5dc'],
      }),
      category: 'women_dark',
    });
  }

  // ============================================
  // 4. DARK-SKINNED MEN (30)
  // ============================================
  for (let i = 0; i < 30; i++) {
    const seed = `man_dark_${i}_v3`;
    const hairColorArr = BLACK_HAIR;
    const topIndex = i % MALE_TOPS.length;
    const hasBeard = i % 3 !== 0;
    const hasAccessories = i % 7 === 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: [DARK_SKIN[i % DARK_SKIN.length]],
        hairColor: [hairColorArr[i % hairColorArr.length]],
        top: [MALE_TOPS[topIndex]],
        eyes: [EYES[i % EYES.length]],
        eyebrows: [EYEBROWS[i % EYEBROWS.length]],
        mouth: [MOUTHS[i % MOUTHS.length]],
        clothing: [CLOTHING[i % CLOTHING.length]],
        clothingColor: [CLOTHING_COLORS[i % CLOTHING_COLORS.length]],
        facialHair: hasBeard ? [FACIAL_HAIR[i % FACIAL_HAIR.length]] : [],
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? [ACCESSORIES[i % ACCESSORIES.length]] : [],
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: ['d5e8d4'],
      }),
      category: 'men_dark',
    });
  }

  // ============================================
  // 5. ELDERLY WITH GRAY HAIR (30)
  // ============================================
  for (let i = 0; i < 30; i++) {
    const seed = `elderly_${i}_v3`;
    const isFemale = i % 2 === 0;
    const skinArr = i < 20 ? LIGHT_SKIN : DARK_SKIN;
    const topArr = isFemale ? FEMALE_TOPS : MALE_TOPS;
    const hasBeard = !isFemale && i % 3 === 0;
    const hasAccessories = i % 4 === 0; // More elderly with glasses
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: [skinArr[i % skinArr.length]],
        hairColor: [GRAY_HAIR[i % GRAY_HAIR.length]],
        top: [topArr[i % topArr.length]],
        eyes: [EYES[i % EYES.length]],
        eyebrows: [EYEBROWS[i % EYEBROWS.length]],
        mouth: [['default', 'smile', 'serious'][i % 3]],
        clothing: [CLOTHING[i % CLOTHING.length]],
        clothingColor: [CLOTHING_COLORS[i % CLOTHING_COLORS.length]],
        facialHair: hasBeard ? [FACIAL_HAIR[i % FACIAL_HAIR.length]] : [],
        facialHairProbability: hasBeard ? 100 : 0,
        accessories: hasAccessories ? [['prescription01', 'prescription02', 'round'][i % 3]] : [],
        accessoriesProbability: hasAccessories ? 100 : 0,
        backgroundColor: ['e8e8e8'],
      }),
      category: 'elderly',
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

const CATEGORY_LABELS: Record<AvatarCategory, string> = {
  women_light: '👩 Kvinner (lys hud)',
  men_light: '👨 Menn (lys hud)',
  women_dark: '👩🏿 Kvinner (mørk hud)',
  men_dark: '👨🏿 Menn (mørk hud)',
  elderly: '👴👵 Eldre (grått hår)',
};

const CATEGORIES: AvatarCategory[] = ['women_light', 'men_light', 'women_dark', 'men_dark', 'elderly'];

export default function AvatarSelector({ 
  visible, 
  onClose, 
  onSelectAvatar,
  currentAvatarId 
}: AvatarSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<AvatarCategory>('women_light');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatarId || null);
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});

  const filteredAvatars = ALL_AVATARS.filter(a => a.category === selectedCategory);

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

  const handleImageLoad = (id: string) => {
    setLoadingImages(prev => ({ ...prev, [id]: false }));
  };

  const handleImageLoadStart = (id: string) => {
    setLoadingImages(prev => ({ ...prev, [id]: true }));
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

        {/* Category Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContent}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryTab,
                selectedCategory === category && styles.categoryTabActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[
                styles.categoryTabText,
                selectedCategory === category && styles.categoryTabTextActive,
              ]}>
                {CATEGORY_LABELS[category]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Avatar Grid */}
        <ScrollView 
          style={styles.avatarGrid}
          contentContainerStyle={styles.avatarGridContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gridContainer}>
            {filteredAvatars.map((avatar) => (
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
                  onLoadStart={() => handleImageLoadStart(avatar.id)}
                  onLoad={() => handleImageLoad(avatar.id)}
                />
                {loadingImages[avatar.id] && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="small" color={colors.accent.primary} />
                  </View>
                )}
                {selectedAvatar === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={24} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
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
  categoryScroll: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  categoryContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  categoryTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
  },
  categoryTabActive: {
    backgroundColor: colors.accent.primary,
  },
  categoryTabText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium as any,
  },
  categoryTabTextActive: {
    color: colors.text.inverse,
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.background.card,
    borderRadius: 12,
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
