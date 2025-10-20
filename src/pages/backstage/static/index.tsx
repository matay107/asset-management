import useTranslation from "next-translate/useTranslation";
import {FormControlLabel, Grid, Paper, styled, Switch, Tab, Tabs} from "@mui/material"
import React, {useEffect, useState} from "react";
import _ from "lodash";
import {BACKSTAGE_ROUTE, STATIC} from "@@enum/ProjectEnum";
import clsx from "clsx";
import StaticCard from "@@components/backend/static/StaticCard";
import {
    useGetAllWebContent,
    usePublishWebContent,
    useSaveWebContent
} from "@@hooks/service/backstage/webContentService";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import Trans from "next-translate/Trans";
import {WebContentPageState} from "@@components/backend/webcontent/WebContentPage";
import WebContentForm from "@@components/backend/webcontent/WebContentForm";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()
const Root = styled("div")(({theme}) => ({
    "& .tab": {
        marginBottom: theme.spacing(4),
        display: "flex",
        justifyContent: "space-between",
        overflow: "hidden"
    },
}));

const emailField = {
    title: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:static.field.title"/>,
            required: true,
        }
    },
    content: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:static.field.content"/>,
            type: "editor",
            required: true,
            counter: true
        }
    },
}
const allConfig = {
    content: {
        detail: {
            field: {
                pic: {
                    fieldProp: {
                        type: "image",
                        label: <Trans i18nKey="backstage:static.field.pic"/>,
                        width: 400,
                        height: 200,
                        required: true,
                    }
                },
                videoLink: {
                    fieldProp: {
                        label: <Trans i18nKey="backstage:static.field.video_link"/>,
                        multiline: true,
                        isIframe: true,
                    }
                },
                ...emailField
            }
        },
        seo: {},
        publish_option: {},
        revision: {
            showOnlyHasParent: true,
        }
    },
    meta: {
        seo: {},
        publish_option: {},
        revision: {
            showOnlyHasParent: true,
        }
    },
    email: {
        detail: {
            field: {
                ...emailField
            }
        },
        seo: {},
        publish_option: {},
        revision: {
            showOnlyHasParent: true,
        }
    }
}

type formStateProp = {
    typeId: string
} & WebContentPageState

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    const [perm] = useBackstagePermission("static.content")
    const {t} = useTranslation("backstage");
    const query = useGetAllWebContent({where: {typeId: {startsWith: "static."}}});
    const publishMutate = usePublishWebContent()
    const [staticState, setStaticState] = useState({
        activeTab: Object.keys(STATIC)[0],
        showOnlyUnPublish: false
    })

    const [formState, setFormState] = useState<formStateProp>({
        contentFormActiveTab: null,
        publishPopup: {open: false, id: null},
        contentForm: {open: false, id: null},
        typeId: null
    })
    const saveMutate = useSaveWebContent(formState.contentForm.id)
    const handleChange = (event) => {
        setStaticState(prevState => ({...prevState, showOnlyUnPublish: event.target.checked}))
    };

    const setActiveTab = (tab) => setStaticState(prevState => ({...prevState, activeTab: tab}));
    const handleClosePopup = () => setFormState(prevState => ({...prevState, publishPopup: {open: false, id: null}}))
    const handlePublish = async () => {
        setFormState(prevState => ({...prevState, publishPopup: {...prevState.publishPopup, open: false}}))

        publishMutate.mutate(formState.publishPopup.id, {
            onSuccess: async () => {
                setFormState(prevState => ({
                    ...prevState,
                    publishPopup: {open: false, id: null},
                }))
                await query.refetch();
            }
        })
    }
    const handleSave = async (values) => {
        let {id, ...sendData} = values;
        sendData = {
            ...sendData,
            typeId: formState.typeId
        }
        saveMutate.mutate(sendData, {
            onSuccess: async (data) => {
                await query.refetch();
                setFormState(prevState => ({
                    ...prevState,
                    contentForm: {open: true, id: data.result.id},
                }))
            }
        })
    }

    const filterUnPublish = (typeId) => {
        if (staticState.showOnlyUnPublish) {
            const page = query.data.result.find(v => v.typeId === typeId);
            if (!page) {
                return true
            }
            return !page.publish
        }
        return true;
    }

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.static.sub.content);
    }, [])

    return (<BackstageLayout>
        <Root>
            {!(_.isEmpty(STATIC)) && <Paper className="tab">
                <Tabs value={staticState.activeTab} onChange={(event, newValue) => setActiveTab(newValue)}>
                    {Object.keys(STATIC).map(v => <Tab key={v} value={v} label={t(`static.${v}.main`)}/>)}
                </Tabs>
                {publicRuntimeConfig.HAS_PUBLISH && <FormControlLabel
                    onChange={handleChange}
                    control={<Switch checked={staticState.showOnlyUnPublish}/>}
                    label={t('global.show_not_publish')}/>}
            </Paper>}
            {!(_.isEmpty(STATIC)) && <div>
                {Object.keys(STATIC).map(k =>
                    <Grid key={k} component="section" container spacing={2}
                          className={clsx(staticState.activeTab !== k && "hide")}>
                        {Object.keys(STATIC[k]).filter(k1 => filterUnPublish(STATIC[k][k1])).map(k1 =>
                            <Grid key={k1} component="div" item={true} xs={12} sm={6} md={4} lg={3}>
                                <StaticCard typeId={STATIC[k][k1]} setState={setFormState} query={query}
                                            perm={perm}/>
                            </Grid>)}
                    </Grid>)}
            </div>}
            <WebContentForm
                query={query}
                state={formState}
                formSection={allConfig['content']}
                setState={setFormState}
                onSave={handleSave}
                perm={perm}/>
            <ConfirmPopup
                title={t('global.publish_alert')}
                open={formState.publishPopup.open}
                handleClose={handleClosePopup}
                handleConfirm={handlePublish}>
                {t("global.publish_alert_description")}
            </ConfirmPopup>
        </Root>
    </BackstageLayout>)
}