import {AppBar, Icon, styled, Toolbar, Tooltip, Typography} from "@mui/material"
import clsx from "clsx";
import React from "react";
import {drawerCollapseWidth, drawerExpandWidth} from "@@components/backend/theme";
import ProfilePopOver from "@@components/backend/common/ProfilePopOver";
import useTranslation from "next-translate/useTranslation";
import {useBattery, useNetworkState} from 'react-use';
import {useBackStageContext} from "@@hooks/context/BackstageContext";

const Root = styled(AppBar)(({theme}) => ({
    "&": {
        transition: theme.transitions.create(["width", "left"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        left: drawerCollapseWidth,
        right: 0
    },
    "&.appBarShift": {
        left: drawerExpandWidth,

    },
    "& .title": {
        display: "flex",
        alignItems: "center",
        color: theme.palette.primary.contrastText,
        overflow: "hidden",
        marginRight: 20,
        "& h2": {
            marginLeft: 10,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
        }
    },
    "& .right": {
        display: "flex",
        alignItems: "center",
        columnGap: theme.spacing(2),
    },
    "& .battery": {
        height: 30,
        width: 15,
        backgroundColor: "transparent",
        border: "2px #ffffff solid",
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        "&:before": {
            content: "\"\"",
            height: 5,
            width: 7,
            backgroundColor: "#ffffff",
            position: "absolute",
            top: -5,
            left: 2.5
        },
        "& div": {
            background: "#fff",
            width: "100%"
        }
    },


}))


export default function TopNav() {
    const {t} = useTranslation("backstage");
    const {drawerOpenStatus, mainIcon, mainTitle} = useBackStageContext()
    const networkState = useNetworkState();
    const batteryState = useBattery();

    return (
        <Root
            position="fixed"
            color="default"
            className={clsx("appBar", {
                "appBarShift": drawerOpenStatus,
            })}>
            <Toolbar>
                <div className="title">
                    <Icon fontSize="large">{mainIcon}</Icon>
                    {mainTitle && <Typography variant="h2">{t(mainTitle)}</Typography>}
                </div>

                <div className="right">
                    {!networkState.online && <Icon fontSize="medium">wifi_off</Icon>}
                    {batteryState.isSupported && batteryState.fetched && batteryState?.level < 0.5 &&
                        <div className="battery">
                            <Tooltip title={(batteryState?.level * 100) + "%"}>
                                <div style={{height: (batteryState?.level * 100) + "%"}}/>
                            </Tooltip>
                        </div>}
                    <ProfilePopOver/>
                </div>


            </Toolbar>
        </Root>
    );
}
