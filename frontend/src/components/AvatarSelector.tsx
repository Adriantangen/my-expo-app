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

// Avatar categories
type AvatarCategory = 'women_light' | 'men_light' | 'women_dark' | 'men_dark' | 'elderly';

interface Avatar {
  id: string;
  url: string;
  category: AvatarCategory;
}

// DiceBear Personas style base URL
const getAvatarUrl = (seed: string, options: {
  skinColor?: string;
  hair?: string;
  hairColor?: string;
  eyes?: string;
  nose?: string;
  mouth?: string;
  facialHair?: string;
  facialHairProbability?: number;
  accessories?: string;
  accessoriesProbability?: number;
  clothingColor?: string;
  backgroundColor?: string;
}) => {
  const params = new URLSearchParams();
  params.append('seed', seed);
  params.append('size', '256');
  
  if (options.skinColor) params.append('skinColor', options.skinColor);
  if (options.hair) params.append('hair', options.hair);
  if (options.hairColor) params.append('hairColor', options.hairColor);
  if (options.eyes) params.append('eyes', options.eyes);
  if (options.nose) params.append('nose', options.nose);
  if (options.mouth) params.append('mouth', options.mouth);
  if (options.facialHair) params.append('facialHair', options.facialHair);
  if (options.facialHairProbability !== undefined) params.append('facialHairProbability', options.facialHairProbability.toString());
  if (options.accessories) params.append('accessories', options.accessories);
  if (options.accessoriesProbability !== undefined) params.append('accessoriesProbability', options.accessoriesProbability.toString());
  if (options.clothingColor) params.append('clothingColor', options.clothingColor);
  if (options.backgroundColor) params.append('backgroundColor', options.backgroundColor);
  
  return `https://api.dicebear.com/9.x/personas/svg?${params.toString()}`;
};

// Light skin tones
const LIGHT_SKIN = ['f2d3b1', 'ecad80', 'd78b65', 'e5b887', 'f5d0c5'];
// Dark skin tones  
const DARK_SKIN = ['8d5524', 'a56b3a', 'c68642', '6b4423', '5c3a21'];
// Hair colors
const BLONDE_HAIR = ['e8d5b5', 'd4a857', 'c9a857', 'f5deb3'];
const BROWN_HAIR = ['5c4033', '8b6914', '654321', '3d2314'];
const BLACK_HAIR = ['1a1a1a', '2c1810', '000000'];
const GRAY_HAIR = ['808080', 'a9a9a9', 'c0c0c0', 'd3d3d3'];
// Clothing colors
const CLOTHING_COLORS = ['6bd9e9', 'f4d150', 'ff69b4', '87ceeb', '98fb98', 'dda0dd', 'f0e68c', 'add8e6', 'ffb6c1', '90ee90', 'e6e6fa', 'ffdab9', 'b0c4de', 'ffe4e1', 'd8bfd8'];

// Female hair styles (no facial hair)
const FEMALE_HAIR = ['long01', 'long02', 'long03', 'long04', 'long05', 'long06', 'long07', 'long08', 'long09', 'long10', 'long11', 'long12', 'long13', 'long14', 'long15', 'long16', 'long17', 'long18', 'long19', 'long20'];
// Male hair styles
const MALE_HAIR = ['short01', 'short02', 'short03', 'short04', 'short05', 'short06', 'short07', 'short08', 'short09', 'short10', 'short11', 'short12', 'short13', 'short14', 'short15', 'short16', 'short17', 'short18', 'short19'];

// Eye styles
const EYES = ['open', 'wink', 'happy', 'sleep', 'glasses', 'sunglasses'];
// Nose styles
const NOSES = ['mediumRound', 'smallRound', 'wrinkles'];
// Mouth styles
const MOUTHS = ['smile', 'smirk', 'bigSmile', 'frown', 'lips', 'pacpicer', 'surprised'];

// Generate avatars
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // Helper function to get random item from array
  const getRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  
  // Set seed for reproducibility
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  // ============================================
  // 1. LIGHT-SKINNED WOMEN (30)
  // ============================================
  const lightWomenSeeds = [
    'anna_light_1', 'bella_light_2', 'clara_light_3', 'diana_light_4', 'emma_light_5',
    'fiona_light_6', 'greta_light_7', 'hannah_light_8', 'ida_light_9', 'julia_light_10',
    'kari_light_11', 'lena_light_12', 'maria_light_13', 'nina_light_14', 'olivia_light_15',
    'petra_light_16', 'quinn_light_17', 'rosa_light_18', 'sara_light_19', 'tina_light_20',
    'una_light_21', 'vera_light_22', 'wendy_light_23', 'xena_light_24', 'ylva_light_25',
    'zoe_light_26', 'astrid_light_27', 'birgit_light_28', 'camilla_light_29', 'dagny_light_30'
  ];

  lightWomenSeeds.forEach((seed, index) => {
    const skinIndex = index % LIGHT_SKIN.length;
    const hairColorArr = index < 15 ? BLONDE_HAIR : BROWN_HAIR;
    const hairColorIndex = index % hairColorArr.length;
    const hairIndex = index % FEMALE_HAIR.length;
    const clothingIndex = index % CLOTHING_COLORS.length;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[skinIndex],
        hair: FEMALE_HAIR[hairIndex],
        hairColor: hairColorArr[hairColorIndex],
        eyes: index % 5 === 0 ? 'glasses' : 'open',
        nose: NOSES[index % NOSES.length],
        mouth: ['smile', 'bigSmile', 'lips'][index % 3],
        facialHairProbability: 0,
        accessoriesProbability: index % 7 === 0 ? 100 : 0,
        clothingColor: CLOTHING_COLORS[clothingIndex],
        backgroundColor: 'b6e3f4',
      }),
      category: 'women_light',
    });
  });

  // ============================================
  // 2. LIGHT-SKINNED MEN (30)
  // ============================================
  const lightMenSeeds = [
    'anders_light_1', 'bjorn_light_2', 'carl_light_3', 'david_light_4', 'erik_light_5',
    'fredrik_light_6', 'gustav_light_7', 'henrik_light_8', 'ivar_light_9', 'johan_light_10',
    'karl_light_11', 'lars_light_12', 'magnus_light_13', 'nils_light_14', 'olav_light_15',
    'per_light_16', 'quentin_light_17', 'ragnar_light_18', 'sven_light_19', 'tor_light_20',
    'ulf_light_21', 'viktor_light_22', 'william_light_23', 'xavier_light_24', 'yngve_light_25',
    'zander_light_26', 'aksel_light_27', 'bernt_light_28', 'christian_light_29', 'daniel_light_30'
  ];

  lightMenSeeds.forEach((seed, index) => {
    const skinIndex = index % LIGHT_SKIN.length;
    const hairColorArr = index < 10 ? BLONDE_HAIR : BROWN_HAIR;
    const hairColorIndex = index % hairColorArr.length;
    const hairIndex = index % MALE_HAIR.length;
    const clothingIndex = index % CLOTHING_COLORS.length;
    const hasBeard = index % 3 !== 0; // 2/3 have beard
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: LIGHT_SKIN[skinIndex],
        hair: MALE_HAIR[hairIndex],
        hairColor: hairColorArr[hairColorIndex],
        eyes: index % 6 === 0 ? 'glasses' : 'open',
        nose: NOSES[index % NOSES.length],
        mouth: ['smile', 'smirk', 'bigSmile'][index % 3],
        facialHairProbability: hasBeard ? 100 : 0,
        accessoriesProbability: 0,
        clothingColor: CLOTHING_COLORS[clothingIndex],
        backgroundColor: 'c0e8d5',
      }),
      category: 'men_light',
    });
  });

  // ============================================
  // 3. DARK-SKINNED WOMEN (30)
  // ============================================
  const darkWomenSeeds = [
    'amara_dark_1', 'binta_dark_2', 'chiamaka_dark_3', 'dalia_dark_4', 'ebony_dark_5',
    'fatima_dark_6', 'grace_dark_7', 'halima_dark_8', 'imani_dark_9', 'jasmine_dark_10',
    'keisha_dark_11', 'lila_dark_12', 'makeda_dark_13', 'nia_dark_14', 'oni_dark_15',
    'penda_dark_16', 'queen_dark_17', 'rashida_dark_18', 'sade_dark_19', 'tanika_dark_20',
    'uma_dark_21', 'violet_dark_22', 'wanda_dark_23', 'xaria_dark_24', 'yara_dark_25',
    'zara_dark_26', 'aaliyah_dark_27', 'beyonce_dark_28', 'celia_dark_29', 'destiny_dark_30'
  ];

  darkWomenSeeds.forEach((seed, index) => {
    const skinIndex = index % DARK_SKIN.length;
    const hairColorIndex = index % BLACK_HAIR.length;
    const hairIndex = index % FEMALE_HAIR.length;
    const clothingIndex = index % CLOTHING_COLORS.length;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[skinIndex],
        hair: FEMALE_HAIR[hairIndex],
        hairColor: BLACK_HAIR[hairColorIndex],
        eyes: index % 5 === 0 ? 'glasses' : 'open',
        nose: NOSES[index % NOSES.length],
        mouth: ['smile', 'bigSmile', 'lips'][index % 3],
        facialHairProbability: 0,
        accessoriesProbability: index % 6 === 0 ? 100 : 0,
        clothingColor: CLOTHING_COLORS[clothingIndex],
        backgroundColor: 'ffd5dc',
      }),
      category: 'women_dark',
    });
  });

  // ============================================
  // 4. DARK-SKINNED MEN (30)
  // ============================================
  const darkMenSeeds = [
    'abdul_dark_1', 'bakari_dark_2', 'chioke_dark_3', 'darius_dark_4', 'emmanuel_dark_5',
    'frank_dark_6', 'gerald_dark_7', 'hakeem_dark_8', 'isaiah_dark_9', 'jamal_dark_10',
    'kwame_dark_11', 'leron_dark_12', 'malik_dark_13', 'nelson_dark_14', 'omar_dark_15',
    'prince_dark_16', 'quincy_dark_17', 'raheem_dark_18', 'samuel_dark_19', 'terrence_dark_20',
    'umar_dark_21', 'vincent_dark_22', 'wayne_dark_23', 'xavier_dark_24', 'yusuf_dark_25',
    'zion_dark_26', 'andre_dark_27', 'brian_dark_28', 'calvin_dark_29', 'derek_dark_30'
  ];

  darkMenSeeds.forEach((seed, index) => {
    const skinIndex = index % DARK_SKIN.length;
    const hairColorIndex = index % BLACK_HAIR.length;
    const hairIndex = index % MALE_HAIR.length;
    const clothingIndex = index % CLOTHING_COLORS.length;
    const hasBeard = index % 3 !== 0;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: DARK_SKIN[skinIndex],
        hair: MALE_HAIR[hairIndex],
        hairColor: BLACK_HAIR[hairColorIndex],
        eyes: index % 6 === 0 ? 'glasses' : 'open',
        nose: NOSES[index % NOSES.length],
        mouth: ['smile', 'smirk', 'bigSmile'][index % 3],
        facialHairProbability: hasBeard ? 100 : 0,
        accessoriesProbability: 0,
        clothingColor: CLOTHING_COLORS[clothingIndex],
        backgroundColor: 'd5e8d4',
      }),
      category: 'men_dark',
    });
  });

  // ============================================
  // 5. ELDERLY WITH GRAY HAIR (30)
  // ============================================
  const elderlySeeds = [
    'agnar_elder_1', 'bodil_elder_2', 'cato_elder_3', 'dagmar_elder_4', 'einar_elder_5',
    'frida_elder_6', 'gunnar_elder_7', 'helga_elder_8', 'ingrid_elder_9', 'jarle_elder_10',
    'knut_elder_11', 'liv_elder_12', 'morten_elder_13', 'nora_elder_14', 'odd_elder_15',
    'pauline_elder_16', 'rolf_elder_17', 'solveig_elder_18', 'trygve_elder_19', 'unni_elder_20',
    'vidar_elder_21', 'wenche_elder_22', 'asbjorn_elder_23', 'berit_elder_24', 'egil_elder_25',
    'gerd_elder_26', 'hakon_elder_27', 'inger_elder_28', 'jostein_elder_29', 'kirsten_elder_30'
  ];

  elderlySeeds.forEach((seed, index) => {
    const isFemale = index % 2 === 1;
    const skinArr = index < 20 ? LIGHT_SKIN : DARK_SKIN;
    const skinIndex = index % skinArr.length;
    const grayIndex = index % GRAY_HAIR.length;
    const hairArr = isFemale ? FEMALE_HAIR : MALE_HAIR;
    const hairIndex = index % hairArr.length;
    const clothingIndex = index % CLOTHING_COLORS.length;
    
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, {
        skinColor: skinArr[skinIndex],
        hair: hairArr[hairIndex],
        hairColor: GRAY_HAIR[grayIndex],
        eyes: index % 4 === 0 ? 'glasses' : 'open',
        nose: 'wrinkles',
        mouth: ['smile', 'smirk'][index % 2],
        facialHairProbability: !isFemale && index % 2 === 0 ? 100 : 0,
        accessoriesProbability: 0,
        clothingColor: CLOTHING_COLORS[clothingIndex],
        backgroundColor: 'e8e8e8',
      }),
      category: 'elderly',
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
                />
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
