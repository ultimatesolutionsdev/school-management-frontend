import { SideMenuItemType } from "@/types";

export const SIDE_MENUS: SideMenuItemType[] = [
  {
    label: "Setting",
    subMenus: [
      {
        label: "Academic Year",
        href: "/academic-years",
      },
      {
        label: "Grade",
        href: "/grades",
      },
      {
        label: "Subject",
        href: "/subjects",
      },
      {
        label: "Teaching Subject",
        href: "/teaching-subjects",
      },
      {
        label: "Teaching Times",
        href: "/teaching-times",
      },
      {
        label: "Fee Name",
        href: "/fee-types",
      },
      {
        label: "Room",
        href: "/rooms",
      },
      {
        label: "Ferry",
        href: "/school-buses",
      },
      {
        label: "City",
        href: "/cities",
      },
      {
        label: "Township",
        href: "/townships",
      },
      {
        label: "Department",
        href: "/departments",
      },
      {
        label: "Position",
        href: "/positions",
      },
      {
        label: "Class Section",
        href: "/class-sections",
      },
      {
        label: "Timetable",
        href: "/timetable",
      },
      {
        label: "User Role",
        href: "/user-roles",
      },
      {
        label: "User Template",
        href: "/user-templates",
      },
      {
        label: "School Function",
        href: "/school-functions",
      },
      {
        label: "Fee Set Up",
        href: "/fee-setups"
      }
    ],
  },
  {
    label: "Registration",
    subMenus: [
      {
        label: "Enrollment",
        href: "/enrollment",
      },
      {
        label: "Class",
        href: "/classes",
      },
      {
        label: "Timetable",
        href: "/timetables",
      },
      {
        label: "Assign Class",
        href: "/assign-class",
      },
    ],
  },
  {
    label: "Employee",
    href: "/employees",
  },
  {
    label: "Report",
    href: "/report",
  },
];
