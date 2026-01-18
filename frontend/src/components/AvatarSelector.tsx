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
