import {PropsWithChildren, useEffect} from "react";
import Head from 'next/head'
import {CssBaseline, styled, ThemeProvider} from "@mui/material"
import backstageTheme from "@@components/backend/theme";
import {Router, useRouter} from "next/router";
import clsx from "clsx";
import AlertStatus from "@@components/backend/common/AlertStatus";
import CustomBackDrop from "@@components/backend/common/CustomBackDrop";
import {enUS, thTH} from "@mui/material/locale";
import {HTML5Backend} from "react-dnd-html5-backend";
import {AdapterMoment as DateAdapter} from '@mui/x-date-pickers/AdapterMoment';
import {LocalizationProvider} from '@mui/x-date-pickers';
import {DndProvider} from "react-dnd";
import {useAddLog} from "@@hooks/service/backstage/adminLogService";
import NoSsr from '@mui/material/NoSsr';
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()

const Root = styled("div")(({theme}) => ({

    "&": {
        backgroundImage: `url('https://source.unsplash.com/1600x900/?${theme.palette.mode}')`,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        animationName: "moveBg",
        animationDuration: "100s",
        animationTimingFunction: "linear",
        animationIterationCount: "infinite",
        overflow: "auto",
        "&:before": {
            display: "block",
            content: '""',
            width: "100vw",
            position: "fixed",
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            backdropFilter: "blur( 20px )",
            webkitBackdropFilter: "blur( 20px )",
        },
    },
    "&.dark": {
        "&:before": {
            backgroundColor: "rgba(0,0,0,0.7)",
        },
    },
    "&.light": {
        "&:before": {
            backgroundColor: "rgba(255,255,255,0.7)",
        },
    },


}));

export default function BaseLayout(props: PropsWithChildren<{}>) {

    const {adminData} = useAdminUserContext()
    const {themeType, showLoading, changeLoadingStatus} = useBackStageContext()
    const {locale} = useRouter();
    const {mutate} = useAddLog();
    const currentTheme = backstageTheme(themeType, locale === "th" ? thTH : enUS);
    const addLog = async (url: string) => {
        if (adminData?.id) {
            mutate({
                action: "Access Page",
                description: url,
                adminUserId: Number(adminData.id),
                user: `${adminData.name}`
            });
        }
        setTimeout(() => {
            changeLoadingStatus(false);
        }, 1000)
    };

    const toggleLoading = () => {
        changeLoadingStatus(true);
    }

    useEffect(() => {
        Router.events.on("beforeHistoryChange", toggleLoading);
        Router.events.on("routeChangeComplete", addLog);
        return () => {
            Router.events.off("beforeHistoryChange", toggleLoading);
            Router.events.off("routeChangeComplete", addLog);
        };
    }, []);

    return <NoSsr>
        <Head>
            <title>{publicRuntimeConfig.DOMAIN}</title>

        </Head>
        <DndProvider backend={HTML5Backend}>

            <LocalizationProvider dateAdapter={DateAdapter}>
                <ThemeProvider theme={currentTheme}>
                    <CssBaseline/>
                    <CustomBackDrop showLoading={showLoading}/>
                    <AlertStatus/>
                    <Root className={clsx(themeType)}>
                        {props.children}
                    </Root>
                </ThemeProvider>
            </LocalizationProvider>

        </DndProvider>

    </NoSsr>

}

