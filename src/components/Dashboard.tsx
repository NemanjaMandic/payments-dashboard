"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { useSummary } from "@/api/hooks";
import type { PeriodDays } from "@/api/types";
import { ErrorMessage } from "./ErrorMessage";
import { Header } from "./Header";
import { MethodBreakdown } from "./MethodBreakdown";
import { SummaryFigures } from "./SummaryFigures";
import { TransactionDrawer } from "./TransactionDrawer";
import { TransactionsTable } from "./TransactionsTable";
import { VolumeChart } from "./VolumeChart";

const periods: PeriodDays[] = [7, 30, 90];

export function Dashboard() {
  const [periodDays, setPeriodDays] = useState<PeriodDays>(30);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: summary, isError, refetch } = useSummary(periodDays);

  return (
    <>
      <Box component="header" sx={{ bgcolor: "#0a3f40", color: "#ffffff", pb: { xs: 3, md: 4 } }}>
        <Container maxWidth="lg">
          <Header />
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              mt: { xs: 2, md: 3 },
              mb: { xs: 3, md: 4 },
            }}
          >
            <Typography variant="h1">Payments</Typography>
            <PeriodPicker value={periodDays} onChange={setPeriodDays} />
          </Box>
          <SummaryFigures summary={summary} periodDays={periodDays} />
        </Container>
      </Box>

      <Container component="main" maxWidth="lg" sx={{ py: 3, display: "grid", gap: 3 }}>
        {isError && (
          <ErrorMessage message="The summary could not be loaded." onRetry={() => refetch()} />
        )}

        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 1fr)" },
          }}
        >
          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h2" sx={{ mb: 2 }}>
              Completed volume per day
            </Typography>
            {summary ? (
              <VolumeChart daily={summary.daily} />
            ) : (
              <Skeleton variant="rounded" height={280} />
            )}
          </Paper>
          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h2" sx={{ mb: 3 }}>
              Volume by method
            </Typography>
            {summary ? (
              <MethodBreakdown byMethod={summary.byMethod} />
            ) : (
              <Skeleton variant="rounded" height={220} />
            )}
          </Paper>
        </Box>

        <TransactionsTable periodDays={periodDays} onSelect={setSelectedId} />
      </Container>

      <TransactionDrawer transactionId={selectedId} onClose={() => setSelectedId(null)} />
    </>
  );
}

interface PeriodPickerProps {
  value: PeriodDays;
  onChange: (value: PeriodDays) => void;
}

function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      aria-label="Period"
      value={value}
      // MUI sends null when the active button is clicked again. Ignore that.
      onChange={(_, next: PeriodDays | null) => next && onChange(next)}
      sx={{
        "& .MuiToggleButton-root": {
          color: "inherit",
          borderColor: "rgba(255, 255, 255, 0.35)",
          px: 2,
          "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
          "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "#ffffff", color: "#0a3f40" },
        },
      }}
    >
      {periods.map((days) => (
        <ToggleButton key={days} value={days}>
          {days} days
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
