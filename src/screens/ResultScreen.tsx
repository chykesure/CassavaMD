import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows, Diseases } from '../constants';
import { Button, Card, ConfidenceGauge } from '../components';
import { t } from '../i18n';

interface ResultScreenProps {
  imageUri: string;
  diseaseId: string;
  diseaseName: string;
  confidence: number;
  severity: string;
  onSave: () => void;
  onScanAnother: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  imageUri,
  diseaseId,
  diseaseName,
  confidence,
  severity,
  onSave,
  onScanAnother,
}) => {
  const isHealthy = diseaseId === 'healthy';
  const disease = Diseases[diseaseId.toUpperCase() as keyof typeof Diseases] || Diseases.Healthy;
  
  const getSeverityColor = (): string => {
    switch (severity) {
      case 'high':
        return Colors.error;
      case 'medium':
        return Colors.warning;
      default:
        return Colors.success;
    }
  };
  
  const getSeverityLabel = (): string => {
    switch (severity) {
      case 'high':
        return 'High Severity';
      case 'medium':
        return 'Medium Severity';
      default:
        return 'No Disease';
    }
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: isHealthy ? Colors.success : Colors.error },
            ]}
          >
            <Text style={styles.statusBadgeText}>
              {isHealthy ? '✓ Healthy' : '⚠ Disease Detected'}
            </Text>
          </View>
        </View>
        
        {/* Result Summary */}
        <View style={styles.summaryContainer}>
          <View style={styles.confidenceContainer}>
            <ConfidenceGauge
              confidence={confidence * 100}
              size="large"
              color={isHealthy ? Colors.success : getSeverityColor()}
            />
          </View>
          
          <View style={styles.summaryText}>
            <Text style={styles.diseaseName}>{diseaseName}</Text>
            <View
              style={[
                styles.severityBadge,
                { backgroundColor: getSeverityColor() + '20' },
              ]}
            >
              <View
                style={[
                  styles.severityDot,
                  { backgroundColor: getSeverityColor() },
                ]}
              />
              <Text style={[styles.severityText, { color: getSeverityColor() }]}>
                {getSeverityLabel()}
              </Text>
            </View>
          </View>
        </View>
        
        {/* Description */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>About This Condition</Text>
          <Text style={styles.description}>{disease.description}</Text>
        </Card>
        
        {/* Symptoms */}
        {!isHealthy && disease.symptoms.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>{t('result.symptoms')}</Text>
            {disease.symptoms.map((symptom, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.listBullet}>
                  <Text style={styles.listBulletText}>•</Text>
                </View>
                <Text style={styles.listText}>{symptom}</Text>
              </View>
            ))}
          </Card>
        )}
        
        {/* Treatment */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>{t('result.treatment')}</Text>
          {disease.treatment.map((treatment, index) => (
            <View key={index} style={styles.listItem}>
              <View style={[styles.listNumber, { backgroundColor: Colors.primary }]}>
                <Text style={styles.listNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.listText}>{treatment}</Text>
            </View>
          ))}
        </Card>
        
        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title={t('result.saveResult')}
            onPress={onSave}
            size="large"
            style={styles.saveButton}
          />
          <Button
            title={t('result.scanAnother')}
            onPress={onScanAnother}
            variant="outline"
            size="large"
            style={styles.scanButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  statusBadge: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    ...Typography.bodySmall,
    color: Colors.white,
    fontWeight: '600',
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.xl,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  confidenceContainer: {
    marginRight: Spacing.lg,
  },
  summaryText: {
    flex: 1,
  },
  diseaseName: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  severityText: {
    ...Typography.bodySmall,
    fontWeight: '500',
  },
  section: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  listBullet: {
    width: 20,
    alignItems: 'center',
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  listBulletText: {
    ...Typography.body,
    color: Colors.primary,
    fontSize: 18,
  },
  listNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  listNumberText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
  listText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  actions: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  saveButton: {
    marginBottom: Spacing.md,
  },
  scanButton: {
    marginBottom: Spacing.md,
  },
});
