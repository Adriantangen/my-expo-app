// Terapidagboken - Professional Therapy App Theme
// Warm, vibrant colors designed for mental wellness with stronger contrast

// Custom font family for headings
export const fontFamilies = {
  heading: 'Poppins_700Bold',
  headingMedium: 'Poppins_600SemiBold',
  handwriting: 'DancingScript_700Bold',
  body: 'System',
};

export const colors = {
  // Primary backgrounds - warm, soft tones
  background: {
    primary: '#FDF8F3',      // Warm cream white
    secondary: '#F5EDE6',    // Soft cream
    card: '#FFFFFF',         // Pure white for cards
    elevated: '#FFFFFF',     // Elevated surfaces
  },
  
  // Accent colors - more vibrant therapeutic colors
  accent: {
    primary: '#4A7C59',      // Rich forest green - stronger contrast
    secondary: '#6B9B7A',    // Medium sage
    tertiary: '#E3F0E8',     // Very light sage
    warm: '#D47F4A',         // Vibrant terracotta/orange
    warmLight: '#FEF0E6',    // Light warm
    coral: '#E07B67',        // Soft coral for highlights
    lavender: '#9B8AC4',     // Soft purple for variety
  },
  
  // Text colors - stronger contrast
  text: {
    primary: '#1A1A2E',      // Deep navy black for better readability
    secondary: '#4A4A5A',    // Medium dark gray
    tertiary: '#7A7A8A',     // Light gray
    inverse: '#FFFFFF',      // White text on dark
    accent: '#3D6B4F',       // Darker green for links
  },
  
  // Feeling colors - more vibrant therapeutic versions
  feelings: {
    happy: '#FFD166',        // Bright golden yellow
    sad: '#5E9EB5',          // Ocean blue
    anxious: '#E07B67',      // Coral
    angry: '#E85D5D',        // Warm red
    calm: '#6B9B7A',         // Sage green
    frustrated: '#D47F4A',   // Terracotta
    grateful: '#7CC68E',     // Fresh mint
    lonely: '#9B8AC4',       // Lavender
    hopeful: '#FFBE5C',      // Warm gold
    overwhelmed: '#B68AC4',  // Purple
    content: '#7CC6A5',      // Seafoam
    confused: '#A8A3C4',     // Soft violet
    excited: '#FF9F6B',      // Peach orange
    proud: '#D88BC4',        // Pink
    loved: '#FF8FAB',        // Rose pink
    relieved: '#7EC8A3',     // Mint green
    guilty: '#C48A8A',       // Dusty rose
    ashamed: '#B8A3C9',      // Muted purple
    tired: '#8E8E9E',        // Gray
    stressed: '#D4885C',     // Burnt orange
    bored: '#A5A5B5',        // Cool gray
    restless: '#E0A35C',     // Amber
    numb: '#9E9EA8',         // Neutral gray
    uncertain: '#A3B5C9',    // Steel blue
  },
  
  // UI elements - slightly stronger
  ui: {
    border: '#E0DCD6',       // Subtle border
    borderFocus: '#4A7C59',  // Focus state - matching primary
    divider: '#EDE8E2',      // Divider lines
    shadow: 'rgba(0, 0, 0, 0.08)', // Soft shadows
    overlay: 'rgba(26, 26, 46, 0.6)', // Modal overlay
  },
  
  // Status colors - more vibrant
  status: {
    success: '#4A7C59',
    error: '#E07B67',
    warning: '#FFBE5C',
    info: '#5E9EB5',
  },
};

export const typography = {
  // Font sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },
  
  // Font weights
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
};

// Common style patterns
export const commonStyles = {
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.ui.border,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  
  button: {
    primary: {
      backgroundColor: colors.accent.primary,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
    },
    secondary: {
      backgroundColor: colors.accent.tertiary,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
    },
  },
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  commonStyles,
};
