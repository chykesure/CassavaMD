import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants';
import { Card, Button } from '../components';
import { t } from '../i18n';
import { ScanRecord, getAllScans, deleteScan, clearAllScans } from '../storage/database';

interface HistoryScreenProps {
  onScanPress: (scan: ScanRecord) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ onScanPress }) => {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  
  const loadScans = async () => {
    try {
      const data = await getAllScans();
      setScans(data);
    } catch (error) {
      console.error('Error loading scans:', error);
    }
  };
  
  useEffect(() => {
    loadScans();
  }, []);
  
  const onRefresh = async () => {
    setRefreshing(true);
    await loadScans();
    setRefreshing(false);
  };
  
  const handleDelete = (scan: ScanRecord) => {
    Alert.alert(
      t('history.deleteTitle'),
      t('history.deleteDesc'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteScan(scan.id);
            await loadScans();
          },
        },
      ]
    );
  };
  
  const handleClearAll = () => {
    if (scans.length === 0) return;
    
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all scan records?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await clearAllScans();
            await loadScans();
          },
        },
      ]
    );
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
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  const renderScanItem = ({ item }: { item: ScanRecord }) => {
    const color = getDiseaseColor(item.diseaseId);
    
    return (
      <Card
        style={styles.scanCard}
        onPress={() => onScanPress(item)}
        onLongPress={() => handleDelete(item)}
      >
        <View style={styles.scanContent}>
          <View style={[styles.scanIcon, { backgroundColor: color + '20' }]}>
            <Text style={styles.scanIconText}>
              {item.diseaseId === 'healthy' ? '✓' : '⚠️'}
            </Text>
          </View>
          
          <View style={styles.scanInfo}>
            <Text style={styles.scanName}>{item.diseaseName}</Text>
            <Text style={styles.scanDate}>{formatDate(item.createdAt)}</Text>
          </View>
          
          <View style={styles.scanStats}>
            <View style={[styles.confidenceBadge, { backgroundColor: color }]}>
              <Text style={styles.confidenceText}>{Math.round(item.confidence)}%</Text>
            </View>
          </View>
        </View>
      </Card>
    );
  };
  
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>{t('history.noHistory')}</Text>
      <Text style={styles.emptyDesc}>{t('history.noHistoryDesc')}</Text>
    </View>
  );
  
  const renderHeader = () => {
    if (scans.length === 0) return null;
    
    return (
      <View style={styles.header}>
        <Text style={styles.countText}>
          {scans.length} {scans.length === 1 ? 'scan' : 'scans'}
        </Text>
        <TouchableOpacity onPress={handleClearAll}>
          <Text style={styles.clearAllText}>{t('history.clearAll')}</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <FlatList
        data={scans}
        renderItem={renderScanItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      />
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
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  countText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  clearAllText: {
    ...Typography.body,
    color: Colors.error,
    fontWeight: '500',
  },
  listContent: {
    padding: Spacing.lg,
    flexGrow: 1,
  },
  scanCard: {
    marginBottom: Spacing.md,
  },
  scanContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  scanIconText: {
    fontSize: 20,
  },
  scanInfo: {
    flex: 1,
  },
  scanName: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
    marginBottom: 2,
  },
  scanDate: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  scanStats: {
    alignItems: 'flex-end',
  },
  confidenceBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  confidenceText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xxl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
