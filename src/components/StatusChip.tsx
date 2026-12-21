import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import FlagOutlined from "@mui/icons-material/FlagOutlined";
import ScheduleOutlined from "@mui/icons-material/ScheduleOutlined";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import Chip, { type ChipProps } from "@mui/material/Chip";
import type { TransactionStatus } from "@/api/types";
import { statusLabels } from "./labels";

// Every status has its own icon, so it can be recognised without colour.
const statusStyles: Record<
  TransactionStatus,
  { color: ChipProps["color"]; icon: ChipProps["icon"] }
> = {
  completed: { color: "success", icon: <CheckCircleOutlined /> },
  pending: { color: "info", icon: <ScheduleOutlined /> },
  in_review: { color: "warning", icon: <FlagOutlined /> },
  failed: { color: "error", icon: <ErrorOutlineOutlined /> },
  refunded: { color: "default", icon: <UndoOutlined /> },
};

export function StatusChip({ status }: { status: TransactionStatus }) {
  const { color, icon } = statusStyles[status];
  return (
    <Chip size="small" variant="outlined" color={color} icon={icon} label={statusLabels[status]} />
  );
}
