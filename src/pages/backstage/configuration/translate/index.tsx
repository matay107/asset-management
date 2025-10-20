import React, {Fragment, useEffect, useMemo, useState} from "react";
import {BACKSTAGE_ROUTE, DATE_FORMAT} from "@@enum/ProjectEnum";
import ActionToolBar from "@@components/backend/common/ActionToolBar";
import CustomButton from "@@components/backend/common/form/CustomButton";
import {
    Button,
    ButtonGroup,
    Card,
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
} from "@mui/material";
import i18nConfig from '../../../../../i18n';
import useTranslation from "next-translate/useTranslation";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import CustomField from "@@components/backend/common/form/CustomField";
import clsx from "clsx";
import {alpha} from "@mui/material/styles";
import {
    useGetTranslation,
    usePublishTranslation,
    useSaveTranslation,
    useSyncTranslation
} from "@@hooks/service/backstage/translateService";
import _ from "lodash";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import {CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import moment from "moment";
import RevisionList from "@@components/backend/configuration/RevisionList";
import {DB_TABLE} from "@@enum/DBEnum";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import getConfig from "next/config";
import {Translate} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()
const TabStyled = styled(Paper)(({theme}) => ({
    marginBottom: theme.spacing(4),
}));

export const CardContentStyled = styled(CardContent)(({theme}) => ({
    display: "grid",
    gridTemplateColumns: "repeat( 3, minmax(100px, 1fr) );",
    columnGap: theme.spacing(1),
    "& .row": {
        gridColumn: "1 / -1",
        justifySelf: "end"
    },
    "& .title": {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        "&:hover ": {
            "& .buttonGroup": {
                maxHeight: 100,
                paddingTop: theme.spacing(1),
            }
        },
        "& .buttonGroup": {
            maxHeight: 0,
            display: "flex",
            columnGap: theme.spacing(1),
            overflow: "hidden",
            transition: theme.transitions.create(["all"], {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
            }),
        }
    },

    "& .changed .MuiFilledInput-root": {
        background: alpha(theme.palette.edit.main, 0.2)
    },
    "& .publish .MuiFilledInput-root": {
        position: "relative",
        "&:before": {
            content: '""',
            width: 5,
            background: theme.palette.publish.main,
            display: "block",
            position: "absolute",
            inset: "0 auto 0 0",
        },
    }

}));

const arrTab = ['common'];

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    const [perm] = useBackstagePermission("configuration.translate")
    const {t} = useTranslation("backstage");
    const [state, setState] = useState({
        activeTab: arrTab[0],
        publishPopup: {open: false, id: null},
        dataChanged: {},
        filter: [],
        showOnlyUnPublish: false,
        revisionPopup: {open: false, id: null}
    });
    const query = useGetTranslation();
    const saveMutate = useSaveTranslation();
    const syncMutate = useSyncTranslation();
    const publishMutate = usePublishTranslation();
    const revisionColumns: CustomGridColumnProps[] = (() => {

        let temp = [{
            field: 'createdAt',
            headerName: 'static.type.revision',
            renderCell: rowData => moment(rowData.createdAt).format(DATE_FORMAT.SHORT_DATE_TIME)
        },
            {
                field: 'adminUser',
                headerName: 'admin_user.main'
            }]

        i18nConfig.locales.map(v => {
            temp = [...temp, {
                field: v,
                headerName: `language.${v}`,
                renderCell: rowData => rowData.data?.text?.[v]
            }]
        })
        return temp;
    })()

    const handleChangeShowOnlyUnPublish = (event) => {
        setState(prevState => ({...prevState, showOnlyUnPublish: event.target.checked}))
    };
    const changeRevisionPopup = async (open: boolean = true, id: string = null) => {

        setState(prevState => ({
            ...prevState,
            revisionPopup: {open, id}
        }))
    }
    const changeTab = (event, newValue) => {
        setState(prevState => ({...prevState, activeTab: newValue}))
    }
    const openPublishPopup = (id: number) => {
        setState(prevState => ({...prevState, publishPopup: {open: true, id}}))
    }
    const closePublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: false, id: null}}))
    }
    const handleBlur = (e, row, locale) => {
        setState(prevState => {
            let newChangedState = prevState.dataChanged;

            newChangedState = {
                ...newChangedState,
                [row.key]: {...row, text: {...row.text, [locale]: e.target.value}}
            }

            return {...prevState, dataChanged: newChangedState}
        })
    }
    const handleFilter = (e) => {
        setState(prevState => {
            let newFilterState = prevState.filter.filter(v => v.key !== e.target.name);
            if (e.target.value) {
                newFilterState = [...newFilterState, {key: e.target.name, value: e.target.value}]
            }
            return ({...prevState, filter: newFilterState})
        })
    }
    const handleSync = async () => syncMutate.mutate({}, {
        onSuccess: async () => {
            await query.refetch()
        }
    });

    const handlePublish = async () => {
        let id;
        if (state.publishPopup.id) {
            id = [state.publishPopup.id];
        } else {
            id = query.data.result.map(v => v.id);
        }
        publishMutate.mutate(id, {
            onSuccess: async () => {
                await query.refetch()
                setState(prevState => ({
                    ...prevState,
                    publishPopup: {open: false, id: null},
                }))
            }
        });
    }
    const handleSubmit = async () => {
        saveMutate.mutate(Object.values(state.dataChanged).map((v: Translate) => v), {
            onSuccess: async () => {
                await query.refetch()
                setState(prevState => ({
                    ...prevState,
                    dataChanged: {}
                }))
            }
        });
    }

    const isChange = (row, locale) => {
        return !(!state.dataChanged[row.key] || state.dataChanged[row.key].text[locale] === row.text[locale]);
    }
    const data: Partial<Translate>[] = useMemo(() => {

        if (query.status !== "success") {
            return [];
        }

        let tempData = query.data.result.filter(v => {
            if (v.group !== state.activeTab) {
                return false;
            }
            if (state.showOnlyUnPublish) {
                return !v.publish
            }
            return true
        });
        if (!(_.isEmpty(state.filter))) {

            const conditions = state.filter.filter(v => v.value)
                .map((v, i) => {
                    let oper = (i !== 0) ? ' && ' : "";
                    switch (v.key) {
                        case "key":
                            return `${oper}  (v?.${v.key}.toString().toLowerCase().indexOf("${v.value.toString().toLowerCase()}") !== -1) `
                        default:
                            return `${oper}  (v?.text?.${v.key} && (v?.text?.${v.key}.toString().toLowerCase().indexOf("${v.value.toString().toLowerCase()}") !== -1)) `
                    }
                });
            if (!_.isEmpty(conditions)) {
                let str = conditions.join(" ");
                tempData = tempData.filter(() => eval(str))
            }
        }
        return _.orderBy(tempData, ['key'], ['asc'])

    }, [state.activeTab, query.status, query.data, state.filter, state.showOnlyUnPublish])
    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.configuration.sub.translate);
    }, []);

    return <BackstageLayout>
        <ActionToolBar style={{display: "flex", justifyContent: "space-between"}}>
            <div>
                {publicRuntimeConfig.HAS_PUBLISH && <FormControlLabel
                    onChange={handleChangeShowOnlyUnPublish}
                    control={<Switch checked={state.showOnlyUnPublish}/>}
                    label={t('global.show_not_publish')}/>}
            </div>
            <ButtonGroup variant="contained">
                <CustomButton btnRole="edit" onClick={handleSync}>{t("configuration.sync")}</CustomButton>
                {publicRuntimeConfig.HAS_PUBLISH && perm.publish && query.status === "success" && query.data.result.some(v => !v.publish) &&
                    <CustomButton btnRole="publish"
                                  onClick={() => openPublishPopup(null)}>{t("global.publish")}</CustomButton>}
            </ButtonGroup>
        </ActionToolBar>
        {arrTab.length > 1 && <TabStyled className={"tabWrapper"}>
            <Tabs value={state.activeTab} onChange={changeTab}>
                {arrTab.map(v => <Tab key={v} value={v} label={t(`configuration.translate.${v}`)}/>)}
            </Tabs>
        </TabStyled>}

        <form onSubmit={handleSubmit}>
            {arrTab.map(tab => <Card key={tab} hidden={state.activeTab !== tab}>
                <CardHeader
                    avatar={<Icon>{BACKSTAGE_ROUTE.configuration.sub.setting.icon}</Icon>}
                    action={<Button onClick={handleSubmit} variant="contained" color="primary"
                                    disabled={_.isEmpty(state.dataChanged)}> {t("global.save")} </Button>}
                    title={<Typography variant="h3">{t(`configuration.translate.${tab}`)}</Typography>}
                />
                <CardContentStyled>
                    <div><Typography variant="h5">Key</Typography></div>
                    {i18nConfig.locales.map(v => <div key={v}><Typography
                        variant="h5"> {t(`language.${v}`)}</Typography>
                    </div>)}

                    <div><CustomField id={`filter_key`} name={`key`} onChange={handleFilter}/></div>
                    {i18nConfig.locales.map(v => <div key={v}>
                        <CustomField id={`filter_${v}`} name={v} onChange={handleFilter}/>
                    </div>)}


                    {data.map((v, i) => {
                        return <Fragment key={v.id}>

                            <div className={"title"}>
                                <Typography variant="h5">{v.key}</Typography>
                                <div className={"buttonGroup"}>
                                    <CustomIconButton
                                        btnRole="preview"
                                        onClick={() => changeRevisionPopup(true, String(v.id))}>
                                        <Icon>difference</Icon>
                                    </CustomIconButton>
                                    {publicRuntimeConfig.HAS_PUBLISH && perm.publish && !v.publish &&
                                        <CustomIconButton
                                            btnRole="publish"
                                            onClick={() => openPublishPopup(v.id)}>
                                            <Icon>publish</Icon>
                                        </CustomIconButton>}
                                </div>
                            </div>
                            {i18nConfig.locales.map(locale => {
                                const id = `${v.key}.${locale}`;
                                return <div key={locale}
                                            className={clsx(isChange(v, locale) && "changed", v.publish && "publish")}>
                                    <CustomField
                                        id={id} name={id} multiline={true}
                                        disabled={!perm.edit}
                                        defaultValue={state.dataChanged?.[v.key]?.text?.[locale] || v.text[locale] || ''}
                                        onBlur={(e) => handleBlur(e, v, locale)}
                                    />
                                </div>
                            })}
                            {i !== 0 && i % 5 === 0 && <div className="row">
                                <Button onClick={handleSubmit} variant="contained" color="primary"
                                        disabled={_.isEmpty(state.dataChanged)}> {t("global.save")} </Button>
                            </div>}
                        </Fragment>
                    })}
                </CardContentStyled>
            </Card>)}
        </form>
        <RevisionList
            revisionPopup={state.revisionPopup}
            revisionColumns={revisionColumns}
            model={DB_TABLE.TRANSLATE}
            refId={state.revisionPopup.id}
            setState={setState}/>
        <ConfirmPopup
            title={t('global.publish_alert')}
            open={state.publishPopup.open} handleClose={closePublishPopup} handleConfirm={handlePublish}>
            {t("global.publish_alert_description")}
            {state.publishPopup.id && <ul>
                <li> {query.data.result.find(v => v.id === state.publishPopup.id).key} </li>
            </ul>}

        </ConfirmPopup>
    </BackstageLayout>
}