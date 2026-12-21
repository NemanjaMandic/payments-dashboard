"use client";

import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  // CSS variables let light and dark mode switch without re-rendering the page.
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#0b6b69" },
        // Darker than the defaults, so small status labels are easy to read.
        info: { main: "#0b63a5" },
        warning: { main: "#a14f00" },
        background: { default: "#f1f3f1", paper: "#ffffff" },
        text: { primary: "#14211f", secondary: "#55635f" },
        divider: "#dfe4e1",
      },
    },
    dark: {
      palette: {
        primary: { main: "#4fb8af" },
        background: { default: "#0d1514", paper: "#152120" },
        text: { primary: "#e9efed", secondary: "#9eaeaa" },
        divider: "#273634",
      },
    },
  },
  typography: {
    fontFamily: '"Public Sans Variable", system-ui, sans-serif',
    h1: { fontSize: "2rem", fontWeight: 650, letterSpacing: "-0.02em" },
    h2: { fontSize: "1.125rem", fontWeight: 650 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});
