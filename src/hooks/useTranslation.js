import { useCallback } from 'react';
import en from '../locales/en.json';

const LOCALES = {
  en,
};

/**
 * Resolves a dot-separated translation key against a locale object.
 * @param {Record<string, unknown>} obj
 * @param {string} path
 * @returns {string | undefined}
 */
function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) {
      return acc[part];
    }
    return undefined;
  }, obj);
}

/**
 * Lightweight i18n hook reading from src/locales/*.json.
 * Future locales (e.g. ta.json) can be registered in LOCALES with zero component rewrites.
 */
export function useTranslation(locale = 'en') {
  const dictionary = LOCALES[locale] || LOCALES.en;

  const t = useCallback(
    (key, fallback) => {
      const value = getNestedValue(dictionary, key);
      if (typeof value === 'string') {
        return value;
      }
      const enValue = getNestedValue(LOCALES.en, key);
      if (typeof enValue === 'string') {
        return enValue;
      }
      return fallback ?? key;
    },
    [dictionary]
  );

  return { t, locale };
}
