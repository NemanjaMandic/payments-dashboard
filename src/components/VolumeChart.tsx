import { useTheme } from "@mui/material/styles";
import { LineChart, lineClasses } from "@mui/x-charts/LineChart";
import type { Summary } from "@/api/types";
import { formatCompactMoney, formatMoney, formatShortDate } from "@/utils/format";

export function VolumeChart({ daily }: { daily: Summary["daily"] }) {
  const theme = useTheme();

  return (
    <LineChart
      height={280}
      hideLegend // one line only, and the card title already names it
      margin={{ left: 0, right: 24, top: 12, bottom: 0 }}
      grid={{ horizontal: true }}
      xAxis={[
        {
          data: daily.map((day) => new Date(day.date)),
          scaleType: "point",
          valueFormatter: (date: Date) => formatShortDate(date),
          // Show about six dates, whatever the length of the period.
          tickInterval: (_, index) => index % Math.ceil(daily.length / 6) === 0,
          disableLine: true,
          disableTicks: true,
        },
      ]}
      yAxis={[
        {
          min: 0,
          width: 52,
          valueFormatter: (cents: number) => formatCompactMoney(cents),
          disableLine: true,
          disableTicks: true,
        },
      ]}
      series={[
        {
          data: daily.map((day) => day.volumeCents),
          label: "Completed volume",
          color: (theme.vars ?? theme).palette.primary.main,
          curve: "linear",
          area: true,
          showMark: false,
          valueFormatter: (cents) => formatMoney(cents ?? 0),
        },
      ]}
      sx={{
        [`& .${lineClasses.line}`]: { strokeWidth: 2 },
        [`& .${lineClasses.area}`]: { opacity: 0.12 },
      }}
    />
  );
}
