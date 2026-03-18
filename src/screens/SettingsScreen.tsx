import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants';
import { Card } from '../components';
import { t, setLocale, getCurrentLocale } from '../i18n';

interface SettingsScreenProps {
  onLanguageChange?: (lang: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onLanguageChange,
}) => {
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLocale());
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ha', name: 'Hausa', nativeName: 'Hausa' },
    { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá' },
  ];
  
  const handleLanguageChange = (langCode: 'en' | 'ha' | 'yo') => {
    setLocale(langCode);
    setCurrentLanguage(langCode);
    onLanguageChange?.(langCode);
    Alert.alert(
      'Language Changed',
      `Language has been changed to ${languages.find(l => l.code === langCode)?.name}`,
      [{ text: 'OK' }]
    );
  };
  
  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle: string,
    onPress?: () => void,
    rightElement?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress && !rightElement}
    >
      <View style={styles.settingIcon}>
        <Text style={styles.settingIconText}>{icon}</Text>
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      {rightElement || (onPress && <Text style={styles.chevron}>›</Text>)}
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
          <Card>
            {languages.map((lang, index) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  index < languages.length - 1 && styles.languageItemBorder,
                ]}
                onPress={() => handleLanguageChange(lang.code as 'en' | 'ha' | 'yo')}
              >
                <View style={styles.languageInfo}>
                  <Text style={styles.languageName}>{lang.name}</Text>
                  <Text style={styles.languageNative}>{lang.nativeName}</Text>
                </View>
                {currentLanguage === lang.code && (
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </Card>
        </View>
        
        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <Card>
            {renderSettingItem(
              '🔔',
              t('settings.notifications'),
              t('settings.notificationsDesc'),
              undefined,
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: Colors.textLight, true: Colors.primaryLight }}
                thumbColor={notificationsEnabled ? Colors.primary : Colors.white}
              />
            )}
          </Card>
        </View>
        
        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <Card>
            {renderSettingItem(
              '❓',
              t('settings.help'),
              t('settings.helpDesc'),
              () => Alert.alert('Help & Support', 'Contact us at support@cassavamd.com')
            )}
            <View style={styles.divider} />
            {renderSettingItem(
              '🔒',
              t('settings.privacy'),
              'Read our privacy policy',
              () => Alert.alert('Privacy Policy', 'Your data is stored locally and never shared.')
            )}
            <View style={styles.divider} />
            {renderSettingItem(
              '📜',
              t('settings.terms'),
              'Read our terms of service',
              () => Alert.alert('Terms of Service', 'Terms of service content here.')
            )}
          </Card>
        </View>
        
        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
          <Card>
            <View style={styles.aboutContent}>
              <Text style={styles.appName}>🌱 CassavaMD</Text>
              <Text style={styles.appTagline}>
                Detect cassava diseases with AI
              </Text>
              <View style={styles.versionBadge}>
                <Text style={styles.versionText}>{t('settings.version')} 1.0.0</Text>
              </View>
            </View>
          </Card>
        </View>
        
        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ for Nigerian Farmers
          </Text>
          <Text style={styles.footerText}>© 2025 CassavaMD</Text>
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
  section: {
    padding: Spacing.lg,
    paddingBottom: 0,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  settingIcon: {
    width: 40,
    height: 40,
    backgroundColor: Colors.primary + '10',
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  settingIconText: {
    fontSize: 20,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  settingSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: Colors.textLight,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  languageItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  languageNative: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  checkmark: {
    width: 24,
    height: 24,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: Colors.white,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.background,
    marginLeft: 56,
  },
  aboutContent: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  appName: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  appTagline: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  versionBadge: {
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  footerText: {
    ...Typography.caption,
    color: Colors.textLight,
    marginBottom: Spacing.xs,
  },
});
