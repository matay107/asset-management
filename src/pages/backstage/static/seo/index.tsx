import React, {Fragment, useEffect, useRef, useState} from "react";
import {Icon, styled} from "@mui/material"
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import useTranslation from "next-translate/useTranslation";
import getConfig from "next/config";
import {
    useBulkSaveWebContent,
    useGetAllPages,
    usePublishWebContent,
    useSaveWebContent
} from "@@hooks/service/backstage/webContentService";

import {linkHelper} from "@@helper/client/linkHelper";
import {WebContentPageState} from "@@components/backend/webcontent/WebContentPage";
import _ from "lodash";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import {ExportToCsv} from "export-to-csv";
import * as Papa from 'papaparse';
import SEODashboard from "@@components/backend/seo/SEODashboard";
import clsx from "clsx";
import {WebContent} from "@@types/BaseCMSTypes";
import WebContentForm from "@@components/backend/webcontent/WebContentForm";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import {CustomGridActionProp, CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import CustomDataGrid from "@@components/backend/common/CustomDataGrid";

const {publicRuntimeConfig} = getConfig()
const arrExportColumn = ["id", "friendlyUrl", "pageTitle", "pageKeyword", "pageDescription", "ogTitle", "ogDescription", "ogImage"];
const arrExportColumnNoLocale = ["id", "friendlyUrl", "ogImage"];

const Root = styled('div')(({}) => ({
    "& .showImage": {
        position: "absolute",
        inset: 0,
        backgroundSize: "cover",
        backgroundPosition: "center",

        "&:before": {
            content: "''",
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,.8)"
        },
        "& span": {}

    },
    "& .text": {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        zIndex: 5
    }

}));

export default function Page() {
    const {changeCurrentRoute, mainTitle} = useBackStageContext()
    const inputFile = useRef(null)
    const [perm] = useBackstagePermission("static.content")
    const {t} = useTranslation("backstage");
    const query = useGetAllPages();
    const publishMutate = usePublishWebContent()
    const bulkSaveMutate = useBulkSaveWebContent()
    const [importState, setImportState] = useState({
        open: false,
        data: []
    })
    const [state, setState] = useState<WebContentPageState & { problemRecord: Number[] | null }>({
        problemRecord: null,
        publishPopup: {open: false, id: null},
        deletePopup: {open: false, id: null},
        restorePopup: {open: false, id: null},
        contentForm: {open: false, id: null},
        contentFormActiveTab: "seo",
    })
    const saveMutate = useSaveWebContent(state.contentForm.id)
    const columns: CustomGridColumnProps[] = (() => {
        let temp: CustomGridColumnProps[] = [
            {
                field: 'friendlyUrl',
                headerName: 'global.friendly_url',
                renderCell: (rowData) => {
                    return linkHelper.findUrl(rowData, false)
                }
            },
            {
                field: 'pageTitle',
                headerName: 'global.page_title',
                align: "left",
                sortable: false,
                renderCell: (rowData: WebContent) => {
                    return <>{Object.entries(rowData.locales).map(([k, v]) => <Fragment
                        key={k}>{k} : {v.pageTitle}<br/>
                    </Fragment>)}</>
                }
            },
            {
                field: 'pageKeyword',
                headerName: 'global.page_keyword',
                align: "left",
                sortable: false,
                renderCell: (rowData: WebContent) => {
                    return <>{Object.entries(rowData.locales).map(([k, v]) => <Fragment
                        key={k}>{k} : {v.pageKeyword} <br/>
                    </Fragment>)}</>
                }
            },
            {
                field: 'pageDescription',
                headerName: 'global.page_desc',
                align: "left",
                sortable: false,
                renderCell: (rowData: WebContent) => {
                    return <>{Object.entries(rowData.locales).map(([k, v]) => <Fragment
                        key={k}>{k} : {v.pageDescription} <br/>
                    </Fragment>)}</>
                }
            },
            {
                field: 'ogTitle',
                headerName: 'global.og_title',
                align: "left",
                sortable: false,
                renderCell: (rowData: WebContent) => {

                    return <>
                        {rowData.ogImage && <div className={clsx(rowData.ogImage && "showImage")} style={{
                            color: "#fff",
                            backgroundImage: `url('${rowData.ogImage}')`
                        }}/>}
                        <span className={"text"}>{Object.entries(rowData.locales).map(([k, v]) => <Fragment
                            key={k}>{k} : {v.ogTitle} <br/>
                        </Fragment>)}</span></>
                }
            },
            {
                field: 'ogDescription',
                headerName: 'global.og_desc',
                align: "left",
                sortable: false,
                renderCell: (rowData: WebContent) => {
                    return <>{Object.entries(rowData.locales).map(([k, v]) => <Fragment
                        key={k}>{k} : {v.ogDescription} <br/>
                    </Fragment>)}</>
                }
            },
        ]

        if (publicRuntimeConfig.HAS_PUBLISH) {
            temp = [...temp, {
                field: 'publish',
                type: "boolean",
                headerName: 'global.publish',
                format: (rowData) => {
                    return <Icon>{rowData.publish ? 'check' : 'unpublished'}</Icon>
                }
            }]
        }

        return temp;

    })();
    const action: CustomGridActionProp<WebContent>[] = (() => {

        let tmpAction: CustomGridActionProp<WebContent>[] = [];

        if (publicRuntimeConfig.HAS_PUBLISH) {
            tmpAction = [...tmpAction,
                {
                    position: ['head', 'row'],
                    icon: 'publish',
                    description: "global.publish",
                    btnRole: "publish",
                    hiddenRow: (rowData) => rowData.publish || !perm.publish,
                    hiddenHead: (selected) => _.isEmpty(selected) || !perm.publish,
                    onRowClickButton: (event, rowData) => openPublishPopup([rowData.id]),
                    onHeadClickButton: (event, selected) => openPublishPopup(selected)
                }]
        }

        tmpAction = [...tmpAction,
            {
                position: ['head'],
                icon: 'track_changes',
                description: "global.show_all",
                onHeadClickButton: () => setState(prevState => ({...prevState, problemRecord: null}))
            },
            {
                position: ['head'],
                icon: 'file_download',
                description: "global.export",
                onHeadClickButton: () => handleExport()
            },
            {
                position: ['head'],
                icon: 'file_upload',
                description: "global.import",
                onHeadClickButton: () => onOpenUploadFile()
            },
            {
                position: ['row'],
                icon: 'edit',
                description: "global.edit",
                btnRole: "edit",
                onRowClickButton: (event, rowData) => {
                    setState(prevState => ({
                        ...prevState,
                        contentForm: {open: true, id: rowData.id}
                    }))
                }
            }
        ]


        return tmpAction;
    })()

    const handleExport = () => {
        const result = query.data.result.map(v => {
            let temp: any = {}
            arrExportColumn.map(v1 => {
                switch (v1) {
                    case "friendlyUrl":
                        temp = {...temp, friendlyUrl: linkHelper.findUrl(v),}
                        break;
                    case "ogImage":
                        temp = {...temp, [v1]: (v[v1] ? publicRuntimeConfig.WEBSITE_URL + v[v1] : '')}
                        break;
                    case "id":
                        temp = {...temp, [v1]: v[v1]}
                        break;
                    default:
                        Object.entries(v.locales).map(([k, v2]) => {
                            temp = {...temp, [v1 + "_" + k]: v2[v1] || ''}
                        })
                        break;
                }
            })
            return temp;
        });
        const headers = (() => {
            let temp = ["id", "friendlyUrl"]
            arrExportColumn.filter(v => !arrExportColumnNoLocale.includes(v)).map(v => {
                Object.keys(query.data.result[0].locales).map(k => {
                    temp.push(`${v}_${k}`)
                })
            });
            temp.push("ogImage")
            return temp;

        })()

        const csvExporter = new ExportToCsv({
            showLabels: true,
            headers,
            filename: "SEO_Template"
        })
        csvExporter.generateCsv(result)


    };
    const handleImport = async () => {

        let changed = []
        let localeColumn = arrExportColumn.filter(x => !arrExportColumnNoLocale.includes(x));

        importState.data.map(v => {
            const original = query.data.result.find(obj => obj.id === Number(v.id));

            const arrUrl = v.friendlyUrl.split('/');

            const locales = Object.entries(original.locales).reduce((obj, [k1, v1]) => {
                let temp: any = v1
                localeColumn.map(col => {
                    temp = {...temp, [col]: v[col + "_" + k1]}
                })

                return {...obj, [k1]: temp};
            }, {});


            changed.push({
                id: Number(v.id),
                ogImage: v.ogImage.replace(publicRuntimeConfig.WEBSITE_URL, ''),
                friendlyUrl: arrUrl[arrUrl.length - 1],
                publish: 0,
                locales
            })
        });

        bulkSaveMutate.mutate(changed, {
            onSuccess: async () => {
                setImportState({open: false, data: []});
                await query.refetch();
            }
        });
    };

    const handleCloseImportPopup = () => {
        setImportState(prevState => ({...prevState, open: false, data: []}))

    }
    const onOpenUploadFile = () => {
        inputFile.current.value = "";
        inputFile.current.click();
    };
    const onReaderLoad = (event) => {

        const temp = Papa.parse(event.target.result, {
            header: true,
        });

        setImportState({
            open: true,
            data: temp.data.filter(v => v.id !== '')
        })
    }
    const onFileUploadChange = (e) => {
        const reader = new FileReader();
        reader.onload = onReaderLoad;

        if (e.target.files[0]) {
            reader.readAsText(e.target.files[0]);
        }

    }
    const showPopupList = (id) => {
        const checkId: number[] = typeof id === "number" ? [id] : id;
        return <ul>{query.data.result.filter(v => checkId.includes(v.id)).map(v => <li
            key={v.id}>{linkHelper.findUrl(v, false)}</li>)}</ul>
    }
    const openPublishPopup = async (id) => {
        setState(prevState => ({...prevState, publishPopup: {open: true, id}}))
    }
    const handlePublish = async () => {
        setState(prevState => ({
                ...prevState,
                publishPopup: {...prevState.publishPopup, open: false}
            }
        ))

        publishMutate.mutate(state.publishPopup.id, {
            onSuccess: async () => {
                setState(prevState => ({
                    ...prevState,
                    publishPopup: {open: false, id: null},
                }))
                await query.refetch();
            }
        })
    }
    const handleClosePublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: false, id: null}}))
    }
    const handleSave = (values) => {
        let {id, ...sendData} = values;
        sendData = {...sendData}
        saveMutate.mutate(sendData, {
            onSuccess: async (data) => {
                await query.refetch();
                setState(prevState => ({
                    ...prevState,
                    contentForm: {open: true, id: data.result.id},
                }))
            }
        })

    }
    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.static.sub.seo);
    }, []);

    return <BackstageLayout>
        <SEODashboard data={query?.data?.result || []} setState={setState}/>
        <Root>
            <CustomDataGrid
                {...{
                    rows: query?.data?.result ? query.data.result.filter(v => state.problemRecord === null ? true : state.problemRecord.includes(v.id)) : [],
                    onReload: query.refetch,
                    columns: columns,
                    actions: action,
                    title: mainTitle,
                    sortable: false,
                    disableExportData: true,
                    checkboxSelection: publicRuntimeConfig.HAS_PUBLISH,
                }}
            />
            <WebContentForm
                state={state}
                query={query}
                setState={setState}
                onSave={handleSave}
                formSection={{
                    seo: true,
                    revision: {showOnlyHasParent: true,},
                }}

                perm={perm}
            />


            <ConfirmPopup
                title={t('global.publish_alert')}
                open={state.publishPopup.open}
                handleClose={handleClosePublishPopup}
                handleConfirm={handlePublish}>
                {t("global.publish_alert_description")}
                {!_.isEmpty(state.publishPopup.id) && showPopupList(state.publishPopup.id)}
            </ConfirmPopup>
            <ConfirmPopup
                title={t('global.import')}
                open={importState.open}
                handleClose={handleCloseImportPopup}
                handleConfirm={handleImport}>
                {importState.open && <CustomDataGrid
                    rows={importState.data}
                    columns={Object.keys(importState?.data[0]).map(v => ({
                        field: v,
                    }))}
                    actions={[]}
                    checkboxSelection={false}
                    title={"static.type.seo"}
                    disableExportData={true}
                    sortingOrder={[{
                        field: "friendlyUrl",
                        direction: "desc",
                    }]}
                />}
                <input type="file" id="file" ref={inputFile} style={{display: 'none'}} onChange={onFileUploadChange}/>
            </ConfirmPopup>
        </Root>
    </BackstageLayout>
}
