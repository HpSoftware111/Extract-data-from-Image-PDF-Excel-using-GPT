import * as muiCoreLocales from '@mui/material/locale';
import { createTheme, ThemeProvider, useTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import enGB from 'date-fns/locale/en-GB';
import PropTypes, { type InferProps } from 'prop-types';
import React, { useMemo } from 'react';

import useLocales from '../hooks/useLocales';

const ThemeLocalizationPropTypes = {
  children: PropTypes.node,
};

type ThemeLocalizationTypes = InferProps<typeof ThemeLocalizationPropTypes>;
function ThemeLocalization({ children }: ThemeLocalizationTypes) {
  const defaultTheme = useTheme();
  const { currentLang } = useLocales();

  const themeWithLocale = useMemo(
    () =>
      createTheme(
        defaultTheme,
        muiCoreLocales[currentLang.systemValue.muiCoreLocale],
      ),
    [currentLang.systemValue, defaultTheme],
  );

  return (
    <ThemeProvider theme={themeWithLocale}>
      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
        {children}
      </LocalizationProvider>
    </ThemeProvider>
  );
}

ThemeLocalization.propTypes = ThemeLocalizationPropTypes;

export default ThemeLocalization;
