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

// Using DiceBear Lorelei style - simplified for reliability
const getAvatarUrl = (
  seed: string, 
  backgroundColor: string = 'e8f4f8'
) => {
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=70&backgroundColor=${backgroundColor}`;
};

// Generate avatars for each category - simplified
const generateAvatars = () => {
  const categories: { [key: string]: Avatar[] } = {
    blondt: [],
    brunt: [],
    svart: [],
    rodt: [],
    gratt: [],
    fargerikt: [],
  };
  
  let idCounter = 1;

  // BLONDT HÅR (40 avatarer)
  for (let i = 1; i <= 40; i++) {
    categories.blondt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`blonde_girl_${i}`),
    });
  }

  // BRUNT HÅR (40 avatarer)
  for (let i = 1; i <= 40; i++) {
    categories.brunt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`brown_hair_${i}`),
    });
  }

  // SVART HÅR (40 avatarer)
  for (let i = 1; i <= 40; i++) {
    categories.svart.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`black_hair_${i}`),
    });
  }

  // RØDT HÅR (30 avatarer)
  for (let i = 1; i <= 30; i++) {
    categories.rodt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`red_hair_${i}`),
    });
  }

  // GRÅTT HÅR (30 avatarer)
  for (let i = 1; i <= 30; i++) {
    categories.gratt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`gray_hair_${i}`),
    });
  }

  // FARGERIKT HÅR (30 avatarer)
  for (let i = 1; i <= 30; i++) {
    categories.fargerikt.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(`colorful_hair_${i}`),
    });
  }

  return categories;
};

// Pre-generate all avatars
const AVATAR_CATEGORIES_DATA = generateAvatars();

const CATEGORIES = [
  { key: 'blondt', name: 'Blondt hår', icon: '👱' },
  { key: 'brunt', name: 'Brunt hår', icon: '👩' },
  { key: 'svart', name: 'Svart hår', icon: '👩‍🦱' },
  { key: 'rodt', name: 'Rødt hår', icon: '👩‍🦰' },
  { key: 'fargerikt', name: 'Fargerikt hår', icon: '💜' },
  { key: 'gratt', name: 'Grått hår', icon: '🦳' },
];

// Memoized avatar item for better performance
const AvatarItem = memo(({ 
  avatar, 
  isSelected, 
  onSelect 
}: { 
  avatar: Avatar; 
  isSelected: boolean; 
  onSelect: () => void;
}) => {
  return (
    <TouchableOpacity
      style={{
        width: 70,
        height: 70,
        borderRadius: 35,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
        borderWidth: isSelected ? 3 : 2,
        borderColor: isSelected ? colors.accent.primary : 'transparent',
      }}
      onPress={onSelect}
    >
      <Image
        source={{ uri: avatar.url }}
        style={{ width: 70, height: 70 }}
        resizeMode="cover"
      />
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
