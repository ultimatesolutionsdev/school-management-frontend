"use client";
import { useState, useMemo } from "react";
import {
  Drawer,
  List,
  Box,
  Typography,
  Button,
  OutlinedInput,
} from "@mui/material";
import Image from "next/image";

import SideMenuItem from "./SideMenuItem";
import { SIDE_MENUS } from "@/data/SideMenuData";
import { useTheme } from "@mui/material/styles";

interface SideMenuProps {
  open?: boolean;
  closeSideMenu?: () => void;
}
const SideMenu = ({ open = false, closeSideMenu }: SideMenuProps) => {
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const theme = useTheme(); // get your MUI theme
  const handleToggle = (label: string) => {
    setOpenMenu((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const filteredMenus = useMemo(() => {
    return SIDE_MENUS;
  }, [search]);

  return (
    <Drawer
      onClose={closeSideMenu}
      sx={{
        "& .MuiDrawer-paper": {
          width: "300px",
          height: "100vh",
          bgcolor: theme.palette.primary.main,
        },
      }}
      open={open}
      variant="temporary"
    >
      <Box>
        {/* Logo */}
        <Box sx={{ marginX: "auto", width: "fit-content", mt: 2, mb: 1.5 }}>
          <Image
            src="/images/app-logo.png"
            alt="logo"
            width={200}
            height={80}
          />
        </Box>

        {/* Search Input */}
        <Box sx={{ px: 1.5, mb: 1 }}>
          <OutlinedInput
            fullWidth
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>

        {/* Menu Items */}
        <List
          style={{
            maxHeight: "65vh",
            overflow: "auto",
            paddingLeft: 10,
            paddingRight: 10,
          }}
        >
          {filteredMenus.map((menu, index) =>
            menu ? (
              <SideMenuItem
                key={index}
                menu={menu}
                handleToggle={handleToggle}
                openMenu={openMenu}
                onClickSubMenu={closeSideMenu}
              />
            ) : null,
          )}
        </List>
      </Box>

      {/* Collapse Button */}
      <Button
        sx={{
          display: "flex",
          gap: "12px",
          mt: "auto",
          mb: 4,
          paddingLeft: "15px",
          alignItems: "center",
          justifyContent: "flex-end",
          textAlign: "left",
        }}
        onClick={closeSideMenu}
      >
        <Image
          src="/icons/sidemenu/collapse.png"
          alt="Collapse Icon"
          width={20}
          height={20}
        />
        <Typography
          sx={{
            color: "#000",
            textTransform: "capitalize",
          }}
        >
          Collapse
        </Typography>
      </Button>
    </Drawer>
  );
};

export default SideMenu;
