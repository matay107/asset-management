import React, { useState } from "react";
import { CardHeader, Drawer, Icon, styled, Tab, Tabs, Typography } from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import DetailFormRHF from "@@components/backend/static/DetailFormRHF";
import clsx from "clsx";

import { drawerCollapseWidth } from "@@components/backend/theme";
import CustomButton from "@@components/backend/common/form/CustomButton";
import DetailForm from "@@components/backend/static/DetailForm";
import PublishOptionForm from "@@components/backend/static/PublishOptionForm";
import SEOForm from "@@components/backend/static/SEOForm";

import { useRouter } from "next/router";
import { WebContentPageState } from "@@components/backend/webcontent/WebContentPage";
import { PermissionProp } from "@@types/BaseCMSTypes";
import RevisionList from "@@components/backend/static/RevisionList";
import { usePreview } from "@@hooks/service/backstage/systemService";
import getConfig from "next/config";
import { DB_TABLE } from "@@enum/DBEnum";

const { publicRuntimeConfig } = getConfig()
const DrawerStyled = styled(Drawer)(({ theme }) => ({
    "& .tab": {
        background: "rgba(0,0,0,0.5)"
    },
    "& .drawer": {
        width: `calc(100% - ${drawerCollapseWidth}px)`
    },
    "& .cardHeader": {
        position: "sticky",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.palette.secondary.main,
        zIndex: theme.zIndex.tooltip
    },
    "& .section": {
        padding: `0 ${theme.spacing(2)}`
    }

}));

type Prop = {
    state: WebContentPageState,
    formSection: any,
    setState: (newState) => void
    onSave: (values) => void,
    perm: PermissionProp,
    query: any,
}

function filterShowTab(tab, formSection, data) {
    if (!!formSection[tab].hidden) {
        return false
    }

    return !(formSection[tab].showOnlyHasParent !== undefined && !data);
}

export default function WebContentForm({ state, setState, query, onSave, formSection, perm }: Prop) {
    const { locale } = useRouter();
    const { t } = useTranslation("backstage");
    const [revisionData, setRevisionData] = useState(null);
    const data = state.contentForm.id ? query.data.result.find(v => v.id === state.contentForm.id) : null
    const previewMutate = usePreview(data);
    const title = state.contentForm.id ? data.locales?.[locale]?.title : t('global.add_new')
    const handleClose = () => setState(prevState => ({ ...prevState, contentForm: { open: false, id: false } }))
    const handleChangeTab = (event, newValue) => setState(prevState => ({ ...prevState, contentFormActiveTab: newValue }))
    const setPublishPopup = () => setState(prevState => ({
        ...prevState,
        publishPopup: { open: true, id: state.contentForm.id }
    }))

    const handlePreview = async () => {
        previewMutate.mutate({})
    }

    return (
        <DrawerStyled
            anchor="right"
            open={state.contentForm.open}
            onClose={handleClose}
            PaperProps={{ style: { left: 140 } }}>
            <CardHeader
                className={"cardHeader"}
                avatar={<Icon>article</Icon>}
                title={<Typography variant="h3">{title}</Typography>}
            />
            <div className="tab">
                <Tabs value={state.contentFormActiveTab} onChange={handleChangeTab}>
                    {Object.keys(formSection).filter(k => filterShowTab(k, formSection, data)).map(k =>
                        <Tab key={k} value={k}
                            label={formSection?.[k]?.title || t(`static.type.${k}`)} />)}
                </Tabs>
            </div>

            <section className="section">
                {Object.keys(formSection).filter(k => filterShowTab(k, formSection, data) && k === state.contentFormActiveTab).map(k => {
                    switch (k) {
                        case "detail":
                            return <DetailFormRHF
                                key={k}
                                onSave={onSave}
                                revisionData={revisionData}
                                data={data}
                                config={formSection[k].field}
                                action={<AdditionalAction data={data} setPopup={setPublishPopup} perm={perm}
                                    revisionData={revisionData}
                                    handlePreview={handlePreview}
                                    setRevisionData={setRevisionData} />}
                                title="static.type.detail"
                                className={clsx(state.contentFormActiveTab !== k && "hide")}
                                perm={perm}
                            />
                        case "seo":
                            return <SEOForm
                                key={k}
                                onSave={onSave}
                                revisionData={revisionData}
                                action={<AdditionalAction data={data} setPopup={setPublishPopup} perm={perm}
                                    revisionData={revisionData}
                                    handlePreview={handlePreview}
                                    setRevisionData={setRevisionData} />}
                                data={data}
                                config={formSection[k]}
                                className={clsx(state.contentFormActiveTab !== k && "hide")}
                                perm={perm}
                            />;

                        case "publish_option":
                            return <PublishOptionForm
                                key={k}
                                onSave={onSave}
                                revisionData={revisionData}
                                action={<AdditionalAction data={data} setPopup={setPublishPopup} perm={perm}
                                    revisionData={revisionData}
                                    handlePreview={handlePreview}
                                    setRevisionData={setRevisionData} />}
                                data={data}
                                className={clsx(state.contentFormActiveTab !== k && "hide")}
                                perm={perm}
                            />

                        case 'revision':
                            return <RevisionList
                                key={k}
                                data={data}
                                model={DB_TABLE.WEB_CONTENT}
                                revisionData={revisionData}
                                setRevisionData={setRevisionData}
                                className={clsx(state.contentFormActiveTab !== k && "hide")} />

                        default:
                            const CustomComponent = formSection[k].component;
                            return <div key={k} className={clsx(state.contentFormActiveTab !== k && "hide")}>
                                <CustomComponent
                                    data={data}
                                    revisionData={revisionData}
                                    {...formSection[k].componentProps} />
                            </div>
                    }
                })}
            </section>
        </DrawerStyled>);
}

function AdditionalAction({ data, setPopup, perm, revisionData, setRevisionData, handlePreview }) {
    const { t } = useTranslation("backstage");
    return <>
        {publicRuntimeConfig.HAS_PUBLISH &&
            <CustomButton btnRole="preview" onClick={handlePreview}>{t("global.preview")}</CustomButton>}
        {publicRuntimeConfig.HAS_PUBLISH && data?.id && !data?.publish && perm.publish &&
            <CustomButton btnRole="publish" onClick={() => setPopup({ open: true, id: data.id })}>
                {t("global.publish")}</CustomButton>}

        {revisionData && <CustomButton btnRole="delete" onClick={() => setRevisionData(null)}>
            {t("global.remove_diff")}</CustomButton>}
    </>

}