"use client";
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
    <div className="flex h-screen">
      {/* Side Menu */}
      <SideMenu
        open={openSideMenu}
        closeSideMenu={() => setOpenSideMenu(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <HeaderBar openSideMenu={() => setOpenSideMenu(true)} />
        <PageContainer>{children}</PageContainer>
      </div>
    </div>
  );
}