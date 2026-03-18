import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../constants';

interface ConfidenceGaugeProps {
  confidence: number; // 0-100
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  color?: string;
}

export const ConfidenceGauge: React.FC<ConfidenceGaugeProps> = ({
  confidence,
  size = 'medium',
  showLabel = true,
  color,
}) => {
  const getGaugeColor = (): string => {
    if (color) return color;
    if (confidence >= 80) return Colors.success;
    if (confidence >= 60) return Colors.warning;
    return Colors.error;
  };
  
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: { width: 60, height: 60 },
          text: { fontSize: 14 },
          strokeWidth: 6,
        };
      case 'large':
        return {
          container: { width: 120, height: 120 },
          text: { fontSize: 28 },
          strokeWidth: 10,
        };
      default:
        return {
          container: { width: 80, height: 80 },
          text: { fontSize: 20 },
          strokeWidth: 8,
        };
    }
  };
  
  const sizeStyles = getSizeStyles();
  const gaugeColor = getGaugeColor();
  const percentage = Math.min(100, Math.max(0, confidence));
  
  // Calculate circle properties
  const radius = (Math.min(sizeStyles.container.width, sizeStyles.container.height) / 2) - sizeStyles.strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <View style={[styles.container, sizeStyles.container]}>
      <View style={styles.gaugeContainer}>
        <View
          style={[
            styles.backgroundCircle,
            {
              width: sizeStyles.container.width,
              height: sizeStyles.container.height,
              borderRadius: sizeStyles.container.width / 2,
            },
          ]}
        />
        <View
          style={[
            styles.progressCircle,
            {
              width: sizeStyles.container.width,
              height: sizeStyles.container.height,
              borderRadius: sizeStyles.container.width / 2,
              borderColor: gaugeColor,
              borderTopWidth: sizeStyles.strokeWidth,
              borderRightWidth: sizeStyles.strokeWidth,
              transform: [{ rotate: `${(percentage / 100) * 360 - 90}deg` }],
            },
          ]}
        />
        <View style={styles.textContainer}>
          <Text style={[styles.percentage, sizeStyles.text, { color: gaugeColor }]}>
            {Math.round(percentage)}%
          </Text>
        </View>
      </View>
      {showLabel && (
        <Text style={styles.label}>Confidence</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundCircle: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderWidth: 8,
    borderColor: Colors.textLight,
  },
  progressCircle: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontWeight: '700',
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});
