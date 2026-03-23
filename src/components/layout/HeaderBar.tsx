import {
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import Image from "next/image";
import { useState } from "react";
import { useHeader } from "@/contexts";

// add import 
import { LogoutConfirmation } from "@/components/core/confirmation";
import useAuth from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ErrorHandler } from "@/utils/ErrorHandler";

type HeaderBarProps = {
  openSideMenu?: () => void;
};

const OPTIONS = [
  { label: "Profile", key: "profile", icon: "icons/user.png" },
  {
    label: "Change Password",
    key: "change_password",
    icon: "icons/change_pass.png",
  },
  { label: "Logout", key: "logout", icon: "icons/logout.png" },
];
const ITEM_HEIGHT = 48;

export default function HeaderBar({ openSideMenu }: HeaderBarProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { title } = useHeader();

  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const { logout } = useAuth();
  const router = useRouter();

  const closeMenu = () => {
    setAnchorEl(null);
  };
  const handleToggle = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  // add logout handler
  const handleLogOut = async () => {
    try {
      setLogoutConfirm(false);
      setOpenOverlayLoading(true);
      await logout();
      await signOut({ redirect: false });
      router.replace("/login");
    } catch (err) {
      ErrorHandler(err);
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <Box
      sx={{
        height: 60,
        display: "flex",
        alignItems: "center",
        paddingX: 2,
        justifyContent: "space-between",
      }}
    >
      <Stack direction={"row"} alignItems={"center"} spacing={1}>
        <IconButton onClick={openSideMenu}>
          <Image
            alt="menu-icon"
            src={"/icons/menu.png"}
            width={20}
            height={20}
          />
        </IconButton>
        <Typography sx={{ fontSize: 18 }}>{title}</Typography>
      </Stack>
      <Stack direction={"row"} alignItems={"center"}>
        <Image
          alt="menu-icon"
          src={"/icons/notification.png"}
          width={20}
          height={20}
        />
        <Image
          alt="menu-icon"
          src={"/icons/user.png"}
          width={20}
          height={20}
          style={{ marginLeft: 20 }}
        />
        <Button onClick={handleToggle} sx={{ ml: 1 }}>
          <Stack direction={"row"} alignItems={"center"}>
            <Typography
              sx={{
                color: "#000",
                marginRight: 1,
                fontSize: 18,
              }}
            >
              sandy
            </Typography>
            <Image
              alt="menu-icon"
              src={"/icons/down-arrow.png"}
              width={20}
              height={20}
              style={{ marginTop: 5 }}
            />
          </Stack>
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={closeMenu}
          PaperProps={{
            style: { maxHeight: ITEM_HEIGHT * 4.5, width: "20ch" },
          }}
        >
          {OPTIONS.map((option) => (
            <MenuItem
              key={option.label}
              onClick={() => {
                closeMenu();
                // add logout confirmation for logout option
                if (option.key === "logout") {
                  setLogoutConfirm(true);
                }
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Image
                  src={`/${option.icon}`}
                  width={17}
                  height={17}
                  alt={option.icon}
                />
                <Typography style={{ fontSize: 15 }}>{option.label}</Typography>
              </Stack>
            </MenuItem>
          ))}
        </Menu>
      </Stack>
      {/* // add logout confirmation component */}
      {logoutConfirm && (
        <LogoutConfirmation
          open={logoutConfirm}
          handleOnClose={() => setLogoutConfirm(false)}
          handleLogout={handleLogOut}
        />
      )}
    </Box>
  );
}
