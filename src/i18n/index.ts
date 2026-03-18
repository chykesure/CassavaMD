import * as Localization from 'expo-localization';
import i18n from 'i18n-js';

// Import translations
import en from './en.json';
import ha from './ha.json';
import yo from './yo.json';

// Set translations
i18n.translations = {
  en,
  ha,
  yo,
};

// Set default locale
i18n.defaultLocale = 'en';

// Set fallback locale
i18n.fallback = true;

// Get device locale and set it
const deviceLocale = Localization.locale?.split('-')[0] || 'en';
if (['en', 'ha', 'yo'].includes(deviceLocale)) {
  i18n.locale = deviceLocale;
} else {
  i18n.locale = 'en';
}

export const setLocale = (locale: 'en' | 'ha' | 'yo') => {
  i18n.locale = locale;
};

export const getCurrentLocale = () => {
  return i18n.locale;
};

export const t = (key: string, options?: Record<string, string>) => {
  return i18n.t(key, options);
};

export default i18n;
