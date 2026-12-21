import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Summary } from "@/api/types";
import { formatWholeMoney } from "@/utils/format";
import { methodLabels } from "./labels";

export function MethodBreakdown({ byMethod }: { byMethod: Summary["byMethod"] }) {
  // The longest bar belongs to the largest method. The list is already sorted.
  const largest = byMethod[0].volumeCents || 1;

  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 3 }}>
      {byMethod.map(({ method, volumeCents }) => (
        <li key={method}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.75 }}>
            <Typography variant="body2">{methodLabels[method]}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {formatWholeMoney(volumeCents)}
            </Typography>
          </Box>
          <Box
            sx={{
              height: 12,
              width: `${(volumeCents / largest) * 100}%`,
              bgcolor: "primary.main",
              borderRadius: "0 4px 4px 0",
            }}
          />
        </li>
      ))}
    </Box>
  );
}
