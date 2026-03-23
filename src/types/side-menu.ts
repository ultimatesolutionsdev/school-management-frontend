export type SideMenuSubMenuDataType = {
  label: string;
  href: string;
  allowedRoles?: string[];
};

export type SideMenuItemType = {
  label: string;
  inactiveIcon?: string;
  activeIcon?: string;
  href?: string;
  subMenus?: SideMenuSubMenuDataType[];
  allowedRoles?: string[];
};
