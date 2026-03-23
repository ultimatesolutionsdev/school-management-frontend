"use client";

import React from "react";
import Dialog from "@mui/material/Dialog";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import {
  Box,
  DialogContent,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { SnackbarMessage } from "../../core/message";
import { Loading, OverlayLoading } from "../../core/loading";
import {
  CancelButton,
  CloseButton,
  SaveButton,
  UpdateButton,
} from "../../core/button";
import FormFieldContainer from "./FormFieldContainer";
import { SnackbarDataType } from "@/types";

// Slide transition
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export type FormDialogFormType = "create" | "update";

interface FormDialogProps {
  children?: React.ReactNode;
  onClose?: () => void;
  open?: boolean;
  title?: string;
  subTitle?: string;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  saveButtonText?: string;
  updateButtonText?: string;
  openOverlayLoading?: boolean;
  onCloseSnackbar?: () => void;
  style?: React.CSSProperties;
  formType?: FormDialogFormType;
  snackbar?: SnackbarDataType;
  contentWrapperStyle?: React.CSSProperties | null;
  openLoading?: boolean;
  disabledSaveBtn?: boolean;
}

export default function FormDialog({
  onClose,
  children,
  title,
  subTitle,
  onSubmit,
  formType = "create",
  openOverlayLoading = false,
  onCloseSnackbar,
  snackbar,
  saveButtonText,
  updateButtonText,
  style,
  open = true,
  contentWrapperStyle,
  openLoading = false,
  disabledSaveBtn = false,
}: FormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <React.Fragment>
      <Dialog
        open={open}
        fullScreen={fullScreen}
        TransitionComponent={Transition}
        scroll="paper"
        aria-describedby="alert-dialog-slide-description"
        aria-labelledby="scroll-dialog-title"
        onClose={onClose}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        PaperProps={{
          sx: fullScreen
            ? { width: "100%", height: "100%", margin: 0, borderRadius: 0 }
            : {
                width: "50vw",
                maxHeight: "90vh",
                borderRadius: 2,
              },
        }}
        style={style}
      >
        <Box sx={{ padding: 2, ...contentWrapperStyle }}>
          {/* Header */}
          <Stack
            alignItems="center"
            sx={{
              height: 70,
              position: "sticky",
              top: 0,
              backgroundColor: "white",
              zIndex: 1100,
              padding: 2,
            }}
          >
            <Typography
              style={{
                fontSize: 18,
                color: "black",
                ...style,
              }}
            >
              {title}
            </Typography>

            <Typography
              style={{
                opacity: 0.7,
              }}
            >
              {subTitle}
            </Typography>
            <CloseButton
              onClick={onClose}
              sx={{ position: "absolute", right: 10 }}
            />
          </Stack>

          {/* Loading / Content */}
          {openLoading ? (
            <Loading style={{ height: 200 }} open={true} />
          ) : (
            <DialogContent
              style={{
                padding: 0,
                overflowY: "auto", // scroll if content is tall
              }}
            >
              <Box
                component="form"
                onSubmit={onSubmit}
                style={{ paddingLeft: 20, paddingRight: 20 }}
              >
                <FormFieldContainer>{children}</FormFieldContainer>

                {/* Buttons */}
                <Stack
                  mt={2}
                  direction="row"
                  justifyContent="center"
                  spacing={1}
                  sx={{ marginBottom: "50px" }}
                >
                  {formType === "create" ? (
                    <SaveButton disabled={disabledSaveBtn} type="submit">
                      {saveButtonText || "Save"}
                    </SaveButton>
                  ) : (
                    <UpdateButton disabled={disabledSaveBtn} type="submit">
                      {updateButtonText || "Update"}
                    </UpdateButton>
                  )}
                  <CancelButton onClick={onClose} />
                </Stack>
              </Box>
            </DialogContent>
          )}
        </Box>
      </Dialog>

      {/* Overlay loading */}
      {openOverlayLoading && <OverlayLoading />}

      {/* Snackbar */}
      <SnackbarMessage snackbar={snackbar} handleOnClose={onCloseSnackbar} />
    </React.Fragment>
  );
}
