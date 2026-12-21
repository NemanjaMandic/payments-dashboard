"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Typography from "@mui/material/Typography";
import { useTransactions } from "@/api/hooks";
import type { PeriodDays, SortDirection, SortField } from "@/api/types";
import { formatDateTime, formatMoney } from "@/utils/format";
import { useDebouncedValue } from "@/utils/useDebouncedValue";
import { ErrorMessage } from "./ErrorMessage";
import { methodLabels } from "./labels";
import { StatusChip } from "./StatusChip";
import { TransactionFilters, type Filters } from "./TransactionFilters";

const noFilters: Filters = { search: "", status: "all", method: "all" };

// These columns are hidden on phones. The details panel still shows them.
const hiddenOnPhone = { display: { xs: "none", sm: "table-cell" } };

interface TransactionsTableProps {
  periodDays: PeriodDays;
  onSelect: (transactionId: string) => void;
}

export function TransactionsTable({ periodDays, onSelect }: TransactionsTableProps) {
  const [filters, setFilters] = useState(noFilters);
  const [sortBy, setSortBy] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const search = useDebouncedValue(filters.search);
  const { data, isError, isPlaceholderData, refetch } = useTransactions({
    ...filters,
    search,
    periodDays,
    sortBy,
    sortDirection,
    page,
    pageSize,
  });

  // A new period also starts from the first page, but keeps the filters.
  const [shownPeriod, setShownPeriod] = useState(periodDays);
  if (periodDays !== shownPeriod) {
    setShownPeriod(periodDays);
    setPage(0);
  }

  // Changing a status can remove the only row on the last page. Go back one page then.
  const isPastLastPage = data && !isPlaceholderData && data.total > 0 && data.rows.length === 0;
  if (isPastLastPage && page > 0) setPage(page - 1);

  // A new filter or sort order gives a new list, so start from its first page.
  function changeFilters(next: Filters) {
    setFilters(next);
    setPage(0);
  }

  function changeSort(field: SortField) {
    const isSameField = field === sortBy;
    setSortBy(field);
    setSortDirection(isSameField && sortDirection === "desc" ? "asc" : "desc");
    setPage(0);
  }

  function renderSortLabel(field: SortField, label: string) {
    return (
      <TableSortLabel
        active={sortBy === field}
        direction={sortBy === field ? sortDirection : "desc"}
        onClick={() => changeSort(field)}
      >
        {label}
      </TableSortLabel>
    );
  }

  const ariaSort = (field: SortField) => {
    if (sortBy !== field) return undefined;
    return sortDirection === "asc" ? "ascending" : "descending";
  };

  return (
    <Paper variant="outlined">
      <Box sx={{ p: { xs: 2, md: 3 }, display: "grid", gap: 2 }}>
        <Typography variant="h2">Transactions</Typography>
        <TransactionFilters filters={filters} onChange={changeFilters} />
      </Box>

      {/* Keeps its height when hidden, so the table does not jump. */}
      <LinearProgress sx={{ height: 2, visibility: isPlaceholderData ? "visible" : "hidden" }} />

      {isError && (
        <ErrorMessage message="Transactions could not be loaded." onRetry={() => refetch()} />
      )}

      <TableContainer>
        <Table sx={{ "& td, & th": { px: { xs: 1.5, md: 3 } } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={hiddenOnPhone}>ID</TableCell>
              <TableCell aria-sort={ariaSort("customerName")}>
                {renderSortLabel("customerName", "Customer")}
              </TableCell>
              <TableCell sx={hiddenOnPhone} aria-sort={ariaSort("createdAt")}>
                {renderSortLabel("createdAt", "Date")}
              </TableCell>
              <TableCell sx={hiddenOnPhone}>Method</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right" aria-sort={ariaSort("amountCents")}>
                {renderSortLabel("amountCents", "Amount")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!data &&
              !isError &&
              Array.from({ length: pageSize }, (_, index) => (
                <TableRow key={index}>
                  <TableCell colSpan={6}>
                    <Skeleton />
                  </TableCell>
                </TableRow>
              ))}

            {data?.rows.map((transaction) => (
              <TableRow
                key={transaction.id}
                hover
                onClick={() => onSelect(transaction.id)}
                sx={{ cursor: "pointer" }}
              >
                <TableCell sx={hiddenOnPhone}>{transaction.id}</TableCell>
                <TableCell>
                  {/* A real button, so the row can also be opened with the keyboard. */}
                  <Link
                    component="button"
                    color="textPrimary"
                    underline="hover"
                    sx={{ font: "inherit", fontWeight: 600, textAlign: "left" }}
                  >
                    {transaction.customerName}
                  </Link>
                </TableCell>
                <TableCell sx={{ ...hiddenOnPhone, whiteSpace: "nowrap" }}>
                  {formatDateTime(transaction.createdAt)}
                </TableCell>
                <TableCell sx={hiddenOnPhone}>{methodLabels[transaction.method]}</TableCell>
                <TableCell>
                  <StatusChip status={transaction.status} />
                </TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {formatMoney(transaction.amountCents)}
                </TableCell>
              </TableRow>
            ))}

            {data?.total === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography sx={{ mb: 1 }}>No transactions match these filters.</Typography>
                  <Button onClick={() => changeFilters(noFilters)}>Clear filters</Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={data?.total ?? 0}
        page={data ? page : 0}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[10, 25, 50]}
        onPageChange={(_, nextPage) => setPage(nextPage)}
        onRowsPerPageChange={(event) => {
          setPageSize(Number(event.target.value));
          setPage(0);
        }}
        // On phones there is only room for the row count and the arrows.
        sx={{
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-input": {
            display: { xs: "none", sm: "inline-flex" },
          },
        }}
      />
    </Paper>
  );
}
