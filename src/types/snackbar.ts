import { AlertColor } from "@mui/material/Alert";
export type SnackbarDataType = {
  open: boolean;
  text?: string;
  type?: AlertColor;
};
