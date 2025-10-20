import useTranslation from "next-translate/useTranslation";
import React, {useEffect, useState} from "react";
import {
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader,
    FormControlLabel,
    Icon,
    Paper,
    styled,
    Switch,
    Tab,
    Tabs,
    Typography
} from "@mui/material"
import {BACKSTAGE_ROUTE, DATE_FORMAT} from "@@enum/ProjectEnum";
import RenderControl from "@@components/backend/common/form/RenderControl";
import _ from "lodash";
import {
    useGetAllSetting,
    useGetSettingField,
    usePublishSetting,
    useSaveSetting
} from "@@hooks/service/backstage/settingService";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import ActionToolBar from "@@components/backend/common/ActionToolBar";
import CustomButton from "@@components/backend/common/form/CustomButton";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import clsx from "clsx";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstageForm from "@@hooks/useBackstageForm";
import RevisionList from "@@components/backend/configuration/RevisionList";
import {CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import moment from "moment";
import {DB_TABLE} from "@@enum/DBEnum";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import getConfig from "next/config";
import {Setting} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()

const TabStyled = styled(Paper)(({theme}) => ({
    "&": {
        marginBottom: theme.spacing(4)
    },
}));

const revisionColumns: CustomGridColumnProps[] = [
    {
        field: 'createdAt',
        headerName: 'static.type.revision',
        renderCell: rowData => moment(rowData.createdAt).format(DATE_FORMAT.SHORT_DATE_TIME)
    },
    {
        field: 'adminUser',
        headerName: 'admin_user.main'
    },
    {
        field: 'data',
        headerName: 'component.data_grid.value',
        renderCell: rowData => rowData.data.value
    }]

const ControlWrapperStyled = styled('div')(({theme}) => ({
    "&": {
        display: "flex",
        alignItems: "center",
        position: "relative"
    },
    "&  .control": {
        flexGrow: 1
    },
    "&.publish:before": {
        content: "''",
        position: "absolute",
        top: theme.spacing(2),
        bottom: theme.spacing(1),
        left: -5,
        width: 5,
        backgroundColor: theme.palette.publish.main
    },
    "& .icon": {
        marginLeft: theme.spacing(2)
    }
}));

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    const {t} = useTranslation("backstage");
    const fieldConfig = useGetSettingField()
    const query = useGetAllSetting()
    const saveMutate = useSaveSetting();
    const publishMutate = usePublishSetting();

    const [perm] = useBackstagePermission("configuration.setting")
    const [state, setState] = useState({
        activeTab: 'general',
        initialValue: {},
        publishData: {},
        showOnlyUnPublish: false,
        publishPopup: {open: false, id: null},
        revisionPopup: {open: false, id: null}
    })


    const {values, handleSubmit, isSubmitting, dirty, resetForm, setValues, ...formik} = useBackstageForm({
        fieldConfig,
        onSubmit: async (values) => {
            let tempPublishData = state.publishData;
            let changed = Object.entries(values)
                .filter(([id, value]) => value !== state.initialValue[id])
                .map(([id, value]) => {
                    tempPublishData = {...tempPublishData, [id]: false}
                    return {id, value} as Partial<Setting>
                });
            await saveMutate.mutate(changed, {
                onSuccess: () => {
                    resetForm({values})
                    setState(prevState => ({...prevState, publishData: tempPublishData}))
                }
            })
        }
    });

    const arrTab = _.uniq(Object.keys(fieldConfig).map(k => k.split('.')[0]));

    const handleChangeShowOnlyUnPublish = (event) => {
        setState(prevState => ({...prevState, showOnlyUnPublish: event.target.checked}))
    };

    const changePublishPopup = (open: boolean = true, id: string = null) => {
        setState(prevState => ({
            ...prevState,
            publishPopup: {open: open, id}
        }))
    }

    const changeRevisionPopup = async (open: boolean = true, id: string = null) => {
        setState(prevState => ({
            ...prevState,
            revisionPopup: {open: open, id}
        }))
    }

    const changeTab = (event, newValue) => {
        setState(prevState => ({...prevState, activeTab: newValue}))
    }

    const handlePublish = async () => {
        setState(prevState => ({
            ...prevState,
            publishPopup: {...prevState.publishPopup, open: false}
        }))

        await publishMutate.mutate((state.publishPopup.id ? [state.publishPopup.id] : Object.keys(fieldConfig)), {
            onSuccess: () => {
                if (state.publishPopup.id) {
                    setState(prevState => ({
                        ...prevState,
                        publishData: {...state.publishData, [state.publishPopup.id]: true},
                        publishPopup: {open: false, id: null}
                    }))
                } else {
                    setState(prevState => ({
                        ...prevState,
                        publishData: _.mapValues(state.publishData, () => true),
                        publishPopup: {open: false, id: null}
                    }))
                }
            }
        })
    }

    const handleFilter = (id, tab) => {
        if (!id.startsWith(tab)) {
            return false
        }
        if (state.showOnlyUnPublish) {
            return !state.publishData[id]
        }
        return true
    }

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.configuration.sub.setting);
    }, []);

    useEffect(() => {
        if (query.status === "success") {
            let publish = {}
            const dbData = query.data.result.filter(v => Object.keys(fieldConfig).includes(v.id)).reduce((obj, v) => {
                publish = {...publish, [v.id]: v.publish}
                return {...obj, [v.id]: v.value}
            }, {})

            const initValue = {...values, ...dbData}

            setState(prevState => ({
                ...prevState,
                initialValue: initValue,
                publishData: publish
            }))
            resetForm({values: initValue})
        }
    }, [query.status, query.data])

    return (<BackstageLayout>
        {publicRuntimeConfig.HAS_PUBLISH &&
            <ActionToolBar style={{display: "flex", justifyContent: "space-between"}}>
                <FormControlLabel
                    onChange={handleChangeShowOnlyUnPublish}
                    control={<Switch checked={state.showOnlyUnPublish}/>}
                    label={t('global.show_not_publish')}/>
                {publicRuntimeConfig.HAS_PUBLISH && perm.publish && Object.values(state.publishData).some(v => !v) &&
                    <CustomButton btnRole="publish"
                                  onClick={() => changePublishPopup()}>{t("global.publish")}</CustomButton>}
            </ActionToolBar>}
        {arrTab.length > 1 && <TabStyled className={"tabWrapper"}>
            <Tabs value={state.activeTab} onChange={changeTab}>
                {arrTab.map(v => <Tab key={v} value={v} label={t(`configuration.setting.${v}.main`)}/>)}
            </Tabs>
        </TabStyled>}
        <form onSubmit={handleSubmit}>
            {arrTab.map(tab => <Card key={tab} hidden={state.activeTab !== tab}>
                <CardHeader
                    avatar={<Icon>{BACKSTAGE_ROUTE.configuration.sub.setting.icon}</Icon>}
                    action={<Button type="submit" variant="contained" color="primary"
                                    disabled={!dirty || isSubmitting}> {t("global.save")} </Button>}
                    title={<Typography variant="h4">{t(`configuration.setting.${tab}.main`)}</Typography>}
                />
                <CardContent>
                    {Object.keys(fieldConfig).filter(id => handleFilter(id, tab)).map(id => {
                        return <ControlWrapperStyled
                            key={id}
                            className={clsx(publicRuntimeConfig.HAS_PUBLISH && state.publishData[id] && "publish")}>
                            <div className={"control"}>
                                <RenderControl
                                    {...fieldConfig[id]?.fieldProp}
                                    name={`['${id}']`}
                                    value={values[id] || ""}
                                    label={t(`configuration.setting.${id}`)}
                                    disabled={!perm.edit}
                                    formik={formik}
                                />
                            </div>
                            <div className="icon">
                                <CustomIconButton btnRole="preview" onClick={() => changeRevisionPopup(true, id)}>
                                    <Icon>difference</Icon>
                                </CustomIconButton>
                            </div>

                            {publicRuntimeConfig.HAS_PUBLISH && perm.publish && !state.publishData[id] &&
                                <div className="icon">
                                    <CustomIconButton btnRole="publish" onClick={() => changePublishPopup(true, id)}>
                                        <Icon>publish</Icon>
                                    </CustomIconButton>
                                </div>}
                        </ControlWrapperStyled>
                    })}
                </CardContent>
                <CardActions>
                    <Button type="submit" variant="contained" color="primary"
                            disabled={!dirty || isSubmitting}> {t("global.save")} </Button>
                </CardActions>
            </Card>)}
        </form>
        <RevisionList
            revisionPopup={state.revisionPopup}
            revisionColumns={revisionColumns}
            model={DB_TABLE.SETTING}
            refId={state.revisionPopup.id}
            setState={setState}/>
        <ConfirmPopup
            title={t('global.publish_alert')}
            open={state.publishPopup.open} handleClose={() => changePublishPopup(false)}
            handleConfirm={handlePublish}>
            {t("global.publish_alert_description")}
        </ConfirmPopup>
    </BackstageLayout>);
}