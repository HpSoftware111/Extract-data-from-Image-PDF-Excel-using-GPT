import PropTypes, { type InferProps } from 'prop-types';
import React, { createContext, useMemo } from 'react';

import useLocalStorage from '../hooks/useLocalStorage';
import getColorPresets, { colorPresets } from '../utils/getColorPresets';

const defaultSettings = {
  themeMode: 'light',
  themeColorPresets: 'default',
};
type ThemeMode = 'light' | 'dark' | 'auto';

const initialState = {
  ...defaultSettings,
  onChangeMode: () => {},
  onChangeColor: () => {},
  onResetSetting: () => {},
  setColor: getColorPresets('default'),
  colorOption: [],
};

const SettingsContext = createContext(initialState);

const SettingProviderPropTypes = {
  children: PropTypes.node.isRequired,
};

type SettingProviderTypes = InferProps<typeof SettingProviderPropTypes>;

function SettingsProvider({ children }: SettingProviderTypes) {
  const [settings, setSettings] = useLocalStorage('settings', {
    themeMode: initialState.themeMode,
    themeColorPresets: initialState.themeColorPresets,
  });

  const onChangeMode = (mode: ThemeMode) => {
    setSettings({
      ...settings,
      themeMode: mode,
    });
  };

  const onChangeColor = (color: string) => {
    setSettings({
      ...settings,
      themeColorPresets: color,
    });
  };

  const onResetSetting = () => {
    setSettings({
      themeMode: initialState.themeMode,
      themeColorPresets: initialState.themeColorPresets,
    });
  };

  const settingsContextValue = useMemo(
    () => ({
      ...settings,
      onChangeMode,
      onChangeColor,
      setColor: getColorPresets(settings.themeColorPresets),
      colorOption: colorPresets.map((color) => ({
        name: color.name,
        value: color.main,
      })),
      onResetSetting,
    }),
    [settings, colorPresets],
  );

  return (
    <SettingsContext.Provider value={settingsContextValue}>
      {children}
    </SettingsContext.Provider>
  );
}

SettingsProvider.propTypes = SettingProviderPropTypes;

export { SettingsContext, SettingsProvider };
