import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { useUpdateStatus } from "@/api/hooks";
import { allowedNextStatuses } from "@/api/statusRules";
import type { Transaction, TransactionStatus } from "@/api/types";
import { formatMoney } from "@/utils/format";

const actionLabels: Partial<Record<TransactionStatus, string>> = {
  completed: "Approve payment",
  failed: "Decline",
  refunded: "Refund payment",
};

export function StatusActions({ transaction }: { transaction: Transaction }) {
  const updateStatus = useUpdateStatus(transaction.id);
  const [isConfirmingRefund, setIsConfirmingRefund] = useState(false);

  const nextStatuses = allowedNextStatuses[transaction.status];
  if (nextStatuses.length === 0) return null;

  function handleClick(status: TransactionStatus) {
    // A refund cannot be taken back, so ask first.
    if (status === "refunded") setIsConfirmingRefund(true);
    else updateStatus.mutate(status);
  }

  function confirmRefund() {
    setIsConfirmingRefund(false);
    updateStatus.mutate("refunded");
  }

  return (
    <>
      <Box sx={{ display: "flex", gap: 1 }}>
        {nextStatuses.map((status) => (
          <Button
            key={status}
            variant={status === "completed" ? "contained" : "outlined"}
            loading={updateStatus.isPending && updateStatus.variables === status}
            disabled={updateStatus.isPending}
            onClick={() => handleClick(status)}
          >
            {actionLabels[status]}
          </Button>
        ))}
      </Box>

      {updateStatus.isError && (
        <Alert severity="error">The status was not changed. Please try again.</Alert>
      )}

      <Dialog open={isConfirmingRefund} onClose={() => setIsConfirmingRefund(false)}>
        <DialogTitle>Refund {formatMoney(transaction.amountCents)}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The full amount goes back to {transaction.customerName}. This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsConfirmingRefund(false)}>Keep payment</Button>
          <Button variant="contained" onClick={confirmRefund}>
            Refund payment
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
