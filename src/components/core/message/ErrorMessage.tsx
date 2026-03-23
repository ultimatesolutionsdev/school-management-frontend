import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

export default function ErrorMessage({
  error,
  title = "ERROR",
  open = false,
  onClose,
}: {
  error: any;
  title?: string;
  open?: boolean;
  onClose?: () => void;
}) {
  const errMsgStr =
    typeof error === "string"
      ? error
      : error?.response?.data?.message || JSON.stringify(error, null, 2);
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle sx={{ fontSize: "1.2rem", fontWeight: "bold" }}>
        {title}
      </DialogTitle>
      <DialogContent sx={{minHeight: "20vh", minWidth: "40vw", alignItems:'center'}}>
        <pre>{errMsgStr}</pre>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>OK</Button>
      </DialogActions>
    </Dialog>
  );
}
