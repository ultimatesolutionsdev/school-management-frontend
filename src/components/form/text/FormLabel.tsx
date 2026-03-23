import { FormLabel as MUIFormLabel } from "@mui/material";

interface FormLabelProps {
  children: React.ReactNode;
  optional?: boolean;
}

export default function FormLabel({
  children,
  optional = false,
}: FormLabelProps) {
  return (
    <MUIFormLabel>
      {children}
      {optional && (
        <span style={{ color: "#A0AEC0" }}>{" (Optional)"}</span>
      )}
    </MUIFormLabel>
  );
}
