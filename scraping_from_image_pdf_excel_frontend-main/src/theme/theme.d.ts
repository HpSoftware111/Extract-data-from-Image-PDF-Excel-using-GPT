import '@mui/material/styles';

import { PaletteColor, PaletteColorOptions } from '@mui/material';

declare module '@mui/material/styles' {
  interface Palette {
    darkGrey?: PaletteColor;
    lightGrey?: PaletteColor;
    light?: PaletteColor;
    dark?: PaletteColor;
    orangeMain?: PaletteColor;
  }
  interface PaletteOptions {
    darkGrey?: PaletteColorOptions;
    lightGrey?: PaletteColorOptions;
    light?: PaletteColorOptions;
    dark?: PaletteColorOptions;
    orangeMain?: PaletteColor;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    darkGrey: true;
    lightGrey: true;
    light: true;
    dark: true;
  }
}
