import { createTheme, PaletteMode } from "@mui/material/styles";
import { Be_Vietnam_Pro } from "next/font/google";

// When using TypeScript 4.x and above

const Font = Be_Vietnam_Pro({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

const normalFontWeight = 400;
const fontSize = 14;

// TypeScript extensions for custom palette
declare module "@mui/material/styles" {
  interface Palette {
    core: {
      background: string;
      disabled: string;
      tableHeader: string;
      tableBorder: string;
      border: string;
    };
  }
  interface PaletteOptions {
    core: {
      background?: string;
      disabled?: string;
      tableHeader?: string;
      tableBorder?: string;
      border?: string;
    };
  }
}

// Create a theme instance.

export const getTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: "#6984ED",
      },
      secondary: {
        main: "#87CEEB",
      },
      core: {
        background: "#F1F6FA",
        disabled: "#f5f5f5",
        tableHeader: "#F0F4FF",
        tableBorder: "#E5E4E2",
        border: "#E5E4E2",
      },
    },
    typography: {
      fontFamily: [
        Font.style.fontFamily,
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "Roboto",
        "Public Sans",
        '"Helvetica Neue"',
        "Arial",
        "sans-serif",
        '"Apple Color Emoji"',
        '"Segoe UI Emoji"',
        '"Segoe UI Symbol"',
      ].join(","),
    },
    components: {
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            color: "white",
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: "small",
          variant: "outlined",
        },
        styleOverrides: {
          root: {
            "& .MuiInputBase-input": {
              fontSize: 14, // ✅ DatePicker input text
            },
          },
        },
      },
      MuiFormControl: {
        styleOverrides: {
          root: {
            width: "100%",
          },
        },
      },
      MuiOutlinedInput: {
        defaultProps: {
          size: "small",
        },
        styleOverrides: {
          root: {
            borderRadius: "4px",
            fontSize: 16,
            fontWeight: normalFontWeight,
            "& .Mui-disabled": {
              backgroundColor: "#f5f5f5",
              color: "black",
              // borderRadius: 10,
            },
            "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
              {
                display: "none",
              },
            "& input[type=number]": {
              MozAppearance: "textfield",
            },
          },
          notchedOutline: {
            // borderRadius: 10,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontSize: fontSize,
            fontWeight: normalFontWeight,
          },
        },
      },
      MuiTypography: {
        styleOverrides: {
          root: {
            fontSize: fontSize, // base font size in px
            fontWeight: normalFontWeight,
          },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: ({ theme }) => ({
            fontSize: 13,
          }),
        },
      },
      MuiTab: {
        styleOverrides: {
          root: ({}) => ({
            // indicatorColor:"red",
            textTransform: "none",
            paddingLeft: 30,
            paddingRight: 30,
            fontSize: fontSize,
          }),
        },
      },
      MuiListItem: {
        styleOverrides: {
          root: {
            "&:hover": {
              background: "#f0f1f3",
              borderRadius: "5px",
            },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            "&:hover": {
              background: "none",
            },
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            // borderLeft: `0.5px solid  #444444`,
            // borderRight: `0.5px solid  #444444`,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            borderTop: `1px solid rgba(224, 224, 224, 1)`, // Orange border color
            position: "sticky",
            top: -1,
            backgroundColor: "#fff",
            zIndex: 2,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            verticalAlign: "baseline",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: ({ ownerState }) => {
            const TableCell_No_Style: object =
              ownerState.className == "TableCell_No"
                ? {
                    width: 45,
                    textAlign: "right",
                  }
                : {};
            return {
              padding: 10, //Table Cell Padding
              fontSize: fontSize,
              fontWeight: normalFontWeight,
              ...TableCell_No_Style,
            };
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          root: {
            "& label": {
              fontSize: fontSize,
            },
          },
          input: {
            fontSize: fontSize,
            fontWeight: normalFontWeight,
          },
          listbox: {
            fontSize: fontSize,
            fontWeight: normalFontWeight,
          },
        },
      },
      MuiFormControlLabel: {
        styleOverrides: {
          root: {},
        },
      },
    },
  });
