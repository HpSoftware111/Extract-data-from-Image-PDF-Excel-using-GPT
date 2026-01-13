export default function Link() {
  return {
    MuiLink: {
      defaultProps: {
        underline: 'always',
        color: 'inherit',
      },
      styleOverrides: {
        root: {
          fontWeight: '600',
        },
      },
    },
  };
}
