import React, {useEffect, useState} from "react";
import {Grid} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import LanguageCard from "@@components/backend/configuration/LanguageCard";
import ActionToolBar from "@@components/backend/common/ActionToolBar";
import CustomButton from "@@components/backend/common/form/CustomButton";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import i18nConfig from '../../../../../i18n.js'
import {useGetAllSetting, usePublishSetting} from "@@hooks/service/backstage/settingService";
import {BACKSTAGE_ROUTE, PROJECT_SETTING} from "@@enum/ProjectEnum";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import getConfig from "next/config";
import {Setting} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()
const {locales} = i18nConfig
export type LanguagePageState = {
    publishPopup: { open: boolean },
    enableLocale: Setting,
    defaultLocale: Setting
}

export default function Page() {
    const {t} = useTranslation("backstage");
    const {changeCurrentRoute} = useBackStageContext()
    const publishMutate = usePublishSetting();
    const [perm] = useBackstagePermission("configuration.language")
    const [state, setState] = useState({
        publishPopup: {open: false},
        enableLocale: null,
        defaultLocale: null
    });
    const query = useGetAllSetting({where: {id: {in: [PROJECT_SETTING.ENABLE_LOCALE, PROJECT_SETTING.DEFAULT_LOCALE]}}});

    const handleClosePublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: false}}))
    }
    const handleOpenPublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: true}}))
    }
    const handlePublish = async () => {
        await publishMutate.mutate([PROJECT_SETTING.ENABLE_LOCALE, PROJECT_SETTING.DEFAULT_LOCALE], {
            onSuccess: () => {
                setState(prevState => ({
                    ...prevState,
                    publishPopup: {open: false},
                    enableLocale: {...prevState.enableLocale, publish: true},
                    defaultLocale: {...prevState.defaultLocale, publish: true}
                }))
            }
        })
    }

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.configuration.sub.language);
    }, []);

    useEffect(() => {
        if (query.status === "success") {
            setState(prevState => ({
                ...prevState,
                enableLocale: query.data.result.find(v => v.id === PROJECT_SETTING.ENABLE_LOCALE),
                defaultLocale: query.data.result.find(v => v.id === PROJECT_SETTING.DEFAULT_LOCALE)
            }))
        }
    }, [query.status, query.data])

    return (<BackstageLayout>
        {publicRuntimeConfig.HAS_PUBLISH && perm.publish
            && !(state.enableLocale?.publish && state.defaultLocale?.publish) &&
            <ActionToolBar>
                <CustomButton btnRole="publish" onClick={handleOpenPublishPopup}>
                    {t("global.publish")}
                </CustomButton>
            </ActionToolBar>}
        <Grid component="section" container spacing={2}>
            {locales
                .map(v => <Grid key={v} component="div" item={true} xs={12} sm={6} md={4} lg={3}>
                    <LanguageCard
                        locale={v}
                        state={state}
                        perm={perm}
                        setState={setState}/>
                </Grid>)}
        </Grid>
        <ConfirmPopup
            title={t('global.publish_alert')}
            open={state.publishPopup.open}
            handleClose={handleClosePublishPopup}
            handleConfirm={handlePublish}>
            {t("global.publish_alert_description")}
        </ConfirmPopup>
    </BackstageLayout>);
}




