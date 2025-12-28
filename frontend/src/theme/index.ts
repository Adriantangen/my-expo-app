// Terapidagboken - Professional Therapy App Theme
// Warm, calming colors designed for mental wellness

export const colors = {
  // Primary backgrounds - warm, soft tones
  background: {
    primary: '#FAF8F5',      // Warm off-white
    secondary: '#F5F2ED',    // Soft cream
    card: '#FFFFFF',         // Pure white for cards
    elevated: '#FFFFFF',     // Elevated surfaces
  },
  
  // Accent colors - calming, therapeutic
  accent: {
    primary: '#7B9E87',      // Sage green - main accent
    secondary: '#A8C5B5',    // Light sage
    tertiary: '#E8F0EB',     // Very light sage
    warm: '#D4A574',         // Warm terracotta
    warmLight: '#F5E6D8',    // Light terracotta
  },
  
  // Text colors
  text: {
    primary: '#2D3436',      // Dark gray, not pure black
    secondary: '#636E72',    // Medium gray
    tertiary: '#95A5A6',     // Light gray
    inverse: '#FFFFFF',      // White text on dark
    accent: '#5D7A67',       // Darker sage for links
  },
  
  // Feeling colors - soft, therapeutic versions
  feelings: {
    happy: '#F9D77E',        // Soft yellow
    sad: '#8BA8B9',          // Soft blue
    anxious: '#D4A5A5',      // Dusty rose
    angry: '#E09090',        // Soft coral
    calm: '#A8C5B5',         // Sage
    frustrated: '#D4B896',   // Tan
    grateful: '#B5D4B5',     // Mint
    lonely: '#B8A9C9',       // Lavender
    hopeful: '#F5D69E',      // Golden
    overwhelmed: '#C9B8D4',  // Soft purple
    content: '#B5D4C5',      // Seafoam
    confused: '#C5C5D4',     // Gray lavender
  },
  
  // UI elements
  ui: {
    border: '#E8E4DF',       // Subtle border
    borderFocus: '#7B9E87',  // Focus state
    divider: '#F0ECE6',      // Divider lines
    shadow: 'rgba(0, 0, 0, 0.06)', // Soft shadows
    overlay: 'rgba(45, 52, 54, 0.5)', // Modal overlay
  },
  
  // Status colors
  status: {
    success: '#7B9E87',
    error: '#E09090',
    warning: '#F5D69E',
    info: '#8BA8B9',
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
