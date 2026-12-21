import SearchOutlined from "@mui/icons-material/SearchOutlined";
import Box from "@mui/material/Box";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { PaymentMethod, TransactionStatus } from "@/api/types";
import { methodLabels, statusLabels } from "./labels";

export interface Filters {
  search: string;
  status: TransactionStatus | "all";
  method: PaymentMethod | "all";
}

interface TransactionFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function TransactionFilters({ filters, onChange }: TransactionFiltersProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 1.5,
        gridTemplateColumns: { xs: "1fr 1fr", md: "320px 170px 170px" },
      }}
    >
      <TextField
        size="small"
        label="Search"
        placeholder="Customer, email or ID"
        value={filters.search}
        onChange={(event) => onChange({ ...filters, search: event.target.value })}
        sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField
        select
        size="small"
        label="Status"
        value={filters.status}
        onChange={(event) =>
          onChange({ ...filters, status: event.target.value as Filters["status"] })
        }
      >
        <MenuItem value="all">All statuses</MenuItem>
        {Object.entries(statusLabels).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Method"
        value={filters.method}
        onChange={(event) =>
          onChange({ ...filters, method: event.target.value as Filters["method"] })
        }
      >
        <MenuItem value="all">All methods</MenuItem>
        {Object.entries(methodLabels).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  );
}
