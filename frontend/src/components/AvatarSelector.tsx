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

// Using DiceBear Lorelei style - simple URL generation with seed
const getAvatarUrl = (seed: string, backgroundColor: string = 'e8f4f8') => {
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}`;
};

// Common background
const BACKGROUND_COLOR = 'e8f4f8';

// Generate all avatars - Total 150
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // GLAM WOMEN (25) - Fashionable seeds
  // ============================================
  const glamSeeds = [
    'isabella_glam', 'sofia_glam', 'olivia_glam', 'emma_glam', 'ava_glam',
    'mia_glam', 'luna_glam', 'camila_glam', 'aria_glam', 'scarlett_glam',
    'penelope_glam', 'layla_glam', 'chloe_glam', 'victoria_glam', 'madison_glam',
    'elena_glam', 'hannah_glam', 'addison_glam', 'eleanor_glam', 'natalie_glam',
    'zoe_glam', 'lily_glam', 'aurora_glam', 'violet_glam', 'stella_glam'
  ];
  
  glamSeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
    });
  });

  // ============================================
  // WOMEN - LIGHT SKIN (30)
  // ============================================
  const womenLightSeeds = [
    'anna_light', 'bella_light', 'clara_light', 'diana_light', 'eva_light',
    'fiona_light', 'grace_light', 'heidi_light', 'iris_light', 'julia_light',
    'karen_light', 'linda_light', 'maria_light', 'nina_light', 'olga_light',
    'petra_light', 'quinn_light', 'rosa_light', 'sara_light', 'tina_light',
    'uma_light', 'vera_light', 'wendy_light', 'xena_light', 'yara_light',
    'zara_light', 'alice_light', 'beth_light', 'carol_light', 'dawn_light'
  ];
  
  womenLightSeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
    });
  });

  // ============================================
  // WOMEN - DARK SKIN (25)
  // ============================================
  const womenDarkSeeds = [
    'amara_dark', 'binta_dark', 'chiamaka_dark', 'dalia_dark', 'ebony_dark',
    'fatima_dark', 'grace_dark', 'halima_dark', 'imani_dark', 'jasmine_dark',
    'keisha_dark', 'lila_dark', 'makeda_dark', 'nia_dark', 'oni_dark',
    'penda_dark', 'queen_dark', 'rashida_dark', 'sade_dark', 'tanika_dark',
    'uma_dark', 'violet_dark', 'wanda_dark', 'xaria_dark', 'yara_dark'
  ];
  
  womenDarkSeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
    });
  });

  // ============================================
  // MEN - LIGHT SKIN (30)
  // ============================================
  const menLightSeeds = [
    'anders_man', 'bjorn_man', 'carl_man', 'david_man', 'erik_man',
    'fredrik_man', 'gustav_man', 'henrik_man', 'ivar_man', 'johan_man',
    'karl_man', 'lars_man', 'magnus_man', 'nils_man', 'olav_man',
    'per_man', 'quentin_man', 'ragnar_man', 'sven_man', 'tor_man',
    'ulf_man', 'viktor_man', 'william_man', 'xavier_man', 'yngve_man',
    'zander_man', 'aksel_man', 'bernt_man', 'christian_man', 'daniel_man'
  ];
  
  menLightSeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
    });
  });

  // ============================================
  // MEN - DARK SKIN (20)
  // ============================================
  const menDarkSeeds = [
    'abdul_dark_man', 'bakari_dark_man', 'chioke_dark_man', 'darius_dark_man', 'emmanuel_dark_man',
    'frank_dark_man', 'gerald_dark_man', 'hakeem_dark_man', 'isaiah_dark_man', 'jamal_dark_man',
    'kwame_dark_man', 'leron_dark_man', 'malik_dark_man', 'nelson_dark_man', 'omar_dark_man',
    'prince_dark_man', 'quincy_dark_man', 'raheem_dark_man', 'samuel_dark_man', 'terrence_dark_man'
  ];
  
  menDarkSeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
    });
  });

  // ============================================
  // ELDERLY (20) - Gray hair
  // ============================================
  const elderlySeeds = [
    'grandma_agatha', 'grandpa_albert', 'nana_betty', 'grandpa_charles', 'grandma_dorothy',
    'grandpa_edward', 'nana_florence', 'grandpa_george', 'grandma_helen', 'grandpa_ivan',
    'nana_josephine', 'grandpa_kenneth', 'grandma_lillian', 'grandpa_martin', 'nana_norma',
    'grandpa_oscar', 'grandma_pauline', 'grandpa_richard', 'nana_sylvia', 'grandpa_thomas'
  ];
  
  elderlySeeds.forEach((seed) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, BACKGROUND_COLOR),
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
