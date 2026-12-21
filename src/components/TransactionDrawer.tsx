"use client";

import CloseOutlined from "@mui/icons-material/CloseOutlined";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { useTransaction } from "@/api/hooks";
import type { Transaction } from "@/api/types";
import { formatDateTime, formatMoney } from "@/utils/format";
import { ErrorMessage } from "./ErrorMessage";
import { methodLabels, statusLabels } from "./labels";
import { StatusActions } from "./StatusActions";
import { StatusChip } from "./StatusChip";

interface TransactionDrawerProps {
  transactionId: string | null; // null means closed
  onClose: () => void;
}

export function TransactionDrawer({ transactionId, onClose }: TransactionDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={transactionId !== null}
      onClose={onClose}
      slotProps={{
        paper: {
          "aria-label": "Transaction details",
          sx: { width: { xs: "100%", sm: 440 }, p: 3 },
        },
      }}
    >
      {transactionId && <TransactionDetails id={transactionId} onClose={onClose} />}
    </Drawer>
  );
}

function TransactionDetails({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: transaction, isError, refetch } = useTransaction(id);

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="h2">{id}</Typography>
        <IconButton aria-label="Close details" edge="end" onClick={onClose}>
          <CloseOutlined />
        </IconButton>
      </Box>

      {isError && (
        <ErrorMessage message="This transaction could not be loaded." onRetry={() => refetch()} />
      )}
      {!transaction && !isError && <Skeleton variant="rounded" height={320} />}

      {transaction && (
        <>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
            <Typography sx={{ fontSize: "2.25rem", fontWeight: 650, letterSpacing: "-0.02em" }}>
              {formatMoney(transaction.amountCents)}
            </Typography>
            <StatusChip status={transaction.status} />
          </Box>
          <StatusActions transaction={transaction} />
          <Divider />
          <DetailList transaction={transaction} />
          <Divider />
          <StatusHistory history={transaction.history} />
        </>
      )}
    </Box>
  );
}

function DetailList({ transaction }: { transaction: Transaction }) {
  const details = [
    ["Customer", transaction.customerName],
    ["Email", transaction.customerEmail],
    ["Country", transaction.country],
    ["Method", methodLabels[transaction.method]],
  ];
  // Only a completed payment has a fee and money left to pay out.
  if (transaction.status === "completed") {
    details.push(
      ["Processing fee", formatMoney(transaction.feeCents)],
      ["Net amount", formatMoney(transaction.amountCents - transaction.feeCents)],
    );
  }

  return (
    <Box
      component="dl"
      sx={{ m: 0, display: "grid", gridTemplateColumns: "130px 1fr", rowGap: 1.5 }}
    >
      {details.map(([label, value]) => (
        // "contents" lets each pair sit directly in the two-column grid.
        <Box key={label} sx={{ display: "contents" }}>
          <Typography component="dt" variant="body2" color="textSecondary">
            {label}
          </Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, overflowWrap: "anywhere" }}>
            {value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function StatusHistory({ history }: { history: Transaction["history"] }) {
  return (
    <Box>
      <Typography variant="h2" component="h3" sx={{ mb: 1.5 }}>
        History
      </Typography>
      <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1.5 }}>
        {history.map((event) => (
          <Box
            component="li"
            key={event.status}
            sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {statusLabels[event.status]}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {formatDateTime(event.at)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
