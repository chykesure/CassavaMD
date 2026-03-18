// Color palette
export const Colors = {
  // Primary colors
  primary: '#1B5E20',
  primaryLight: '#4CAF50',
  primaryDark: '#0D3311',
  
  // Secondary colors
  secondary: '#2E7D32',
  secondaryLight: '#60ad5e',
  
  // Accent colors
  accent: '#8BC34A',
  accentLight: '#dcedc8',
  
  // Status colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  
  // Text colors
  textPrimary: '#212121',
  textSecondary: '#757575',
  textLight: '#BDBDBD',
  textOnPrimary: '#FFFFFF',
  
  // Disease specific colors
  cmdColor: '#E53935',      // Cassava Mosaic Disease
  cbsdColor: '#FF7043',     // Cassava Brown Streak Disease
  cgmColor: '#FFA726',      // Cassava Green Mottle
  cbbColor: '#8D6E63',      // Cassava Bacterial Blight
  healthyColor: '#43A047',  // Healthy plant
};

// Typography
export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border Radius
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// Shadows
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 6,
  },
};

// Disease information
export const Diseases = {
  CMD: {
    id: 'cmd',
    name: 'Cassava Mosaic Disease',
    shortName: 'CMD',
    description: 'A viral disease caused by geminiviruses, transmitted by whiteflies. It causes characteristic mosaic patterns on leaves.',
    symptoms: [
      'Yellow or white mosaic patterns on leaves',
      'Distorted and twisted leaf shape',
      'Stunted plant growth',
      'Reduced root yield',
    ],
    treatment: [
      'Plant disease-free cuttings from resistant varieties',
      'Control whitefly populations',
      'Remove and destroy infected plants',
      'Use resistant varieties like TMS 30572',
    ],
    severity: 'high',
    color: Colors.cmdColor,
  },
  CBSD: {
    id: 'cbsd',
    name: 'Cassava Brown Streak Disease',
    shortName: 'CBSD',
    description: 'A viral disease affecting both leaves and roots. It can cause significant yield losses.',
    symptoms: [
      'Yellow chlorotic patches on leaves',
      'Brown streaks on stems',
      'Dry brown rot in roots',
      'Leaf curling and necrosis',
    ],
    treatment: [
      'Use clean planting material',
      'Plant tolerant varieties',
      'Early detection and removal of infected plants',
      'Avoid moving cuttings from infected areas',
    ],
    severity: 'high',
    color: Colors.cbsdColor,
  },
  CGM: {
    id: 'cgm',
    name: 'Cassava Green Mottle',
    shortName: 'CGM',
    description: 'A viral disease that causes green mottling on leaves and can reduce yields significantly.',
    symptoms: [
      'Green mottle patterns on leaves',
      'Leaf distortion',
      'Reduced leaf size',
      'Mild stunting',
    ],
    treatment: [
      'Use virus-free planting material',
      'Remove infected plants',
      'Control insect vectors',
      'Practice crop rotation',
    ],
    severity: 'medium',
    color: Colors.cgmColor,
  },
  CBB: {
    id: 'cbb',
    name: 'Cassava Bacterial Blight',
    shortName: 'CBB',
    description: 'A bacterial disease caused by Xanthomonas axonopodis. It can cause severe yield losses.',
    symptoms: [
      'Water-soaked lesions on leaves',
      'Angular leaf spots',
      'Wilting and defoliation',
      'Gum exudation on stems',
    ],
    treatment: [
      'Use disease-free planting material',
      'Remove and burn infected plants',
      'Avoid working in wet fields',
      'Use resistant varieties',
    ],
    severity: 'medium',
    color: Colors.cbbColor,
  },
  Healthy: {
    id: 'healthy',
    name: 'Healthy Plant',
    shortName: 'Healthy',
    description: 'Your cassava plant appears to be healthy with no visible signs of disease.',
    symptoms: [],
    treatment: [
      'Continue regular maintenance',
      'Monitor for any disease symptoms',
      'Apply recommended fertilizers',
      'Control weeds regularly',
    ],
    severity: 'none',
    color: Colors.healthyColor,
  },
};
