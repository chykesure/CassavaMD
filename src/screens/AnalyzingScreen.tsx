import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius } from '../constants';
import { t } from '../i18n';

interface AnalyzingScreenProps {
  imageUri: string;
  onComplete: (result: {
    diseaseId: string;
    diseaseName: string;
    confidence: number;
    severity: string;
  }) => void;
}

export const AnalyzingScreen: React.FC<AnalyzingScreenProps> = ({
  imageUri,
  onComplete,
}) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const textIndex = useRef(0);
  
  useEffect(() => {
    // Rotation animation
    const rotateLoop = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    
    // Pulse animation
    const pulseLoop = Animated.loop(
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
    );
    
    // Progress animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();
    
    rotateLoop.start();
    pulseLoop.start();
    
    // Simulate analysis and return result
    const timer = setTimeout(() => {
      // Simulated result - in production, this would come from TFLite
      const results = [
        { diseaseId: 'cmd', diseaseName: 'Cassava Mosaic Disease', confidence: 0.87, severity: 'high' },
        { diseaseId: 'healthy', diseaseName: 'Healthy Plant', confidence: 0.92, severity: 'none' },
        { diseaseId: 'cbsd', diseaseName: 'Cassava Brown Streak Disease', confidence: 0.78, severity: 'high' },
        { diseaseId: 'cgm', diseaseName: 'Cassava Green Mottle', confidence: 0.71, severity: 'medium' },
      ];
      
      // Random result for demo
      const randomResult = results[Math.floor(Math.random() * results.length)];
      onComplete(randomResult);
    }, 3000);
    
    return () => {
      rotateLoop.stop();
      pulseLoop.stop();
      clearTimeout(timer);
    };
  }, []);
  
  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Image Preview */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
          <View style={styles.imageOverlay}>
            <Animated.View
              style={[
                styles.scannerLine,
                {
                  transform: [{ rotate: rotation }],
                },
              ]}
            />
          </View>
        </View>
        
        {/* Analyzing Animation */}
        <Animated.View
          style={[
            styles.analyzingContainer,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <View style={styles.analyzingIcon}>
            <Text style={styles.analyzingEmoji}>🔍</Text>
          </View>
        </Animated.View>
        
        {/* Title */}
        <Text style={styles.title}>{t('analyzing.title')}</Text>
        <Text style={styles.description}>{t('analyzing.desc')}</Text>
        
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View
              style={[styles.progressFill, { width: progressWidth }]}
            />
          </View>
        </View>
        
        {/* Status Text */}
        <View style={styles.statusContainer}>
          <Animated.View style={styles.statusDot}>
            <Text style={styles.statusDotInner}>●</Text>
          </Animated.View>
          <Text style={styles.statusText}>{t('analyzing.detecting')}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  imageContainer: {
    width: 200,
    height: 200,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerLine: {
    width: 240,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.8)',
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  analyzingContainer: {
    marginBottom: Spacing.lg,
  },
  analyzingIcon: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzingEmoji: {
    fontSize: 40,
  },
  title: {
    ...Typography.h2,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  description: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  progressContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: Spacing.lg,
  },
  progressBackground: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 3,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    marginRight: Spacing.sm,
  },
  statusDotInner: {
    color: Colors.white,
    fontSize: 12,
  },
  statusText: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.9)',
  },
});
