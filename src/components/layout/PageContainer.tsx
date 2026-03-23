import { Box } from "@mui/material";
import { ReactNode } from "react";
import { useTheme } from "@mui/material/styles";

interface PageContainerProps {
  children: ReactNode;
}

export default function PageContainer({ children }: PageContainerProps) {
  const theme = useTheme(); // get your MUI theme
  return (
    <Box sx={{ bgcolor: theme.palette.core.background, padding: 2 }}>
      <Box
        sx={{ bgcolor: "#fff", padding: 3, borderRadius: 2, height: "86vh" }}
      >
        {children}
      </Box>
    </Box>
  );
}
