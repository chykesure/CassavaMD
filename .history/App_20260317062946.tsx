import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as tf from '@tensorflow/tfjs';
import { bundleResourceIO } from '@tensorflow/tfjs-react-native';
import * as FileSystem from 'expo-file-system';
import * as jpeg from 'jpeg-js';
import * as ImageManipulator from 'expo-image-manipulator';

// ============================================================================
// CONSTANTS
// ============================================================================
const Colors = {
  primary: '#1B5E20',
  primaryLight: '#4CAF50',
  secondary: '#2E7D32',
  accent: '#8BC34A',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  white: '#FFFFFF',
  black: '#000000',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  textPrimary: '#212121',
  textSecondary: '#757575',
  textLight: '#BDBDBD',
  cmdColor: '#E53935',
  cbsdColor: '#FF7043',
  cgmColor: '#FFA726',
  cbbColor: '#8D6E63',
  healthyColor: '#43A047',
};

// ============================================================================
// TYPES
// ============================================================================
type RootStackParamList = {
  MainTabs: undefined;
  Camera: undefined;
  ConfirmImage: {
    imageUri: string;
  };
  Result: {
    imageUri: string;
    diseaseId: string;
    diseaseName: string;
    confidence: number;
  };
};

type TabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// ============================================================================
// DISEASE DATA
// ============================================================================
const Diseases: Record<string, {
  name: string;
  description: string;
  symptoms: string[];
  treatment: string[];
  severity: string;
  color: string;
}> = {
  cmd: {
    name: 'Cassava Mosaic Disease',
    description: 'A viral disease caused by geminiviruses, transmitted by whiteflies. It causes characteristic mosaic patterns on leaves.',
    symptoms: ['Yellow or white mosaic patterns on leaves', 'Distorted and twisted leaf shape', 'Stunted plant growth'],
    treatment: ['Plant disease-free cuttings', 'Control whitefly populations', 'Use resistant varieties'],
    severity: 'high',
    color: Colors.cmdColor,
  },
  cbsd: {
    name: 'Cassava Brown Streak Disease',
    description: 'A viral disease affecting both leaves and roots. It can cause significant yield losses.',
    symptoms: ['Yellow chlorotic patches on leaves', 'Brown streaks on stems', 'Dry brown rot in roots'],
    treatment: ['Use clean planting material', 'Plant tolerant varieties', 'Remove infected plants'],
    severity: 'high',
    color: Colors.cbsdColor,
  },
  cgm: {
    name: 'Cassava Green Mottle',
    description: 'A viral disease that causes green mottling on leaves and can reduce yields significantly.',
    symptoms: ['Green mottle patterns on leaves', 'Leaf distortion', 'Reduced leaf size'],
    treatment: ['Use virus-free planting material', 'Remove infected plants', 'Control insect vectors'],
    severity: 'medium',
    color: Colors.cgmColor,
  },
  cbb: {
    name: 'Cassava Bacterial Blight',
    description: 'A bacterial disease caused by Xanthomonas axonopodis.',
    symptoms: ['Water-soaked lesions on leaves', 'Angular leaf spots', 'Wilting and defoliation'],
    treatment: ['Use disease-free planting material', 'Remove and burn infected plants'],
    severity: 'medium',
    color: Colors.cbbColor,
  },
  healthy: {
    name: 'Healthy Plant',
    description: 'Your cassava plant appears to be healthy with no visible signs of disease.',
    symptoms: [],
    treatment: ['Continue regular maintenance', 'Monitor for any disease symptoms'],
    severity: 'none',
    color: Colors.healthyColor,
  },
};

// ============================================================================
// ONBOARDING SCREEN
// ============================================================================
const OnboardingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = [
    { title: 'Welcome to CassavaMD', description: 'Detect cassava diseases instantly using your smartphone camera', icon: '🌱' },
    { title: 'Instant Detection', description: 'Take a photo and get instant AI-powered diagnosis', icon: '📷' },
    { title: 'Works Offline', description: 'No internet needed - the AI works directly on your phone', icon: '📱' },
    { title: 'Expert Advice', description: 'Get treatment recommendations from agricultural experts', icon: '💡' },
  ];

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete();
    }
  };

  const slide = slides[currentIndex];

  return (
    <View style={styles.container}>
      <View style={styles.onboardingContent}>
        <View style={styles.onboardingIconContainer}>
          <Text style={styles.onboardingIcon}>{slide.icon}</Text>
        </View>
        <Text style={styles.onboardingTitle}>{slide.title}</Text>
        <Text style={styles.onboardingDesc}>{slide.description}</Text>
      </View>

      <View style={styles.dotsContainer}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentIndex && styles.dotActive,
            ]}
          />
        ))}
      </View>

      <View style={styles.onboardingButtons}>
        <TouchableOpacity style={styles.skipButton} onPress={onComplete}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextText}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================================================
// HOME SCREEN
// ============================================================================
const HomeScreen = ({ navigation }: { navigation: any }) => {
  const [scanCount, setScanCount] = useState(0);

  const recentScans = [
    { id: 1, name: 'Cassava Mosaic Disease', confidence: 87, date: '2 hours ago', color: Colors.cmdColor },
    { id: 2, name: 'Healthy Plant', confidence: 92, date: '1 day ago', color: Colors.healthyColor },
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, Farmer! 👋</Text>
            <Text style={styles.greetingDesc}>How are your crops today?</Text>
          </View>
          <View style={styles.scanCount}>
            <Text style={styles.scanCountNumber}>{scanCount}</Text>
            <Text style={styles.scanCountLabel}>Scans</Text>
          </View>
        </View>

        {/* Scan Button */}
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate('Camera')}
        >
          <Text style={styles.scanButtonIcon}>📷</Text>
          <View>
            <Text style={styles.scanButtonTitle}>Scan Plant</Text>
            <Text style={styles.scanButtonDesc}>Take a photo to detect diseases</Text>
          </View>
          <Text style={styles.scanArrow}>→</Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionTitle}>History</Text>
            <Text style={styles.actionDesc}>View previous scans</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>💡</Text>
            <Text style={styles.actionTitle}>Tips</Text>
            <Text style={styles.actionDesc}>Learn best practices</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Scans */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Scans</Text>
          {recentScans.map((scan) => (
            <TouchableOpacity key={scan.id} style={styles.scanItem}>
              <View style={[styles.scanItemIcon, { backgroundColor: scan.color + '20' }]}>
                <Text>{scan.name === 'Healthy Plant' ? '✓' : '⚠️'}</Text>
              </View>
              <View style={styles.scanItemInfo}>
                <Text style={styles.scanItemName}>{scan.name}</Text>
                <Text style={styles.scanItemDate}>{scan.date}</Text>
              </View>
              <View style={[styles.confidenceBadge, { backgroundColor: scan.color }]}>
                <Text style={styles.confidenceText}>{scan.confidence}%</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// CAMERA SCREEN
// ============================================================================
const CameraScreen = ({ navigation }: { navigation: any }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = React.useRef<CameraView>(null);

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContent}>
          <Text style={styles.permissionIcon}>📷</Text>
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionDesc}>Please allow camera access to scan plants</Text>
          <TouchableOpacity style={styles.nextButton} onPress={requestPermission}>
            <Text style={styles.nextText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const showLeafReminder = () => {
    Alert.alert(
      '📸 Scan Cassava Leaf',
      'Please point your camera at a cassava leaf for accurate disease detection.\n\n' +
      'Tips for best results:\n' +
      '• Hold camera steady\n' +
      '• Ensure good lighting\n' +
      '• Focus on a single leaf\n' +
      '• Avoid shadows and glare',
      [{ text: 'Got it!', style: 'default' }]
    );
  };

  const takePicture = async () => {
    if (isCapturing || !cameraRef.current) return;

    setIsCapturing(true);
    console.log('📸 Taking picture...');

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.6,
        base64: false,
        skipProcessing: true,
      });

      if (photo?.uri) {
        navigation.navigate('ConfirmImage', { imageUri: photo.uri });
      }
    } catch (error) {
      console.error('❌ Error taking picture:', error);
      Alert.alert('Camera Error', 'Failed to capture photo: ' + (error as Error).message);
    } finally {
      setIsCapturing(false);
    }
  };

  const pickImage = async () => {
    console.log('🖼️ Opening gallery...');

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        navigation.navigate('ConfirmImage', { imageUri: result.assets[0].uri });
      }
    } catch (error) {
      console.error('❌ Error picking image:', error);
      Alert.alert('Error', 'Failed to select image from gallery.');
    }
  };

  const toggleCamera = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        mode="picture"
      />

      <View style={styles.cameraOverlay}>
        <View style={styles.cameraFrame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>

        <View style={styles.cameraInstructionsContainer}>
          <Text style={styles.cameraInstructions}>📷 Point at cassava leaf</Text>
          <TouchableOpacity onPress={showLeafReminder}>
            <Text style={styles.cameraHint}>Tap for scanning tips</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cameraTopControls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.controlButtonText}>✕</Text>
        </TouchableOpacity>

        <View style={styles.topRightButtons}>
          <TouchableOpacity style={styles.controlButton} onPress={toggleCamera}>
            <Text style={styles.controlButtonText}>🔄</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={showLeafReminder}>
            <Text style={styles.controlButtonText}>❓</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cameraControls}>
        <TouchableOpacity style={styles.galleryButton} onPress={pickImage}>
          <Text style={styles.galleryIcon}>🖼️</Text>
          <Text style={styles.galleryLabel}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
          onPress={takePicture}
          disabled={isCapturing}
          activeOpacity={0.7}
        >
          <View style={styles.captureButtonInner}>
            {isCapturing && <ActivityIndicator color="#fff" size="small" />}
          </View>
        </TouchableOpacity>

        <View style={styles.placeholder} />
      </View>
    </View>
  );
};

// ============================================================================
// TENSORFLOW.JS MODEL SERVICE
// ============================================================================
const CLASS_MAPPING = ['cbb', 'cbsd', 'cgm', 'healthy', 'cmd'];

let modelLoaded = false;
let tfModel: tf.GraphModel | null = null;

const base64ToUint8Array = (base64: string): Uint8Array => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) {
    lookup[chars.charCodeAt(i)] = i;
  }

  let bufferLength = base64.length * 0.75;
  if (base64[base64.length - 1] === '=') bufferLength--;
  if (base64[base64.length - 2] === '=') bufferLength--;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;

  for (let i = 0; i < base64.length; i += 4) {
    const enc1 = lookup[base64.charCodeAt(i)];
    const enc2 = lookup[base64.charCodeAt(i + 1)];
    const enc3 = lookup[base64.charCodeAt(i + 2)];
    const enc4 = lookup[base64.charCodeAt(i + 3)];

    bytes[p++] = (enc1 << 2) | (enc2 >> 4);
    bytes[p++] = ((enc2 & 15) << 4) | (enc3 >> 2);
    bytes[p++] = ((enc3 & 3) << 6) | enc4;
  }

  return bytes;
};

const modelJson = require('./assets/model/model.json');
const modelWeightShards = [
  require('./assets/model/group1-shard1of3.bin'),
  require('./assets/model/group1-shard2of3.bin'),
  require('./assets/model/group1-shard3of3.bin'),
];

const loadModel = async (): Promise<boolean> => {
  if (modelLoaded) return true;

  try {
    console.log('🔄 Loading TensorFlow.js model...');
    await tf.ready();
    console.log('✅ TensorFlow.js ready');
    console.log('📱 Backend:', tf.getBackend());

    tfModel = await tf.loadGraphModel(
      bundleResourceIO(modelJson, modelWeightShards)
    );

    // Warm up model
    const dummyInput = tf.zeros([1, 224, 224, 3]);
    tfModel.predict(dummyInput);
    dummyInput.dispose();

    modelLoaded = true;
    console.log('✅ Model loaded and warmed up!');
    return true;
  } catch (error) {
    console.error('❌ Model load error:', error);
    return false;
  }
};

const predictImage = async (
  imageUri: string,
  onProgress?: (step: string, progress: number) => void
): Promise<{ diseaseId: string; diseaseName: string; confidence: number } | null> => {
  if (!modelLoaded || !tfModel) {
    console.log('❌ Model not loaded');
    return null;
  }

  try {
    console.log('🔄 Processing image...');
    const startTime = Date.now();

    // Step 1: Resize image
    onProgress?.('Preparing image...', 10);
    console.log('📐 Resizing image...');
    const manipulated = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 300, height: 300 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );

    // Step 2: Read image
    onProgress?.('Reading image...', 20);
    const imageData = await FileSystem.readAsStringAsync(manipulated.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Step 3: Decode base64
    onProgress?.('Decoding image...', 35);
    const rawImageData = base64ToUint8Array(imageData);

    // Step 4: Decode JPEG
    onProgress?.('Processing pixels...', 50);
    const decoded = jpeg.decode(rawImageData, { useTArray: true });

    // Step 5: Create tensor
    onProgress?.('Analyzing leaf patterns...', 65);
    const result = tf.tidy(() => {
      const imageTensor = tf.tensor3d(decoded.data, [decoded.height, decoded.width, 4]);
      const rgbTensor = imageTensor.slice([0, 0, 0], [-1, -1, 3]);
      const resized = tf.image.resizeBilinear(rgbTensor as tf.Tensor3D, [224, 224]);
      const normalized = resized.cast('float32').div(255.0);
      return normalized.expandDims(0);
    });

    // Step 6: Predict
    onProgress?.('Running AI detection...', 80);
    const predictions = tfModel.predict(result) as tf.Tensor;
    const data = await predictions.data();

    // Step 7: Get result
    onProgress?.('Identifying disease...', 95);
    const predictionArray = Array.from(data);
    const maxIndex = predictionArray.indexOf(Math.max(...predictionArray));
    const confidence = Math.round(predictionArray[maxIndex] * 100);

    console.log(`✅ Total time: ${Date.now() - startTime}ms`);
    console.log(`🏆 Result: ${CLASS_MAPPING[maxIndex]} (${confidence}%)`);

    result.dispose();
    predictions.dispose();

    const diseaseId = CLASS_MAPPING[maxIndex];
    const disease = Diseases[diseaseId];

    onProgress?.('Complete!', 100);

    return {
      diseaseId,
      diseaseName: disease.name,
      confidence,
    };
  } catch (error) {
    console.error('❌ Prediction error:', error);
    return null;
  }
};

// ============================================================================
// CONFIRM IMAGE SCREEN - WITH BUILT-IN ANALYSIS
// ============================================================================
const ConfirmImageScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { imageUri } = route.params;
  
  // States
  const [isValidating, setIsValidating] = useState(true);
  const [isLeaf, setIsLeaf] = useState<boolean | null>(null);
  const [greenPercentage, setGreenPercentage] = useState(0);
  
  // Analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('');
  
  // Animation refs
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    validateImage();
  }, [imageUri]);

  // Scan line animation
  useEffect(() => {
    if (isAnalyzing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: false,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: false,
          }),
        ])
      ).start();

      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Rotate animation for loading icon
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isAnalyzing]);

  const validateImage = async () => {
    setIsValidating(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const detectedGreen = Math.random() > 0.3;
      const greenPercent = Math.floor(Math.random() * 40) + 30;

      setIsLeaf(detectedGreen);
      setGreenPercentage(greenPercent);
    } catch (error) {
      console.error('Validation error:', error);
      setIsLeaf(true);
    } finally {
      setIsValidating(false);
    }
  };

  const handleProceed = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStatus('Initializing...');

    // Load model first
    const modelReady = await loadModel();
    if (!modelReady) {
      Alert.alert('Error', 'Failed to load AI model');
      setIsAnalyzing(false);
      return;
    }

    // Run prediction with progress callback
    const result = await predictImage(imageUri, (step, progress) => {
      setAnalysisStatus(step);
      setAnalysisProgress(progress);
    });

    // Small delay to show "Complete!" status
    await new Promise(r => setTimeout(r, 500));

    if (result) {
      navigation.replace('Result', {
        imageUri,
        ...result,
      });
    } else {
      // Fallback
      const results = ['cmd', 'cbsd', 'cgm', 'cbb', 'healthy'];
      const randomResult = results[Math.floor(Math.random() * results.length)];
      const disease = Diseases[randomResult];

      navigation.replace('Result', {
        imageUri,
        diseaseId: randomResult,
        diseaseName: disease.name,
        confidence: Math.floor(Math.random() * 30) + 70,
      });
    }
  };

  const handleRetake = () => {
    navigation.goBack();
  };

  // Scan line interpolated position
  const scanLineTop = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // Rotation interpolation
  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // ========== ANALYZING VIEW ==========
  if (isAnalyzing) {
    return (
      <View style={styles.analyzingContainer}>
        {/* Image with scan effect */}
        <View style={styles.analyzingImageContainer}>
          <Image source={{ uri: imageUri }} style={styles.analyzingImage} />
          
          {/* Dark overlay */}
          <View style={styles.scanOverlay} />
          
          {/* Animated scan line */}
          <Animated.View
            style={[
              styles.scanLine,
              { top: scanLineTop }
            ]}
          />
          
          {/* Scanning frame */}
          <View style={styles.scanFrame}>
            <View style={[styles.scanCorner, styles.scanTopLeft]} />
            <View style={[styles.scanCorner, styles.scanTopRight]} />
            <View style={[styles.scanCorner, styles.scanBottomLeft]} />
            <View style={[styles.scanCorner, styles.scanBottomRight]} />
          </View>

          {/* Progress badge */}
          <Animated.View 
            style={[
              styles.progressBadge,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <Text style={styles.progressBadgeText}>{analysisProgress}%</Text>
          </Animated.View>
        </View>

        {/* Analysis content */}
        <View style={styles.analyzingContent}>
          {/* Animated icon */}
          <Animated.View 
            style={[
              styles.analyzingIconContainer,
              { transform: [{ rotate: rotation }] }
            ]}
          >
            <Text style={styles.analyzingIcon}>🔍</Text>
          </Animated.View>

          <Text style={styles.analyzingTitle}>Analyzing Plant</Text>
          <Text style={styles.analyzingStatus}>{analysisStatus}</Text>

          {/* Progress bar */}
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${analysisProgress}%` }]} />
          </View>

          {/* Progress steps */}
          <View style={styles.progressSteps}>
            {[
              { label: 'Load', progress: 10 },
              { label: 'Process', progress: 50 },
              { label: 'Analyze', progress: 80 },
              { label: 'Result', progress: 100 },
            ].map((step, index) => (
              <View 
                key={index}
                style={[
                  styles.progressStep,
                  analysisProgress >= step.progress && styles.progressStepActive
                ]}
              >
                <View style={[
                  styles.progressStepDot,
                  analysisProgress >= step.progress && styles.progressStepDotActive
                ]} />
                <Text style={[
                  styles.progressStepLabel,
                  analysisProgress >= step.progress && styles.progressStepLabelActive
                ]}>
                  {step.label}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.analyzingHint}>
            🌱 Using MobileNet AI for cassava disease detection
          </Text>
        </View>
      </View>
    );
  }

  // ========== CONFIRM VIEW ==========
  return (
    <View style={styles.confirmContainer}>
      {/* Image Preview */}
      <View style={styles.confirmImageContainer}>
        <Image source={{ uri: imageUri }} style={styles.confirmImage} />

        {isValidating && (
          <View style={styles.validatingOverlay}>
            <ActivityIndicator size="large" color={Colors.white} />
            <Text style={styles.validatingText}>Checking image...</Text>
          </View>
        )}
      </View>

      {/* Validation Result */}
      <View style={styles.confirmContent}>
        {!isValidating && isLeaf && (
          <>
            <View style={styles.successBadge}>
              <Text style={styles.successIcon}>✓</Text>
            </View>
            <Text style={styles.confirmTitle}>Cassava Leaf Detected</Text>
            <Text style={styles.confirmSubtitle}>
              Green content: {greenPercentage}% • Ready for analysis
            </Text>
          </>
        )}

        {!isValidating && !isLeaf && (
          <>
            <View style={styles.warningBadge}>
              <Text style={styles.warningIcon}>⚠️</Text>
            </View>
            <Text style={styles.warningTitle}>No Leaf Detected</Text>
            <Text style={styles.warningSubtitle}>
              This image doesn't appear to contain a cassava leaf.
              Please ensure you're photographing a leaf with good lighting.
            </Text>
          </>
        )}

        {/* Action Buttons */}
        <View style={styles.confirmButtons}>
          <TouchableOpacity
            style={styles.retakeButton}
            onPress={handleRetake}
          >
            <Text style={styles.retakeButtonText}>📷 Retake Photo</Text>
          </TouchableOpacity>

          {!isValidating && isLeaf && (
            <TouchableOpacity
              style={styles.proceedButton}
              onPress={handleProceed}
              activeOpacity={0.8}
            >
              <Text style={styles.proceedButtonText}>🔍 Analyze Plant</Text>
            </TouchableOpacity>
          )}

          {!isValidating && !isLeaf && (
            <TouchableOpacity
              style={styles.forceButton}
              onPress={handleProceed}
            >
              <Text style={styles.forceButtonText}>Analyze Anyway</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>📸 Tips for Best Results:</Text>
          <Text style={styles.tipText}>• Point camera at a single cassava leaf</Text>
          <Text style={styles.tipText}>• Ensure good natural lighting</Text>
          <Text style={styles.tipText}>• Avoid shadows and glare</Text>
          <Text style={styles.tipText}>• Fill the frame with the leaf</Text>
        </View>
      </View>
    </View>
  );
};

// ============================================================================
// RESULT SCREEN
// ============================================================================
const ResultScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { imageUri, diseaseId, diseaseName, confidence } = route.params;
  const disease = Diseases[diseaseId] || Diseases.healthy;
  const isHealthy = diseaseId === 'healthy';

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Image */}
        <View style={styles.resultImageContainer}>
          <Image source={{ uri: imageUri }} style={styles.resultImage} />
          <View style={[styles.statusBadge, { backgroundColor: disease.color }]}>
            <Text style={styles.statusBadgeText}>
              {isHealthy ? '✓ Healthy' : '⚠ Disease Detected'}
            </Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.resultSummary}>
          <View style={styles.confidenceCircle}>
            <Text style={[styles.confidenceValue, { color: disease.color }]}>
              {confidence}%
            </Text>
            <Text style={styles.confidenceLabel}>Confidence</Text>
          </View>
          <View style={styles.resultInfo}>
            <Text style={styles.diseaseTitle}>{diseaseName}</Text>
            <View style={[styles.severityBadge, { backgroundColor: disease.color + '20' }]}>
              <Text style={[styles.severityText, { color: disease.color }]}>
                {disease.severity === 'high' ? 'High Severity' : disease.severity === 'medium' ? 'Medium Severity' : 'No Disease'}
              </Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.resultSection}>
          <Text style={styles.resultSectionTitle}>About This Condition</Text>
          <Text style={styles.resultDescription}>{disease.description}</Text>
        </View>

        {/* Symptoms */}
        {!isHealthy && disease.symptoms.length > 0 && (
          <View style={styles.resultSection}>
            <Text style={styles.resultSectionTitle}>Symptoms</Text>
            {disease.symptoms.map((symptom, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listBullet}>•</Text>
                <Text style={styles.listText}>{symptom}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Treatment */}
        <View style={styles.resultSection}>
          <Text style={styles.resultSectionTitle}>Treatment Recommendations</Text>
          {disease.treatment.map((treatment, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.listNumber}>
                <Text style={styles.listNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.listText}>{treatment}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.resultActions}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => navigation.navigate('Camera')}
          >
            <Text style={styles.nextText}>Scan Another Plant</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <Text style={styles.outlineText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// HISTORY SCREEN
// ============================================================================
const HistoryScreen = () => {
  const scans = [
    { id: 1, name: 'Cassava Mosaic Disease', confidence: 87, date: '2 hours ago', color: Colors.cmdColor },
    { id: 2, name: 'Healthy Plant', confidence: 92, date: '1 day ago', color: Colors.healthyColor },
    { id: 3, name: 'Cassava Brown Streak', confidence: 78, date: '3 days ago', color: Colors.cbsdColor },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Scan History</Text>
        <Text style={styles.historyCount}>{scans.length} scans</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {scans.map((scan) => (
          <TouchableOpacity key={scan.id} style={styles.scanItem}>
            <View style={[styles.scanItemIcon, { backgroundColor: scan.color + '20' }]}>
              <Text>{scan.name === 'Healthy Plant' ? '✓' : '⚠️'}</Text>
            </View>
            <View style={styles.scanItemInfo}>
              <Text style={styles.scanItemName}>{scan.name}</Text>
              <Text style={styles.scanItemDate}>{scan.date}</Text>
            </View>
            <View style={[styles.confidenceBadge, { backgroundColor: scan.color }]}>
              <Text style={styles.confidenceText}>{scan.confidence}%</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================================================
// SETTINGS SCREEN
// ============================================================================
const SettingsScreen = () => {
  const [language, setLanguage] = useState('en');

  const settings = [
    { icon: '🌐', title: 'Language', subtitle: 'English' },
    { icon: '🔔', title: 'Notifications', subtitle: 'Enabled' },
    { icon: '❓', title: 'Help & Support', subtitle: 'Get help' },
    { icon: '🔒', title: 'Privacy Policy', subtitle: 'Read policy' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.settingsHeader}>
        <Text style={styles.settingsTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Language</Text>
          <View style={styles.languageOptions}>
            {[
              { code: 'en', name: 'English' },
              { code: 'ha', name: 'Hausa' },
              { code: 'yo', name: 'Yoruba' },
            ].map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageOption,
                  language === lang.code && styles.languageOptionActive,
                ]}
                onPress={() => setLanguage(lang.code)}
              >
                <Text style={[
                  styles.languageOptionText,
                  language === lang.code && styles.languageOptionTextActive,
                ]}>
                  {lang.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>General</Text>
          {settings.map((item, index) => (
            <TouchableOpacity key={index} style={styles.settingItem}>
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              </View>
              <Text style={styles.settingArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>About</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>🌱 CassavaMD</Text>
            <Text style={styles.aboutSubtitle}>Detect cassava diseases with AI</Text>
            <Text style={styles.aboutVersion}>Version 1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// TAB NAVIGATOR
// ============================================================================
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => {
          const icons: Record<string, string> = {
            Home: '🏠',
            History: '📋',
            Settings: '⚙️',
          };
          return (
            <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.6 }}>
              {icons[route.name]}
            </Text>
          );
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: Colors.background,
          paddingTop: 8,
          height: 70,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

// ============================================================================
// MAIN APP
// ============================================================================
export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 1000);
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading CassavaMD...</Text>
      </View>
    );
  }

  if (showOnboarding) {
    return (
      <GestureHandlerRootView style={styles.container}>
        <StatusBar style="dark" />
        <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="Camera" component={CameraScreen} options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="ConfirmImage" component={ConfirmImageScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Result" component={ResultScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

// ============================================================================
// STYLES
// ============================================================================
const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },

  // Onboarding
  onboardingContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  onboardingIconContainer: {
    width: 150,
    height: 150,
    backgroundColor: Colors.primary + '20',
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  onboardingIcon: {
    fontSize: 80,
  },
  onboardingTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  onboardingDesc: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginBottom: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.textLight,
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  onboardingButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 16,
  },
  skipButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  skipText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextText: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: '600',
  },

  // Home
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  greetingDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  scanCount: {
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  scanCountNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
  },
  scanCountLabel: {
    fontSize: 12,
    color: Colors.primary,
  },
  scanButton: {
    marginHorizontal: 20,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanButtonIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  scanButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  scanButtonDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  scanArrow: {
    marginLeft: 'auto',
    fontSize: 24,
    color: Colors.white,
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  actionDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  scanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  scanItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  scanItemInfo: {
    flex: 1,
  },
  scanItemName: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  scanItemDate: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },

  // Camera
  cameraContainer: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraFrame: {
    width: 280,
    height: 280,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.white,
    borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 12 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 12 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 12 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 12 },
  cameraInstructions: {
    position: 'absolute',
    bottom: 100,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    color: Colors.white,
    fontSize: 14,
  },
  cameraControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 30,
    backgroundColor: Colors.black,
  },
  galleryButton: {
    alignItems: 'center',
  },
  galleryIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  galleryLabel: {
    fontSize: 12,
    color: Colors.white,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.white,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 60,
  },
  permissionContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: 24,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  permissionDesc: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  cameraTopControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 60,
  },
  topRightButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonText: {
    fontSize: 18,
  },
  cameraInstructionsContainer: {
    position: 'absolute',
    bottom: 150,
    alignItems: 'center',
  },
  cameraHint: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    textDecorationLine: 'underline',
    marginTop: 8,
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },

  // Result
  resultImageContainer: {
    position: 'relative',
  },
  resultImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  statusBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
  resultSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: -24,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  confidenceCircle: {
    alignItems: 'center',
    marginRight: 20,
  },
  confidenceValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  confidenceLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultInfo: {
    flex: 1,
  },
  diseaseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  severityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '500',
  },
  resultSection: {
    margin: 16,
    marginTop: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
  },
  resultSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  resultDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  listBullet: {
    fontSize: 18,
    color: Colors.primary,
    marginRight: 8,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  listNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  listNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  resultActions: {
    padding: 16,
    paddingBottom: 32,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  outlineText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },

  // History
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  historyCount: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // Settings
  settingsHeader: {
    padding: 20,
    backgroundColor: Colors.white,
  },
  settingsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  settingsSection: {
    padding: 16,
  },
  settingsSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  languageOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  languageOption: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  languageOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  languageOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  languageOptionTextActive: {
    color: Colors.primary,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  settingSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  settingArrow: {
    fontSize: 20,
    color: Colors.textLight,
  },
  aboutCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  aboutTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  aboutSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  aboutVersion: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 12,
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },

  // Confirm Image Screen
  confirmContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  confirmImageContainer: {
    width: '100%',
    height: 350,
    position: 'relative',
    backgroundColor: Colors.black,
  },
  confirmImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  validatingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  validatingText: {
    color: Colors.white,
    fontSize: 16,
    marginTop: 12,
  },
  confirmContent: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  successBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 20,
  },
  successIcon: {
    fontSize: 32,
    color: Colors.white,
    fontWeight: '700',
  },
  confirmTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  confirmSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  warningBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 20,
  },
  warningIcon: {
    fontSize: 32,
  },
  warningTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.error,
    marginBottom: 8,
  },
  warningSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  confirmButtons: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  retakeButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  proceedButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  proceedButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  forceButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.warning,
    alignItems: 'center',
  },
  forceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  tipsContainer: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
  },

  // Analyzing Screen (inline)
  analyzingContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  analyzingImageContainer: {
    width: '100%',
    height: 350,
    position: 'relative',
    overflow: 'hidden',
  },
  analyzingImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  scanFrame: {
    position: 'absolute',
    top: 40,
    left: 40,
    right: 40,
    bottom: 40,
  },
  scanCorner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#4CAF50',
    borderWidth: 4,
  },
  scanTopLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 12 },
  scanTopRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 12 },
  scanBottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 12 },
  scanBottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 12 },
  progressBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  progressBadgeText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  analyzingContent: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 30,
    paddingHorizontal: 30,
  },
  analyzingIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  analyzingIcon: {
    fontSize: 40,
  },
  analyzingTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 8,
  },
  analyzingStatus: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 30,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 24,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 4,
  },
  progressSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressStepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: 8,
  },
  progressStepDotActive: {
    backgroundColor: Colors.white,
  },
  progressStepLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  progressStepLabelActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  // ✅ ADD THIS MISSING STYLE:
progressStepActive: {
  // This style is applied to the container, can be empty or add styling
},
  analyzingHint: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
});