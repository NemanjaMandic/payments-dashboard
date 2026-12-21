import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import type { PeriodDays, Summary } from "@/api/types";
import { formatMoney, formatPercent, formatWholeMoney } from "@/utils/format";

interface SummaryFiguresProps {
  summary: Summary | undefined; // undefined while loading
  periodDays: PeriodDays;
}

function describeChange(change: number, unit = "%") {
  const amount = Math.abs(change * 100).toFixed(1);
  if (amount === "0.0") return "No change";
  return `${change > 0 ? "▲" : "▼"} ${amount}${unit}`;
}

function buildFigures(summary: Summary, periodDays: PeriodDays) {
  const comparison = `vs previous ${periodDays} days`;
  return [
    {
      label: "Completed volume",
      value: formatWholeMoney(summary.volumeCents),
      note: `${describeChange(summary.volumeChange)} ${comparison}`,
    },
    {
      label: "Success rate",
      value: formatPercent(summary.successRate),
      note: `${describeChange(summary.successRateChange, " pts")} ${comparison}`,
    },
    {
      label: "Average payment",
      value: formatMoney(summary.averageCents),
      note: `${describeChange(summary.averageChange)} ${comparison}`,
    },
    {
      label: "Waiting for review",
      value: String(summary.inReviewCount),
      note: `${formatWholeMoney(summary.inReviewCents)} on hold`,
    },
  ];
}

export function SummaryFigures({ summary, periodDays }: SummaryFiguresProps) {
  const gridStyles = {
    display: "grid",
    gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
    gap: { xs: 2.5, md: 4 },
  };

  if (!summary) {
    return (
      <Box sx={gridStyles}>
        {[1, 2, 3, 4].map((key) => (
          <Skeleton
            key={key}
            variant="rounded"
            height={92}
            sx={{ bgcolor: "rgba(255, 255, 255, 0.12)" }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={gridStyles}>
      {buildFigures(summary, periodDays).map((figure) => (
        <Box key={figure.label} sx={{ minHeight: 92 }}>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            {figure.label}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "1.5rem", md: "2.125rem" },
              fontWeight: 650,
              letterSpacing: "-0.02em",
              lineHeight: 1.3,
            }}
          >
            {figure.value}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            {figure.note}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
