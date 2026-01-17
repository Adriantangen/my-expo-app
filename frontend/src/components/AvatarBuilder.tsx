import React, { useState, useEffect } from 'react';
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
import { colors, typography, spacing, borderRadius, shadows } from '../theme';
import { useTranslation } from 'react-i18next';

// Avatar customization options
const SKIN_TONES = [
  { id: 'light', color: 'ffdbb4', label: 'Lys' },
  { id: 'light_medium', color: 'edb98a', label: 'Lys medium' },
  { id: 'medium', color: 'd08b5b', label: 'Medium' },
  { id: 'medium_dark', color: 'ae5d29', label: 'Medium mørk' },
  { id: 'dark', color: '614335', label: 'Mørk' },
];

const HAIR_STYLES = [
  { id: 'longHairStraight', label: 'Langt rett' },
  { id: 'longHairCurly', label: 'Langt krøllete' },
  { id: 'longHairBob', label: 'Bob' },
  { id: 'shortHairShortFlat', label: 'Kort flatt' },
  { id: 'shortHairShortWaved', label: 'Kort bølget' },
  { id: 'shortHairShortCurly', label: 'Kort krøllete' },
  { id: 'shortHairSides', label: 'Kort sider' },
  { id: 'noHair', label: 'Ingen hår' },
];

const HAIR_COLORS = [
  { id: 'black', color: '2c1b18', label: 'Svart' },
  { id: 'brown', color: '724133', label: 'Brun' },
  { id: 'brunette', color: 'a55728', label: 'Brunette' },
  { id: 'blonde', color: 'e8e1e1', label: 'Blond' },
  { id: 'auburn', color: 'c93305', label: 'Auburn' },
  { id: 'red', color: 'b58143', label: 'Rød' },
  { id: 'gray', color: 'ecdcbf', label: 'Grå' },
];

const EYE_TYPES = [
  { id: 'default', label: 'Normal' },
  { id: 'happy', label: 'Glad' },
  { id: 'wink', label: 'Blunk' },
  { id: 'surprised', label: 'Overrasket' },
  { id: 'side', label: 'Til siden' },
  { id: 'squint', label: 'Smale' },
];

const EYEBROW_TYPES = [
  { id: 'default', label: 'Normal' },
  { id: 'flatNatural', label: 'Flat' },
  { id: 'raisedExcited', label: 'Hevet' },
  { id: 'upDown', label: 'Opp/ned' },
  { id: 'angry', label: 'Sint' },
];

const MOUTH_TYPES = [
  { id: 'default', label: 'Normal' },
  { id: 'smile', label: 'Smil' },
  { id: 'twinkle', label: 'Glimt' },
  { id: 'serious', label: 'Seriøs' },
  { id: 'tongue', label: 'Tunge' },
];

const FACIAL_HAIR = [
  { id: 'blank', label: 'Ingen' },
  { id: 'beardLight', label: 'Lett skjegg' },
  { id: 'beardMedium', label: 'Medium skjegg' },
  { id: 'moustacheFancy', label: 'Bart' },
  { id: 'moustacheMagnum', label: 'Stor bart' },
];

const ACCESSORIES = [
  { id: 'blank', label: 'Ingen' },
  { id: 'round', label: 'Runde briller' },
  { id: 'prescription01', label: 'Vanlige briller' },
  { id: 'sunglasses', label: 'Solbriller' },
];

const CLOTHING = [
  { id: 'blazerShirt', label: 'Blazer' },
  { id: 'blazerSweater', label: 'Genser' },
  { id: 'collarSweater', label: 'Krage' },
  { id: 'hoodie', label: 'Hettegenser' },
  { id: 'shirtCrewNeck', label: 'T-skjorte' },
  { id: 'shirtVNeck', label: 'V-hals' },
];

const CLOTHING_COLORS = [
  { id: 'black', color: '262e33', label: 'Svart' },
  { id: 'blue', color: '65c9ff', label: 'Blå' },
  { id: 'gray', color: '929598', label: 'Grå' },
  { id: 'red', color: 'ff5c5c', label: 'Rød' },
  { id: 'pink', color: 'ffafb9', label: 'Rosa' },
  { id: 'green', color: 'a7ffc4', label: 'Grønn' },
  { id: 'white', color: 'ffffff', label: 'Hvit' },
];

interface AvatarBuilderProps {
  visible: boolean;
  onClose: () => void;
  onSaveAvatar: (avatarUrl: string, avatarConfig: AvatarConfig) => void;
  initialConfig?: AvatarConfig;
}

export interface AvatarConfig {
  skin: string;
  hairStyle: string;
  hairColor: string;
  eyes: string;
  eyebrows: string;
  mouth: string;
  facialHair: string;
  accessories: string;
  clothing: string;
  clothingColor: string;
}

const DEFAULT_CONFIG: AvatarConfig = {
  skin: 'ffdbb4',
  hairStyle: 'longHairStraight',
  hairColor: '724133',
  eyes: 'default',
  eyebrows: 'default',
  mouth: 'smile',
  facialHair: 'blank',
  accessories: 'blank',
  clothing: 'blazerShirt',
  clothingColor: '65c9ff',
};

export const getAvatarUrlFromConfig = (config: AvatarConfig, size: number = 256): string => {
  // Create a unique seed that combines all config options
  // This creates a deterministic avatar that changes when user changes options
  const seed = [
    config.skin,
    config.hairStyle,
    config.hairColor,
    config.eyes,
    config.eyebrows,
    config.mouth,
    config.facialHair,
    config.accessories,
    config.clothing,
    config.clothingColor
  ].join('-');
  
  // Use big-smile style which produces nice, varied avatars
  return `https://api.dicebear.com/9.x/big-smile/png?seed=${encodeURIComponent(seed)}&size=${size}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
};

type CategoryKey = 'skin' | 'hair' | 'face' | 'extras';

export default function AvatarBuilder({ 
  visible, 
  onClose, 
  onSaveAvatar,
  initialConfig 
}: AvatarBuilderProps) {
  const { t } = useTranslation();
  const [config, setConfig] = useState<AvatarConfig>(initialConfig || DEFAULT_CONFIG);
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('skin');

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    }
  }, [initialConfig]);

  const updateConfig = (key: keyof AvatarConfig, value: string) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    const avatarUrl = getAvatarUrlFromConfig(config);
    onSaveAvatar(avatarUrl, config);
    onClose();
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  const categories: { key: CategoryKey; label: string; icon: string }[] = [
    { key: 'skin', label: 'Hud', icon: 'person' },
    { key: 'hair', label: 'Hår', icon: 'cut' },
    { key: 'face', label: 'Ansikt', icon: 'eye' },
    { key: 'extras', label: 'Ekstra', icon: 'shirt' },
  ];

  const renderOptionButton = (
    options: { id: string; label: string; color?: string }[],
    currentValue: string,
    onSelect: (id: string) => void,
    showColor: boolean = false
  ) => (
    <View style={styles.optionsGrid}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[
            styles.optionButton,
            currentValue === option.id && styles.optionButtonSelected,
          ]}
          onPress={() => onSelect(option.id)}
        >
          {showColor && option.color ? (
            <View style={[styles.colorCircle, { backgroundColor: `#${option.color}` }]} />
          ) : null}
          <Text style={[
            styles.optionText,
            currentValue === option.id && styles.optionTextSelected,
          ]}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderColorPicker = (
    colors: { id: string; color: string; label: string }[],
    currentValue: string,
    onSelect: (color: string) => void
  ) => (
    <View style={styles.colorGrid}>
      {colors.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.colorButton,
            { backgroundColor: `#${item.color}` },
            currentValue === item.color && styles.colorButtonSelected,
          ]}
          onPress={() => onSelect(item.color)}
        >
          {currentValue === item.color && (
            <Ionicons name="checkmark" size={20} color={item.color === 'ffffff' || item.color === 'e8e1e1' || item.color === 'ecdcbf' ? '#000' : '#fff'} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCategoryContent = () => {
    switch (activeCategory) {
      case 'skin':
        return (
          <View>
            <Text style={styles.sectionTitle}>Hudfarge</Text>
            {renderColorPicker(SKIN_TONES, config.skin, (color) => updateConfig('skin', color))}
          </View>
        );
      
      case 'hair':
        return (
          <View>
            <Text style={styles.sectionTitle}>Frisyre</Text>
            {renderOptionButton(HAIR_STYLES, config.hairStyle, (id) => updateConfig('hairStyle', id))}
            
            <Text style={styles.sectionTitle}>Hårfarge</Text>
            {renderColorPicker(HAIR_COLORS, config.hairColor, (color) => updateConfig('hairColor', color))}
          </View>
        );
      
      case 'face':
        return (
          <View>
            <Text style={styles.sectionTitle}>Øyne</Text>
            {renderOptionButton(EYE_TYPES, config.eyes, (id) => updateConfig('eyes', id))}
            
            <Text style={styles.sectionTitle}>Øyenbryn</Text>
            {renderOptionButton(EYEBROW_TYPES, config.eyebrows, (id) => updateConfig('eyebrows', id))}
            
            <Text style={styles.sectionTitle}>Munn</Text>
            {renderOptionButton(MOUTH_TYPES, config.mouth, (id) => updateConfig('mouth', id))}
            
            <Text style={styles.sectionTitle}>Skjegg</Text>
            {renderOptionButton(FACIAL_HAIR, config.facialHair, (id) => updateConfig('facialHair', id))}
          </View>
        );
      
      case 'extras':
        return (
          <View>
            <Text style={styles.sectionTitle}>Tilbehør</Text>
            {renderOptionButton(ACCESSORIES, config.accessories, (id) => updateConfig('accessories', id))}
            
            <Text style={styles.sectionTitle}>Klær</Text>
            {renderOptionButton(CLOTHING, config.clothing, (id) => updateConfig('clothing', id))}
            
            <Text style={styles.sectionTitle}>Klærfarge</Text>
            {renderColorPicker(CLOTHING_COLORS, config.clothingColor, (color) => updateConfig('clothingColor', color))}
          </View>
        );
      
      default:
        return null;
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
          <Text style={styles.title}>Lag din avatar</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveText}>Lagre</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar Preview */}
        <View style={styles.previewSection}>
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: getAvatarUrlFromConfig(config, 200) }}
              style={styles.previewImage}
            />
          </View>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Ionicons name="refresh" size={16} color={colors.accent.primary} />
            <Text style={styles.resetText}>Nullstill</Text>
          </TouchableOpacity>
        </View>

        {/* Category Tabs */}
        <View style={styles.categoryTabs}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.categoryTab,
                activeCategory === cat.key && styles.categoryTabActive,
              ]}
              onPress={() => setActiveCategory(cat.key)}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={20} 
                color={activeCategory === cat.key ? colors.accent.primary : colors.text.tertiary} 
              />
              <Text style={[
                styles.categoryTabText,
                activeCategory === cat.key && styles.categoryTabTextActive,
              ]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Options */}
        <ScrollView 
          style={styles.optionsContainer}
          contentContainerStyle={styles.optionsContent}
          showsVerticalScrollIndicator={false}
        >
          {renderCategoryContent()}
        </ScrollView>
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
  saveText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
  previewSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    backgroundColor: colors.background.secondary,
  },
  previewContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.background.card,
    overflow: 'hidden',
    ...shadows.lg,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    padding: spacing.sm,
  },
  resetText: {
    color: colors.accent.primary,
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  categoryTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    backgroundColor: colors.background.primary,
  },
  categoryTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  categoryTabActive: {
    borderBottomColor: colors.accent.primary,
  },
  categoryTabText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  categoryTabTextActive: {
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold as any,
  },
  optionsContainer: {
    flex: 1,
  },
  optionsContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.ui.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionButtonSelected: {
    backgroundColor: colors.accent.tertiary,
    borderColor: colors.accent.primary,
  },
  optionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  optionTextSelected: {
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold as any,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: colors.accent.primary,
  },
  colorCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: spacing.xs,
  },
});
