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
    const { faceColor, faceShape, hairColor, eyeStyle, eyebrowStyle, mouthStyle, hairStyle, shirtStyle, shirtColor, glassesStyle, facialHair } = config;
    
    // Get face dimensions based on shape
    const getFaceDimensions = () => {
      switch (faceShape) {
        case 'narrow': return { rx: 22, ry: 32 };
        case 'wide': return { rx: 32, ry: 28 };
        case 'round': return { rx: 28, ry: 28 };
        case 'square': return { rx: 26, ry: 28 };
        case 'heart': return { rx: 26, ry: 30 };
        default: return { rx: 26, ry: 30 }; // oval
      }
    };
    const faceDim = getFaceDimensions();
    
    // Eye positions based on face width
    const eyeSpacing = faceShape === 'narrow' ? 10 : faceShape === 'wide' ? 14 : 12;
    const eyeY = 46;
    const leftEyeX = 50 - eyeSpacing;
    const rightEyeX = 50 + eyeSpacing;

    // Get hair path based on style - adjusted for better positioning
    const getHairFront = () => {
      switch (hairStyle) {
        case 'womanLong':
          return `M${50-faceDim.rx-2},28 Q${50-faceDim.rx+5},18 50,14 Q${50+faceDim.rx-5},18 ${50+faceDim.rx+2},28 L${50+faceDim.rx},36 Q50,28 ${50-faceDim.rx},36 Z`;
        case 'womanCurly':
          return `M${50-faceDim.rx-4},30 Q${50-faceDim.rx+2},12 50,10 Q${50+faceDim.rx-2},12 ${50+faceDim.rx+4},30 Q${50+faceDim.rx+2},26 ${50+faceDim.rx},34 Q50,24 ${50-faceDim.rx},34 Q${50-faceDim.rx-2},26 ${50-faceDim.rx-4},30`;
        case 'womanBob':
          return `M${50-faceDim.rx-2},30 Q${50-faceDim.rx+5},18 50,14 Q${50+faceDim.rx-5},18 ${50+faceDim.rx+2},30 Q${50+faceDim.rx+4},45 ${50+faceDim.rx},52 L${50-faceDim.rx},52 Q${50-faceDim.rx-4},45 ${50-faceDim.rx-2},30`;
        case 'womanShort':
          return `M${50-faceDim.rx},32 Q${50-faceDim.rx+8},18 50,16 Q${50+faceDim.rx-8},18 ${50+faceDim.rx},32 Q50,26 ${50-faceDim.rx},32`;
        case 'ponytail':
          return `M${50-faceDim.rx},32 Q${50-faceDim.rx+8},18 50,16 Q${50+faceDim.rx-8},18 ${50+faceDim.rx},32 Q50,26 ${50-faceDim.rx},32`;
        case 'pigtails':
          return `M${50-faceDim.rx},32 Q${50-faceDim.rx+8},18 50,16 Q${50+faceDim.rx-8},18 ${50+faceDim.rx},32 Q50,26 ${50-faceDim.rx},32`;
        case 'bangs':
          return `M${50-faceDim.rx},32 Q${50-faceDim.rx+8},16 50,14 Q${50+faceDim.rx-8},16 ${50+faceDim.rx},32 Q50,24 ${50-faceDim.rx},32 M${50-faceDim.rx+2},36 L${50-faceDim.rx+6},44 L${50-faceDim.rx+10},38 L${50-faceDim.rx+14},46 L50,40 L${50+faceDim.rx-14},46 L${50+faceDim.rx-10},38 L${50+faceDim.rx-6},44 L${50+faceDim.rx-2},36`;
        case 'thick':
          return `M${50-faceDim.rx},34 Q${50-faceDim.rx+6},16 50,12 Q${50+faceDim.rx-6},16 ${50+faceDim.rx},34 L${50+faceDim.rx-2},38 Q50,26 ${50-faceDim.rx+2},38 Z`;
        case 'curly':
          return `M${50-faceDim.rx-2},32 Q${50-faceDim.rx+4},14 50,10 Q${50+faceDim.rx-4},14 ${50+faceDim.rx+2},32 Q${50+faceDim.rx+4},28 ${50+faceDim.rx+2},24 Q${50+faceDim.rx},18 50,8 Q${50-faceDim.rx},18 ${50-faceDim.rx-2},24 Q${50-faceDim.rx-4},28 ${50-faceDim.rx-2},32`;
        case 'wavy':
          return `M${50-faceDim.rx},34 Q${50-faceDim.rx+8},18 50,14 Q${50+faceDim.rx-8},18 ${50+faceDim.rx},34 Q${50+faceDim.rx-4},30 ${50+faceDim.rx-2},36 Q50,28 ${50-faceDim.rx+2},36 Q${50-faceDim.rx+4},30 ${50-faceDim.rx},34`;
        case 'spiky':
          return `M${50-faceDim.rx+4},36 L${50-faceDim.rx+8},18 L${50-faceDim.rx+14},34 L${50-6},14 L50,32 L${50+6},14 L${50+faceDim.rx-14},34 L${50+faceDim.rx-8},18 L${50+faceDim.rx-4},36 Q50,30 ${50-faceDim.rx+4},36`;
        case 'mohawk':
          return `M44,12 Q50,2 56,12 L56,36 Q50,32 44,36 Z`;
        case 'buzz':
          return `M${50-faceDim.rx+2},36 Q${50-faceDim.rx+8},28 50,26 Q${50+faceDim.rx-8},28 ${50+faceDim.rx-2},36 Q50,32 ${50-faceDim.rx+2},36`;
        case 'bald':
          return '';
        case 'fonze':
          return `M${50-faceDim.rx},36 Q${50-faceDim.rx+6},22 50,18 Q${50+faceDim.rx-6},22 ${50+faceDim.rx},36 Q${50+faceDim.rx+2},32 ${50+faceDim.rx+4},28 Q${50+faceDim.rx},20 50,14 Q${50-faceDim.rx},20 ${50-faceDim.rx-4},28 Q${50-faceDim.rx-2},32 ${50-faceDim.rx},36`;
        default: // normal
          return `M${50-faceDim.rx+2},36 Q${50-faceDim.rx+8},22 50,18 Q${50+faceDim.rx-8},22 ${50+faceDim.rx-2},36 Q50,30 ${50-faceDim.rx+2},36`;
      }
    };

    // Hair behind head for long styles
    const getHairBack = () => {
      if (['womanLong', 'womanCurly'].includes(hairStyle)) {
        return `M${50-faceDim.rx-4},45 L${50-faceDim.rx-8},88 Q${50-faceDim.rx-4},92 ${50-faceDim.rx},88 L${50-faceDim.rx+2},55 L${50+faceDim.rx-2},55 L${50+faceDim.rx},88 Q${50+faceDim.rx+4},92 ${50+faceDim.rx+8},88 L${50+faceDim.rx+4},45`;
      }
      if (hairStyle === 'ponytail') {
        return `M${50+faceDim.rx-2},30 Q${50+faceDim.rx+8},32 ${50+faceDim.rx+12},50 Q${50+faceDim.rx+14},70 ${50+faceDim.rx+8},85 Q${50+faceDim.rx+4},88 ${50+faceDim.rx},82 Q${50+faceDim.rx+6},65 ${50+faceDim.rx+4},45`;
      }
      if (hairStyle === 'pigtails') {
        return `M${50-faceDim.rx},35 Q${50-faceDim.rx-8},40 ${50-faceDim.rx-10},65 Q${50-faceDim.rx-6},70 ${50-faceDim.rx-2},62 M${50+faceDim.rx},35 Q${50+faceDim.rx+8},40 ${50+faceDim.rx+10},65 Q${50+faceDim.rx+6},70 ${50+faceDim.rx+2},62`;
      }
      return '';
    };

    // Get eyebrow path
    const getEyebrowPath = (x: number, isLeft: boolean) => {
      const eyebrowY = eyeY - 9;
      switch (eyebrowStyle) {
        case 'thick':
          return `M${x - 6},${eyebrowY + 1} Q${x},${eyebrowY - 4} ${x + 6},${eyebrowY + 1}`;
        case 'thin':
          return `M${x - 5},${eyebrowY} Q${x},${eyebrowY - 2} ${x + 5},${eyebrowY}`;
        case 'arched':
          return `M${x - 5},${eyebrowY + 1} Q${x},${eyebrowY - 4} ${x + 5},${eyebrowY + 1}`;
        case 'straight':
          return `M${x - 5},${eyebrowY} L${x + 5},${eyebrowY}`;
        case 'angry':
          return isLeft ? `M${x - 5},${eyebrowY + 2} L${x + 5},${eyebrowY - 2}` : `M${x - 5},${eyebrowY - 2} L${x + 5},${eyebrowY + 2}`;
        case 'worried':
          return isLeft ? `M${x - 5},${eyebrowY - 2} L${x + 5},${eyebrowY + 1}` : `M${x - 5},${eyebrowY + 1} L${x + 5},${eyebrowY - 2}`;
        case 'raised':
          return `M${x - 5},${eyebrowY - 2} Q${x},${eyebrowY - 6} ${x + 5},${eyebrowY - 2}`;
        case 'feminine_arched':
          return `M${x - 6},${eyebrowY + 2} Q${x - 2},${eyebrowY - 4} ${x + 6},${eyebrowY}`;
        case 'feminine_thin':
          return `M${x - 5},${eyebrowY + 1} Q${x},${eyebrowY - 2} ${x + 5},${eyebrowY}`;
        case 'feminine_natural':
          return `M${x - 5},${eyebrowY + 1} Q${x},${eyebrowY - 2} ${x + 5},${eyebrowY + 1}`;
        case 'bold':
          return `M${x - 6},${eyebrowY + 1} Q${x},${eyebrowY - 4} ${x + 6},${eyebrowY + 1}`;
        default:
          return `M${x - 5},${eyebrowY} Q${x},${eyebrowY - 2} ${x + 5},${eyebrowY}`;
      }
    };

    // Get shirt/clothing path
    const getShirtPath = () => {
      const neckY = 78;
      const shoulderY = 85;
      switch (shirtStyle) {
        case 'vneck':
          return `M30,${shoulderY} L35,${neckY} L50,${neckY + 10} L65,${neckY} L70,${shoulderY} L80,100 L20,100 Z`;
        case 'polo':
          return `M30,${shoulderY} L38,${neckY} L38,${neckY - 4} L42,${neckY - 4} L42,${neckY + 2} L50,${neckY + 4} L58,${neckY + 2} L58,${neckY - 4} L62,${neckY - 4} L62,${neckY} L70,${shoulderY} L80,100 L20,100 Z`;
        case 'shirt':
          return `M30,${shoulderY} L38,${neckY} L38,${neckY - 6} L42,${neckY - 6} L42,${neckY} L50,${neckY + 2} L58,${neckY} L58,${neckY - 6} L62,${neckY - 6} L62,${neckY} L70,${shoulderY} L80,100 L20,100 Z`;
        case 'hoodie':
          return `M28,${shoulderY} L32,${neckY - 2} Q40,${neckY - 6} 50,${neckY - 4} Q60,${neckY - 6} 68,${neckY - 2} L72,${shoulderY} L82,100 L18,100 Z`;
        case 'sweater':
          return `M30,${shoulderY} L36,${neckY} Q43,${neckY - 4} 50,${neckY - 2} Q57,${neckY - 4} 64,${neckY} L70,${shoulderY} L80,100 L20,100 Z`;
        case 'tank':
          return `M38,${shoulderY} L42,${neckY + 2} L50,${neckY + 4} L58,${neckY + 2} L62,${shoulderY} L70,100 L30,100 Z`;
        case 'dress':
          return `M32,${shoulderY} L40,${neckY} L50,${neckY + 2} L60,${neckY} L68,${shoulderY} L75,100 L25,100 Z`;
        case 'blazer':
          return `M28,${shoulderY} L36,${neckY} L40,${neckY - 2} L44,${neckY + 6} L50,${neckY + 8} L56,${neckY + 6} L60,${neckY - 2} L64,${neckY} L72,${shoulderY} L82,100 L18,100 Z`;
        default: // tshirt
          return `M32,${shoulderY} L40,${neckY} Q45,${neckY - 2} 50,${neckY - 2} Q55,${neckY - 2} 60,${neckY} L68,${shoulderY} L78,100 L22,100 Z`;
      }
    };

    return (
      <View style={styles.svgContainer}>
        <svg width="120" height="120" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle cx="50" cy="50" r="48" fill="#E8F4F8" />
          
          {/* Hair behind head */}
          {getHairBack() && <path d={getHairBack()} fill={hairColor} />}
          
          {/* Neck */}
          <rect x="42" y="72" width="16" height="12" fill={faceColor} />
          
          {/* Shirt/Clothing */}
          <path d={getShirtPath()} fill={shirtColor} />
          
          {/* Face/Head */}
          <ellipse cx="50" cy="48" rx={faceDim.rx} ry={faceDim.ry} fill={faceColor} />
          
          {/* Ears */}
          <ellipse cx={50 - faceDim.rx - 2} cy="48" rx="4" ry="6" fill={faceColor} />
          <ellipse cx={50 + faceDim.rx + 2} cy="48" rx="4" ry="6" fill={faceColor} />
          
          {/* Hair front */}
          {hairStyle !== 'bald' && <path d={getHairFront()} fill={hairColor} />}
          
          {/* Eyebrows */}
          <path d={getEyebrowPath(leftEyeX, true)} stroke={hairColor} strokeWidth={['thick', 'bold'].includes(eyebrowStyle) ? 3 : ['thin', 'feminine_thin'].includes(eyebrowStyle) ? 1.5 : 2} fill="none" strokeLinecap="round" />
          <path d={getEyebrowPath(rightEyeX, false)} stroke={hairColor} strokeWidth={['thick', 'bold'].includes(eyebrowStyle) ? 3 : ['thin', 'feminine_thin'].includes(eyebrowStyle) ? 1.5 : 2} fill="none" strokeLinecap="round" />
          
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
              <circle cx={leftEyeX + 1} cy={eyeY - 0.5} r="1" fill="#fff" />
              <circle cx={rightEyeX + 1} cy={eyeY - 0.5} r="1" fill="#fff" />
            </>
          )}
          {eyeStyle === 'almond' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="6" ry="3" fill="#000" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="6" ry="3" fill="#000" />
              <circle cx={leftEyeX + 1} cy={eyeY} r="1.5" fill="#fff" />
              <circle cx={rightEyeX + 1} cy={eyeY} r="1.5" fill="#fff" />
            </>
          )}
          {eyeStyle === 'big' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="6" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={rightEyeX} cy={eyeY} r="6" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={leftEyeX + 1} cy={eyeY} r="3" fill="#000" />
              <circle cx={rightEyeX + 1} cy={eyeY} r="3" fill="#000" />
              <circle cx={leftEyeX + 2} cy={eyeY - 1} r="1" fill="#fff" />
              <circle cx={rightEyeX + 2} cy={eyeY - 1} r="1" fill="#fff" />
            </>
          )}
          {eyeStyle === 'small' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="2.5" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY} r="2.5" fill="#000" />
            </>
          )}
          {eyeStyle === 'smile' && (
            <>
              <path d={`M${leftEyeX - 4},${eyeY} Q${leftEyeX},${eyeY - 4} ${leftEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d={`M${rightEyeX - 4},${eyeY} Q${rightEyeX},${eyeY - 4} ${rightEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 'wink' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="4" fill="#000" />
              <circle cx={leftEyeX + 1} cy={eyeY - 1} r="1.5" fill="#fff" />
              <path d={`M${rightEyeX - 4},${eyeY} Q${rightEyeX},${eyeY - 3} ${rightEyeX + 4},${eyeY}`} stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 'sleepy' && (
            <>
              <path d={`M${leftEyeX - 4},${eyeY - 1} Q${leftEyeX},${eyeY + 2} ${leftEyeX + 4},${eyeY - 1}`} stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d={`M${rightEyeX - 4},${eyeY - 1} Q${rightEyeX},${eyeY + 2} ${rightEyeX + 4},${eyeY - 1}`} stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 'surprised' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="5" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={rightEyeX} cy={eyeY} r="5" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={leftEyeX} cy={eyeY + 1} r="2.5" fill="#000" />
              <circle cx={rightEyeX} cy={eyeY + 1} r="2.5" fill="#000" />
            </>
          )}
          {eyeStyle === 'shadow' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY - 1} rx="6" ry="3" fill="#C9A0DC" opacity="0.5" />
              <ellipse cx={rightEyeX} cy={eyeY - 1} rx="6" ry="3" fill="#C9A0DC" opacity="0.5" />
              <ellipse cx={leftEyeX} cy={eyeY} rx="4" ry="3" fill="#000" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="4" ry="3" fill="#000" />
              <circle cx={leftEyeX + 1} cy={eyeY - 0.5} r="1" fill="#fff" />
              <circle cx={rightEyeX + 1} cy={eyeY - 0.5} r="1" fill="#fff" />
            </>
          )}
          {/* Mascara eyes */}
          {eyeStyle === 'mascara' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="5" ry="4" fill="#fff" stroke="#000" strokeWidth="2" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="5" ry="4" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={leftEyeX + 0.5} cy={eyeY} r="2.5" fill="#000" />
              <circle cx={rightEyeX + 0.5} cy={eyeY} r="2.5" fill="#000" />
              <path d={`M${leftEyeX - 5},${eyeY - 2} L${leftEyeX - 7},${eyeY - 5}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${leftEyeX - 4},${eyeY - 3} L${leftEyeX - 5},${eyeY - 6}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${leftEyeX + 5},${eyeY - 2} L${leftEyeX + 7},${eyeY - 5}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX - 5},${eyeY - 2} L${rightEyeX - 7},${eyeY - 5}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX + 5},${eyeY - 2} L${rightEyeX + 7},${eyeY - 5}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX + 4},${eyeY - 3} L${rightEyeX + 5},${eyeY - 6}`} stroke="#000" strokeWidth="1.5" />
            </>
          )}
          {eyeStyle === 'mascara_big' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="6" ry="5" fill="#fff" stroke="#000" strokeWidth="2" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="6" ry="5" fill="#fff" stroke="#000" strokeWidth="2" />
              <circle cx={leftEyeX + 0.5} cy={eyeY} r="3" fill="#4A90D9" />
              <circle cx={rightEyeX + 0.5} cy={eyeY} r="3" fill="#4A90D9" />
              <circle cx={leftEyeX + 0.5} cy={eyeY} r="1.5" fill="#000" />
              <circle cx={rightEyeX + 0.5} cy={eyeY} r="1.5" fill="#000" />
              <circle cx={leftEyeX + 1.5} cy={eyeY - 1} r="1" fill="#fff" />
              <circle cx={rightEyeX + 1.5} cy={eyeY - 1} r="1" fill="#fff" />
              <path d={`M${leftEyeX - 6},${eyeY - 3} L${leftEyeX - 9},${eyeY - 7}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${leftEyeX - 5},${eyeY - 4} L${leftEyeX - 7},${eyeY - 8}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${leftEyeX - 3},${eyeY - 5} L${leftEyeX - 4},${eyeY - 9}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX + 6},${eyeY - 3} L${rightEyeX + 9},${eyeY - 7}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX + 5},${eyeY - 4} L${rightEyeX + 7},${eyeY - 8}`} stroke="#000" strokeWidth="1.5" />
              <path d={`M${rightEyeX + 3},${eyeY - 5} L${rightEyeX + 4},${eyeY - 9}`} stroke="#000" strokeWidth="1.5" />
            </>
          )}
          {eyeStyle === 'cat_eye' && (
            <>
              <path d={`M${leftEyeX - 6},${eyeY + 1} Q${leftEyeX},${eyeY - 4} ${leftEyeX + 6},${eyeY - 1} Q${leftEyeX},${eyeY + 3} ${leftEyeX - 6},${eyeY + 1}`} fill="#000" />
              <path d={`M${rightEyeX - 6},${eyeY - 1} Q${rightEyeX},${eyeY - 4} ${rightEyeX + 6},${eyeY + 1} Q${rightEyeX},${eyeY + 3} ${rightEyeX - 6},${eyeY - 1}`} fill="#000" />
              <circle cx={leftEyeX} cy={eyeY - 1} r="1" fill="#fff" />
              <circle cx={rightEyeX} cy={eyeY - 1} r="1" fill="#fff" />
            </>
          )}
          {eyeStyle === 'feminine' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="5" ry="4" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="5" ry="4" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={leftEyeX + 0.5} cy={eyeY} r="2.5" fill="#6B8E23" />
              <circle cx={rightEyeX + 0.5} cy={eyeY} r="2.5" fill="#6B8E23" />
              <circle cx={leftEyeX + 0.5} cy={eyeY} r="1.2" fill="#000" />
              <circle cx={rightEyeX + 0.5} cy={eyeY} r="1.2" fill="#000" />
              <circle cx={leftEyeX + 1.2} cy={eyeY - 0.8} r="0.8" fill="#fff" />
              <circle cx={rightEyeX + 1.2} cy={eyeY - 0.8} r="0.8" fill="#fff" />
              <path d={`M${leftEyeX - 5},${eyeY - 2} Q${leftEyeX - 6},${eyeY - 4} ${leftEyeX - 4},${eyeY - 5}`} stroke="#000" strokeWidth="1" fill="none" />
              <path d={`M${rightEyeX + 5},${eyeY - 2} Q${rightEyeX + 6},${eyeY - 4} ${rightEyeX + 4},${eyeY - 5}`} stroke="#000" strokeWidth="1" fill="none" />
            </>
          )}
          {eyeStyle === 'doe' && (
            <>
              <ellipse cx={leftEyeX} cy={eyeY} rx="7" ry="5" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="7" ry="5" fill="#fff" stroke="#000" strokeWidth="1.5" />
              <circle cx={leftEyeX + 1} cy={eyeY} r="3" fill="#8B4513" />
              <circle cx={rightEyeX + 1} cy={eyeY} r="3" fill="#8B4513" />
              <circle cx={leftEyeX + 1} cy={eyeY} r="1.5" fill="#000" />
              <circle cx={rightEyeX + 1} cy={eyeY} r="1.5" fill="#000" />
              <circle cx={leftEyeX + 2} cy={eyeY - 1} r="1.2" fill="#fff" />
              <circle cx={rightEyeX + 2} cy={eyeY - 1} r="1.2" fill="#fff" />
            </>
          )}
          
          {/* Nose */}
          <ellipse cx="50" cy="56" rx="3" ry="2" fill={faceColor} stroke="#00000015" strokeWidth="1" />
          
          {/* Mouth */}
          {mouthStyle === 'smile' && (
            <path d="M42,64 Q50,70 58,64" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'bigsmile' && (
            <path d="M38,62 Q50,74 62,62" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'laugh' && (
            <path d="M40,62 Q50,74 60,62 Q50,68 40,62" fill="#000" />
          )}
          {mouthStyle === 'grin' && (
            <>
              <path d="M40,63 Q50,71 60,63" stroke="#000" strokeWidth="2" fill="#fff" />
              <path d="M40,63 L60,63" stroke="#000" strokeWidth="1" />
            </>
          )}
          {mouthStyle === 'teeth' && (
            <>
              <path d="M42,62 Q50,69 58,62" stroke="#000" strokeWidth="2" fill="#fff" />
              <line x1="46" y1="62" x2="46" y2="65" stroke="#ccc" strokeWidth="1" />
              <line x1="50" y1="62" x2="50" y2="66" stroke="#ccc" strokeWidth="1" />
              <line x1="54" y1="62" x2="54" y2="65" stroke="#ccc" strokeWidth="1" />
            </>
          )}
          {mouthStyle === 'peace' && (
            <path d="M45,65 L55,65" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'serious' && (
            <path d="M44,65 L56,65" stroke="#000" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'sad' && (
            <path d="M42,67 Q50,62 58,67" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'pucker' && (
            <ellipse cx="50" cy="65" rx="3" ry="2.5" fill="#E07070" />
          )}
          {mouthStyle === 'tongue' && (
            <>
              <path d="M42,64 Q50,70 58,64" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
              <ellipse cx="50" cy="69" rx="4" ry="3" fill="#FF6B6B" />
            </>
          )}
          {mouthStyle === 'surprised' && (
            <ellipse cx="50" cy="65" rx="4" ry="5" fill="#000" />
          )}
          
          {/* Facial hair */}
          {facialHair === 'stubble' && (
            <ellipse cx="50" cy="68" rx="12" ry="8" fill={hairColor} opacity="0.25" />
          )}
          {facialHair === 'light' && (
            <path d="M38,64 Q50,78 62,64 Q58,72 50,75 Q42,72 38,64" fill={hairColor} opacity="0.4" />
          )}
          {facialHair === 'medium' && (
            <path d="M35,62 Q50,82 65,62 Q60,75 50,79 Q40,75 35,62" fill={hairColor} opacity="0.6" />
          )}
          {facialHair === 'full' && (
            <path d="M32,58 Q50,88 68,58 Q65,78 50,86 Q35,78 32,58" fill={hairColor} />
          )}
          {facialHair === 'goatee' && (
            <path d="M44,64 Q50,78 56,64 Q54,72 50,76 Q46,72 44,64" fill={hairColor} />
          )}
          {facialHair === 'mustache' && (
            <path d="M40,60 Q45,63 50,61 Q55,63 60,60 Q55,65 50,64 Q45,65 40,60" fill={hairColor} />
          )}
          {facialHair === 'bigmustache' && (
            <path d="M35,59 Q42,65 50,62 Q58,65 65,59 Q58,68 50,66 Q42,68 35,59" fill={hairColor} />
          )}
          {facialHair === 'sideburns' && (
            <>
              <path d={`M${50-faceDim.rx+2},42 Q${50-faceDim.rx-2},52 ${50-faceDim.rx+2},68 Q${50-faceDim.rx+5},62 ${50-faceDim.rx+4},50`} fill={hairColor} />
              <path d={`M${50+faceDim.rx-2},42 Q${50+faceDim.rx+2},52 ${50+faceDim.rx-2},68 Q${50+faceDim.rx-5},62 ${50+faceDim.rx-4},50`} fill={hairColor} />
            </>
          )}
          
          {/* Glasses */}
          {glassesStyle === 'round' && (
            <>
              <circle cx={leftEyeX} cy={eyeY} r="8" stroke="#333" strokeWidth="2" fill="none" />
              <circle cx={rightEyeX} cy={eyeY} r="8" stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 8},${eyeY} L${rightEyeX - 8},${eyeY}`} stroke="#333" strokeWidth="2" />
              <path d={`M${leftEyeX - 8},${eyeY} L${50 - faceDim.rx - 2},${eyeY}`} stroke="#333" strokeWidth="2" />
              <path d={`M${rightEyeX + 8},${eyeY} L${50 + faceDim.rx + 2},${eyeY}`} stroke="#333" strokeWidth="2" />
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
              <path d={`M${leftEyeX - 9},${eyeY - 4} Q${leftEyeX - 9},${eyeY + 7} ${leftEyeX},${eyeY + 7} Q${leftEyeX + 9},${eyeY + 7} ${leftEyeX + 9},${eyeY - 4} Q${leftEyeX},${eyeY - 7} ${leftEyeX - 9},${eyeY - 4}`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 9},${eyeY - 4} Q${rightEyeX - 9},${eyeY + 7} ${rightEyeX},${eyeY + 7} Q${rightEyeX + 9},${eyeY + 7} ${rightEyeX + 9},${eyeY - 4} Q${rightEyeX},${eyeY - 7} ${rightEyeX - 9},${eyeY - 4}`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 9},${eyeY} L${rightEyeX - 9},${eyeY}`} stroke="#333" strokeWidth="2" />
            </>
          )}
          {glassesStyle === 'cat' && (
            <>
              <path d={`M${leftEyeX - 9},${eyeY + 4} L${leftEyeX - 7},${eyeY - 7} L${leftEyeX + 9},${eyeY - 4} L${leftEyeX + 7},${eyeY + 4} Z`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${rightEyeX - 9},${eyeY - 4} L${rightEyeX + 7},${eyeY - 7} L${rightEyeX + 9},${eyeY + 4} L${rightEyeX - 7},${eyeY + 4} Z`} stroke="#333" strokeWidth="2" fill="none" />
              <path d={`M${leftEyeX + 9},${eyeY} L${rightEyeX - 9},${eyeY}`} stroke="#333" strokeWidth="2" />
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
