"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { ScrollArea } from "@/components/ui/scroll-area";

import { Loading } from "@/components/loading";

import { SaveButton, CancelButton, UpdateButton } from "@/components/buttons";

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
  style?: React.CSSProperties;
  formType?: FormDialogFormType;
  contentWrapperStyle?: React.CSSProperties | null;
  openLoading?: boolean;
  disabledSaveBtn?: boolean;
  id?: string;
  loading?: boolean;
}

export function FormDialog({
  onClose,
  children,
  title,
  subTitle,
  onSubmit,
  formType = "create",
  saveButtonText,
  updateButtonText,
  style,
  open = true,
  contentWrapperStyle,
  openLoading = false,
  disabledSaveBtn = false,
  loading = false,
  id,
}: FormDialogProps) {
  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent
          style={style}
          className="sm:max-w-150 max-h-[90vh] flex flex-col text-foreground"
        >
          {/* Header */}
          <DialogHeader className="relative border-b pb-3 text-center">
            <DialogTitle className="text-lg font-semibold text-foreground">{title}</DialogTitle>

            {subTitle && (
              <p className="text-sm text-muted-foreground">{subTitle}</p>
            )}
          </DialogHeader>

          {/* Loading */}
          {openLoading ? (
            <Loading style={{ height: 200 }} open={true} />
          ) : (
            <ScrollArea className="flex-1">
              <form
                id={id}
                onSubmit={onSubmit}
                style={contentWrapperStyle || {}}
                className="px-4 py-2 space-y-4"
              >
                {children}

                {/* Buttons */}
                <div className="flex justify-center gap-2 pt-4 pb-8">
                  {formType === "create" ? (
                    <SaveButton
                      type="submit"
                      loading={loading}
                      title={saveButtonText}
                    />
                  ) : (
                    <UpdateButton
                      type="submit"
                      loading={loading}
                      disabled={disabledSaveBtn}
                      title={updateButtonText}
                    />
                  )}
                  <CancelButton type="button" onClick={onClose} />
                </div>
              </form>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
