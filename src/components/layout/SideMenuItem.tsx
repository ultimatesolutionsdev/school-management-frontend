import React, { Fragment } from "react";
import {
  List,
  ListItemButton,
  ListItemText,
  Collapse,
  alpha,
} from "@mui/material";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { SideMenuItemType } from "@/types";

interface SideMenuItemProps {
  menu: SideMenuItemType;
  handleToggle: (value: string) => void;
  openMenu?: Record<string, boolean>;
  onClickSubMenu?: () => void;
}

const SideMenuItem = ({
  menu,
  handleToggle,
  openMenu,
  onClickSubMenu,
}: SideMenuItemProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const isDirectLinkActive = menu.href && pathname === menu.href;

  const isAnyChildActive =
    menu.subMenus?.some((sub) => sub.href && pathname === sub.href) ?? false;

  const isParentOrChildActive = isDirectLinkActive || isAnyChildActive;

  return (
    <Fragment key={menu.label}>
      <ListItemButton
        sx={{
          my: 1,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          bgcolor: isParentOrChildActive ? "#fff" : "primary.main",
          width: "100%",
          height: "40px",
          paddingX: "20px",
          gap: "10px",
          "&:hover": isParentOrChildActive
            ? {
                opacity: 0.5,
                backgroundColor: "#fff",
              }
            : {
                backgroundColor: "primary.main",
              },
        }}
        component="a"
        href={menu.subMenus ? undefined : menu.href}
        onClick={(e) => {
          if (menu.subMenus) {
            e.preventDefault();
            handleToggle(menu.label);
          } else if (menu.href) {
            e.preventDefault();
            router.push(menu.href);
          }
        }}
      >
        {menu.inactiveIcon || menu.activeIcon ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "transparent",
            }}
          >
            <Image
              src={
                isParentOrChildActive && menu.activeIcon
                  ? menu.activeIcon
                  : menu.inactiveIcon
                    ? menu.inactiveIcon
                    : ""
              }
              alt={menu.label}
              width={30}
              height={30}
            />
          </div>
        ) : null}

        <ListItemText
          sx={{ color: isParentOrChildActive ? "#000" : "#fff" }}
          primary={menu.label}
          primaryTypographyProps={{
            noWrap: true,
          }}
        />
        {menu.subMenus && (
          <Image
            src="/icons/down-arrow.png"
            width={15}
            height={15}
            alt="Dropdown"
            style={{
              transform: openMenu?.[menu.label]
                ? "rotate(180deg)"
                : "rotate(0deg)",
              transition: "transform 0.3s ease-in-out",
            }}
          />
        )}
      </ListItemButton>

      {/* Collapse for children */}
      {menu.subMenus && (
        <Collapse in={openMenu?.[menu.label]} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {menu.subMenus.map((child) => {
              const isCurrentChild = child.href && pathname === child.href;
              return (
                <ListItemButton
                  component="a"
                  href={child.href}
                  onClick={(e) => {
                    e.preventDefault();
                    router.push(child.href);
                    onClickSubMenu?.();
                  }}
                  key={child.label}
                  sx={{
                    width: "100%",
                    height: "35px",
                    pl: 4,
                    mb: 1,
                    "&:hover": {
                      opacity: 0.5,
                    },
                  }}
                >
                  <ListItemText
                    sx={{
                      color: isCurrentChild ? "#000" : "#fff",
                      ml: "20px",
                    }}
                    primaryTypographyProps={{
                      fontWeight: isCurrentChild ? "bold" : "normal",
                    }}
                    primary={child.label}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Collapse>
      )}
    </Fragment>
  );
};

export default SideMenuItem;
