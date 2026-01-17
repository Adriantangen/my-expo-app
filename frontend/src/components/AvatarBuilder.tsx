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
  { id: 'very_light', color: '#FFDFC4', label: 'Veldig lys' },
  { id: 'light1', color: '#F9C9B6', label: 'Lys 1' },
  { id: 'light2', color: '#F0C8A0', label: 'Lys 2' },
  { id: 'light_medium', color: '#DEB3A3', label: 'Lys medium' },
  { id: 'medium1', color: '#D4A57B', label: 'Medium 1' },
  { id: 'medium2', color: '#C68B59', label: 'Medium 2' },
  { id: 'tan1', color: '#B07045', label: 'Brun 1' },
  { id: 'tan2', color: '#AC6651', label: 'Brun 2' },
  { id: 'dark1', color: '#8D5524', label: 'Mørk 1' },
  { id: 'dark2', color: '#754437', label: 'Mørk 2' },
  { id: 'very_dark', color: '#5C3A21', label: 'Veldig mørk' },
];

const HAIR_STYLES = [
  { id: 'normal', label: 'Normal' },
  { id: 'thick', label: 'Tykt' },
  { id: 'curly', label: 'Krøllete' },
  { id: 'wavy', label: 'Bølget' },
  { id: 'spiky', label: 'Piggete' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'buzz', label: 'Snauklipt' },
  { id: 'bald', label: 'Skallet' },
  { id: 'womanLong', label: 'Langt' },
  { id: 'womanCurly', label: 'Langt krøllete' },
  { id: 'womanBob', label: 'Bob' },
  { id: 'womanShort', label: 'Kort (kvinne)' },
  { id: 'ponytail', label: 'Hestehale' },
  { id: 'pigtails', label: 'Fletter' },
  { id: 'bangs', label: 'Med pannelugg' },
  { id: 'fonze', label: 'Retro' },
];

const HAIR_COLORS = [
  { id: 'black', color: '#000000', label: 'Svart' },
  { id: 'darkbrown', color: '#2C1810', label: 'Mørk brun' },
  { id: 'brown', color: '#5C4033', label: 'Brun' },
  { id: 'lightbrown', color: '#8B6914', label: 'Lys brun' },
  { id: 'auburn', color: '#922724', label: 'Kastanje' },
  { id: 'ginger', color: '#B55239', label: 'Ingefær' },
  { id: 'red', color: '#A52A2A', label: 'Rød' },
  { id: 'strawberry', color: '#C67171', label: 'Jordbær' },
  { id: 'darkblonde', color: '#9A7B4F', label: 'Mørk blond' },
  { id: 'blonde', color: '#D4A857', label: 'Blond' },
  { id: 'lightblonde', color: '#E8D5B5', label: 'Lys blond' },
  { id: 'platinum', color: '#F5F5DC', label: 'Platina' },
  { id: 'gray', color: '#808080', label: 'Grå' },
  { id: 'silver', color: '#C0C0C0', label: 'Sølv' },
  { id: 'white', color: '#FFFFFF', label: 'Hvit' },
  { id: 'blue', color: '#4169E1', label: 'Blå' },
  { id: 'purple', color: '#800080', label: 'Lilla' },
  { id: 'pink', color: '#FF69B4', label: 'Rosa' },
  { id: 'green', color: '#228B22', label: 'Grønn' },
];

const EYE_STYLES = [
  { id: 'circle', label: 'Runde' },
  { id: 'oval', label: 'Ovale' },
  { id: 'almond', label: 'Mandelformet' },
  { id: 'big', label: 'Store' },
  { id: 'small', label: 'Små' },
  { id: 'smile', label: 'Smilende' },
  { id: 'wink', label: 'Blunker' },
  { id: 'sleepy', label: 'Trøtte' },
  { id: 'surprised', label: 'Overrasket' },
  { id: 'shadow', label: 'Med skygge' },
  { id: 'mascara', label: 'Med mascara' },
  { id: 'mascara_big', label: 'Mascara (store)' },
  { id: 'cat_eye', label: 'Katteøyne' },
  { id: 'feminine', label: 'Feminine' },
  { id: 'doe', label: 'Bambi-øyne' },
];

const EYEBROW_STYLES = [
  { id: 'normal', label: 'Normal' },
  { id: 'thick', label: 'Tykke' },
  { id: 'thin', label: 'Tynne' },
  { id: 'arched', label: 'Buede' },
  { id: 'straight', label: 'Rette' },
  { id: 'angry', label: 'Sinte' },
  { id: 'worried', label: 'Bekymret' },
  { id: 'raised', label: 'Hevet' },
  { id: 'feminine_arched', label: 'Feminin bue' },
  { id: 'feminine_thin', label: 'Feminin tynn' },
  { id: 'feminine_natural', label: 'Feminin naturlig' },
  { id: 'bold', label: 'Markerte' },
];

const FACE_SHAPES = [
  { id: 'oval', label: 'Oval' },
  { id: 'round', label: 'Rund' },
  { id: 'narrow', label: 'Smal' },
  { id: 'wide', label: 'Bred' },
  { id: 'square', label: 'Firkantet' },
  { id: 'heart', label: 'Hjerteformet' },
];

const NOSE_STYLES = [
  { id: 'small', label: 'Liten' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Stor' },
  { id: 'pointed', label: 'Spiss' },
  { id: 'round', label: 'Rund' },
  { id: 'flat', label: 'Flat' },
  { id: 'long', label: 'Lang' },
  { id: 'button', label: 'Knappenese' },
];

const MOUTH_STYLES = [
  { id: 'smile', label: 'Smil' },
  { id: 'bigsmile', label: 'Stort smil' },
  { id: 'laugh', label: 'Latter' },
  { id: 'grin', label: 'Glis' },
  { id: 'teeth', label: 'Med tenner' },
  { id: 'peace', label: 'Nøytral' },
  { id: 'serious', label: 'Seriøs' },
  { id: 'sad', label: 'Trist' },
  { id: 'pucker', label: 'Trutmunn' },
  { id: 'tongue', label: 'Tunge' },
  { id: 'surprised', label: 'Overrasket' },
];

const FACIAL_HAIR_STYLES = [
  { id: 'none', label: 'Ingen' },
  { id: 'stubble', label: 'Skjeggstubber' },
  { id: 'light', label: 'Lett skjegg' },
  { id: 'medium', label: 'Medium skjegg' },
  { id: 'full', label: 'Fullt skjegg' },
  { id: 'goatee', label: 'Geitebart' },
  { id: 'mustache', label: 'Bart' },
  { id: 'bigmustache', label: 'Stor bart' },
  { id: 'sideburns', label: 'Kinnskjegg' },
];

const GLASSES_STYLES = [
  { id: 'none', label: 'Ingen' },
  { id: 'round', label: 'Runde' },
  { id: 'square', label: 'Firkantede' },
  { id: 'rectangle', label: 'Rektangel' },
  { id: 'aviator', label: 'Pilot' },
  { id: 'cat', label: 'Katteøyne' },
  { id: 'sunglasses', label: 'Solbriller' },
  { id: 'reading', label: 'Lesebriller' },
];

const SHIRT_STYLES = [
  { id: 'tshirt', label: 'T-skjorte' },
  { id: 'vneck', label: 'V-hals' },
  { id: 'polo', label: 'Polo' },
  { id: 'shirt', label: 'Skjorte' },
  { id: 'hoodie', label: 'Hettegenser' },
  { id: 'sweater', label: 'Genser' },
  { id: 'tank', label: 'Singlet' },
  { id: 'dress', label: 'Kjole' },
  { id: 'blazer', label: 'Blazer' },
];

const SHIRT_COLORS = [
  { id: 'black', color: '#1A1A1A', label: 'Svart' },
  { id: 'darkgray', color: '#404040', label: 'Mørk grå' },
  { id: 'gray', color: '#808080', label: 'Grå' },
  { id: 'white', color: '#FFFFFF', label: 'Hvit' },
  { id: 'navy', color: '#000080', label: 'Marine' },
  { id: 'blue', color: '#4169E1', label: 'Blå' },
  { id: 'lightblue', color: '#6BD9E9', label: 'Lyseblå' },
  { id: 'teal', color: '#008080', label: 'Turkis' },
  { id: 'green', color: '#228B22', label: 'Grønn' },
  { id: 'olive', color: '#556B2F', label: 'Oliven' },
  { id: 'yellow', color: '#F4D150', label: 'Gul' },
  { id: 'orange', color: '#FF8C00', label: 'Oransje' },
  { id: 'red', color: '#DC143C', label: 'Rød' },
  { id: 'pink', color: '#FF69B4', label: 'Rosa' },
  { id: 'purple', color: '#800080', label: 'Lilla' },
  { id: 'lavender', color: '#E6E6FA', label: 'Lavendel' },
  { id: 'beige', color: '#F5DEB3', label: 'Beige' },
  { id: 'brown', color: '#8B4513', label: 'Brun' },
];

export interface AvatarConfig {
  faceColor: string;
  faceShape: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  eyebrowStyle: string;
  noseStyle: string;
  mouthStyle: string;
  facialHair: string;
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
  faceShape: 'oval',
  hairStyle: 'normal',
  hairColor: '#5C4033',
  eyeStyle: 'circle',
  eyebrowStyle: 'normal',
  noseStyle: 'medium',
  mouthStyle: 'smile',
  facialHair: 'none',
  glassesStyle: 'none',
  shirtStyle: 'tshirt',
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
              size={18} 
              color={['#FFFFFF', '#F5F5DC', '#E8D5B5', '#E6E6FA', '#F5DEB3', '#C0C0C0'].includes(item.color) ? '#000' : '#fff'} 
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
            <Text style={styles.sectionTitle}>Ansiktsform</Text>
            {renderOptionButtons(FACE_SHAPES, config.faceShape, (id) => updateConfig('faceShape', id))}
            
            <Text style={styles.sectionTitle}>Hudfarge</Text>
            {renderColorPicker(FACE_COLORS, config.faceColor, (color) => updateConfig('faceColor', color))}
          </View>
        );
      
      case 'hair':
        return (
          <View>
            <Text style={styles.sectionTitle}>Frisyre</Text>
            {renderOptionButtons(HAIR_STYLES, config.hairStyle, (id) => updateConfig('hairStyle', id))}
            
            <Text style={styles.sectionTitle}>Hårfarge</Text>
            {renderColorPicker(HAIR_COLORS, config.hairColor, (color) => updateConfig('hairColor', color))}
            
            <Text style={styles.sectionTitle}>Skjegg</Text>
            {renderOptionButtons(FACIAL_HAIR_STYLES, config.facialHair, (id) => updateConfig('facialHair', id))}
          </View>
        );
      
      case 'features':
        return (
          <View>
            <Text style={styles.sectionTitle}>Øyne</Text>
            {renderOptionButtons(EYE_STYLES, config.eyeStyle, (id) => updateConfig('eyeStyle', id))}
            
            <Text style={styles.sectionTitle}>Øyenbryn</Text>
            {renderOptionButtons(EYEBROW_STYLES, config.eyebrowStyle, (id) => updateConfig('eyebrowStyle', id))}
            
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
    const { faceColor, hairColor, eyeStyle, eyebrowStyle, mouthStyle, hairStyle, shirtColor, glassesStyle, facialHair } = config;
    
    // Determine hair path based on style
    const getHairPath = () => {
      switch (hairStyle) {
        case 'womanLong':
        case 'womanCurly':
          return `M20,35 Q25,20 50,15 Q75,20 80,35 L85,70 Q80,75 75,70 L75,40 Q50,30 25,40 L25,70 Q20,75 15,70 Z`;
        case 'womanShort':
        case 'womanBob':
          return `M25,35 Q30,25 50,20 Q70,25 75,35 Q78,50 75,55 L25,55 Q22,50 25,35`;
        case 'thick':
        case 'wavy':
          return `M25,38 Q30,22 50,18 Q70,22 75,38 L75,44 Q50,32 25,44 Z`;
        case 'curly':
          return `M22,40 Q25,20 50,15 Q75,20 78,40 Q80,35 77,30 Q74,20 50,12 Q26,20 23,30 Q20,35 22,40`;
        case 'spiky':
          return `M30,42 L35,25 L40,40 L45,22 L50,38 L55,22 L60,40 L65,25 L70,42 Q50,35 30,42`;
        case 'mohawk':
          return `M42,15 Q50,5 58,15 L58,40 L42,40 Z`;
        case 'buzz':
          return `M28,42 Q32,35 50,33 Q68,35 72,42 L72,40 Q68,34 50,32 Q32,34 28,40 Z`;
        case 'bald':
          return '';
        case 'ponytail':
          return `M25,38 Q30,25 50,22 Q70,25 75,38 L75,42 Q50,32 25,42 Z M65,35 Q78,35 82,50 Q85,65 75,70 Q70,68 72,60 Q74,50 68,42`;
        case 'pigtails':
          return `M25,38 Q30,25 50,22 Q70,25 75,38 L75,42 Q50,32 25,42 Z M22,40 Q15,45 12,60 Q18,65 22,55 M78,40 Q85,45 88,60 Q82,65 78,55`;
        case 'bangs':
          return `M25,38 Q30,22 50,18 Q70,22 75,38 L75,42 Q50,32 25,42 Z M28,42 L30,50 L35,45 L40,52 L45,46 L50,50 L55,46 L60,52 L65,45 L70,50 L72,42`;
        case 'fonze':
          return `M25,40 Q30,30 50,28 Q70,30 75,40 L78,38 Q80,28 75,25 Q50,20 25,25 Q20,28 22,38 Z`;
        default: // normal
          return `M28,40 Q32,28 50,25 Q68,28 72,40 L72,38 Q68,26 50,23 Q32,26 28,38 Z`;
      }
    };

    // Eye positions
    const eyeY = 48;
    const leftEyeX = 38;
    const rightEyeX = 62;

    // Get eyebrow path
    const getEyebrowPath = (x: number, isLeft: boolean) => {
      const dir = isLeft ? 1 : -1;
      switch (eyebrowStyle) {
        case 'thick':
          return `M${x - 6},${eyeY - 9} Q${x},${eyeY - 13} ${x + 6},${eyeY - 9}`;
        case 'thin':
          return `M${x - 5},${eyeY - 8} Q${x},${eyeY - 10} ${x + 5},${eyeY - 8}`;
        case 'arched':
          return `M${x - 5},${eyeY - 7} Q${x},${eyeY - 12} ${x + 5},${eyeY - 7}`;
        case 'straight':
          return `M${x - 5},${eyeY - 8} L${x + 5},${eyeY - 8}`;
        case 'angry':
          return isLeft ? `M${x - 5},${eyeY - 6} L${x + 5},${eyeY - 10}` : `M${x - 5},${eyeY - 10} L${x + 5},${eyeY - 6}`;
        case 'worried':
          return isLeft ? `M${x - 5},${eyeY - 10} L${x + 5},${eyeY - 7}` : `M${x - 5},${eyeY - 7} L${x + 5},${eyeY - 10}`;
        case 'raised':
          return `M${x - 5},${eyeY - 10} Q${x},${eyeY - 14} ${x + 5},${eyeY - 10}`;
        default:
          return `M${x - 5},${eyeY - 8} Q${x},${eyeY - 10} ${x + 5},${eyeY - 8}`;
      }
    };

    return (
      <View style={styles.svgContainer}>
        <svg width="120" height="120" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle cx="50" cy="50" r="48" fill="#E8F4F8" />
          
          {/* Hair behind (for long hair) */}
          {['womanLong', 'womanCurly', 'ponytail', 'pigtails'].includes(hairStyle) && (
            <path 
              d="M20,50 L15,85 Q20,90 25,85 L30,60 L70,60 L75,85 Q80,90 85,85 L80,50" 
              fill={hairColor} 
            />
          )}
          
          {/* Face/Head */}
          <ellipse cx="50" cy="52" rx="28" ry="30" fill={faceColor} />
          
          {/* Ears */}
          <ellipse cx="22" cy="52" rx="4" ry="6" fill={faceColor} />
          <ellipse cx="78" cy="52" rx="4" ry="6" fill={faceColor} />
          
          {/* Hair */}
          {hairStyle !== 'bald' && <path d={getHairPath()} fill={hairColor} />}
          
          {/* Eyebrows */}
          <path d={getEyebrowPath(leftEyeX, true)} stroke={hairColor} strokeWidth={eyebrowStyle === 'thick' ? 3 : 2} fill="none" />
          <path d={getEyebrowPath(rightEyeX, false)} stroke={hairColor} strokeWidth={eyebrowStyle === 'thick' ? 3 : 2} fill="none" />
          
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
          {eyeStyle === 'almond' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="6" ry="3" fill="#000" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="6" ry="3" fill="#000" />
              <circle cx={leftEyeX} cy={eyeY} r="1" fill="#fff" />
              <circle cx={rightEyeX} cy={eyeY} r="1" fill="#fff" />
            </>
          )}
          {eyeStyle === 'big' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="6" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={rightEyeX} cy={eyeY} r="6" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={leftEyeX + 1} cy={eyeY} r="3" fill="#000" />
              <circle cx={rightEyeX + 1} cy={eyeY} r="3" fill="#000" />
            </>
          )}
          {eyeStyle === 'small' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="2" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY} r="2" fill="#000" />
            </>
          )}
          {eyeStyle === 'smile' && (
            <>
              <path d={`M${leftEyeX - 4},${eyeY} Q${leftEyeX},${eyeY - 4} ${leftEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 4},${eyeY} Q${rightEyeX},${eyeY - 4} ${rightEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" />
            </>
          )}
          {eyeStyle === 'wink' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="4" fill="#000" />
              <circle cx={leftEyeX + 1} cy={eyeY - 1} r="1.5" fill="#fff" />
              <path d={`M${rightEyeX - 4},${eyeY} Q${rightEyeX},${eyeY - 4} ${rightEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" />
            </>
          )}
          {eyeStyle === 'sleepy' && (
            <>
              <path d={`M${leftEyeX - 4},${eyeY - 2} Q${leftEyeX},${eyeY + 2} ${leftEyeX + 4},${eyeY - 2}`} stroke="#000" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 4},${eyeY - 2} Q${rightEyeX},${eyeY + 2} ${rightEyeX + 4},${eyeY - 2}`} stroke="#000" strokeWidth="2" fill="none" />
            </>
          )}
          {eyeStyle === 'surprised' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="5" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={rightEyeX} cy={eyeY} r="5" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={leftEyeX} cy={eyeY + 1} r="2" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY + 1} r="2" fill="#000" />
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
          
          {/* Nose */}
          <ellipse cx="50" cy="58" rx="3" ry="2" fill={faceColor} stroke="#00000020" strokeWidth="1" />
          
          {/* Mouth */}
          {mouthStyle === 'smile' && (
            <path d="M42,67 Q50,73 58,67" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'bigsmile' && (
            <path d="M38,65 Q50,78 62,65" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'laugh' && (
            <path d="M40,65 Q50,78 60,65 Q50,72 40,65" fill="#000" />
          )}
          {mouthStyle === 'grin' && (
            <>
              <path d="M40,66 Q50,74 60,66" stroke="#000" strokeWidth="2" fill="#fff" />
              <path d="M40,66 L60,66" stroke="#000" strokeWidth="1" />
            </>
          )}
          {mouthStyle === 'teeth' && (
            <>
              <path d="M42,65 Q50,72 58,65" stroke="#000" strokeWidth="2" fill="#fff" />
              <line x1="46" y1="65" x2="46" y2="68" stroke="#000" strokeWidth="1" />
              <line x1="50" y1="65" x2="50" y2="69" stroke="#000" strokeWidth="1" />
              <line x1="54" y1="65" x2="54" y2="68" stroke="#000" strokeWidth="1" />
            </>
          )}
          {mouthStyle === 'peace' && (
            <path d="M45,68 L55,68" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'serious' && (
            <path d="M44,68 L56,68" stroke="#000" strokeWidth="2.5" fill="none" />
          )}
          {mouthStyle === 'sad' && (
            <path d="M42,70 Q50,65 58,70" stroke="#000" strokeWidth="2" fill="none" />
          )}
          {mouthStyle === 'pucker' && (
            <circle cx="50" cy="68" r="3" fill="#E07070" />
          )}
          {mouthStyle === 'tongue' && (
            <>
              <path d="M42,67 Q50,73 58,67" stroke="#000" strokeWidth="2" fill="none" />
              <ellipse cx="50" cy="72" rx="4" ry="3" fill="#FF6B6B" />
            </>
          )}
          {mouthStyle === 'surprised' && (
            <ellipse cx="50" cy="68" rx="4" ry="5" fill="#000" />
          )}
          
          {/* Facial hair */}
          {facialHair === 'stubble' && (
            <ellipse cx="50" cy="72" rx="12" ry="8" fill={hairColor} opacity="0.3" />
          )}
          {facialHair === 'light' && (
            <path d="M38,68 Q50,82 62,68 Q58,75 50,78 Q42,75 38,68" fill={hairColor} opacity="0.5" />
          )}
          {facialHair === 'medium' && (
            <path d="M35,65 Q50,85 65,65 Q60,78 50,82 Q40,78 35,65" fill={hairColor} opacity="0.7" />
          )}
          {facialHair === 'full' && (
            <path d="M32,60 Q50,90 68,60 Q65,80 50,88 Q35,80 32,60" fill={hairColor} />
          )}
          {facialHair === 'goatee' && (
            <path d="M44,68 Q50,80 56,68 Q54,75 50,78 Q46,75 44,68" fill={hairColor} />
          )}
          {facialHair === 'mustache' && (
            <path d="M40,63 Q45,66 50,64 Q55,66 60,63 Q55,68 50,67 Q45,68 40,63" fill={hairColor} />
          )}
          {facialHair === 'bigmustache' && (
            <path d="M35,62 Q42,68 50,65 Q58,68 65,62 Q58,70 50,68 Q42,70 35,62" fill={hairColor} />
          )}
          {facialHair === 'sideburns' && (
            <>
              <path d="M25,50 Q22,60 25,70 Q28,65 28,55" fill={hairColor} />
              <path d="M75,50 Q78,60 75,70 Q72,65 72,55" fill={hairColor} />
            </>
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
          {glassesStyle === 'rectangle' && (
            <>
              <rect x={leftEyeX - 10} y={eyeY - 5} width="20" height="10" rx="1" stroke="#333" strokeWidth="2" fill="none" />
              <rect x={rightEyeX - 10} y={eyeY - 5} width="20" height="10" rx="1" stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 10},${eyeY} L${rightEyeX - 10},${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          {glassesStyle === 'aviator' && (
            <>
              <path d={`M${leftEyeX - 10},${eyeY - 5} Q${leftEyeX - 10},${eyeY + 8} ${leftEyeX},${eyeY + 8} Q${leftEyeX + 10},${eyeY + 8} ${leftEyeX + 10},${eyeY - 5} Q${leftEyeX},${eyeY - 8} ${leftEyeX - 10},${eyeY - 5}`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 10},${eyeY - 5} Q${rightEyeX - 10},${eyeY + 8} ${rightEyeX},${eyeY + 8} Q${rightEyeX + 10},${eyeY + 8} ${rightEyeX + 10},${eyeY - 5} Q${rightEyeX},${eyeY - 8} ${rightEyeX - 10},${eyeY - 5}`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 10},${eyeY} L${rightEyeX - 10},${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          {glassesStyle === 'cat' && (
            <>
              <path d={`M${leftEyeX - 10},${eyeY + 5} L${leftEyeX - 8},${eyeY - 8} L${leftEyeX + 10},${eyeY - 5} L${leftEyeX + 8},${eyeY + 5} Z`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 10},${eyeY - 5} L${rightEyeX + 8},${eyeY - 8} L${rightEyeX + 10},${eyeY + 5} L${rightEyeX - 8},${eyeY + 5} Z`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 10},${eyeY} L${rightEyeX - 10},${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          {glassesStyle === 'sunglasses' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="10" ry="7" fill="#222" stroke="#333" strokeWidth="2" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="10" ry="7" fill="#222" stroke="#333" strokeWidth="2" />
              <path d={`M${leftEyeX + 10},${eyeY} L${rightEyeX - 10},${eyeY}`} stroke="#333" strokeWidth="3" />
            </>
          )}
          {glassesStyle === 'reading' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY + 2} rx="9" ry="6" stroke="#8B4513" strokeWidth="2" fill="none" />
              <ellipse cx={rightEyeX} cy={eyeY + 2} rx="9" ry="6" stroke="#8B4513" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 9},${eyeY + 2} L${rightEyeX - 9},${eyeY + 2}`} stroke="#8B4513" strokeWidth="2" />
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
