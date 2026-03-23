import {
  Backdrop,
  Button,
  Dialog,
  IconButton,
  Typography,
  Stack,
} from "@mui/material";
import { CancelButton, CloseButton } from "../button";

type FormDialogProps = {
  open: boolean;
  title?: string | null;
  onClose: () => void;
  onDelete?: () => void;
  maxWidth?: "sm" | "md";
  message?: string;
  btnText?: string;
};

export default function FormDialog({
  open,
  onClose,
  onDelete,
  title,
  message,
  maxWidth = "sm",
  btnText,
}: FormDialogProps) {
  const closeDeleteDialog = (
    event?: React.MouseEvent<HTMLElement> | any,
    reason?: string,
  ) => {
    if (reason !== "backdropClick") {
      onClose();
    }
  };

  const close = () => {
    onClose?.();
  };
  return (
    <Backdrop
      sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
      open={open}
    >
      <Dialog
        BackdropProps={{
          style: { backgroundColor: "rgba(184, 184, 184, 0.010)" },
        }}
        open={open}
        fullWidth
        maxWidth={maxWidth}
        onClose={closeDeleteDialog}
        aria-labelledby="gesc-dialog-title"
        aria-describedby="gesc-dialog-description"
        PaperProps={{
          sx: {
            pr: 6,
            pl: 3,
            pb: 4,
            pt: 1.5,
            borderRadius: 1,
          },
        }}
      >
        <CloseButton
          onClick={close}
          sx={{ position: "absolute", top: 10, right: 10 }}
        />
        <Typography variant="h6" fontWeight="500" fontSize={"24px"}>
          Confirmation
        </Typography>
        <Typography my={4}>
          {message ? message : `Are you sure you want to delete ${title}?`}
        </Typography>
        <Stack direction="row" mx="auto" spacing={2} justifyContent="center">
          <Button
            onClick={onDelete}
            sx={{
              px: 6,
              bgcolor: "red",
              "&:hover": {
                bgcolor: "red",
              },
              color: "#fff",
              fontsize: "18px",
            }}
            variant="contained"
            type="submit"
          >
            {btnText ? btnText : "Confirm to Delete"}
          </Button>
          <CancelButton onClick={close} />
        </Stack>
      </Dialog>
    </Backdrop>
  );
}
