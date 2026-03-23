"use client";
import TableCell, { TableCellProps } from "@mui/material/TableCell";
import { useTheme } from "@mui/material/styles";

export default function TableHeaderCell(props: TableCellProps) {
  const theme = useTheme(); // get your MUI theme
  return (
    <TableCell sx={{ color: theme.palette.primary.main }} {...props}>
      {props.children}
    </TableCell>
  );
}
