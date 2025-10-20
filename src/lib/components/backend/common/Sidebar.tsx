import { Icon, IconButton, Paper, styled, } from "@mui/material"
import Divider from "@mui/material/Divider";
import clsx from "clsx";
import { default as React } from "react";
import { drawerCollapseWidth, drawerExpandWidth } from "@@components/backend/theme";
import { useBackStageContext } from "@@hooks/context/BackstageContext";
import getConfig from "next/config";
import SidebarLink from "@@components/backend/common/SideBarLink";

const { publicRuntimeConfig } = getConfig()
const Root = styled("aside")(({ theme }) => ({
    "&": {
        position: "fixed",
        left: 0,
        top: 0,
        width: drawerCollapseWidth,
        height: "100vh",
        zIndex: theme.zIndex.drawer,
        "&,& .MuiPaper-root , & h3": {
            transition: theme.transitions.create("all", {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
            }),
        },
        "& .MuiPaper-root": {
            height: "100vh",
            borderRadius: 0,
            overflow: "hidden",
        },
        "& .MuiListItemIcon-root": {
            minWidth: drawerCollapseWidth,
            justifyContent: "center",
        },
        "& .MuiListItem-root": {
            paddingLeft: 0,
        },
        "& .MuiListItemText-root": {
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
        },
        "&:hover,&.open": {
            width: drawerExpandWidth,
            "& .toolbar": {
                justifyContent: "space-between",
            },
            "& h3": {
                flex: 1,
                paddingLeft: 12,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                opacity: 1,
                display: "block"
            },

        },
    },
    "& .h3": {
        fontFamily: "signerica, serif",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        paddingLeft: 0,
        width: 0,
        opacity: 0,
        display: "none"
    },
    "& .toolbar": {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        // padding: theme.spacing(0, 1),
        ...theme.mixins.toolbar,
    },
}));
export default function Sidebar() {
    const { drawerOpenStatus, changeDrawerStatus } = useBackStageContext()
    const handleDrawerToggle = () => changeDrawerStatus(!drawerOpenStatus);

    return (
        <Root className={clsx({ open: drawerOpenStatus })}>
            <Paper elevation={5}>
                <div className="toolbar">
                    <h3 className="h3">{publicRuntimeConfig.DOMAIN}</h3>
                    <IconButton onClick={handleDrawerToggle}>
                        <Icon color="action">double_arrow</Icon>
                    </IconButton>
                </div>
                <Divider />
                <SidebarLink group="main" />
            </Paper>
        </Root>
    );
}

