import {amber, blue, deepPurple, green, pink, red, teal} from "@mui/material/colors";
import _ from "lodash";
import {darken, emphasize, lighten, ThemeOptions} from "@mui/material"
import {alpha, createTheme} from "@mui/material/styles";
import {enUS} from "@mui/material/locale";

declare module "@mui/material/styles/createPalette" {
    interface Palette {
        edit?: Palette["primary"];
        enable?: Palette["primary"];
        disable?: Palette["primary"];
        delete?: Palette["primary"];
        publish?: Palette["primary"];
        preview?: Palette["primary"];
        restore?: Palette["primary"];
    }

    interface PaletteOptions {
        edit?: PaletteOptions["primary"];
        enable?: PaletteOptions["primary"];
        disable?: PaletteOptions["primary"];
        delete?: PaletteOptions["primary"];
        publish?: PaletteOptions["primary"];
        preview?: PaletteOptions["primary"];
        restore?: PaletteOptions["primary"];
    }
}
export const drawerCollapseWidth = "70px";
export const drawerExpandWidth = "250px";
export const textEllipsis = {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
}

const baseTheme = createTheme({
    palette: {
        primary: {
            main: "#0897e7",
        },
        secondary: {
            main: "#d764e7",
        },
        edit: {
            main: amber.A700,
        },
        enable: {
            main: green["700"],
        },
        disable: {
            main: red["700"],
        },
        delete: {
            main: deepPurple["700"],
        },
        publish: {
            main: teal["400"]
        },
        preview: {
            main: blue["700"],
        },
        restore: {
            main: pink["300"],
        }
    },
    typography: {
        h1: {
            fontFamily: "Sriracha, cursive"
        }
    },
    shape: {
        borderRadius: 10
    }
});

const baseThemeOption: ThemeOptions = {
    palette: {
        primary: {
            main: baseTheme.palette.primary.main,
        },
        secondary: {
            main: baseTheme.palette.secondary.main,
        },
        edit: {
            light: lighten(baseTheme.palette.edit.main, 0.3),
            main: baseTheme.palette.edit.main,
            dark: darken(baseTheme.palette.edit.main, 0.3),
        },
        enable: {
            light: lighten(baseTheme.palette.enable.main, 0.3),
            main: baseTheme.palette.enable.main,
            dark: darken(baseTheme.palette.enable.main, 0.3),
        },
        disable: {
            light: lighten(baseTheme.palette.disable.main, 0.3),
            main: baseTheme.palette.disable.main,
            dark: darken(baseTheme.palette.disable.main, 0.3),
        },
        delete: {
            light: lighten(baseTheme.palette.delete.main, 0.3),
            main: baseTheme.palette.delete.main,
            dark: darken(baseTheme.palette.delete.main, 0.3)
        },
        publish: {
            light: lighten(baseTheme.palette.publish.main, 0.3),
            main: baseTheme.palette.publish.main,
            dark: darken(baseTheme.palette.publish.main, 0.3),
        },
        preview: {
            light: lighten(baseTheme.palette.preview.main, 0.3),
            main: baseTheme.palette.preview.main,
            dark: darken(baseTheme.palette.preview.main, 0.3)
        },
        restore: {
            light: lighten(baseTheme.palette.restore.main, 0.3),
            main: baseTheme.palette.restore.main,
            dark: darken(baseTheme.palette.restore.main, 0.3)
        },
    },
    typography: {
        fontFamily: "Prompt, sans-serif",
        fontWeightLight: 200,
        fontWeightRegular: 300,
        fontWeightMedium: 400,
        fontWeightBold: 500,
        fontSize: 16,
        h1: {
            fontFamily: baseTheme.typography.h1.fontFamily,
            fontSize: "2.5rem",
        },
        h2: {
            fontFamily: baseTheme.typography.h1.fontFamily,
            fontSize: "2.125rem",
        },
        h3: {
            fontFamily: baseTheme.typography.h1.fontFamily,
            fontSize: "1.875rem",
        },
        h4: {
            fontSize: "1.5rem",
        },
        h5: {
            fontSize: "1.25rem",
        },
        h6: {
            fontSize: "1.125rem",
        },
        body1: {
            fontSize: "1rem",
        },
    },
    components: {
        MuiLink: {
            defaultProps: {
                underline: "hover"
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: "capitalize"
                }
            }
        },
        MuiListItemIcon: {
            styleOverrides: {
                root: {
                    minWidth: 46
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundColor: "rgba( 255, 255, 255, 0.1 )",
                    backdropFilter: "blur(5px)",
                    webkitBackdropFilter: "blur(5px)",
                    borderTop: "1px solid rgba( 255, 255, 255, 0.5 )",
                    borderLeft: "1px solid rgba( 255, 255, 255, 0.5 )",
                    position: "relative",
                },
                rounded: {
                    borderRadius: baseTheme.shape.borderRadius,
                },
                elevation24: {
                    boxShadow: "20px 20px 50px rgba(0,0,0,0.5)",
                },
            }
        },
        MuiIcon: {
            styleOverrides: {
                colorAction: {
                    background: `linear-gradient(135deg, ${baseTheme.palette.primary.main}, ${baseTheme.palette.secondary.main})`,
                    fallbacks: [
                        {
                            background: `-webkit-linear-gradient(135deg, ${baseTheme.palette.primary.main}, ${baseTheme.palette.secondary.main})`,
                        },
                        {
                            background: baseTheme.palette.primary.main,
                        },
                    ],
                    backgroundSize: "cover",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    width: "auto"
                },
                colorDefault: {
                    background: `linear-gradient(135deg, ${baseTheme.palette.primary.main}, ${baseTheme.palette.secondary.main})`,
                }
            }
        },
        MuiAlert: {
            defaultProps: {
                variant: "filled"
            }
        },
        MuiToolbar: {
            styleOverrides: {
                root: {
                    display: "flex",
                    justifyContent: "space-between",
                }
            }
        },
        MuiAvatar: {
            styleOverrides: {
                colorDefault: {
                    background: `linear-gradient(135deg,  ${darken(baseTheme.palette.primary.main, 0.3)}, ${darken(baseTheme.palette.secondary.main, 0.3)})`,
                    color: emphasize(darken(baseTheme.palette.primary.main, 0.3))
                }
            }
        },
        MuiCardHeader: {
            styleOverrides: {
                root: {
                    padding: `${baseTheme.spacing(2)} ${baseTheme.spacing(3)}`,
                    background: `linear-gradient(135deg, ${alpha(baseTheme.palette.secondary.main, 0.3)} , ${alpha(baseTheme.palette.primary.main, 0.3)} )`,
                },
                action: {
                    margin: 0
                }
            }
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: `${baseTheme.spacing(2)} ${baseTheme.spacing(3)}`,
                }
            }
        },
        MuiCardActions: {
            styleOverrides: {
                root: {
                    // borderTop: "1px solid rgba(129,180,76,0.5) ",
                    padding: `${baseTheme.spacing(2)} ${baseTheme.spacing(3)}`,
                    // background: `linear-gradient(135deg, rgba(129,180,76,0.3) , rgba(32,157,210,0.3) )`,
                    "& button": {
                        marginRight: baseTheme.spacing(1),
                        marginLeft: baseTheme.spacing(1)
                    }
                }
            }
        },

        MuiFilledInput: {
            styleOverrides: {
                root: {
                    width: "100%"
                },
                underline: {
                    "&:before": {
                        borderBottom: "1px solid rgba(255, 255, 255, 0.5)"
                    }
                }
            }
        },
        MuiFormControl: {
            defaultProps: {
                variant: "filled",
                margin: "normal",
                size: "small"
            },
            styleOverrides: {
                root: {
                    display: "block"
                }
            }
        },
        MuiSelect: {
            styleOverrides: {
                select: {
                    width: "100%"
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: "filled",
                margin: "normal",
                fullWidth: true,
                size: "small",
                rows: 4
            }
        },
        MuiChip: {
            styleOverrides: {
                colorPrimary: {
                    backgroundColor: alpha(baseTheme.palette.primary.main, 0.8)
                },
                colorSecondary: {
                    backgroundColor: alpha(baseTheme.palette.secondary.main, 0.8),
                }
            }
        },
        MuiDialog: {
            styleOverrides: {
                root: {
                    minWidth: 350
                }
            }
        },
    },
}

const lightThemeOption = {
    palette: {
        mode: "light",
    },
    components: {
        MuiPaper: {
            defaultProps: {
                elevation: 5
            }
        },
        MuiFilledInput: {
            underline: {
                "&:before": {
                    borderBottom: "1px solid rgba(0, 0, 0, 0.5)"
                }
            }
        },
        MuiBackdrop: {
            styleOverrides: {
                root: {
                    backgroundColor: "rgba(255,255,255,0.3)"
                }
            }
        },
    }
}

const darkThemeOption = {
    palette: {
        mode: "dark",
    },
    components: {
        MuiFilledInput: {
            styleOverrides: {
                underline: {
                    "&:before": {
                        borderBottom: "1px solid rgba(255, 255, 255, 0.5)"
                    }
                }
            }
        },
    }
}


const backstageTheme = (themeType, locale = enUS) => createTheme(
    _.merge({}, baseThemeOption, (themeType === "dark" ? darkThemeOption : lightThemeOption)),
    locale
);


export default backstageTheme;
