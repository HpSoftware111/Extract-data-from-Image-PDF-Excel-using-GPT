import { useTranslation } from 'react-i18next';

import { type MuiCoreSupportedLocales } from '../types/locales';

const LANGS: Array<{
  label: string;
  value: string;
  systemValue: {
    muiCoreLocale: MuiCoreSupportedLocales;
  };
  direction: 'ltr' | 'rtl';
  icon: string;
}> = [
  {
    label: 'English',
    value: 'en',
    systemValue: {
      muiCoreLocale: 'enUS',
    },
    direction: 'ltr',
    icon: '',
  },
  {
    label: 'Urdu',
    value: 'ur',
    systemValue: {
      muiCoreLocale: 'enUS',
    },
    direction: 'rtl',
    icon: '',
  },
];

export default function useLocales() {
  const { i18n, t: translate } = useTranslation();
  const langStorage = localStorage.getItem('i18nextLng');
  const currentLang =
    LANGS.find((_lang) => _lang.value === langStorage) ?? LANGS[1];

  const handleChangeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return {
    onChangeLang: handleChangeLanguage,
    translate,
    currentLang,
    allLang: LANGS,
  };
}
