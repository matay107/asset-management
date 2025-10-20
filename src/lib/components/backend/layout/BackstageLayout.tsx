import clsx from "clsx";
import React, { PropsWithChildren, useEffect } from "react";
import { drawerCollapseWidth, drawerExpandWidth } from "@@components/backend/theme";
import BaseLayout from "@@components/backend/layout/BaseLayout";
import Sidebar from "@@components/backend/common/Sidebar";
import TopNav from "@@components/backend/common/TopNav";
import { styled } from "@mui/material";
import { useIdle } from "react-use";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import useTranslation from "next-translate/useTranslation";
import { BACKSTAGE_ROUTE } from "@@enum/ProjectEnum";
import { useRouter } from "next/router";
import { useBackStageContext } from "@@hooks/context/BackstageContext";

const Root = styled("main")(({ theme }) => ({
    "&": {
        flexGrow: 1,
        padding: theme.spacing(2),
        paddingTop: theme.spacing(11),
        marginLeft: drawerCollapseWidth,
        transition: theme.transitions.create(["width", "margin"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    },
    "&.contentShift": {
        marginLeft: drawerExpandWidth,
    },
}));

const idleTime = 10 * 60 * 1000;

export default function BackstageLayout(props: PropsWithChildren<{}>) {
    const { drawerOpenStatus } = useBackStageContext();
    const isIdleMain = useIdle(idleTime);
    const isIdleRedirect = useIdle(idleTime + 30 * 1000);
    const { t } = useTranslation("backstage");
    const router = useRouter();

    useEffect(() => {
        if (isIdleRedirect) {
            (async () => {
                await router.push(BACKSTAGE_ROUTE.logout.url, undefined, {
                    locale: router.locale,
                });
            })();
        }
    }, [isIdleRedirect]);

    return (
        <BaseLayout>
            <TopNav />
            <Sidebar />
            <Root className={clsx({ ["contentShift"]: drawerOpenStatus })}>
                {props.children}
            </Root>
            <ConfirmPopup
                title={t("component.idle.title")}
                handleClose={() => { }}
                open={isIdleMain}>
                {t("component.idle.description")}
            </ConfirmPopup>
        </BaseLayout>
    );
}
