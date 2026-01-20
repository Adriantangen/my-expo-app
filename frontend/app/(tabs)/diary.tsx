import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Image,
  Alert,
  Animated,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalStorage from '../../src/storage/LocalStorage';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  ai_reflection?: string;
  ai_exercise?: string;
  images?: string[];
  background_color?: string;
  created_at: string;
}

// Cover colors for the diary - 20 colors
const COVER_COLORS = [
  // Classic colors
  { id: 'burgundy', color: '#722F37', name: 'Burgunder' },
  { id: 'navy', color: '#1C3A5F', name: 'Marine' },
  { id: 'brown', color: '#5D4037', name: 'Brun' },
  { id: 'forest', color: '#228B22', name: 'Skoggrønn' },
  { id: 'black', color: '#1A1A1A', name: 'Sort' },
  // Neutral & beige tones
  { id: 'beige', color: '#C8B896', name: 'Beige' },
  { id: 'cream', color: '#E8DCC4', name: 'Krem' },
  { id: 'sand', color: '#C2A66B', name: 'Sand' },
  { id: 'taupe', color: '#8B7E74', name: 'Taupe' },
  { id: 'ivory', color: '#D4C9B0', name: 'Elfenben' },
  { id: 'latte', color: '#A67B5B', name: 'Latte' },
  { id: 'mocha', color: '#7B6455', name: 'Mokka' },
  // Rich colors
  { id: 'purple', color: '#4A235A', name: 'Lilla' },
  { id: 'teal', color: '#1A5F5A', name: 'Turkis' },
  { id: 'rose', color: '#8B4557', name: 'Rosa' },
  { id: 'midnight', color: '#191970', name: 'Midnatt' },
  { id: 'olive', color: '#556B2F', name: 'Oliven' },
  // Warm colors
  { id: 'rust', color: '#8B4513', name: 'Rust' },
  { id: 'terracotta', color: '#C35831', name: 'Terrakotta' },
  { id: 'caramel', color: '#8B6914', name: 'Karamell' },
  { id: 'wine', color: '#5E2750', name: 'Vin' },
  { id: 'coral', color: '#CD5C5C', name: 'Korall' },
  // Soft pastels
  { id: 'blush', color: '#D4A5A5', name: 'Blush' },
  { id: 'lavender', color: '#9B8AA5', name: 'Lavendel' },
  { id: 'mint', color: '#7BA893', name: 'Mynte' },
  { id: 'peach', color: '#DEBB9B', name: 'Fersken' },
  { id: 'dustyrose', color: '#C9A9A6', name: 'Gammelrosa' },
  // Cool colors
  { id: 'slate', color: '#4A5568', name: 'Skifergrå' },
  { id: 'ocean', color: '#2E4A62', name: 'Hav' },
  { id: 'plum', color: '#6B3A6B', name: 'Plomme' },
  { id: 'sage', color: '#4A6741', name: 'Salvie' },
  { id: 'charcoal', color: '#36454F', name: 'Kull' },
];

// Background patterns for the cover
const COVER_PATTERNS = [
  { id: 'none', name: 'Ingen', pattern: null },
  // Enkle mønstre
  { id: 'dots', name: 'Prikker', pattern: '•' },
  { id: 'lines', name: 'Linjer', pattern: '─' },
  { id: 'grid', name: 'Rutenett', pattern: '▦' },
  { id: 'diagonal', name: 'Diagonal', pattern: '╱' },
  { id: 'cross', name: 'Kryss', pattern: '✕' },
  // Bølger & kurver
  { id: 'waves', name: 'Bølger', pattern: '〰' },
  { id: 'swirl', name: 'Virvler', pattern: '❂' },
  // Romantisk
  { id: 'hearts', name: 'Hjerter', pattern: '♡' },
  // Natur
  { id: 'flowers', name: 'Blomster', pattern: '✿' },
  { id: 'petals', name: 'Kronblader', pattern: '❀' },
  { id: 'vines', name: 'Slynger', pattern: '❧' },
  // Himmel
  { id: 'stars', name: 'Stjerner', pattern: '✦' },
  { id: 'sparkles', name: 'Gnister', pattern: '✧' },
  // Geometrisk
  { id: 'diamonds', name: 'Diamanter', pattern: '◇' },
  { id: 'circles', name: 'Sirkler', pattern: '○' },
  { id: 'triangles', name: 'Trekanter', pattern: '△' },
  { id: 'squares', name: 'Firkanter', pattern: '□' },
  // Spesielle
  { id: 'snowflakes', name: 'Snøfnugg', pattern: '❄' },
];

// Cover designs - ekte rammer rundt kantene
const COVER_DESIGNS = [
  // Ingen ramme
  { id: 'none', name: 'Ingen ramme', borderWidth: 0, borderStyle: 'none' },
  // Enkle rammer
  { id: 'thin', name: 'Tynn', borderWidth: 1, borderStyle: 'solid' },
  { id: 'medium', name: 'Medium', borderWidth: 2, borderStyle: 'solid' },
  { id: 'thick', name: 'Tykk', borderWidth: 4, borderStyle: 'solid' },
  { id: 'bold', name: 'Bred', borderWidth: 6, borderStyle: 'solid' },
  // Doble rammer
  { id: 'double', name: 'Dobbel', borderWidth: 2, borderStyle: 'double' },
  { id: 'doubleThick', name: 'Dobbel tykk', borderWidth: 4, borderStyle: 'double' },
  // Stiplet/prikket
  { id: 'dashed', name: 'Stiplet', borderWidth: 2, borderStyle: 'dashed' },
  { id: 'dotted', name: 'Prikket', borderWidth: 2, borderStyle: 'dotted' },
  // Med hjørner
  { id: 'corners', name: 'Med hjørner', borderWidth: 2, borderStyle: 'corners' },
  { id: 'cornersThick', name: 'Tykke hjørner', borderWidth: 4, borderStyle: 'corners' },
  // Dekorative
  { id: 'ornate', name: 'Ornament', borderWidth: 3, borderStyle: 'ornate' },
  { id: 'elegant', name: 'Elegant', borderWidth: 2, borderStyle: 'elegant' },
  { id: 'vintage', name: 'Vintage', borderWidth: 3, borderStyle: 'vintage' },
  // Avrundede
  { id: 'rounded', name: 'Avrundet', borderWidth: 2, borderStyle: 'rounded' },
  { id: 'roundedThick', name: 'Avrundet tykk', borderWidth: 4, borderStyle: 'rounded' },
];

// Decoration icons for the cover (kun enkle symboler, ingen fargerike emojier)
const COVER_DECORATIONS = [
  // Ingen
  { id: 'none', name: 'Ingen', decoration: '' },
  // Klassiske & Elegante
  { id: 'classic', name: 'Klassisk', decoration: '✿' },
  { id: 'elegant', name: 'Elegant', decoration: '❧' },
  { id: 'flourish', name: 'Dekor', decoration: '❈' },
  { id: 'ornament', name: 'Ornament', decoration: '❋' },
  { id: 'vintage', name: 'Vintage', decoration: '❦' },
  { id: 'fleur', name: 'Lilje', decoration: '⚜' },
  // Blomster & Natur
  { id: 'flower1', name: 'Blomst', decoration: '✿' },
  { id: 'flower2', name: 'Blomst 2', decoration: '❀' },
  { id: 'flower3', name: 'Blomst 3', decoration: '❁' },
  { id: 'leaf', name: 'Blad', decoration: '❧' },
  // Himmel
  { id: 'sun', name: 'Sol', decoration: '☀' },
  { id: 'moon', name: 'Måne', decoration: '☽' },
  { id: 'star', name: 'Stjerne', decoration: '✦' },
  { id: 'star2', name: 'Stjerne 2', decoration: '✧' },
  { id: 'star3', name: 'Stjerne 3', decoration: '★' },
  { id: 'snowflake', name: 'Snøfnugg', decoration: '❄' },
  { id: 'cloud', name: 'Sky', decoration: '☁' },
  // Symboler & Hjerter
  { id: 'heart', name: 'Hjerte', decoration: '♡' },
  { id: 'heart2', name: 'Hjerte 2', decoration: '♥' },
  { id: 'diamond', name: 'Diamant', decoration: '◇' },
  { id: 'diamond2', name: 'Diamant 2', decoration: '◆' },
  { id: 'crown', name: 'Krone', decoration: '♕' },
  { id: 'crown2', name: 'Krone 2', decoration: '♛' },
  // Dekorative
  { id: 'quill', name: 'Fjærpenn', decoration: '✒' },
  { id: 'anchor', name: 'Anker', decoration: '⚓' },
  { id: 'cross', name: 'Kors', decoration: '✚' },
  { id: 'clover', name: 'Kløver', decoration: '♣' },
  { id: 'spade', name: 'Spar', decoration: '♠' },
  // Minimale
  { id: 'simple', name: 'Enkel', decoration: '—' },
  { id: 'dots', name: 'Prikker', decoration: '⁂' },
  { id: 'circle', name: 'Sirkel', decoration: '○' },
  { id: 'square', name: 'Firkant', decoration: '□' },
];

// Background colors for entries
const ENTRY_COLORS = [
  { id: 'cream', color: '#FFFEF9', name: 'Krem' },
  { id: 'rose', color: '#FFF0F3', name: 'Rosa' },
  { id: 'lavender', color: '#F3F0FF', name: 'Lavendel' },
  { id: 'mint', color: '#F0FFF4', name: 'Mynte' },
  { id: 'peach', color: '#FFF5EB', name: 'Fersken' },
  { id: 'sky', color: '#F0F8FF', name: 'Himmel' },
  { id: 'butter', color: '#FFFDE7', name: 'Smør' },
  { id: 'blush', color: '#FCE4EC', name: 'Blush' },
];

// Font options for diary entries
const FONT_OPTIONS = [
  // Standard & Clean
  { id: 'default', name: 'Standard', fontFamily: undefined, style: 'normal', preview: 'Aa' },
  { id: 'system', name: 'System', fontFamily: Platform.OS === 'ios' ? 'San Francisco' : 'Roboto', style: 'normal', preview: 'Aa' },
  
  // Handwritten & Fun (same as Home page title)
  { id: 'amatic', name: 'Amatic', fontFamily: 'AmaticSC_700Bold', style: 'normal', preview: 'Aa' },
  
  // Elegant & Classic
  { id: 'serif', name: 'Elegant', fontFamily: 'serif', style: 'normal', preview: 'Aa' },
  { id: 'georgia', name: 'Georgia', fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', style: 'normal', preview: 'Aa' },
  { id: 'times', name: 'Times', fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif', style: 'normal', preview: 'Aa' },
  { id: 'palatino', name: 'Palatino', fontFamily: Platform.OS === 'ios' ? 'Palatino' : 'serif', style: 'normal', preview: 'Aa' },
  { id: 'baskerville', name: 'Baskerville', fontFamily: Platform.OS === 'ios' ? 'Baskerville' : 'serif', style: 'normal', preview: 'Aa' },
  
  // Handwriting & Script
  { id: 'cursive', name: 'Håndskrift', fontFamily: Platform.OS === 'ios' ? 'Snell Roundhand' : 'cursive', style: 'italic', preview: 'Aa' },
  { id: 'noteworthy', name: 'Notat', fontFamily: Platform.OS === 'ios' ? 'Noteworthy' : 'cursive', style: 'normal', preview: 'Aa' },
  { id: 'marker', name: 'Tusj', fontFamily: Platform.OS === 'ios' ? 'Marker Felt' : 'cursive', style: 'normal', preview: 'Aa' },
  { id: 'chalkboard', name: 'Kritt', fontFamily: Platform.OS === 'ios' ? 'Chalkboard SE' : 'cursive', style: 'normal', preview: 'Aa' },
  
  // Modern & Technical
  { id: 'monospace', name: 'Maskinskrift', fontFamily: 'monospace', style: 'normal', preview: 'Aa' },
  { id: 'courier', name: 'Courier', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', style: 'normal', preview: 'Aa' },
  { id: 'menlo', name: 'Kode', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', style: 'normal', preview: 'Aa' },
  
  // Fun & Rounded
  { id: 'avenir', name: 'Avrundet', fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'sans-serif', style: 'normal', preview: 'Aa' },
  { id: 'futura', name: 'Futura', fontFamily: Platform.OS === 'ios' ? 'Futura' : 'sans-serif', style: 'normal', preview: 'Aa' },
  { id: 'trebuchet', name: 'Trebuchet', fontFamily: Platform.OS === 'ios' ? 'Trebuchet MS' : 'sans-serif', style: 'normal', preview: 'Aa' },
  
  // Decorative
  { id: 'copperplate', name: 'Gravør', fontFamily: Platform.OS === 'ios' ? 'Copperplate' : 'serif', style: 'normal', preview: 'Aa' },
  { id: 'didot', name: 'Didot', fontFamily: Platform.OS === 'ios' ? 'Didot' : 'serif', style: 'italic', preview: 'Aa' },
  { id: 'papyrus', name: 'Papyrus', fontFamily: Platform.OS === 'ios' ? 'Papyrus' : 'fantasy', style: 'normal', preview: 'Aa' },
];

// Font size options for cover title
const FONT_SIZE_OPTIONS = [
  { id: 'xs', name: 'Mini', size: 18 },
  { id: 'sm', name: 'Liten', size: 22 },
  { id: 'md', name: 'Medium', size: 28 },
  { id: 'lg', name: 'Stor', size: 34 },
  { id: 'xl', name: 'Ekstra stor', size: 42 },
  { id: 'xxl', name: 'Mega', size: 52 },
];

// Title position options for cover
const TITLE_POSITION_OPTIONS = [
  { id: 'top', name: 'Øverst', icon: 'arrow-up' },
  { id: 'center', name: 'Midtstilt', icon: 'remove' },
  { id: 'bottom', name: 'Nederst', icon: 'arrow-down' },
];

// Mood options
const MOODS = [
  { id: 'amazing', emoji: '🌟', label: 'Fantastisk' },
  { id: 'happy', emoji: '😊', label: 'Glad' },
  { id: 'good', emoji: '🙂', label: 'Bra' },
  { id: 'okay', emoji: '😐', label: 'Greit' },
  { id: 'sad', emoji: '😔', label: 'Trist' },
  { id: 'anxious', emoji: '😰', label: 'Urolig' },
];

type ViewState = 'cover' | 'calendar' | 'write' | 'view';

export default function DiaryScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useLocalAuth();
  
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // View state
  const [currentView, setCurrentView] = useState<ViewState>('cover');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  
  // Cover customization state
  const [coverColor, setCoverColor] = useState(COVER_COLORS[3].color); // Default brown
  const [coverDesign, setCoverDesign] = useState(COVER_DESIGNS[0].id); // Default classic design
  const [coverDecoration, setCoverDecoration] = useState(COVER_DECORATIONS[0].id); // Default decoration
  const [coverFont, setCoverFont] = useState(FONT_OPTIONS[0].id); // Default font for cover
  const [coverFontSize, setCoverFontSize] = useState(FONT_SIZE_OPTIONS[2].id); // Default medium size
  const [coverPattern, setCoverPattern] = useState(COVER_PATTERNS[0].id); // Default no pattern
  const [coverTitlePosition, setCoverTitlePosition] = useState('center'); // Default center position
  const [showCoverCustomize, setShowCoverCustomize] = useState(false);
  
  // Write state
  const [diaryText, setDiaryText] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(ENTRY_COLORS[0].color);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [selectedFont, setSelectedFont] = useState(FONT_OPTIONS[0].id);

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  // All entries modal
  const [showAllEntries, setShowAllEntries] = useState(false);

  // Load cover settings on mount
  useEffect(() => {
    loadCoverSettings();
  }, []);

  const loadCoverSettings = async () => {
    try {
      // Load from local storage only (no backend)
      const savedColor = await AsyncStorage.getItem('diaryCoverColor');
      const savedDesign = await AsyncStorage.getItem('diaryCoverDesign');
      const savedDecoration = await AsyncStorage.getItem('diaryCoverDecoration');
      const savedFont = await AsyncStorage.getItem('diaryCoverFont');
      const savedFontSize = await AsyncStorage.getItem('diaryCoverFontSize');
      const savedPattern = await AsyncStorage.getItem('diaryCoverPattern');
      const savedTitlePosition = await AsyncStorage.getItem('diaryCoverTitlePosition');
      if (savedColor) setCoverColor(savedColor);
      if (savedDesign) setCoverDesign(savedDesign);
      if (savedDecoration) setCoverDecoration(savedDecoration);
      if (savedFont) setCoverFont(savedFont);
      if (savedFontSize) setCoverFontSize(savedFontSize);
      if (savedPattern) setCoverPattern(savedPattern);
      if (savedTitlePosition) setCoverTitlePosition(savedTitlePosition);
    } catch (e) {
      console.log('Failed to load cover settings:', e);
    }
  };

  const saveCoverSettings = async (color: string, design: string, decoration: string, font: string, fontSize: string = coverFontSize, pattern: string = coverPattern, titlePosition: string = coverTitlePosition) => {
    try {
      // Save locally only (no backend)
      await AsyncStorage.setItem('diaryCoverColor', color);
      await AsyncStorage.setItem('diaryCoverDesign', design);
      await AsyncStorage.setItem('diaryCoverDecoration', decoration);
      await AsyncStorage.setItem('diaryCoverFont', font);
      await AsyncStorage.setItem('diaryCoverFontSize', fontSize);
      await AsyncStorage.setItem('diaryCoverPattern', pattern);
      await AsyncStorage.setItem('diaryCoverTitlePosition', titlePosition);
    } catch (e) {
      console.log('Failed to save cover settings:', e);
    }
  };

  const handleCoverColorChange = (color: string) => {
    setCoverColor(color);
    saveCoverSettings(color, coverDesign, coverDecoration, coverFont, coverFontSize, coverPattern);
  };

  const handleCoverDesignChange = (design: string) => {
    setCoverDesign(design);
    saveCoverSettings(coverColor, design, coverDecoration, coverFont, coverFontSize, coverPattern);
  };

  const handleCoverDecorationChange = (decoration: string) => {
    setCoverDecoration(decoration);
    saveCoverSettings(coverColor, coverDesign, decoration, coverFont, coverFontSize, coverPattern);
  };

  const handleCoverPatternChange = (pattern: string) => {
    setCoverPattern(pattern);
    saveCoverSettings(coverColor, coverDesign, coverDecoration, coverFont, coverFontSize, pattern);
  };

  const handleCoverFontChange = (font: string) => {
    setCoverFont(font);
    saveCoverSettings(coverColor, coverDesign, coverDecoration, font, coverFontSize);
  };

  const handleCoverFontSizeChange = (fontSize: string) => {
    setCoverFontSize(fontSize);
    saveCoverSettings(coverColor, coverDesign, coverDecoration, coverFont, fontSize, coverPattern, coverTitlePosition);
  };

  const handleCoverTitlePositionChange = (position: string) => {
    setCoverTitlePosition(position);
    saveCoverSettings(coverColor, coverDesign, coverDecoration, coverFont, coverFontSize, coverPattern, position);
  };

  const getCoverFontSize = () => {
    const size = FONT_SIZE_OPTIONS.find(s => s.id === coverFontSize);
    return size ? size.size : FONT_SIZE_OPTIONS[2].size;
  };

  const getCoverDecoration = () => {
    const dec = COVER_DECORATIONS.find(d => d.id === coverDecoration);
    return dec ? dec.decoration : '✿';
  };

  const getCurrentDesign = () => {
    return COVER_DESIGNS.find(d => d.id === coverDesign) || COVER_DESIGNS[0];
  };

  const getCoverFontStyle = () => {
    const font = FONT_OPTIONS.find(f => f.id === coverFont) || FONT_OPTIONS[0];
    const fontSize = getCoverFontSize();
    return {
      fontFamily: font.fontFamily,
      fontStyle: font.style as 'normal' | 'italic',
      fontSize: fontSize,
    };
  };

  const getSelectedFontStyle = () => {
    const font = FONT_OPTIONS.find(f => f.id === selectedFont) || FONT_OPTIONS[0];
    return {
      fontFamily: font.fontFamily,
      fontStyle: font.style as 'normal' | 'italic',
    };
  };

  const getCurrentPattern = () => {
    return COVER_PATTERNS.find(p => p.id === coverPattern) || COVER_PATTERNS[0];
  };

  // Generate pattern overlay for the cover - covers entire background
  const renderPatternOverlay = () => {
    const pattern = getCurrentPattern();
    if (!pattern.pattern) return null;
    
    // Create a very dense grid of pattern symbols to cover entire background
    const totalSymbols = 200;
    const symbols = [];
    for (let i = 0; i < totalSymbols; i++) {
      symbols.push(
        <Text key={i} style={styles.patternOverlaySymbol}>
          {pattern.pattern}
        </Text>
      );
    }
    return (
      <View style={styles.patternOverlay} pointerEvents="none">
        {symbols}
      </View>
    );
  };

  const fetchEntries = async () => {
    try {
      // Load from local storage
      const localEntries = await LocalStorage.getDiaryEntries();
      // Convert to diary format with entry_id
      const formattedEntries: DiaryEntry[] = localEntries.map(entry => ({
        entry_id: entry.id,
        situation: entry.situation || '',
        feelings: entry.feelings || [],
        thoughts: entry.thoughts || '',
        ai_reflection: entry.aiReflection,
        ai_exercise: entry.aiExercise,
        images: entry.images,
        background_color: entry.backgroundColor,
        created_at: entry.createdAt,
      }));
      setEntries(formattedEntries);
    } catch (error) {
      console.log('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchEntries();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const getLocale = () => {
    const lang = i18n.language || 'no';
    return lang === 'no' ? 'nb-NO' : lang;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      weekday: date.toLocaleDateString(getLocale(), { weekday: 'long' }),
      month: date.toLocaleDateString(getLocale(), { month: 'long' }),
      year: date.getFullYear(),
      time: date.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' }),
      full: date.toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      dateOnly: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    };
  };

  const getMoodEmoji = (feelings: string[]) => {
    const mood = MOODS.find(m => feelings.includes(m.id));
    if (mood) return mood.emoji;
    return '📝';
  };

  // Calendar helpers
  const getCalendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = (firstDay.getDay() + 6) % 7; // Monday = 0
    
    const days: (number | null)[] = [];
    
    // Empty cells before first day
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Days of month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const getEntriesForDate = (day: number) => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    return entries.filter(entry => {
      const entryDate = formatDate(entry.created_at).dateOnly;
      return entryDate === dateStr;
    });
  };

  const hasEntriesOnDate = (day: number) => {
    return getEntriesForDate(day).length > 0;
  };

  const pickImage = async () => {
    const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      if (!canAskAgain) {
        // User has permanently denied, show settings option
        Alert.alert(
          t('permissionRequired') || 'Tillatelse kreves',
          t('photoPermissionDenied') || 'Tilgang til bildegalleriet er avslått. Gå til innstillinger for å aktivere tilgang.',
          [
            { text: t('cancel') || 'Avbryt', style: 'cancel' },
            { 
              text: t('openSettings') || 'Åpne innstillinger', 
              onPress: () => Linking.openSettings() 
            },
          ]
        );
      } else {
        Alert.alert(
          t('permissionRequired') || 'Tillatelse kreves',
          t('photoPermissionNeeded') || 'Vi trenger tilgang til bildegalleriet ditt for å legge til bilder i dagboken.',
        );
      }
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 4 - selectedImages.length,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets) {
      const newImages = result.assets
        .filter(asset => asset.base64)
        .map(asset => `data:image/jpeg;base64,${asset.base64}`);
      setSelectedImages(prev => [...prev, ...newImages].slice(0, 4));
    }
  };

  const takePhoto = async () => {
    const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      if (!canAskAgain) {
        // User has permanently denied, show settings option
        Alert.alert(
          t('permissionRequired') || 'Tillatelse kreves',
          t('cameraPermissionDenied') || 'Tilgang til kameraet er avslått. Gå til innstillinger for å aktivere tilgang.',
          [
            { text: t('cancel') || 'Avbryt', style: 'cancel' },
            { 
              text: t('openSettings') || 'Åpne innstillinger', 
              onPress: () => Linking.openSettings() 
            },
          ]
        );
      } else {
        Alert.alert(
          t('permissionRequired') || 'Tillatelse kreves',
          t('cameraPermissionNeeded') || 'Vi trenger tilgang til kameraet for å ta bilder til dagboken.',
        );
      }
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      const newImage = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setSelectedImages(prev => [...prev, newImage].slice(0, 4));
    }
  };

  const saveEntry = async () => {
    if (!diaryText.trim() && selectedImages.length === 0) return;
    
    setSaving(true);
    try {
      // Save to local storage
      const entry: LocalStorage.LocalDiaryEntry = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        situation: diaryText.trim(),
        feelings: selectedMood ? [selectedMood] : ['content'],
        thoughts: selectedColor, // Using thoughts to store color as before
        mood: selectedMood || 'content',
        images: selectedImages.length > 0 ? selectedImages : undefined,
        backgroundColor: selectedColor,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await LocalStorage.saveDiaryEntry(entry);
      
      resetWriteState();
      fetchEntries();
      setCurrentView('calendar');
    } catch (error) {
      console.log('Failed to save entry:', error);
      Alert.alert('Feil', 'Kunne ikke lagre. Prøv igjen.');
    } finally {
      setSaving(false);
    }
  };

  const resetWriteState = () => {
    setDiaryText('');
    setSelectedMood(null);
    setSelectedColor(ENTRY_COLORS[0].color);
    setSelectedImages([]);
  };

  const openEntry = (entry: DiaryEntry) => {
    setSelectedEntry(entry);
    setCurrentView('view');
  };

  const openImage = (imageUri: string) => {
    setViewingImage(imageUri);
    setShowImageViewer(true);
  };

  const goToWrite = () => {
    resetWriteState();
    setCurrentView('write');
  };

  const handleDatePress = (day: number) => {
    const entriesOnDay = getEntriesForDate(day);
    if (entriesOnDay.length > 0) {
      if (entriesOnDay.length === 1) {
        openEntry(entriesOnDay[0]);
      } else {
        // Show first entry, could be expanded to show list
        openEntry(entriesOnDay[0]);
      }
    }
  };

  const prevMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1));
  };

  const weekDays = ['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'];
  const today = new Date();
  const isToday = (day: number) => {
    return day === today.getDate() && 
           calendarMonth.getMonth() === today.getMonth() && 
           calendarMonth.getFullYear() === today.getFullYear();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
        </View>
      </SafeAreaView>
    );
  }

  // ============ COVER VIEW ============
  if (currentView === 'cover') {
    const design = getCurrentDesign();
    const coverFontStyle = getCoverFontStyle();
    
    // Get border style based on design
    const getBorderStyle = () => {
      const baseColor = 'rgba(255,255,255,0.5)';
      const borderWidth = design.borderWidth || 0;
      
      switch (design.borderStyle) {
        case 'none':
          return { borderWidth: 0 };
        case 'solid':
          return { 
            borderWidth, 
            borderColor: baseColor,
            borderStyle: 'solid' as const,
          };
        case 'double':
          return { 
            borderWidth, 
            borderColor: baseColor,
            // Simuler dobbel ramme med to Views
          };
        case 'dashed':
          return { 
            borderWidth, 
            borderColor: baseColor,
            borderStyle: 'dashed' as const,
          };
        case 'dotted':
          return { 
            borderWidth, 
            borderColor: baseColor,
            borderStyle: 'dotted' as const,
          };
        case 'corners':
        case 'ornate':
        case 'elegant':
        case 'vintage':
          return { 
            borderWidth, 
            borderColor: baseColor,
          };
        case 'rounded':
          return { 
            borderWidth, 
            borderColor: baseColor,
            borderRadius: 15,
          };
        default:
          return { borderWidth: 0 };
      }
    };
    
    // Check if design has decorative corners
    const hasCorners = ['corners', 'cornersThick', 'ornate', 'elegant', 'vintage'].includes(design.borderStyle);
    const isDouble = ['double', 'doubleThick'].includes(design.borderStyle);
    
    // Render the cover content with real borders
    const renderCoverContent = () => {
      const borderStyle = getBorderStyle();
      
      return (
        <View style={[styles.coverFrameOuter, borderStyle]}>
          {/* Double border inner frame */}
          {isDouble && (
            <View style={[styles.coverFrameInner, { borderWidth: design.borderWidth, borderColor: 'rgba(255,255,255,0.4)' }]} />
          )}
          
          {/* Decorative corners */}
          {hasCorners && (
            <>
              <View style={[styles.frameCorner, styles.frameCornerTL]} />
              <View style={[styles.frameCorner, styles.frameCornerTR]} />
              <View style={[styles.frameCorner, styles.frameCornerBL]} />
              <View style={[styles.frameCorner, styles.frameCornerBR]} />
            </>
          )}
          
          {/* Title area */}
          <View style={[
            styles.coverTitleArea, 
            coverTitlePosition === 'top' && styles.coverTitleAreaTop,
            coverTitlePosition === 'center' && styles.coverTitleAreaCenter,
            coverTitlePosition === 'bottom' && styles.coverTitleAreaBottom,
          ]}>
            <Text style={[styles.coverTitle, { color: 'rgba(255,255,255,0.95)' }, coverFontStyle]}>
              {t('diary')}
            </Text>
            <View style={[styles.coverLine, { backgroundColor: 'rgba(255,255,255,0.4)' }]} />
            <Text style={[styles.coverYear, { color: 'rgba(255,255,255,0.8)' }, coverFontStyle]}>
              {new Date().getFullYear()}
            </Text>
          </View>
          
          {/* Decoration */}
          <View style={[
            styles.coverDecoration,
            coverTitlePosition === 'bottom' && styles.coverDecorationTop,
          ]}>
            <Text style={[styles.coverDecorationText, { color: 'rgba(255,255,255,0.5)' }]}>
              {getCoverDecoration()}
            </Text>
          </View>
        </View>
      );
    };
                <Text style={[styles.modernTitle, coverFontStyle]}>{t('diary').toUpperCase()}</Text>
                <View style={styles.modernLine} />
                <Text style={[styles.modernYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
              </View>
              <Text style={styles.modernDecoration}>{getCoverDecoration()}</Text>
            </>
          );
        case 'vintage':
          return (
            <View style={styles.vintageBorder}>
              <View style={styles.vintageInnerBorder}>
                <Text style={[styles.vintageTitle, coverFontStyle]}>~ Dagbok ~</Text>
                <Text style={styles.vintageDecoration}>{getCoverDecoration()}</Text>
                <Text style={[styles.vintageYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
              </View>
            </View>
          );
        case 'minimal':
          return (
            <View style={styles.minimalContent}>
              <View style={styles.minimalTop} />
              <View style={styles.minimalBottom}>
                <Text style={[styles.minimalTitle, coverFontStyle]}>dagbok</Text>
                <Text style={styles.minimalDecoration}>{getCoverDecoration()}</Text>
              </View>
            </View>
          );
        case 'elegant':
          return (
            <View style={styles.elegantBorder}>
              <View style={styles.elegantCorner1} />
              <View style={styles.elegantCorner2} />
              <View style={styles.elegantCorner3} />
              <View style={styles.elegantCorner4} />
              <Text style={[styles.elegantTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.elegantDecoration}>{getCoverDecoration()}</Text>
              <Text style={[styles.elegantYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
            </View>
          );
        case 'romantic':
          return (
            <View style={styles.romanticContent}>
              <Text style={styles.romanticDecoTop}>♡ ♡ ♡</Text>
              <Text style={[styles.romanticTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.romanticDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.romanticDecoBottom}>♡ ♡ ♡</Text>
            </View>
          );
        case 'nature':
          return (
            <View style={styles.natureContent}>
              <Text style={styles.natureDecoTop}>🌿 ✿ 🌿</Text>
              <Text style={[styles.natureTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.natureDecoration}>{getCoverDecoration()}</Text>
              <Text style={[styles.natureYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
            </View>
          );
        case 'geometric':
          return (
            <View style={styles.geoBorder}>
              <View style={styles.geoInner}>
                <Text style={[styles.geoTitle, coverFontStyle]}>{t('diary').toUpperCase()}</Text>
                <Text style={styles.geoDecoration}>{getCoverDecoration()}</Text>
                <Text style={[styles.geoYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
              </View>
            </View>
          );
        case 'stars':
          return (
            <View style={styles.starsContent}>
              <Text style={styles.starsTop}>✦ ✧ ✦ ✧ ✦</Text>
              <Text style={[styles.starsTitle, coverFontStyle]}>{t('diary')}</Text>
              <Text style={styles.starsDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.starsBottom}>✦ ✧ ✦ ✧ ✦</Text>
            </View>
          );
        case 'floral':
          return (
            <View style={styles.floralBorder}>
              <Text style={styles.floralCorners}>❀ ❀ ❀ ❀</Text>
              <Text style={[styles.floralTitle, coverFontStyle]}>{t('diary')}</Text>
              <Text style={styles.floralDecoration}>{getCoverDecoration()}</Text>
              <Text style={[styles.floralYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
            </View>
          );
        // Nye klassiske stiler
        case 'antique':
          return (
            <View style={styles.antiqueBorder}>
              <Text style={styles.antiqueCorners}>❦ ❦ ❦ ❦</Text>
              <Text style={[styles.antiqueTitle, coverFontStyle]}>~ Dagbok ~</Text>
              <Text style={styles.antiqueDecoration}>{getCoverDecoration()}</Text>
              <Text style={[styles.antiqueYear, coverFontStyle]}>Anno {new Date().getFullYear()}</Text>
            </View>
          );
        case 'royal':
          return (
            <View style={styles.royalBorder}>
              <Text style={styles.royalCrown}>♕</Text>
              <Text style={[styles.royalTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.royalDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.royalOrnament}>⚜ ⚜ ⚜</Text>
            </View>
          );
        // Moderne stiler
        case 'clean':
          return (
            <View style={styles.cleanContent}>
              <View style={styles.cleanLine} />
              <Text style={[styles.cleanTitle, coverFontStyle]}>{t('diary')}</Text>
              <Text style={styles.cleanDecoration}>{getCoverDecoration()}</Text>
              <View style={styles.cleanLine} />
            </View>
          );
        case 'bold':
          return (
            <View style={styles.boldContent}>
              <View style={styles.boldFrame}>
                <Text style={[styles.boldTitle, coverFontStyle]}>{t('diary').toUpperCase()}</Text>
                <Text style={styles.boldDecoration}>{getCoverDecoration()}</Text>
              </View>
            </View>
          );
        // Romantiske stiler
        case 'lace':
          return (
            <View style={styles.laceContent}>
              <Text style={styles.laceTop}>❋ ❋ ❋ ❋ ❋</Text>
              <Text style={[styles.laceTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.laceDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.laceBottom}>❋ ❋ ❋ ❋ ❋</Text>
            </View>
          );
        case 'ribbon':
          return (
            <View style={styles.ribbonContent}>
              <Text style={styles.ribbonBow}>🎀</Text>
              <Text style={[styles.ribbonTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.ribbonDecoration}>{getCoverDecoration()}</Text>
              <Text style={[styles.ribbonYear, coverFontStyle]}>{new Date().getFullYear()}</Text>
            </View>
          );
        // Naturstiler
        case 'botanical':
          return (
            <View style={styles.botanicalBorder}>
              <Text style={styles.botanicalTop}>🌿 ✿ 🍃 ✿ 🌿</Text>
              <Text style={[styles.botanicalTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.botanicalDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.botanicalBottom}>🌿 ✿ 🍃 ✿ 🌿</Text>
            </View>
          );
        case 'forest':
          return (
            <View style={styles.forestContent}>
              <Text style={styles.forestTop}>🌲 🌳 🌲</Text>
              <Text style={[styles.forestTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.forestDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.forestBottom}>🍂 🍁 🍂</Text>
            </View>
          );
        case 'ocean':
          return (
            <View style={styles.oceanContent}>
              <Text style={styles.oceanTop}>〰 🐚 〰</Text>
              <Text style={[styles.oceanTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.oceanDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.oceanBottom}>〰 ⚓ 〰</Text>
            </View>
          );
        // Himmelske stiler
        case 'celestial':
          return (
            <View style={styles.celestialBorder}>
              <Text style={styles.celestialTop}>☽ ✦ ☆ ✦ ☾</Text>
              <Text style={[styles.celestialTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.celestialDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.celestialBottom}>✧ ☆ ✧</Text>
            </View>
          );
        case 'moonlight':
          return (
            <View style={styles.moonContent}>
              <Text style={styles.moonIcon}>🌙</Text>
              <Text style={[styles.moonTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.moonDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.moonStars}>✦ ✧ ✦</Text>
            </View>
          );
        case 'aurora':
          return (
            <View style={styles.auroraContent}>
              <Text style={styles.auroraTop}>✨ ✨ ✨</Text>
              <Text style={[styles.auroraTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.auroraDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.auroraBottom}>✧ ✦ ✧ ✦ ✧</Text>
            </View>
          );
        // Geometriske stiler
        case 'artdeco':
          return (
            <View style={styles.artdecoContent}>
              <Text style={styles.artdecoTop}>◆ ◇ ◆ ◇ ◆</Text>
              <View style={styles.artdecoFrame}>
                <Text style={[styles.artdecoTitle, coverFontStyle]}>{t('diary').toUpperCase()}</Text>
                <Text style={styles.artdecoDecoration}>{getCoverDecoration()}</Text>
              </View>
              <Text style={styles.artdecoBottom}>◆ ◇ ◆ ◇ ◆</Text>
            </View>
          );
        case 'hexagon':
          return (
            <View style={styles.hexContent}>
              <Text style={styles.hexTop}>⬡ ⬢ ⬡</Text>
              <Text style={[styles.hexTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.hexDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.hexBottom}>⬡ ⬢ ⬡</Text>
            </View>
          );
        // Spesielle stiler
        case 'fairytale':
          return (
            <View style={styles.fairytaleBorder}>
              <Text style={styles.fairytaleTop}>👑 ✨ 👑</Text>
              <Text style={[styles.fairytaleTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.fairytaleDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.fairytaleBottom}>🏰 ✨ 🏰</Text>
            </View>
          );
        case 'magic':
          return (
            <View style={styles.magicContent}>
              <Text style={styles.magicTop}>✨ ⭐ ✨</Text>
              <Text style={[styles.magicTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.magicDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.magicBottom}>🔮 ✨ 🔮</Text>
            </View>
          );
        case 'dream':
          return (
            <View style={styles.dreamContent}>
              <Text style={styles.dreamTop}>☁ ✨ ☁</Text>
              <Text style={[styles.dreamTitle, coverFontStyle]}>Dagbok</Text>
              <Text style={styles.dreamDecoration}>{getCoverDecoration()}</Text>
              <Text style={styles.dreamBottom}>💫 ☁ 💫</Text>
            </View>
          );
        default: // classic
          return (
            <View style={[styles.coverBorder, { borderColor: 'rgba(255,255,255,0.3)' }]}>
              <View style={[styles.coverCorner, styles.cornerTopLeft, { borderColor: 'rgba(255,255,255,0.4)' }]} />
              <View style={[styles.coverCorner, styles.cornerTopRight, { borderColor: 'rgba(255,255,255,0.4)' }]} />
              <View style={[styles.coverCorner, styles.cornerBottomLeft, { borderColor: 'rgba(255,255,255,0.4)' }]} />
              <View style={[styles.coverCorner, styles.cornerBottomRight, { borderColor: 'rgba(255,255,255,0.4)' }]} />
              <View style={[
                styles.coverTitleArea, 
                coverTitlePosition === 'top' && styles.coverTitleAreaTop,
                coverTitlePosition === 'center' && styles.coverTitleAreaCenter,
                coverTitlePosition === 'bottom' && styles.coverTitleAreaBottom,
              ]}>
                <Text style={[styles.coverTitle, { color: 'rgba(255,255,255,0.95)' }, coverFontStyle]}>{t('diary')}</Text>
                <View style={[styles.coverLine, { backgroundColor: 'rgba(255,255,255,0.4)' }]} />
                <Text style={[styles.coverYear, { color: 'rgba(255,255,255,0.8)' }, coverFontStyle]}>{new Date().getFullYear()}</Text>
              </View>
              <View style={[
                styles.coverDecoration,
                coverTitlePosition === 'bottom' && styles.coverDecorationTop,
              ]}>
                <Text style={[styles.coverDecorationText, { color: 'rgba(255,255,255,0.5)' }]}>{getCoverDecoration()}</Text>
              </View>
            </View>
          );
      }
    };

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.coverContainer}>
          {/* Customize button */}
          <TouchableOpacity 
            style={styles.customizeButton}
            onPress={() => setShowCoverCustomize(true)}
          >
            <Ionicons name="color-palette-outline" size={22} color="#666" />
          </TouchableOpacity>

          {/* Book Cover */}
          <TouchableOpacity 
            style={[styles.bookCover, { backgroundColor: coverColor }]} 
            onPress={() => setCurrentView('calendar')}
            activeOpacity={0.9}
          >
            {renderPatternOverlay()}
            {renderCoverContent()}
            {/* Book spine effect */}
            <View style={[styles.bookSpine, { backgroundColor: 'rgba(0,0,0,0.2)' }]} />
          </TouchableOpacity>
          
          {/* Hint text */}
          <Text style={styles.coverHint}>{t('tapToOpen')}</Text>
        </View>

        {/* Cover Customization Modal */}
        <Modal
          visible={showCoverCustomize}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCoverCustomize(false)}
        >
          <View style={styles.customizeOverlay}>
            <View style={styles.customizeModal}>
              <View style={styles.customizeHeader}>
                <Text style={styles.customizeTitle}>Tilpass dagboken</Text>
                <TouchableOpacity onPress={() => setShowCoverCustomize(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* 1. RAMME (Frame/Border design) */}
                <Text style={styles.customizeLabel}>Ramme</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.designScroll}>
                  {COVER_DESIGNS.map((d) => (
                    <TouchableOpacity
                      key={d.id}
                      style={[
                        styles.designOption,
                        { backgroundColor: coverColor },
                        coverDesign === d.id && styles.designOptionSelected,
                      ]}
                      onPress={() => handleCoverDesignChange(d.id)}
                    >
                      {/* Mini preview of each design */}
                      {d.id === 'classic' && (
                        <View style={styles.miniClassic}>
                          <View style={styles.miniClassicBorder}>
                            <View style={[styles.miniCorner, styles.miniCornerTL]} />
                            <View style={[styles.miniCorner, styles.miniCornerTR]} />
                            <View style={[styles.miniCorner, styles.miniCornerBL]} />
                            <View style={[styles.miniCorner, styles.miniCornerBR]} />
                            <Text style={styles.miniTitle}>Dagbok</Text>
                            <View style={styles.miniLine} />
                          </View>
                        </View>
                      )}
                      {d.id === 'modern' && (
                        <View style={styles.miniModern}>
                          <Text style={styles.miniModernTitle}>DAGBOK</Text>
                          <View style={styles.miniModernLine} />
                          <Text style={styles.miniModernYear}>2025</Text>
                        </View>
                      )}
                      {d.id === 'vintage' && (
                        <View style={styles.miniVintage}>
                          <View style={styles.miniVintageBorder}>
                            <Text style={styles.miniVintageTitle}>~ Dagbok ~</Text>
                            <Text style={styles.miniVintageIcon}>✿</Text>
                          </View>
                        </View>
                      )}
                      {d.id === 'minimal' && (
                        <View style={styles.miniMinimal}>
                          <View style={styles.miniMinimalTop} />
                          <Text style={styles.miniMinimalTitle}>dagbok</Text>
                        </View>
                      )}
                      {d.id === 'elegant' && (
                        <View style={styles.miniElegant}>
                          <View style={styles.miniElegantBorder}>
                            <Text style={styles.miniElegantTitle}>Dagbok</Text>
                            <Text style={styles.miniElegantIcon}>❧</Text>
                          </View>
                        </View>
                      )}
                      {d.id === 'romantic' && (
                        <View style={styles.miniRomantic}>
                          <Text style={styles.miniRomanticHearts}>♡ ♡ ♡</Text>
                          <Text style={styles.miniRomanticTitle}>Dagbok</Text>
                          <Text style={styles.miniRomanticHearts}>♡ ♡ ♡</Text>
                        </View>
                      )}
                      {d.id === 'nature' && (
                        <View style={styles.miniNature}>
                          <Text style={styles.miniNatureLeaves}>🌿 ✿ 🌿</Text>
                          <Text style={styles.miniNatureTitle}>Dagbok</Text>
                        </View>
                      )}
                      {d.id === 'geometric' && (
                        <View style={styles.miniGeo}>
                          <View style={styles.miniGeoBorder}>
                            <Text style={styles.miniGeoTitle}>DAGBOK</Text>
                            <Text style={styles.miniGeoIcon}>◇</Text>
                          </View>
                        </View>
                      )}
                      {d.id === 'stars' && (
                        <View style={styles.miniStars}>
                          <Text style={styles.miniStarsTop}>✦ ✧ ✦</Text>
                          <Text style={styles.miniStarsTitle}>Dagbok</Text>
                          <Text style={styles.miniStarsTop}>✦ ✧ ✦</Text>
                        </View>
                      )}
                      {d.id === 'floral' && (
                        <View style={styles.miniFloral}>
                          <Text style={styles.miniFloralCorners}>❀ ❀</Text>
                          <Text style={styles.miniFloralTitle}>Dagbok</Text>
                          <Text style={styles.miniFloralCorners}>❀ ❀</Text>
                        </View>
                      )}
                      <Text style={styles.designName}>{d.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* 2. SKRIFTTYPE (Font) */}
                <Text style={styles.customizeLabel}>Skrifttype</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.coverFontScroll}
                >
                  {FONT_OPTIONS.map((fontOption) => (
                    <TouchableOpacity
                      key={fontOption.id}
                      style={[
                        styles.coverFontChip,
                        coverFont === fontOption.id && styles.coverFontChipSelected,
                      ]}
                      onPress={() => handleCoverFontChange(fontOption.id)}
                    >
                      <Text style={[
                        styles.coverFontChipText,
                        { 
                          fontFamily: fontOption.fontFamily, 
                          fontStyle: fontOption.style as 'normal' | 'italic' 
                        },
                        coverFont === fontOption.id && styles.coverFontChipTextSelected,
                      ]}>
                        Aa
                      </Text>
                      <Text style={[
                        styles.coverFontChipLabel,
                        coverFont === fontOption.id && styles.coverFontChipLabelSelected,
                      ]}>
                        {fontOption.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* 2b. SKRIFTSTØRRELSE (Font Size) */}
                <Text style={styles.customizeLabel}>Skriftstørrelse</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.fontSizeScroll}
                >
                  {FONT_SIZE_OPTIONS.map((sizeOption) => (
                    <TouchableOpacity
                      key={sizeOption.id}
                      style={[
                        styles.fontSizeChip,
                        coverFontSize === sizeOption.id && styles.fontSizeChipSelected,
                      ]}
                      onPress={() => handleCoverFontSizeChange(sizeOption.id)}
                    >
                      <Text style={[
                        styles.fontSizePreview,
                        { fontSize: sizeOption.size * 0.4 },
                        coverFontSize === sizeOption.id && styles.fontSizePreviewSelected,
                      ]}>
                        A
                      </Text>
                      <Text style={[
                        styles.fontSizeLabel,
                        coverFontSize === sizeOption.id && styles.fontSizeLabelSelected,
                      ]}>
                        {sizeOption.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* 2c. POSISJON (Title Position) */}
                <Text style={styles.customizeLabel}>Plassering av overskrift</Text>
                <View style={styles.positionOptionsRow}>
                  {TITLE_POSITION_OPTIONS.map((posOption) => (
                    <TouchableOpacity
                      key={posOption.id}
                      style={[
                        styles.positionOption,
                        coverTitlePosition === posOption.id && styles.positionOptionSelected,
                      ]}
                      onPress={() => handleCoverTitlePositionChange(posOption.id)}
                    >
                      <View style={styles.positionIconBox}>
                        <View style={[
                          styles.positionIndicator,
                          posOption.id === 'top' && styles.positionIndicatorTop,
                          posOption.id === 'center' && styles.positionIndicatorCenter,
                          posOption.id === 'bottom' && styles.positionIndicatorBottom,
                        ]}>
                          <View style={[
                            styles.positionLine,
                            coverTitlePosition === posOption.id && styles.positionLineSelected,
                          ]} />
                        </View>
                      </View>
                      <Text style={[
                        styles.positionLabel,
                        coverTitlePosition === posOption.id && styles.positionLabelSelected,
                      ]}>
                        {posOption.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* 3. MØNSTER (Pattern - covers entire background) */}
                <Text style={styles.customizeLabel}>Mønster</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.patternScroll}>
                  {COVER_PATTERNS.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.patternOption,
                        { backgroundColor: coverColor },
                        coverPattern === p.id && styles.patternOptionSelected,
                      ]}
                      onPress={() => handleCoverPatternChange(p.id)}
                    >
                      {p.pattern ? (
                        <View style={styles.patternPreview}>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                          <Text style={styles.patternSymbol}>{p.pattern}</Text>
                        </View>
                      ) : (
                        <View style={styles.patternPreviewNone}>
                          <Ionicons name="close" size={20} color="rgba(255,255,255,0.5)" />
                        </View>
                      )}
                      <Text style={styles.patternName}>{p.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* 4. DEKOR (Decoration icon) */}
                <Text style={styles.customizeLabel}>Dekor</Text>
                <View style={styles.styleGrid}>
                  {COVER_DECORATIONS.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.styleOption,
                        coverDecoration === s.id && styles.styleOptionSelected,
                      ]}
                      onPress={() => handleCoverDecorationChange(s.id)}
                    >
                      <Text style={styles.styleDecoration}>{s.decoration}</Text>
                      <Text style={[
                        styles.styleName,
                        coverDecoration === s.id && styles.styleNameSelected,
                      ]}>{s.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* 5. FARGE (Color) */}
                <Text style={styles.customizeLabel}>Farge</Text>
                <View style={styles.colorGrid}>
                  {COVER_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.colorOption,
                        { backgroundColor: c.color },
                        coverColor === c.color && styles.colorOptionSelected,
                      ]}
                      onPress={() => handleCoverColorChange(c.color)}
                    >
                      {coverColor === c.color && (
                        <Ionicons name="checkmark" size={20} color="#fff" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ============ CALENDAR VIEW ============
  if (currentView === 'calendar') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.diaryPage}>
          {/* Page header with back button */}
          <View style={styles.pageHeader}>
            <TouchableOpacity onPress={() => setCurrentView('cover')} style={styles.backButton}>
              <Ionicons name="book-outline" size={24} color="#5D4037" />
            </TouchableOpacity>
            <Text style={styles.pageTitle}>Min Dagbok</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView 
            style={styles.pageContent}
            contentContainerStyle={styles.pageContentInner}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B4513" />
            }
          >
            {/* Calendar Card */}
            <View style={styles.calendarCard}>
              {/* Month navigation */}
              <View style={styles.monthNav}>
                <TouchableOpacity onPress={prevMonth} style={styles.monthNavBtn}>
                  <Ionicons name="chevron-back" size={24} color="#5D4037" />
                </TouchableOpacity>
                <Text style={styles.monthTitle}>
                  {calendarMonth.toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={nextMonth} style={styles.monthNavBtn}>
                  <Ionicons name="chevron-forward" size={24} color="#5D4037" />
                </TouchableOpacity>
              </View>

              {/* Weekday headers */}
              <View style={styles.weekdayRow}>
                {weekDays.map((day, idx) => (
                  <Text key={idx} style={styles.weekdayText}>{day}</Text>
                ))}
              </View>

              {/* Calendar grid */}
              <View style={styles.calendarGrid}>
                {getCalendarDays().map((day, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.calendarDay,
                      day === null && styles.calendarDayEmpty,
                      day !== null && isToday(day) && styles.calendarDayToday,
                      day !== null && hasEntriesOnDate(day) && styles.calendarDayHasEntry,
                    ]}
                    onPress={() => day !== null && hasEntriesOnDate(day) && handleDatePress(day)}
                    disabled={day === null || !hasEntriesOnDate(day)}
                  >
                    {day !== null && (
                      <>
                        <Text style={[
                          styles.calendarDayText,
                          isToday(day) && styles.calendarDayTextToday,
                          hasEntriesOnDate(day) && styles.calendarDayTextHasEntry,
                        ]}>
                          {day}
                        </Text>
                        {hasEntriesOnDate(day) && (
                          <View style={styles.entryDot} />
                        )}
                      </>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Write button */}
            <TouchableOpacity style={styles.writeButton} onPress={goToWrite}>
              <Ionicons name="pencil" size={22} color="#FFF" />
              <Text style={styles.writeButtonText}>Skriv nytt innlegg</Text>
            </TouchableOpacity>

            {/* Recent entries preview */}
            {entries.length > 0 && (
              <View style={styles.recentSection}>
                <TouchableOpacity 
                  style={styles.recentTitleRow}
                  onPress={() => setShowAllEntries(true)}
                >
                  <Text style={styles.recentTitle}>Siste innlegg</Text>
                  <View style={styles.seeAllButton}>
                    <Text style={styles.seeAllText}>Se alle ({entries.length})</Text>
                    <Ionicons name="chevron-forward" size={16} color="#8B4513" />
                  </View>
                </TouchableOpacity>
                {entries.slice(0, 3).map((entry) => {
                  const dateInfo = formatDate(entry.created_at);
                  const bgColor = entry.thoughts && entry.thoughts.startsWith('#') ? entry.thoughts : ENTRY_COLORS[0].color;
                  return (
                    <TouchableOpacity
                      key={entry.entry_id}
                      style={[styles.recentEntry, { backgroundColor: bgColor }]}
                      onPress={() => openEntry(entry)}
                    >
                      <View style={styles.recentEntryHeader}>
                        <Text style={styles.recentEntryDate}>{dateInfo.day}. {dateInfo.month}</Text>
                        <Text style={styles.recentEntryMood}>{getMoodEmoji(entry.feelings)}</Text>
                      </View>
                      <Text style={styles.recentEntryText} numberOfLines={2}>
                        {entry.situation}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>

          {/* Page number decoration */}
          <View style={styles.pageNumber}>
            <Text style={styles.pageNumberText}>1</Text>
          </View>
        </View>

        {/* All Entries Modal */}
        <Modal
          visible={showAllEntries}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAllEntries(false)}
        >
          <View style={styles.allEntriesOverlay}>
            <View style={styles.allEntriesModal}>
              <View style={styles.allEntriesHeader}>
                <Text style={styles.allEntriesTitle}>Alle innlegg ({entries.length})</Text>
                <TouchableOpacity onPress={() => setShowAllEntries(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.allEntriesContent}
              >
                {entries.length === 0 ? (
                  <View style={styles.emptyEntries}>
                    <Ionicons name="book-outline" size={48} color="#A1887F" />
                    <Text style={styles.emptyEntriesText}>Ingen innlegg ennå</Text>
                    <Text style={styles.emptyEntriesSubtext}>Start å skrive i dagboken din!</Text>
                  </View>
                ) : (
                  entries.map((entry) => {
                    const dateInfo = formatDate(entry.created_at);
                    const bgColor = entry.thoughts && entry.thoughts.startsWith('#') ? entry.thoughts : ENTRY_COLORS[0].color;
                    return (
                      <TouchableOpacity
                        key={entry.entry_id}
                        style={[styles.allEntriesItem, { backgroundColor: bgColor }]}
                        onPress={() => {
                          setShowAllEntries(false);
                          openEntry(entry);
                        }}
                      >
                        <View style={styles.allEntriesItemHeader}>
                          <View>
                            <Text style={styles.allEntriesItemDate}>{dateInfo.full}</Text>
                            <Text style={styles.allEntriesItemTime}>kl. {dateInfo.time}</Text>
                          </View>
                          <Text style={styles.allEntriesItemMood}>{getMoodEmoji(entry.feelings)}</Text>
                        </View>
                        <Text style={styles.allEntriesItemText} numberOfLines={3}>
                          {entry.situation}
                        </Text>
                        {entry.images && entry.images.length > 0 && (
                          <View style={styles.allEntriesItemImages}>
                            <Ionicons name="images-outline" size={14} color="#8D6E63" />
                            <Text style={styles.allEntriesItemImagesText}>{entry.images.length} bilde{entry.images.length > 1 ? 'r' : ''}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ============ WRITE VIEW ============
  if (currentView === 'write') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.diaryPage}
        >
          {/* Header */}
          <View style={styles.pageHeader}>
            <TouchableOpacity onPress={() => setCurrentView('calendar')} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#5D4037" />
            </TouchableOpacity>
            <Text style={styles.pageTitle}>Nytt innlegg</Text>
            <TouchableOpacity 
              onPress={saveEntry}
              disabled={(!diaryText.trim() && selectedImages.length === 0) || saving}
              style={[styles.saveButton, ((!diaryText.trim() && selectedImages.length === 0) || saving) && styles.saveButtonDisabled]}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.saveButtonText}>Lagre</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={[styles.writePageContent, { backgroundColor: selectedColor }]}
            contentContainerStyle={styles.writePageInner}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Date */}
            <Text style={styles.writeDate}>
              {new Date().toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>

            {/* Mood selection */}
            <View style={styles.moodSection}>
              <View style={styles.moodRow}>
                {MOODS.map((mood) => (
                  <TouchableOpacity
                    key={mood.id}
                    style={[styles.moodChip, selectedMood === mood.id && styles.moodChipSelected]}
                    onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                  >
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Color selection */}
            <View style={styles.colorSection}>
              <Text style={styles.sectionLabel}>Velg bakgrunnsfarge</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.colorRow}>
                  {ENTRY_COLORS.map((colorOption) => (
                    <TouchableOpacity
                      key={colorOption.id}
                      style={[
                        styles.colorChip,
                        { backgroundColor: colorOption.color },
                        selectedColor === colorOption.color && styles.colorChipSelected,
                      ]}
                      onPress={() => setSelectedColor(colorOption.color)}
                    >
                      {selectedColor === colorOption.color && (
                        <Ionicons name="checkmark" size={18} color="#5D4037" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Font selection */}
            <View style={styles.fontSection}>
              <TouchableOpacity 
                style={styles.fontSectionHeader}
                onPress={() => setShowFontPicker && setShowFontPicker(true)}
              >
                <Text style={styles.sectionLabel}>Velg skrifttype</Text>
                <Text style={styles.selectedFontLabel}>
                  {FONT_OPTIONS.find(f => f.id === selectedFont)?.name || 'Standard'}
                </Text>
              </TouchableOpacity>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.fontScrollContent}
              >
                {FONT_OPTIONS.map((fontOption) => (
                  <TouchableOpacity
                    key={fontOption.id}
                    style={[
                      styles.fontChip,
                      selectedFont === fontOption.id && styles.fontChipSelected,
                    ]}
                    onPress={() => setSelectedFont(fontOption.id)}
                  >
                    <Text style={[
                      styles.fontChipText,
                      { 
                        fontFamily: fontOption.fontFamily, 
                        fontStyle: fontOption.style as 'normal' | 'italic' 
                      },
                      selectedFont === fontOption.id && styles.fontChipTextSelected,
                    ]}>
                      Aa
                    </Text>
                    <Text style={[
                      styles.fontChipLabel,
                      selectedFont === fontOption.id && styles.fontChipLabelSelected,
                    ]}>
                      {fontOption.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Writing area */}
            <View style={styles.writeArea}>
              <TextInput
                style={[styles.writeInput, getSelectedFontStyle()]}
                placeholder="Kjære dagbok..."
                placeholderTextColor="#A1887F"
                multiline
                value={diaryText}
                onChangeText={setDiaryText}
                textAlignVertical="top"
              />
            </View>

            {/* Image section */}
            <View style={styles.imageSection}>
              <Text style={styles.sectionLabel}>Legg til bilder</Text>
              <View style={styles.imageButtons}>
                <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
                  <Ionicons name="images-outline" size={20} color="#5D4037" />
                  <Text style={styles.imageBtnText}>Galleri</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.imageBtn} onPress={takePhoto}>
                  <Ionicons name="camera-outline" size={20} color="#5D4037" />
                  <Text style={styles.imageBtnText}>Kamera</Text>
                </TouchableOpacity>
              </View>

              {selectedImages.length > 0 && (
                <View style={styles.selectedImagesRow}>
                  {selectedImages.map((img, idx) => (
                    <View key={idx} style={styles.selectedImageItem}>
                      <Image source={{ uri: img }} style={styles.selectedImage} />
                      <TouchableOpacity 
                        style={styles.removeImageBtn} 
                        onPress={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                      >
                        <Ionicons name="close-circle" size={22} color="#D32F2F" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ============ VIEW ENTRY ============
  if (currentView === 'view' && selectedEntry) {
    const dateInfo = formatDate(selectedEntry.created_at);
    const bgColor = selectedEntry.thoughts && selectedEntry.thoughts.startsWith('#') ? selectedEntry.thoughts : ENTRY_COLORS[0].color;
    
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.diaryPage}>
          {/* Header */}
          <View style={styles.pageHeader}>
            <TouchableOpacity onPress={() => setCurrentView('calendar')} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#5D4037" />
            </TouchableOpacity>
            <Text style={styles.pageTitle}>{dateInfo.day}. {dateInfo.month}</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView 
            style={[styles.viewPageContent, { backgroundColor: bgColor }]}
            contentContainerStyle={styles.viewPageInner}
            showsVerticalScrollIndicator={false}
          >
            {/* Date header */}
            <View style={styles.viewDateHeader}>
              <Text style={styles.viewDateFull}>{dateInfo.full}</Text>
              <Text style={styles.viewMood}>{getMoodEmoji(selectedEntry.feelings)}</Text>
            </View>

            {/* Entry text */}
            <View style={styles.viewTextArea}>
              <Text style={styles.viewText}>{selectedEntry.situation}</Text>
            </View>

            {/* Images */}
            {selectedEntry.images && selectedEntry.images.length > 0 && (
              <View style={styles.viewImagesSection}>
                <Text style={styles.viewImagesTitle}>Bilder</Text>
                <View style={styles.viewImagesGrid}>
                  {selectedEntry.images.map((img, idx) => (
                    <TouchableOpacity 
                      key={idx} 
                      style={styles.viewImageCard}
                      onPress={() => openImage(img)}
                    >
                      <Image source={{ uri: img }} style={styles.viewImage} resizeMode="cover" />
                      <View style={styles.viewImageOverlay}>
                        <Ionicons name="expand-outline" size={18} color="#FFF" />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Time */}
            <Text style={styles.viewTime}>Skrevet kl. {dateInfo.time}</Text>
          </ScrollView>
        </View>

        {/* Image Viewer Modal - Full screen */}
        <Modal
          visible={showImageViewer && !!viewingImage}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowImageViewer(false)}
        >
          <View style={styles.imageViewerOverlay}>
            <TouchableOpacity 
              style={styles.imageViewerClose} 
              onPress={() => setShowImageViewer(false)}
            >
              <Ionicons name="close-circle" size={40} color="#FFF" />
            </TouchableOpacity>
            <Image 
              source={{ uri: viewingImage || '' }} 
              style={styles.imageViewerImage} 
              resizeMode="contain" 
            />
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D7CCC8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ============ COVER STYLES ============
  coverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  bookCover: {
    width: SCREEN_WIDTH - 60,
    height: SCREEN_HEIGHT * 0.6,
    backgroundColor: '#8B4513',
    borderRadius: 8,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  patternOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignContent: 'space-evenly',
    padding: 10,
    opacity: 0.25,
    zIndex: 0,
  },
  patternOverlaySymbol: {
    fontSize: 16,
    color: '#fff',
  },
  coverBorder: {
    flex: 1,
    margin: 16,
    borderWidth: 2,
    borderColor: '#D4A574',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  coverCorner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#D4A574',
  },
  cornerTopLeft: {
    top: -2,
    left: -2,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  cornerTopRight: {
    top: -2,
    right: -2,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  cornerBottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  cornerBottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  coverTitleArea: {
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
  },
  coverTitleAreaTop: {
    top: 40,
  },
  coverTitleAreaCenter: {
    top: '35%',
  },
  coverTitleAreaBottom: {
    bottom: 60,
  },
  coverTitle: {
    fontSize: 42,
    fontWeight: '300',
    color: '#D4A574',
    fontStyle: 'italic',
    letterSpacing: 4,
  },
  coverLine: {
    width: 100,
    height: 1,
    backgroundColor: '#D4A574',
    marginVertical: 16,
  },
  coverYear: {
    fontSize: 18,
    color: '#D4A574',
    letterSpacing: 2,
  },
  coverDecoration: {
    position: 'absolute',
    bottom: 30,
  },
  coverDecorationTop: {
    bottom: undefined,
    top: 30,
  },
  coverDecorationText: {
    fontSize: 24,
    color: '#D4A574',
  },
  bookSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 12,
    backgroundColor: '#6D3A1A',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  coverHint: {
    marginTop: 24,
    fontSize: 14,
    color: '#6D4C41',
    fontStyle: 'italic',
  },
  customizeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  customizeOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  customizeModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  customizeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  customizeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  customizeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 10,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorOption: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#333',
  },
  styleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  styleOption: {
    width: '23%',
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 4,
  },
  styleOptionSelected: {
    borderColor: '#5D4037',
    backgroundColor: '#FFF3E0',
  },
  styleDecoration: {
    fontSize: 22,
    marginBottom: 2,
  },
  styleName: {
    fontSize: 10,
    color: '#666',
  },
  styleNameSelected: {
    color: '#5D4037',
    fontWeight: '600',
  },
  // Design selection styles
  designScroll: {
    marginBottom: 8,
  },
  designOption: {
    width: 70,
    height: 90,
    borderRadius: 6,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  designOptionSelected: {
    borderColor: '#FFD700',
  },
  designPreviewText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  designName: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 2,
  },
  // Mini preview styles for design selection
  miniClassic: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  miniClassicBorder: {
    width: 50,
    height: 60,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderStyle: 'solid',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  miniCorner: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  miniCornerTL: {
    top: 2,
    left: 2,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  miniCornerTR: {
    top: 2,
    right: 2,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  miniCornerBL: {
    bottom: 2,
    left: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  miniCornerBR: {
    bottom: 2,
    right: 2,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  miniTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  miniLine: {
    width: 20,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  miniModern: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
  },
  miniModernTitle: {
    fontSize: 6,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '300',
    letterSpacing: 1,
  },
  miniModernLine: {
    width: 20,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginVertical: 3,
  },
  miniModernYear: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.7)',
  },
  miniVintage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniVintageBorder: {
    width: 50,
    height: 60,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniVintageTitle: {
    fontSize: 5,
    color: 'rgba(255,255,255,0.9)',
    fontStyle: 'italic',
  },
  miniVintageIcon: {
    fontSize: 10,
    marginTop: 2,
  },
  miniMinimal: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  miniMinimalTop: {
    flex: 1,
  },
  miniMinimalTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '300',
  },
  miniElegant: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniElegantBorder: {
    width: 50,
    height: 60,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniElegantTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  miniElegantIcon: {
    fontSize: 10,
    marginTop: 2,
  },
  miniRomantic: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniRomanticHearts: {
    fontSize: 6,
    color: 'rgba(255,255,255,0.6)',
  },
  miniRomanticTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    marginVertical: 2,
  },
  miniNature: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniNatureLeaves: {
    fontSize: 8,
    marginBottom: 2,
  },
  miniNatureTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
  },
  miniGeo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniGeoBorder: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    transform: [{ rotate: '0deg' }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniGeoTitle: {
    fontSize: 5,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
  },
  miniGeoIcon: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  miniStars: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniStarsTop: {
    fontSize: 6,
    color: 'rgba(255,255,255,0.7)',
  },
  miniStarsTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    marginVertical: 2,
  },
  miniFloral: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniFloralCorners: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.6)',
  },
  miniFloralTitle: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    marginVertical: 2,
  },
  // Pattern selection styles
  patternScroll: {
    marginBottom: 12,
  },
  patternOption: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  patternOptionSelected: {
    borderColor: '#FFD700',
  },
  patternPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 40,
    overflow: 'hidden',
  },
  patternPreviewNone: {
    width: 50,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patternSymbol: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    marginHorizontal: 2,
    marginVertical: 1,
  },
  patternName: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  // Modern design styles
  modernCoverContent: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 40,
  },
  modernTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 8,
  },
  modernLine: {
    width: 60,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginVertical: 12,
  },
  modernYear: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 4,
  },
  modernDecoration: {
    position: 'absolute',
    bottom: 40,
    fontSize: 40,
    color: 'rgba(255,255,255,0.3)',
  },
  // Vintage design styles
  vintageBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 8,
    padding: 8,
  },
  vintageInnerBorder: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderStyle: 'dashed',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vintageTitle: {
    fontSize: 22,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.95)',
  },
  vintageDecoration: {
    fontSize: 30,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  vintageYear: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  // Minimal design styles
  minimalContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  minimalTop: {
    flex: 1,
  },
  minimalBottom: {
    padding: 20,
    alignItems: 'flex-start',
  },
  minimalTitle: {
    fontSize: 18,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.9)',
    textTransform: 'lowercase',
  },
  minimalDecoration: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 8,
  },
  // Elegant design styles
  elegantBorder: {
    flex: 1,
    margin: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  elegantCorner1: { position: 'absolute', top: -5, left: -5, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2, borderColor: 'rgba(255,215,0,0.6)' },
  elegantCorner2: { position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderTopWidth: 2, borderRightWidth: 2, borderColor: 'rgba(255,215,0,0.6)' },
  elegantCorner3: { position: 'absolute', bottom: -5, left: -5, width: 20, height: 20, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: 'rgba(255,215,0,0.6)' },
  elegantCorner4: { position: 'absolute', bottom: -5, right: -5, width: 20, height: 20, borderBottomWidth: 2, borderRightWidth: 2, borderColor: 'rgba(255,215,0,0.6)' },
  elegantTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
  elegantDecoration: {
    fontSize: 28,
    color: 'rgba(255,215,0,0.6)',
    marginVertical: 10,
  },
  elegantYear: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  // Romantic design styles
  romanticContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  romanticDecoTop: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 8,
    marginBottom: 20,
  },
  romanticTitle: {
    fontSize: 26,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.95)',
  },
  romanticDecoration: {
    fontSize: 40,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 15,
  },
  romanticDecoBottom: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 8,
    marginTop: 20,
  },
  // Nature design styles
  natureContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  natureDecoTop: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 15,
  },
  natureTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  natureDecoration: {
    fontSize: 36,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  natureYear: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 10,
  },
  // Geometric design styles
  geoBorder: {
    flex: 1,
    margin: 20,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  geoInner: {
    flex: 1,
    margin: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  geoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 6,
  },
  geoDecoration: {
    fontSize: 30,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 12,
  },
  geoYear: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 4,
  },
  // Stars design styles
  starsContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  starsTop: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 4,
    marginBottom: 20,
  },
  starsTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  starsDecoration: {
    fontSize: 40,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 15,
  },
  starsBottom: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 4,
    marginTop: 20,
  },
  // Floral design styles
  floralBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floralCorners: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 8,
    marginBottom: 15,
  },
  floralTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  floralDecoration: {
    fontSize: 36,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  floralYear: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 10,
  },
  
  // Antique design styles
  antiqueBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  antiqueCorners: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 12,
    marginBottom: 15,
  },
  antiqueTitle: {
    fontSize: 22,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
    fontStyle: 'italic',
  },
  antiqueDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  antiqueYear: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontStyle: 'italic',
    marginTop: 10,
  },
  
  // Royal design styles
  royalBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  royalCrown: {
    fontSize: 40,
    color: 'rgba(255,215,0,0.7)',
    marginBottom: 10,
  },
  royalTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
  royalDecoration: {
    fontSize: 32,
    color: 'rgba(255,215,0,0.5)',
    marginVertical: 10,
  },
  royalOrnament: {
    fontSize: 18,
    color: 'rgba(255,215,0,0.5)',
    letterSpacing: 10,
    marginTop: 10,
  },
  
  // Clean design styles
  cleanContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  cleanLine: {
    width: 60,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginVertical: 15,
  },
  cleanTitle: {
    fontSize: 22,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 4,
  },
  cleanDecoration: {
    fontSize: 28,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 15,
  },
  
  // Bold design styles
  boldContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  boldFrame: {
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
    padding: 25,
    alignItems: 'center',
  },
  boldTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 6,
  },
  boldDecoration: {
    fontSize: 36,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 15,
  },
  
  // Lace design styles
  laceContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  laceTop: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 6,
    marginBottom: 20,
  },
  laceTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.95)',
    fontStyle: 'italic',
  },
  laceDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  laceBottom: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 6,
    marginTop: 20,
  },
  
  // Ribbon design styles
  ribbonContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ribbonBow: {
    fontSize: 40,
    marginBottom: 10,
  },
  ribbonTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  ribbonDecoration: {
    fontSize: 30,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  ribbonYear: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 10,
  },
  
  // Botanical design styles
  botanicalBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botanicalTop: {
    fontSize: 16,
    marginBottom: 15,
  },
  botanicalTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  botanicalDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  botanicalBottom: {
    fontSize: 16,
    marginTop: 15,
  },
  
  // Forest design styles
  forestContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  forestTop: {
    fontSize: 24,
    marginBottom: 15,
  },
  forestTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  forestDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  forestBottom: {
    fontSize: 20,
    marginTop: 15,
  },
  
  // Ocean design styles
  oceanContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  oceanTop: {
    fontSize: 20,
    marginBottom: 15,
  },
  oceanTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  oceanDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  oceanBottom: {
    fontSize: 20,
    marginTop: 15,
  },
  
  // Celestial design styles
  celestialBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celestialTop: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 15,
  },
  celestialTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  celestialDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  celestialBottom: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 15,
  },
  
  // Moonlight design styles
  moonContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moonIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  moonTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  moonDecoration: {
    fontSize: 30,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  moonStars: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 8,
    marginTop: 10,
  },
  
  // Aurora design styles
  auroraContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  auroraTop: {
    fontSize: 20,
    marginBottom: 15,
  },
  auroraTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  auroraDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  auroraBottom: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 4,
    marginTop: 15,
  },
  
  // Art Deco design styles
  artdecoContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  artdecoTop: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 6,
    marginBottom: 15,
  },
  artdecoFrame: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    padding: 20,
    alignItems: 'center',
  },
  artdecoTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 8,
  },
  artdecoDecoration: {
    fontSize: 30,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 10,
  },
  artdecoBottom: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 6,
    marginTop: 15,
  },
  
  // Hexagon design styles
  hexContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hexTop: {
    fontSize: 22,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 8,
    marginBottom: 15,
  },
  hexTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  hexDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  hexBottom: {
    fontSize: 22,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 8,
    marginTop: 15,
  },
  
  // Fairytale design styles
  fairytaleBorder: {
    flex: 1,
    margin: 15,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.3)',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fairytaleTop: {
    fontSize: 22,
    marginBottom: 10,
  },
  fairytaleTitle: {
    fontSize: 26,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
    fontStyle: 'italic',
  },
  fairytaleDecoration: {
    fontSize: 34,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  fairytaleBottom: {
    fontSize: 20,
    marginTop: 10,
  },
  
  // Magic design styles
  magicContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  magicTop: {
    fontSize: 22,
    marginBottom: 10,
  },
  magicTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  magicDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  magicBottom: {
    fontSize: 22,
    marginTop: 10,
  },
  
  // Dream design styles
  dreamContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dreamTop: {
    fontSize: 22,
    marginBottom: 10,
  },
  dreamTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.95)',
    fontStyle: 'italic',
  },
  dreamDecoration: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.5)',
    marginVertical: 10,
  },
  dreamBottom: {
    fontSize: 20,
    marginTop: 10,
  },

  // ============ DIARY PAGE STYLES ============
  diaryPage: {
    flex: 1,
    backgroundColor: '#FFF9F0',
    margin: 8,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E0D8',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4037',
  },
  pageContent: {
    flex: 1,
  },
  pageContentInner: {
    padding: 16,
    paddingBottom: 60,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 12,
    right: 16,
  },
  pageNumberText: {
    fontSize: 14,
    color: '#A1887F',
    fontStyle: 'italic',
  },

  // ============ CALENDAR STYLES ============
  calendarCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthNavBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4037',
    textTransform: 'capitalize',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#8D6E63',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: `${100/7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  calendarDayEmpty: {
    opacity: 0,
  },
  calendarDayToday: {
    backgroundColor: '#EFEBE9',
    borderRadius: 20,
  },
  calendarDayHasEntry: {
    backgroundColor: '#D7CCC8',
    borderRadius: 20,
  },
  calendarDayText: {
    fontSize: 14,
    color: '#5D4037',
  },
  calendarDayTextToday: {
    fontWeight: '700',
  },
  calendarDayTextHasEntry: {
    fontWeight: '600',
    color: '#4E342E',
  },
  entryDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8B4513',
    marginTop: 2,
  },

  // ============ WRITE BUTTON ============
  writeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B4513',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 20,
    gap: 10,
  },
  writeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // ============ RECENT ENTRIES ============
  recentSection: {
    marginTop: 24,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5D4037',
    marginBottom: 12,
  },
  recentEntry: {
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#8B4513',
  },
  recentEntryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  recentEntryDate: {
    fontSize: 13,
    color: '#6D4C41',
    fontWeight: '500',
  },
  recentEntryMood: {
    fontSize: 18,
  },
  recentEntryText: {
    fontSize: 14,
    color: '#5D4037',
    lineHeight: 20,
  },

  // ============ WRITE PAGE ============
  writePageContent: {
    flex: 1,
  },
  writePageInner: {
    padding: 16,
    paddingBottom: 40,
  },
  writeDate: {
    fontSize: 16,
    color: '#6D4C41',
    textAlign: 'center',
    marginBottom: 20,
    textTransform: 'capitalize',
    fontStyle: 'italic',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D4037',
    marginBottom: 10,
  },
  moodSection: {
    marginBottom: 20,
  },
  moodRow: {
    flexDirection: 'row',
    gap: 10,
  },
  moodChip: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodChipSelected: {
    borderColor: '#8B4513',
    backgroundColor: '#EFEBE9',
  },
  moodEmoji: {
    fontSize: 22,
  },
  colorSection: {
    marginBottom: 20,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
  },
  colorChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  colorChipSelected: {
    borderColor: '#5D4037',
    borderWidth: 3,
  },
  writeArea: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 8,
    padding: 12,
    minHeight: 200,
    marginBottom: 20,
  },
  writeInput: {
    fontSize: 16,
    color: '#4E342E',
    lineHeight: 26,
    minHeight: 180,
  },
  imageSection: {
    marginBottom: 20,
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  imageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#D7CCC8',
  },
  imageBtnText: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '500',
  },
  selectedImagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  selectedImageItem: {
    position: 'relative',
  },
  selectedImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  removeImageBtn: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 11,
  },
  saveButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // ============ VIEW PAGE ============
  viewPageContent: {
    flex: 1,
  },
  viewPageInner: {
    padding: 20,
    paddingBottom: 40,
  },
  viewDateHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(93,64,55,0.2)',
  },
  viewDateFull: {
    fontSize: 16,
    color: '#5D4037',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  viewMood: {
    fontSize: 36,
  },
  viewTextArea: {
    marginBottom: 24,
  },
  viewText: {
    fontSize: 17,
    color: '#4E342E',
    lineHeight: 28,
  },
  viewImagesSection: {
    marginBottom: 24,
  },
  viewImagesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D4037',
    marginBottom: 12,
  },
  viewImagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  viewImageCard: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  viewImage: {
    width: (SCREEN_WIDTH - 80) / 2,
    height: (SCREEN_WIDTH - 80) / 2,
  },
  viewImageOverlay: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewTime: {
    fontSize: 13,
    color: '#8D6E63',
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // ============ IMAGE VIEWER ============
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  imageViewerImage: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT - 120,
  },

  // ============ FONT SELECTION ============
  fontSection: {
    marginBottom: 20,
  },
  fontSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  selectedFontLabel: {
    fontSize: 13,
    color: '#8B4513',
    fontWeight: '500',
  },
  fontScrollContent: {
    paddingRight: 16,
    gap: 10,
    flexDirection: 'row',
  },
  fontRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fontChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 65,
    maxWidth: 80,
  },
  fontChipSelected: {
    borderColor: '#8B4513',
    backgroundColor: '#EFEBE9',
  },
  fontChipText: {
    fontSize: 20,
    color: '#5D4037',
    marginBottom: 4,
  },
  fontChipTextSelected: {
    color: '#4E342E',
  },
  fontChipLabel: {
    fontSize: 10,
    color: '#8D6E63',
  },
  fontChipLabelSelected: {
    color: '#5D4037',
    fontWeight: '600',
  },

  // ============ COVER FONT SELECTION ============
  coverFontScroll: {
    paddingRight: 16,
    gap: 10,
    flexDirection: 'row',
    paddingBottom: 20,
  },
  coverFontChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 65,
  },
  coverFontChipSelected: {
    borderColor: '#5D4037',
    backgroundColor: '#FFF3E0',
  },
  coverFontChipText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 4,
  },
  coverFontChipTextSelected: {
    color: '#5D4037',
  },
  coverFontChipLabel: {
    fontSize: 9,
    color: '#666',
  },
  coverFontChipLabelSelected: {
    color: '#5D4037',
    fontWeight: '600',
  },
  // Font size selection styles
  fontSizeScroll: {
    paddingVertical: 8,
    gap: 10,
  },
  fontSizeChip: {
    width: 55,
    height: 65,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  fontSizeChipSelected: {
    borderColor: '#8B4513',
    backgroundColor: '#FFF8F0',
  },
  fontSizePreview: {
    color: '#333',
    fontWeight: '600',
  },
  fontSizePreviewSelected: {
    color: '#5D4037',
  },
  fontSizeLabel: {
    fontSize: 9,
    color: '#666',
    marginTop: 4,
  },
  fontSizeLabelSelected: {
    color: '#5D4037',
    fontWeight: '600',
  },

  // Title position selection styles
  positionOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    gap: 12,
  },
  positionOption: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
  },
  positionOptionSelected: {
    borderColor: '#8B4513',
    backgroundColor: '#FFF8F0',
  },
  positionIconBox: {
    width: 40,
    height: 50,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  positionIndicator: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  positionIndicatorTop: {
    justifyContent: 'flex-start',
    paddingTop: 8,
  },
  positionIndicatorCenter: {
    justifyContent: 'center',
  },
  positionIndicatorBottom: {
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  positionLine: {
    width: '80%',
    height: 4,
    backgroundColor: '#999',
    borderRadius: 2,
  },
  positionLineSelected: {
    backgroundColor: '#8B4513',
  },
  positionLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  positionLabelSelected: {
    color: '#5D4037',
    fontWeight: '600',
  },

  // ============ RECENT ENTRIES HEADER ============
  recentTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 13,
    color: '#8B4513',
    fontWeight: '500',
  },

  // ============ ALL ENTRIES MODAL ============
  allEntriesOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  allEntriesModal: {
    backgroundColor: '#FFF9F0',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  allEntriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E0D8',
  },
  allEntriesTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#5D4037',
  },
  allEntriesContent: {
    paddingBottom: 40,
  },
  emptyEntries: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEntriesText: {
    fontSize: 16,
    color: '#6D4C41',
    marginTop: 12,
    fontWeight: '500',
  },
  emptyEntriesSubtext: {
    fontSize: 14,
    color: '#A1887F',
    marginTop: 4,
  },
  allEntriesItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8B4513',
  },
  allEntriesItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  allEntriesItemDate: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  allEntriesItemTime: {
    fontSize: 12,
    color: '#8D6E63',
    marginTop: 2,
  },
  allEntriesItemMood: {
    fontSize: 24,
  },
  allEntriesItemText: {
    fontSize: 14,
    color: '#4E342E',
    lineHeight: 20,
  },
  allEntriesItemImages: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  allEntriesItemImagesText: {
    fontSize: 12,
    color: '#8D6E63',
  },
});
