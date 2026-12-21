"use client";

import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { useColorScheme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

export function Header() {
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === "system" ? systemMode : mode) === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1.5 }}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M3 5h9v18H3z" fill="#f0b46a" />
        <path d="M12 23V11l13 12z" fill="#ffffff" />
      </svg>
      <Typography sx={{ fontWeight: 700, fontSize: "1.125rem" }}>Larkfold</Typography>
      <Typography variant="body2" sx={{ ml: "auto", opacity: 0.8 }}>
        Demo with invented data
      </Typography>
      <Tooltip title={label}>
        <IconButton
          color="inherit"
          aria-label={label}
          onClick={() => setMode(isDark ? "light" : "dark")}
        >
          {isDark ? <LightModeOutlined /> : <DarkModeOutlined />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
