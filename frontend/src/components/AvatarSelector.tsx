import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../theme';
import { useTranslation } from 'react-i18next';

// Avatar data - diverse avatars without categories
// Includes: light skin, dark skin, younger, older
// Black/white avatars at the bottom
// Using DiceBear skinColor and hairColor parameters for diversity

interface AvatarStyle {
  id: string;
  seed: string;
  style: string;
  skinColor?: string;
  hairColor?: string;
}

const AVATAR_STYLES: AvatarStyle[] = [
  // ===== KVINNER MED BLOMSTER I HÅRET (brukerens favoritt) =====
  { id: 'flowers1', seed: 'Jasmine', style: 'lorelei', hairColor: '8b6914' },
  { id: 'flowers2', seed: 'Rose', style: 'lorelei', hairColor: '9a7b4f' },
  { id: 'flowers3', seed: 'Violet', style: 'lorelei', hairColor: 'a67b5b' },
  { id: 'flowers4', seed: 'Daisy', style: 'lorelei', hairColor: '9e8b6e' },

  // ===== ALLE KVINNER FØRST =====
  // Populære kvinnenavn
  { id: 'woman1', seed: 'Emma', style: 'avataaars' },
  { id: 'woman2', seed: 'Olivia', style: 'avataaars' },
  { id: 'woman3', seed: 'Sophia', style: 'avataaars' },
  { id: 'woman4', seed: 'Isabella', style: 'avataaars' },
  { id: 'woman5', seed: 'Mia', style: 'avataaars' },
  { id: 'woman6', seed: 'Charlotte', style: 'avataaars' },
  { id: 'woman7', seed: 'Amelia', style: 'avataaars' },
  { id: 'woman8', seed: 'Harper', style: 'avataaars' },
  { id: 'woman9', seed: 'Evelyn', style: 'avataaars' },
  { id: 'woman10', seed: 'Abigail', style: 'avataaars' },
  { id: 'woman11', seed: 'Emily', style: 'avataaars' },
  { id: 'woman12', seed: 'Elizabeth', style: 'avataaars' },
  { id: 'woman13', seed: 'Sofia', style: 'avataaars' },
  { id: 'woman14', seed: 'Avery', style: 'avataaars' },
  { id: 'woman15', seed: 'Ella', style: 'avataaars' },
  { id: 'woman16', seed: 'Scarlett', style: 'avataaars' },
  { id: 'woman17', seed: 'Grace', style: 'avataaars' },
  { id: 'woman18', seed: 'Chloe', style: 'avataaars' },
  { id: 'woman19', seed: 'Victoria', style: 'avataaars' },
  { id: 'woman20', seed: 'Riley', style: 'avataaars' },

  // Norske/skandinaviske kvinner
  { id: 'woman_no1', seed: 'Ingrid', style: 'avataaars' },
  { id: 'woman_no2', seed: 'Astrid', style: 'avataaars' },
  { id: 'woman_no3', seed: 'Freya', style: 'avataaars' },
  { id: 'woman_no4', seed: 'Sigrid', style: 'avataaars' },
  { id: 'woman_no5', seed: 'Liv', style: 'avataaars' },
  { id: 'woman_no6', seed: 'Nora', style: 'avataaars' },
  { id: 'woman_no7', seed: 'Maja', style: 'avataaars' },
  { id: 'woman_no8', seed: 'Thea', style: 'avataaars' },
  { id: 'woman_no9', seed: 'Hedda', style: 'avataaars' },
  { id: 'woman_no10', seed: 'Solveig', style: 'avataaars' },
  { id: 'woman_no11', seed: 'Elin', style: 'avataaars' },
  { id: 'woman_no12', seed: 'Silje', style: 'avataaars' },

  // Internasjonale kvinner
  { id: 'woman_int1', seed: 'Fatima', style: 'avataaars' },
  { id: 'woman_int2', seed: 'Aisha', style: 'avataaars' },
  { id: 'woman_int3', seed: 'Yuki', style: 'avataaars' },
  { id: 'woman_int4', seed: 'Priya', style: 'avataaars' },
  { id: 'woman_int5', seed: 'Maria', style: 'avataaars' },
  { id: 'woman_int6', seed: 'Anna', style: 'avataaars' },
  { id: 'woman_int7', seed: 'Elena', style: 'avataaars' },
  { id: 'woman_int8', seed: 'Sara', style: 'avataaars' },
  { id: 'woman_int9', seed: 'Leila', style: 'avataaars' },
  { id: 'woman_int10', seed: 'Mei', style: 'avataaars' },
  { id: 'woman_int11', seed: 'Sana', style: 'avataaars' },
  { id: 'woman_int12', seed: 'Zara', style: 'avataaars' },
  { id: 'woman_int13', seed: 'Lucia', style: 'avataaars' },
  { id: 'woman_int14', seed: 'Carmen', style: 'avataaars' },
  { id: 'woman_int15', seed: 'Natasha', style: 'avataaars' },
  { id: 'woman_int16', seed: 'Katya', style: 'avataaars' },

  // Flere kvinner
  { id: 'woman_ex1', seed: 'Hannah', style: 'avataaars' },
  { id: 'woman_ex2', seed: 'Lily', style: 'avataaars' },
  { id: 'woman_ex3', seed: 'Zoey', style: 'avataaars' },
  { id: 'woman_ex4', seed: 'Penelope', style: 'avataaars' },
  { id: 'woman_ex5', seed: 'Layla', style: 'avataaars' },
  { id: 'woman_ex6', seed: 'Aria', style: 'avataaars' },
  { id: 'woman_ex7', seed: 'Nadia', style: 'avataaars' },
  { id: 'woman_ex8', seed: 'Luna', style: 'avataaars' },
  { id: 'woman_ex9', seed: 'Stella', style: 'avataaars' },
  { id: 'woman_ex10', seed: 'Aurora', style: 'avataaars' },

  // ===== ALLE MENN NEDERST =====
  // Populære mannsnavn
  { id: 'man1', seed: 'Erik', style: 'avataaars' },
  { id: 'man2', seed: 'Lars', style: 'avataaars' },
  { id: 'man3', seed: 'Magnus', style: 'avataaars' },
  { id: 'man4', seed: 'Jonas', style: 'avataaars' },
  { id: 'man5', seed: 'Oscar', style: 'avataaars' },
  { id: 'man6', seed: 'William', style: 'avataaars' },
  { id: 'man7', seed: 'Oliver', style: 'avataaars' },
  { id: 'man8', seed: 'Noah', style: 'avataaars' },
  { id: 'man9', seed: 'Elias', style: 'avataaars' },
  { id: 'man10', seed: 'Lucas', style: 'avataaars' },
  { id: 'man11', seed: 'Liam', style: 'avataaars' },
  { id: 'man12', seed: 'Emil', style: 'avataaars' },
  { id: 'man13', seed: 'Jakob', style: 'avataaars' },
  { id: 'man14', seed: 'Axel', style: 'avataaars' },
  { id: 'man15', seed: 'Filip', style: 'avataaars' },
  { id: 'man16', seed: 'Theodor', style: 'avataaars' },
  { id: 'man17', seed: 'Henrik', style: 'avataaars' },
  { id: 'man18', seed: 'Kasper', style: 'avataaars' },
  { id: 'man19', seed: 'Markus', style: 'avataaars' },
  { id: 'man20', seed: 'Sebastian', style: 'avataaars' },

  // Norske/skandinaviske menn
  { id: 'man_no1', seed: 'Ole', style: 'avataaars' },
  { id: 'man_no2', seed: 'Sven', style: 'avataaars' },
  { id: 'man_no3', seed: 'Bjorn', style: 'avataaars' },
  { id: 'man_no4', seed: 'Leif', style: 'avataaars' },
  { id: 'man_no5', seed: 'Olav', style: 'avataaars' },
  { id: 'man_no6', seed: 'Trond', style: 'avataaars' },
  { id: 'man_no7', seed: 'Knut', style: 'avataaars' },
  { id: 'man_no8', seed: 'Arne', style: 'avataaars' },
  { id: 'man_no9', seed: 'Gunnar', style: 'avataaars' },
  { id: 'man_no10', seed: 'Harald', style: 'avataaars' },
  { id: 'man_no11', seed: 'Kristian', style: 'avataaars' },
  { id: 'man_no12', seed: 'Torbjorn', style: 'avataaars' },

  // Internasjonale menn
  { id: 'man_int1', seed: 'Ahmed', style: 'avataaars' },
  { id: 'man_int2', seed: 'Omar', style: 'avataaars' },
  { id: 'man_int3', seed: 'Yusuf', style: 'avataaars' },
  { id: 'man_int4', seed: 'Carlos', style: 'avataaars' },
  { id: 'man_int5', seed: 'Marco', style: 'avataaars' },
  { id: 'man_int6', seed: 'Pierre', style: 'avataaars' },
  { id: 'man_int7', seed: 'Hans', style: 'avataaars' },
  { id: 'man_int8', seed: 'Ivan', style: 'avataaars' },
  { id: 'man_int9', seed: 'Kenji', style: 'avataaars' },
  { id: 'man_int10', seed: 'Raj', style: 'avataaars' },
  { id: 'man_int11', seed: 'James', style: 'avataaars' },
  { id: 'man_int12', seed: 'Michael', style: 'avataaars' },
  { id: 'man_int13', seed: 'Ali', style: 'avataaars' },
  { id: 'man_int14', seed: 'Wei', style: 'avataaars' },
  { id: 'man_int15', seed: 'Andrei', style: 'avataaars' },
  { id: 'man_int16', seed: 'Mohammed', style: 'avataaars' },

  // Flere menn
  { id: 'man_ex1', seed: 'David', style: 'avataaars' },
  { id: 'man_ex2', seed: 'Alexander', style: 'avataaars' },
  { id: 'man_ex3', seed: 'Daniel', style: 'avataaars' },
  { id: 'man_ex4', seed: 'Benjamin', style: 'avataaars' },
  { id: 'man_ex5', seed: 'Samuel', style: 'avataaars' },
  { id: 'man_ex6', seed: 'Nathan', style: 'avataaars' },
  { id: 'man_ex7', seed: 'Thomas', style: 'avataaars' },
  { id: 'man_ex8', seed: 'Christian', style: 'avataaars' },
  { id: 'man_ex9', seed: 'Adrian', style: 'avataaars' },
  { id: 'man_ex10', seed: 'Victor', style: 'avataaars' },
];
  { id: 'fun6', seed: 'Rainbow', style: 'avataaars' },
  { id: 'fun7', seed: 'Breeze', style: 'avataaars' },
  { id: 'fun8', seed: 'Wave', style: 'avataaars' },
];

const getAvatarUrl = (avatar: AvatarStyle, size: number = 64) => {
  // Use SVG format for much faster loading (smaller file size than PNG)
  let url = `https://api.dicebear.com/7.x/${avatar.style}/svg?seed=${avatar.seed}&size=${size}&backgroundColor=transparent`;
  
  if (avatar.skinColor) {
    url += `&skinColor=${avatar.skinColor}`;
  }
  if (avatar.hairColor) {
    url += `&hairColor=${avatar.hairColor}`;
  }
  
  return url;
};

interface AvatarSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarId: string, avatarUrl: string) => void;
  currentAvatarId?: string;
}

export default function AvatarSelector({ 
  visible, 
  onClose, 
  onSelectAvatar, 
  currentAvatarId 
}: AvatarSelectorProps) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(currentAvatarId || null);
  const [visibleCount, setVisibleCount] = useState(15); // Start with only 15 avatars for fast loading
  const [loadingMore, setLoadingMore] = useState(false);

  const handleSelect = (avatar: typeof AVATAR_STYLES[0]) => {
    setSelectedId(avatar.id);
  };

  const handleConfirm = () => {
    if (selectedId) {
      const avatar = AVATAR_STYLES.find(a => a.id === selectedId);
      if (avatar) {
        const avatarUrl = getAvatarUrl({ ...avatar }, 256);
        onSelectAvatar(selectedId, avatarUrl);
      }
    }
    onClose();
  };

  const loadMore = () => {
    if (visibleCount < AVATAR_STYLES.length && !loadingMore) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + 30, AVATAR_STYLES.length));
        setLoadingMore(false);
      }, 100);
    }
  };

  // Reset visible count when modal opens
  React.useEffect(() => {
    if (visible) {
      setVisibleCount(15);
    }
  }, [visible]);

  const visibleAvatars = AVATAR_STYLES.slice(0, visibleCount);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('chooseAvatar') || 'Velg avatar'}</Text>
          <TouchableOpacity 
            onPress={handleConfirm} 
            style={[styles.confirmButton, !selectedId && styles.confirmButtonDisabled]}
            disabled={!selectedId}
          >
            <Text style={[styles.confirmText, !selectedId && styles.confirmTextDisabled]}>
              {t('choose') || 'Velg'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Preview */}
        <View style={styles.previewSection}>
          {selectedId ? (
            <View style={styles.previewContainer}>
              <Image
                source={{ uri: (() => {
                  const avatar = AVATAR_STYLES.find(a => a.id === selectedId);
                  return avatar ? getAvatarUrl({ ...avatar }, 200) : '';
                })()}}
                style={styles.previewImage}
              />
            </View>
          ) : (
            <View style={styles.previewPlaceholder}>
              <Ionicons name="person-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.previewText}>{t('selectAvatarBelow') || 'Velg en avatar nedenfor'}</Text>
            </View>
          )}
        </View>

        {/* Avatar Grid - No Categories */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const paddingToBottom = 50;
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom) {
              loadMore();
            }
          }}
          scrollEventThrottle={400}
        >
          <View style={styles.avatarGrid}>
            {visibleAvatars.map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar, 80) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
          {visibleCount < AVATAR_STYLES.length && (
            <TouchableOpacity 
              style={styles.loadMoreButton}
              onPress={loadMore}
            >
              <Text style={styles.loadMoreText}>
                {loadingMore ? 'Laster...' : `Vis flere (${AVATAR_STYLES.length - visibleCount} igjen)`}
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

// Helper function to get avatar URL by ID
export const getAvatarById = (avatarId: string): string | null => {
  const avatar = AVATAR_STYLES.find(a => a.id === avatarId);
  if (avatar) {
    return getAvatarUrl({ ...avatar }, 256);
  }
  return null;
};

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
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  confirmButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  confirmTextDisabled: {
    color: colors.text.inverse,
  },
  previewSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.background.secondary,
  },
  previewContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.card,
    overflow: 'hidden',
    ...shadows.lg,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.md,
  },
  avatarItem: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.card,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadows.sm,
  },
  avatarItemSelected: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  checkmark: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.background.card,
    borderRadius: 10,
  },
  loadMoreButton: {
    backgroundColor: colors.accent.tertiary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginVertical: spacing.lg,
    marginHorizontal: spacing.xl,
  },
  loadMoreText: {
    color: colors.accent.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
