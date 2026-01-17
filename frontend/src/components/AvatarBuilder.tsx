import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

// Avatar configuration options
const FACE_COLORS = [
  { id: 'very_light', color: '#F9C9B6', label: 'Veldig lys' },
  { id: 'light', color: '#DEB3A3', label: 'Lys' },
  { id: 'medium', color: '#C68B59', label: 'Medium' },
  { id: 'tan', color: '#AC6651', label: 'Brun' },
  { id: 'dark', color: '#754437', label: 'Mørk' },
];

const HAIR_STYLES = [
  { id: 'normal', label: 'Normal' },
  { id: 'thick', label: 'Tykt' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'womanLong', label: 'Langt (kvinne)' },
  { id: 'womanShort', label: 'Kort (kvinne)' },
  { id: 'fonze', label: 'Fonze' },
];

const HAIR_COLORS = [
  { id: 'black', color: '#000000', label: 'Svart' },
  { id: 'brown', color: '#5C4033', label: 'Brun' },
  { id: 'blonde', color: '#D4A857', label: 'Blond' },
  { id: 'red', color: '#A52A2A', label: 'Rød' },
  { id: 'gray', color: '#808080', label: 'Grå' },
  { id: 'white', color: '#FFFFFF', label: 'Hvit' },
];

const EYE_STYLES = [
  { id: 'circle', label: 'Rund' },
  { id: 'oval', label: 'Oval' },
  { id: 'smile', label: 'Smilende' },
  { id: 'shadow', label: 'Skygge' },
];

const NOSE_STYLES = [
  { id: 'short', label: 'Kort' },
  { id: 'long', label: 'Lang' },
  { id: 'round', label: 'Rund' },
];

const MOUTH_STYLES = [
  { id: 'laugh', label: 'Latter' },
  { id: 'smile', label: 'Smil' },
  { id: 'peace', label: 'Fredelig' },
  { id: 'pucker', label: 'Trutmunn' },
];

const EAR_SIZES = [
  { id: 'small', label: 'Små' },
  { id: 'big', label: 'Store' },
];

const GLASSES_STYLES = [
  { id: 'none', label: 'Ingen' },
  { id: 'round', label: 'Runde' },
  { id: 'square', label: 'Firkantede' },
];

const SHIRT_STYLES = [
  { id: 'hopiLow', label: 'Hettegenser' },
  { id: 'short', label: 'T-skjorte' },
  { id: 'polo', label: 'Polo' },
];

const SHIRT_COLORS = [
  { id: 'blue', color: '#6BD9E9', label: 'Blå' },
  { id: 'red', color: '#FC909F', label: 'Rød' },
  { id: 'green', color: '#77311D', label: 'Grønn' },
  { id: 'purple', color: '#9287FF', label: 'Lilla' },
  { id: 'yellow', color: '#F4D150', label: 'Gul' },
  { id: 'white', color: '#FFFFFF', label: 'Hvit' },
];

export interface AvatarConfig {
  faceColor: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  noseStyle: string;
  mouthStyle: string;
  earSize: string;
  glassesStyle: string;
  shirtStyle: string;
  shirtColor: string;
}

interface AvatarBuilderProps {
  visible: boolean;
  onClose: () => void;
  onSaveAvatar: (avatarUrl: string, avatarConfig: AvatarConfig) => void;
  initialConfig?: AvatarConfig;
}

export const DEFAULT_CONFIG: AvatarConfig = {
  faceColor: '#F9C9B6',
  hairStyle: 'normal',
  hairColor: '#5C4033',
  eyeStyle: 'circle',
  noseStyle: 'short',
  mouthStyle: 'smile',
  earSize: 'small',
  glassesStyle: 'none',
  shirtStyle: 'hopiLow',
  shirtColor: '#6BD9E9',
};

// Generate avatar URL using DiceBear with persona style
export const getAvatarUrlFromConfig = (config: AvatarConfig, size: number = 256): string => {
  // Create a deterministic seed from config
  const seed = Object.values(config).join('-');
  return `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(seed)}&size=${size}&backgroundColor=b6e3f4`;
};

type CategoryKey = 'face' | 'hair' | 'features' | 'extras';

export default function AvatarBuilder({ 
  visible, 
  onClose, 
  onSaveAvatar,
  initialConfig 
}: AvatarBuilderProps) {
  const [config, setConfig] = useState<AvatarConfig>(initialConfig || DEFAULT_CONFIG);
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('face');
  const [avatarKey, setAvatarKey] = useState(0);

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    }
  }, [initialConfig]);

  const updateConfig = (key: keyof AvatarConfig, value: string) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setAvatarKey(prev => prev + 1); // Force re-render of avatar
  };

  const handleSave = () => {
    const avatarUrl = getAvatarUrlFromConfig(config);
    onSaveAvatar(avatarUrl, config);
    onClose();
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setAvatarKey(prev => prev + 1);
  };

  const categories: { key: CategoryKey; label: string; icon: string }[] = [
    { key: 'face', label: 'Ansikt', icon: 'person' },
    { key: 'hair', label: 'Hår', icon: 'cut' },
    { key: 'features', label: 'Trekk', icon: 'eye' },
    { key: 'extras', label: 'Ekstra', icon: 'shirt' },
  ];

  const renderOptionButtons = (
    options: { id: string; label: string; color?: string }[],
    currentValue: string,
    onSelect: (value: string) => void,
    useColorAsValue: boolean = false
  ) => (
    <View style={styles.optionsGrid}>
      {options.map((option) => {
        const value = useColorAsValue && option.color ? option.color : option.id;
        const isSelected = currentValue === value;
        
        return (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionButton,
              isSelected && styles.optionButtonSelected,
            ]}
            onPress={() => onSelect(value)}
          >
            {option.color && (
              <View 
                style={[
                  styles.colorPreview, 
                  { backgroundColor: option.color },
                  option.color === '#FFFFFF' && styles.whiteColorBorder
                ]} 
              />
            )}
            <Text style={[
              styles.optionText,
              isSelected && styles.optionTextSelected,
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderColorPicker = (
    colorOptions: { id: string; color: string; label: string }[],
    currentValue: string,
    onSelect: (color: string) => void
  ) => (
    <View style={styles.colorGrid}>
      {colorOptions.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.colorButton,
            { backgroundColor: item.color },
            currentValue === item.color && styles.colorButtonSelected,
            item.color === '#FFFFFF' && styles.whiteColorBorder,
          ]}
          onPress={() => onSelect(item.color)}
        >
          {currentValue === item.color && (
            <Ionicons 
              name="checkmark" 
              size={20} 
              color={item.color === '#FFFFFF' || item.color === '#D4A857' ? '#000' : '#fff'} 
            />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCategoryContent = () => {
    switch (activeCategory) {
      case 'face':
        return (
          <View>
            <Text style={styles.sectionTitle}>Hudfarge</Text>
            {renderColorPicker(FACE_COLORS, config.faceColor, (color) => updateConfig('faceColor', color))}
            
            <Text style={styles.sectionTitle}>Ørestørrelse</Text>
            {renderOptionButtons(EAR_SIZES, config.earSize, (id) => updateConfig('earSize', id))}
          </View>
        );
      
      case 'hair':
        return (
          <View>
            <Text style={styles.sectionTitle}>Frisyre</Text>
            {renderOptionButtons(HAIR_STYLES, config.hairStyle, (id) => updateConfig('hairStyle', id))}
            
            <Text style={styles.sectionTitle}>Hårfarge</Text>
            {renderColorPicker(HAIR_COLORS, config.hairColor, (color) => updateConfig('hairColor', color))}
          </View>
        );
      
      case 'features':
        return (
          <View>
            <Text style={styles.sectionTitle}>Øyne</Text>
            {renderOptionButtons(EYE_STYLES, config.eyeStyle, (id) => updateConfig('eyeStyle', id))}
            
            <Text style={styles.sectionTitle}>Nese</Text>
            {renderOptionButtons(NOSE_STYLES, config.noseStyle, (id) => updateConfig('noseStyle', id))}
            
            <Text style={styles.sectionTitle}>Munn</Text>
            {renderOptionButtons(MOUTH_STYLES, config.mouthStyle, (id) => updateConfig('mouthStyle', id))}
          </View>
        );
      
      case 'extras':
        return (
          <View>
            <Text style={styles.sectionTitle}>Briller</Text>
            {renderOptionButtons(GLASSES_STYLES, config.glassesStyle, (id) => updateConfig('glassesStyle', id))}
            
            <Text style={styles.sectionTitle}>Klær</Text>
            {renderOptionButtons(SHIRT_STYLES, config.shirtStyle, (id) => updateConfig('shirtStyle', id))}
            
            <Text style={styles.sectionTitle}>Klærfarge</Text>
            {renderColorPicker(SHIRT_COLORS, config.shirtColor, (color) => updateConfig('shirtColor', color))}
          </View>
        );
      
      default:
        return null;
    }
  };

  // Simple SVG avatar preview
  const renderAvatarPreview = () => {
    const { faceColor, hairColor, eyeStyle, mouthStyle, hairStyle, shirtColor, glassesStyle } = config;
    
    // Determine hair path based on style
    const getHairPath = () => {
      switch (hairStyle) {
        case 'womanLong':
          return `M20,35 Q25,20 50,15 Q75,20 80,35 L85,70 Q80,75 75,70 L75,40 Q50,30 25,40 L25,70 Q20,75 15,70 Z`;
        case 'womanShort':
          return `M25,35 Q30,25 50,20 Q70,25 75,35 Q78,45 75,50 L25,50 Q22,45 25,35`;
        case 'thick':
          return `M25,38 Q30,25 50,22 Q70,25 75,38 L75,42 Q50,35 25,42 Z`;
        case 'mohawk':
          return `M45,15 Q50,5 55,15 L55,35 L45,35 Z`;
        case 'fonze':
          return `M25,40 Q30,30 50,28 Q70,30 75,40 L78,38 Q80,28 75,25 Q50,20 25,25 Q20,28 22,38 Z`;
        default: // normal
          return `M28,40 Q32,30 50,28 Q68,30 72,40 L72,38 Q68,28 50,26 Q32,28 28,38 Z`;
      }
    };

    // Eye positions
    const eyeY = 48;
    const leftEyeX = 38;
    const rightEyeX = 62;

    return (
      <View style={styles.svgContainer}>
        <svg width="120" height="120" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle cx="50" cy="50" r="48" fill="#E8F4F8" />
          
          {/* Hair behind (for long hair) */}
          {hairStyle === 'womanLong' && (
            <path 
              d="M20,50 L15,85 Q20,90 25,85 L30,60 L70,60 L75,85 Q80,90 85,85 L80,50" 
              fill={hairColor} 
            />
          )}
          
          {/* Face/Head */}
          <ellipse cx="50" cy="52" rx="28" ry="30" fill={faceColor} />
          
          {/* Ears */}
          <ellipse cx="22" cy="52" rx="5" ry="7" fill={faceColor} />
          <ellipse cx="78" cy="52" rx="5" ry="7" fill={faceColor} />
          
          {/* Hair */}
          <path d={getHairPath()} fill={hairColor} />
          
          {/* Eyes */}
          {eyeStyle === 'circle' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="4" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY} r="4" fill="#000" />
              <circle cx={leftEyeX + 1} cy={eyeY - 1} r="1.5" fill="#fff" />
              <circle cx={rightEyeX + 1} cy={eyeY - 1} r="1.5" fill="#fff" />
            </>
          )}
          {eyeStyle === 'oval' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="5" ry="3" fill="#000" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="5" ry="3" fill="#000" />
            </>
          )}
          {eyeStyle === 'smile' && (
            <>
              <path d={`M${leftEyeX - 4},${eyeY} Q${leftEyeX},${eyeY - 4} ${leftEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 4},${eyeY} Q${rightEyeX},${eyeY - 4} ${rightEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" />
            </>
          )}
          {eyeStyle === 'shadow' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="6" ry="4" fill="#333" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="6" ry="4" fill="#333" />
              <circle cx={leftEyeX} cy={eyeY} r="2" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY} r="2" fill="#000" />
            </>
          )}
          
          {/* Eyebrows */}
          <path d={`M${leftEyeX - 5},${eyeY - 8} Q${leftEyeX},${eyeY - 10} ${leftEyeX + 5},${eyeY - 8}`} stroke={hairColor} strokeWidth="2" fill="none" />
          <path d={`M${rightEyeX - 5},${eyeY - 8} Q${rightEyeX},${eyeY - 10} ${rightEyeX + 5},${eyeY - 8}`} stroke={hairColor} strokeWidth="2" fill="none" />
          
          {/* Nose */}
          <path d="M50,52 L50,58 Q48,60 50,60 Q52,60 50,58" stroke={faceColor} strokeWidth="1" fill="none" style={{ filter: 'brightness(0.85)' }} />
          
          {/* Mouth */}
          {mouthStyle === 'smile' && (
            <path d="M42,67 Q50,73 58,67" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'laugh' && (
            <path d="M40,65 Q50,78 60,65 Q50,72 40,65" fill="#000" />
          )}
          {mouthStyle === 'peace' && (
            <path d="M45,68 L55,68" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'pucker' && (
            <circle cx="50" cy="68" r="3" fill="#E07070" />
          )}
          
          {/* Glasses */}
          {glassesStyle === 'round' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="8" stroke="#333" strokeWidth="2" fill="none" />
              <circle cx={rightEyeX} cy={eyeY} r="8" stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 8},${eyeY} L${rightEyeX - 8},${eyeY}`} stroke="#333" strokeWidth="2" />
              <path d={`M${leftEyeX - 8},${eyeY} L18,${eyeY}`} stroke="#333" strokeWidth="2" />
              <path d={`M${rightEyeX + 8},${eyeY} L82,${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          {glassesStyle === 'square' && (
            <>
              <rect x={leftEyeX - 9} y={eyeY - 6} width="18" height="12" rx="2" stroke="#333" strokeWidth="2" fill="none" />
              <rect x={rightEyeX - 9} y={eyeY - 6} width="18" height="12" rx="2" stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 9},${eyeY} L${rightEyeX - 9},${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          
          {/* Shirt/Neck */}
          <path d="M35,82 L35,100 L65,100 L65,82 Q50,88 35,82" fill={shirtColor} />
          <path d="M30,85 L35,82 Q50,88 65,82 L70,85 L75,100 L25,100 Z" fill={shirtColor} />
        </svg>
      </View>
    );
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
            {renderAvatarPreview()}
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
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  svgContainer: {
    width: 120,
    height: 120,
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
  colorPreview: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: spacing.xs,
  },
  whiteColorBorder: {
    borderWidth: 1,
    borderColor: '#ccc',
  },
});
