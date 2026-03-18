import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows, Diseases } from '../constants';
import { Card, Button } from '../components';
import { t } from '../i18n';
import { ScanRecord, getRecentScans, getScanCount } from '../storage/database';

interface HomeScreenProps {
  onScanPress: () => void;
  onHistoryPress: () => void;
  onScanDetailPress: (scan: ScanRecord) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onScanPress,
  onHistoryPress,
  onScanDetailPress,
}) => {
  const [recentScans, setRecentScans] = useState<ScanRecord[]>([]);
  const [scanCount, setScanCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  
  const loadData = async () => {
    try {
      const scans = await getRecentScans(5);
      setRecentScans(scans);
      const count = await getScanCount();
      setScanCount(count);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };
  
  useEffect(() => {
    loadData();
  }, []);
  
  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };
  
  const getDiseaseColor = (diseaseId: string): string => {
    switch (diseaseId) {
      case 'cmd':
        return Colors.cmdColor;
      case 'cbsd':
        return Colors.cbsdColor;
      case 'cgm':
        return Colors.cgmColor;
      case 'cbb':
        return Colors.cbbColor;
      default:
        return Colors.healthyColor;
    }
  };
  
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{t('home.greeting')}</Text>
            <Text style={styles.greetingDesc}>{t('home.greetingDesc')}</Text>
          </View>
          <View style={styles.scanCount}>
            <Text style={styles.scanCountNumber}>{scanCount}</Text>
            <Text style={styles.scanCountLabel}>Scans</Text>
          </View>
        </View>
        
        {/* Main Scan Button */}
        <TouchableOpacity style={styles.scanButton} onPress={onScanPress}>
          <View style={styles.scanButtonContent}>
            <View style={styles.scanButtonIcon}>
              <Text style={styles.scanButtonIconText}>📷</Text>
            </View>
            <View style={styles.scanButtonText}>
              <Text style={styles.scanButtonTitle}>{t('home.scanNow')}</Text>
              <Text style={styles.scanButtonDesc}>{t('home.scanNowDesc')}</Text>
            </View>
          </View>
          <View style={styles.scanButtonArrow}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </TouchableOpacity>
        
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Card style={styles.actionCard} onPress={onHistoryPress}>
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionTitle}>{t('home.history')}</Text>
            <Text style={styles.actionDesc}>{t('home.historyDesc')}</Text>
          </Card>
          
          <Card style={styles.actionCard}>
            <Text style={styles.actionIcon}>💡</Text>
            <Text style={styles.actionTitle}>{t('home.tips')}</Text>
            <Text style={styles.actionDesc}>{t('home.tipsDesc')}</Text>
          </Card>
        </View>
        
        {/* Recent Scans */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('home.recentScans')}</Text>
            {recentScans.length > 0 && (
              <TouchableOpacity onPress={onHistoryPress}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {recentScans.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🌱</Text>
                <Text style={styles.emptyTitle}>{t('home.noScans')}</Text>
                <Text style={styles.emptyDesc}>{t('home.noScansDesc')}</Text>
              </View>
            </Card>
          ) : (
            recentScans.map((scan) => (
              <Card
                key={scan.id}
                style={styles.scanItem}
                onPress={() => onScanDetailPress(scan)}
              >
                <View style={styles.scanItemContent}>
                  <View
                    style={[
                      styles.scanItemImage,
                      { backgroundColor: getDiseaseColor(scan.diseaseId) + '20' },
                    ]}
                  >
                    <Text style={styles.scanItemIcon}>
                      {scan.diseaseId === 'healthy' ? '✓' : '⚠️'}
                    </Text>
                  </View>
                  <View style={styles.scanItemInfo}>
                    <Text style={styles.scanItemName}>{scan.diseaseName}</Text>
                    <Text style={styles.scanItemDate}>
                      {formatDate(scan.createdAt)} • {Math.round(scan.confidence)}% confidence
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scanItemBadge,
                      { backgroundColor: getDiseaseColor(scan.diseaseId) },
                    ]}
                  >
                    <Text style={styles.scanItemBadgeText}>
                      {Math.round(scan.confidence)}%
                    </Text>
                  </View>
                </View>
              </Card>
            ))
          )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.lg,
  },
  greeting: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  greetingDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  scanCount: {
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  scanCountNumber: {
    ...Typography.h3,
    color: Colors.primary,
    fontWeight: '700',
  },
  scanCountLabel: {
    ...Typography.caption,
    color: Colors.primary,
  },
  scanButton: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.lg,
  },
  scanButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scanButtonIcon: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  scanButtonIconText: {
    fontSize: 28,
  },
  scanButtonText: {
    flex: 1,
  },
  scanButtonTitle: {
    ...Typography.h4,
    color: Colors.white,
    fontWeight: '600',
  },
  scanButtonDesc: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    marginTop: Spacing.xs,
  },
  scanButtonArrow: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.lg,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  actionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  actionDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  seeAll: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptyDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  scanItem: {
    marginBottom: Spacing.sm,
  },
  scanItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanItemImage: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  scanItemIcon: {
    fontSize: 20,
  },
  scanItemInfo: {
    flex: 1,
  },
  scanItemName: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  scanItemDate: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scanItemBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  scanItemBadgeText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
});
