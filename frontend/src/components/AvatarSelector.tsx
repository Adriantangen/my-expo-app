import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Dimensions,
  FlatList,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

// Fixed avatar size for 4 columns grid
const AVATAR_SIZE = 70;

interface Avatar {
  id: string;
  url: string;
}

// Using DiceBear Lorelei style WITH COLORS
// Optimized for: big eyes, small mouth, small nose, slim face
// Using PNG format for consistent sizing
const getAvatarUrl = (
  seed: string, 
  skinColor: string, 
  hairColor: string, 
  options: {
    earrings?: boolean;
    glasses?: boolean;
    noBeard?: boolean;
    bald?: boolean;
  } = {},
  backgroundColor: string = 'e8f4f8'
) => {
  // Base URL with cute features: big eyes, small mouth, small nose, slim face
  // Using PNG format (size=80) for consistent rendering
  let url = `https://api.dicebear.com/9.x/lorelei/png?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
  
  // Slim face variants (variant01 and variant02 are slimmer)
  url += '&head=variant01,variant02';
  
  // Big eyes variants (higher numbers tend to be larger/rounder)
  url += '&eyes=variant01,variant02,variant03,variant04,variant05,variant06,variant07,variant08';
  
  // Small/cute mouth variants
  url += '&mouth=happy01,happy02,happy03,happy04,happy05';
  
  // Small nose variants (variant01 and variant02 are smaller)
  url += '&nose=variant01,variant02';
  
  // No beard for cleaner look
  url += '&beardProbability=0';
  
  // Earrings option
  if (options.earrings) {
    url += '&earringsProbability=100';
  } else {
    url += '&earringsProbability=0';
  }
  
  // Glasses option
  if (options.glasses) {
    url += '&glassesProbability=100';
  }
  
  // For bald: use shortest hair variant with matching skin color
  if (options.bald) {
    url += '&hair=variant01';
  }
  
  return url;
};

// Skin colors - more variety with many tones
const LIGHT_SKIN = ['f8d9c4', 'f5d0c5', 'ffe0bd', 'ffdab9', 'ffefd5', 'fff5ee', 'ffe4c4'];
const MEDIUM_SKIN = ['d5a87c', 'c99e6f', 'deb887', 'd2b48c', 'bc8f8f', 'c4a57b', 'b8956b'];
const DARK_SKIN = ['8d5524', 'a56b3a', '6b4423', '5c3317', '704214', '8b6914', '654321'];
const OLIVE_SKIN = ['c4a57b', 'b8956b', 'a38b5f', 'c9a86c', 'd4aa78'];

// Hair colors - distinct from skin colors
const BLONDE_HAIR = ['f2d388', 'e8c36a', 'd4a843', 'daa520', 'ffd700', 'f0e68c', 'eee8aa'];
const BROWN_HAIR = ['5a3825', '4a2c17', '3d2314', '8b4513', '654321', '3b2314', '4b3621'];
const BLACK_HAIR = ['1a1a1a', '0d0d0d', '000000', '1c1c1c', '2d2d2d', '0a0a0a'];
const RED_HAIR = ['b55239', 'a52a2a', '8b0000', 'cd5c5c', 'a0522d', 'b22222', 'd2691e'];
const GRAY_HAIR = ['9e9e9e', 'b0b0b0', 'c4c4c4', '808080', 'a9a9a9', 'd3d3d3'];
const FASHION_HAIR = ['ff69b4', 'ff1493', '9370db', '00ced1', 'da70d6', '8a2be2', '7b68ee', '6a5acd', 'ff6347', '20b2aa', 'ff00ff', '00ffff'];

const BACKGROUND_COLOR = 'e8f4f8';

// All skin colors combined for variety
const ALL_SKIN_COLORS = [...LIGHT_SKIN, ...MEDIUM_SKIN, ...DARK_SKIN, ...OLIVE_SKIN];

// Generate avatars for each category
const generateAvatars = () => {
  const categories: { [key: string]: Avatar[] } = {
    blondt: [],
    brunt: [],
    svart: [],
    rodt: [],
    gratt: [],
    fargerikt: [],
    ingen: [],
  };
  
  let idCounter = 1;

  // BLONDT HÅR (80 avatarer)
  for (let i = 1; i <= 80; i++) {
    const skinColor = ALL_SKIN_COLORS[i % ALL_SKIN_COLORS.length];
    // Skip if hair color is too similar to skin color
    if (skinColor.startsWith('f2d') || skinColor.startsWith('ffd') || skinColor.startsWith('f0e')) continue;
    
    categories.blondt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `blonde_cute_${i}`,
        skinColor,
        BLONDE_HAIR[i % BLONDE_HAIR.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // BRUNT HÅR (120 avatarer - flere brunetter)
  for (let i = 1; i <= 120; i++) {
    const skinColor = i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : 
                      (i % 3 === 0 ? DARK_SKIN[i % DARK_SKIN.length] : OLIVE_SKIN[i % OLIVE_SKIN.length]);
    
    categories.brunt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `brown_cute_${i}`,
        skinColor,
        BROWN_HAIR[i % BROWN_HAIR.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // SVART HÅR (80 avatarer)
  for (let i = 1; i <= 80; i++) {
    const skinColor = ALL_SKIN_COLORS[i % ALL_SKIN_COLORS.length];
    categories.svart.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `black_cute_${i}`,
        skinColor,
        BLACK_HAIR[i % BLACK_HAIR.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // RØDT HÅR (60 avatarer)
  for (let i = 1; i <= 60; i++) {
    const skinColor = i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length];
    categories.rodt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `red_cute_${i}`,
        skinColor,
        RED_HAIR[i % RED_HAIR.length],
        { earrings: i % 3 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // GRÅTT HÅR (60 avatarer)
  for (let i = 1; i <= 60; i++) {
    const skinColor = ALL_SKIN_COLORS[i % ALL_SKIN_COLORS.length];
    categories.gratt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `gray_cute_${i}`,
        skinColor,
        GRAY_HAIR[i % GRAY_HAIR.length],
        { earrings: i % 3 === 0, glasses: i % 5 === 0 },
        BACKGROUND_COLOR
      ),
    });
  }

  // FARGERIKT HÅR (60 avatarer)
  for (let i = 1; i <= 60; i++) {
    const skinColor = i % 2 === 0 ? LIGHT_SKIN[i % LIGHT_SKIN.length] : MEDIUM_SKIN[i % MEDIUM_SKIN.length];
    categories.fargerikt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `fashion_cute_${i}`,
        skinColor,
        FASHION_HAIR[i % FASHION_HAIR.length],
        { earrings: true },
        BACKGROUND_COLOR
      ),
    });
  }

  // INGEN HÅR / SKALLET (60 avatarer) - use skin-matching hair color for bald look
  for (let i = 1; i <= 60; i++) {
    const skinColor = ALL_SKIN_COLORS[i % ALL_SKIN_COLORS.length];
    // Use same color for hair as skin to simulate bald, with minimal hair variant
    categories.ingen.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(
        `bald_cute_${i}`,
        skinColor,
        skinColor, // Hair color matches skin for bald effect
        { earrings: i % 3 === 0, bald: true },
        BACKGROUND_COLOR
      ),
    });
  }

  return categories;
};

// Pre-generate all avatars
const AVATAR_CATEGORIES_DATA = generateAvatars();

const CATEGORIES = [
  { key: 'blondt', name: 'Blondt', icon: '👱' },
  { key: 'brunt', name: 'Brunt', icon: '👩' },
  { key: 'svart', name: 'Svart', icon: '👩‍🦱' },
  { key: 'rodt', name: 'Rødt', icon: '👩‍🦰' },
  { key: 'gratt', name: 'Grått', icon: '🦳' },
  { key: 'fargerikt', name: 'Fargerikt', icon: '💜' },
  { key: 'ingen', name: 'Ingen hår', icon: '👨‍🦲' },
];

// Memoized avatar item for better performance
// Use native img tag for web to fix sizing issues with SVGs
const AvatarItem = memo(({ 
  avatar, 
  isSelected, 
  onSelect 
}: { 
  avatar: Avatar; 
  isSelected: boolean; 
  onSelect: () => void;
}) => {
  const renderImage = () => {
    if (Platform.OS === 'web') {
      return (
        <img
          src={avatar.url}
          alt="avatar"
          style={{
            width: 66,
            height: 66,
            borderRadius: 33,
            objectFit: 'cover',
          }}
        />
      );
    }
    return (
      <Image
        source={{ uri: avatar.url }}
        style={{ width: 66, height: 66, borderRadius: 33 }}
        resizeMode="cover"
      />
    );
  };

  return (
    <TouchableOpacity
      style={[
        {
          width: 70,
          height: 70,
          borderRadius: 35,
          overflow: 'hidden',
          backgroundColor: '#f0f0f0',
          borderWidth: isSelected ? 3 : 2,
          borderColor: isSelected ? colors.accent.primary : 'transparent',
          justifyContent: 'center',
          alignItems: 'center',
        }
      ]}
      onPress={onSelect}
    >
      {renderImage()}
      {isSelected && (
        <View style={styles.checkmark}>
          <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
        </View>
      )}
    </TouchableOpacity>
  );
});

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
  const [expandedCategory, setExpandedCategory] = useState<string | null>('blondt');

  const toggleCategory = useCallback((categoryKey: string) => {
    setExpandedCategory(prev => prev === categoryKey ? null : categoryKey);
  }, []);

  const handleSelectAvatar = useCallback((avatar: Avatar) => {
    setSelectedAvatar(avatar.id);
  }, []);

  const handleSave = useCallback(() => {
    if (selectedAvatar) {
      for (const key of Object.keys(AVATAR_CATEGORIES_DATA)) {
        const avatar = AVATAR_CATEGORIES_DATA[key].find(a => a.id === selectedAvatar);
        if (avatar) {
          onSelectAvatar(avatar.url, avatar.id);
          onClose();
          return;
        }
      }
    }
  }, [selectedAvatar, onSelectAvatar, onClose]);

  const getSelectedAvatarUrl = useCallback(() => {
    if (!selectedAvatar) return null;
    for (const key of Object.keys(AVATAR_CATEGORIES_DATA)) {
      const avatar = AVATAR_CATEGORIES_DATA[key].find(a => a.id === selectedAvatar);
      if (avatar) return avatar.url;
    }
    return null;
  }, [selectedAvatar]);

  React.useEffect(() => {
    if (visible) {
      setExpandedCategory('blondt');
    }
  }, [visible]);

  const totalAvatars = Object.values(AVATAR_CATEGORIES_DATA).reduce((sum, arr) => sum + arr.length, 0);

  const renderAvatarItem = useCallback(({ item }: { item: Avatar }) => (
    <AvatarItem
      avatar={item}
      isSelected={selectedAvatar === item.id}
      onSelect={() => handleSelectAvatar(item)}
    />
  ), [selectedAvatar, handleSelectAvatar]);

  const keyExtractor = useCallback((item: Avatar) => item.id, []);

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
            <Text style={[styles.saveText, !selectedAvatar && styles.saveTextDisabled]}>Lagre</Text>
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <FlatList
          data={CATEGORIES}
          keyExtractor={(item) => item.key}
          style={styles.categoryList}
          contentContainerStyle={styles.categoryListContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: category }) => {
            const isExpanded = expandedCategory === category.key;
            const categoryAvatars = AVATAR_CATEGORIES_DATA[category.key] || [];
            
            return (
              <View style={styles.categorySection}>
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

                {isExpanded && (
                  <View style={styles.avatarGrid}>
                    {categoryAvatars.map((avatar) => (
                      <AvatarItem
                        key={avatar.id}
                        avatar={avatar}
                        isSelected={selectedAvatar === avatar.id}
                        onSelect={() => handleSelectAvatar(avatar)}
                      />
                    ))}
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            <Text style={styles.endMessage}>Totalt {totalAvatars} avatarer</Text>
          }
        />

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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  saveButtonDisabled: {
    backgroundColor: colors.ui.border,
  },
  saveText: {
    color: '#fff',
    fontWeight: typography.weights.semibold as any,
  },
  saveTextDisabled: {
    color: colors.text.tertiary,
  },
  categoryList: {
    flex: 1,
  },
  categoryListContent: {
    padding: spacing.lg,
    paddingBottom: 100,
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
  gridContainer: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  avatarItem: {
    width: 70,
    height: 70,
    maxWidth: 70,
    maxHeight: 70,
    borderRadius: 35,
    overflow: 'hidden',
    backgroundColor: colors.background.secondary,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarItemSelected: {
    borderColor: colors.accent.primary,
    borderWidth: 3,
  },
  avatarImage: {
    width: 70,
    height: 70,
    maxWidth: 70,
    maxHeight: 70,
  },
  checkmark: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.background.card,
    borderRadius: 10,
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
