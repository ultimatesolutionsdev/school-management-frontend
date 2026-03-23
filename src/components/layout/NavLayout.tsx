"use client";
import { Box, Stack } from "@mui/material";
import { ReactNode, useState } from "react";
import HeaderBar from "./HeaderBar";
import SideMenu from "./SideMenu";
import PageContainer from "./PageContainer";

interface NavLayoutProps {
  children: ReactNode;
}

export default function NavLayout({ children }: NavLayoutProps) {
  const [openSideMenu, setOpenSideMenu] = useState(false);
  return (
    <Box>
      <Stack>
        <SideMenu
          open={openSideMenu}
          closeSideMenu={() => setOpenSideMenu(false)}
        />
        <Box>
          <HeaderBar openSideMenu={() => setOpenSideMenu(true)} />
          <PageContainer>{children}</PageContainer>
        </Box>
      </Stack>
    </Box>
  );
}
