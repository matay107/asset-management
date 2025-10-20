import useTranslation from "next-translate/useTranslation";
import React, { useEffect, useState } from "react";

import {
    useBulkSaveWebContent,
    useDeleteWebContent,
    useGetAllWebContent,
    usePublishWebContent,
    useSaveWebContent
} from "@@hooks/service/backstage/webContentService";

import WebContentForm from "@@components/backend/webcontent/WebContentForm";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import { Icon } from "@mui/material";
import { useRouter } from "next/router";
import _ from "lodash";
import { SidebarProp, WebContent } from "@@types/BaseCMSTypes";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import { WebContentSettingProp } from "@@types/RenderControlType";
import Trans from 'next-translate/Trans'

import { useBackStageContext } from "@@hooks/context/BackstageContext";
import getConfig from "next/config";
import {
    CustomDataGridProp,
    CustomGridActionProp,
    CustomGridColumnProps
} from "@@components/backend/common/CustomDataGrid/type";
import CustomDataGrid from "@@components/backend/common/CustomDataGrid";

const { publicRuntimeConfig } = getConfig()
export type WebContentPageProps = {
    listQuery?: any,
    typeId?: string
    formSection?: any,
    permText: string,
    route: Partial<SidebarProp>,
    dataGridOption?: Partial<CustomDataGridProp<WebContent>>,
    contentFormActiveTab?: "detail" | "seo" | "publish_option" | "gallery" | string
}

export type WebContentPageState = {
    publishPopup: { open: boolean, id: number[] },
    deletePopup?: { open: boolean, id: number[] },
    restorePopup?: { open: boolean, id: number[] },
    contentForm: { open: boolean, id: number },
    contentFormActiveTab: "detail" | "seo" | "publish_option" | "gallery" | string,
}

const defaultFormSection: WebContentSettingProp = {
    detail: {
        field: {
            title: {
                isLocale: true,
                fieldProp: {
                    label: <Trans i18nKey='backstage:static.field.title' />,
                    required: true,
                }
            },
        }
    },
    revision: {
        showOnlyHasParent: true,
    }
}

const WebContentPage = ({
    listQuery,
    typeId,
    formSection,
    permText,
    route,
    dataGridOption,
    contentFormActiveTab
}: WebContentPageProps) => {
    const [perm] = useBackstagePermission(permText)
    const { locale } = useRouter();
    const { t } = useTranslation("backstage");
    const { changeCurrentRoute, mainTitle } = useBackStageContext()
    const [state, setState] = useState<WebContentPageState>({
        publishPopup: { open: false, id: null },
        deletePopup: { open: false, id: null },
        restorePopup: { open: false, id: null },
        contentForm: { open: false, id: null },
        contentFormActiveTab: contentFormActiveTab || "detail",
    });
    const query = useGetAllWebContent(listQuery);
    const saveMutate = useSaveWebContent(state.contentForm.id)
    const bulkSaveMutate = useBulkSaveWebContent()
    const deleteMutate = useDeleteWebContent()
    const publishMutate = usePublishWebContent()
    const addNew = () => {
        setState(prevState => ({
            ...prevState,
            contentFormActiveTab: "detail",
            contentForm: { open: true, id: null }
        }))
    }
    const edit = (id) => {
        setState(prevState => ({
            ...prevState,
            contentFormActiveTab: contentFormActiveTab || "detail",
            contentForm: { open: true, id }
        }))
    }
    const toggleEnable = async (id, status) => {
        await handleEnable(id, status)
    }
    const openPublishPopup = async (id) => {
        setState(prevState => ({ ...prevState, publishPopup: { open: true, id } }))
    }
    const openDeletePopup = async (id) => {
        setState(prevState => ({ ...prevState, deletePopup: { open: true, id } }))
    }
    const openRestorePopup = async (id) => {
        setState(prevState => ({ ...prevState, restorePopup: { open: true, id } }))
    }
    const defaultColumns: CustomGridColumnProps[] = (() => {

        let tmpAction = [
            {
                field: 'title',
                headerName: 'static.field.title',
                renderCell: (rowData) => {
                    return rowData.locales?.[locale]?.title || ''
                }
            },
            {
                field: 'enable',
                type: "boolean",
                headerName: 'global.enable',
                format: (rowData) => {
                    return <Icon>{rowData.enable ? 'visibility' : 'visibility_off'}</Icon>
                }
            }
        ]

        if (publicRuntimeConfig.HAS_PUBLISH) {
            tmpAction = [...tmpAction, {
                field: 'publish',
                type: "boolean",
                headerName: 'global.publish',
                format: (rowData) => {
                    return <Icon>{rowData.publish ? 'check' : 'unpublished'}</Icon>
                }
            }]
        }
        return tmpAction;

    })();
    const defaultAction: CustomGridActionProp<WebContent>[] = (() => {
        let tmpAction = [
            {
                position: ['head'],
                icon: 'add',
                description: "global.add_new",
                btnRole: "edit",
                hiddenHead: () => !perm.edit,
                onHeadClickButton: addNew
            },
            {
                position: ['row'],
                icon: 'edit',
                description: "global.edit",
                btnRole: "edit",
                hiddenRow: () => !perm.edit,
                onRowClickButton: (event, rowData) => edit(rowData.id)
            },
            {
                position: ['head', 'row'],
                icon: 'visibility',
                description: "global.enable",
                btnRole: "enable",
                hiddenHead: (selected) => _.isEmpty(selected) || !perm.edit,
                hiddenRow: (rowData) => rowData.enable || !perm.edit,
                onRowClickButton: (event, rowData) => toggleEnable([rowData.id], true),
                onHeadClickButton: (event, selected) => toggleEnable(selected, true)
            }, {
                position: ['head', 'row'],
                icon: 'visibility_off',
                description: "global.disable",
                btnRole: "disable",
                hiddenHead: (selected) => _.isEmpty(selected) || !perm.edit,
                hiddenRow: (rowData) => !rowData.enable || !perm.edit,
                onRowClickButton: (event, rowData) => toggleEnable([rowData.id], false),
                onHeadClickButton: (event, selected) => toggleEnable(selected, false)
            },
            {
                position: ['head', 'row'],
                icon: 'delete',
                description: "global.delete",
                btnRole: "delete",
                hiddenHead: (selected) => _.isEmpty(selected) || !perm.delete,
                hiddenRow: (rowData) => rowData.markDelete || !perm.delete,
                onRowClickButton: (event, rowData) => openDeletePopup([rowData.id]),
                onHeadClickButton: (event, selected) => openDeletePopup(selected)
            }];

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

            },
            {
                position: ['head', 'row'],
                icon: 'restore',
                description: "global.restore",
                btnRole: "restore",
                hiddenHead: (selected) => _.isEmpty(selected) || !perm.delete,
                hiddenRow: (rowData) => !rowData.markDelete || !perm.delete,
                onRowClickButton: (event, rowData) => openRestorePopup([rowData.id]),
                onHeadClickButton: (event, selected) => openRestorePopup(selected)
            }]
        }

        return tmpAction as CustomGridActionProp<WebContent>[];

    })();

    const handleSave = (values) => {
        let { id, ...sendData } = values;
        sendData = { ...sendData, typeId }
        saveMutate.mutate(sendData, {
            onSuccess: async (data) => {
                await query.refetch();
                setState(prevState => ({
                    ...prevState,
                    contentForm: { open: true, id: data.result.id },
                }))
            }
        })

    }
    const handleEnable = (id: number[], status: boolean) => {
        bulkSaveMutate.mutate((id.map(v => ({ id: v, enable: status }))), {
            onSuccess: async () => {
                await query.refetch();
            }
        });
    }
    const handlePublish = async () => {
        setState(prevState => ({
            ...prevState,
            publishPopup: { ...prevState.publishPopup, open: false }
        }
        ))

        publishMutate.mutate(state.publishPopup.id, {
            onSuccess: async () => {
                setState(prevState => ({
                    ...prevState,
                    publishPopup: { open: false, id: null },
                }))
                await query.refetch();
            }
        })
    }
    const handleDelete = async () => {
        setState(prevState => ({ ...prevState, deletePopup: { ...prevState.deletePopup, open: false } }))
        deleteMutate.mutate(state.deletePopup.id, {
            onSuccess: async () => {
                await query.refetch();
                setState(prevState => ({
                    ...prevState,
                    deletePopup: { open: false, id: null },
                }))
            }
        })
    }
    const handleRestore = async () => {
        setState(prevState => ({
            ...prevState,
            restorePopup: { ...prevState.restorePopup, open: false }
        }))
        const sendData = state.restorePopup.id.map(v => ({ id: v, markDelete: false }));
        bulkSaveMutate.mutate(sendData, {
            onSuccess: async () => {
                setState(prevState => ({
                    ...prevState,
                    restorePopup: { open: false, id: null },
                }))
                await query.refetch();
            }
        })
    }

    const handleClosePublishPopup = () => {
        setState(prevState => ({ ...prevState, publishPopup: { open: false, id: null } }))
    }

    const handleCloseDeletePopup = () => {
        setState(prevState => ({ ...prevState, deletePopup: { open: false, id: null } }))
    }

    const handleCloseRestorePopup = () => {
        setState(prevState => ({ ...prevState, restorePopup: { open: false, id: null } }))
    }

    const showPopupList = (id) => {
        const checkId: number[] = typeof id === "number" ? [id] : id;
        return <ul>{query.data.result.filter(v => checkId.includes(v?.id)).map(v => <li key={v?.id}>{

            v?.locales?.[locale]?.title || `ไม่มีชื่อ (ID: ${v?.id})`
        }</li>)}</ul>
    }

    const handleReorder = (reorderID) => {
        bulkSaveMutate.mutate(reorderID.map((v, i) => ({ id: v, sOrder: i })), {
            onSuccess: async () => {
                await query.refetch();
            }
        });
    }

    useEffect(() => {

        changeCurrentRoute(route);
    }, []);

    return (<div>
        <CustomDataGrid
            {...{
                rows: query?.data?.result || [],
                onReload: query.refetch,
                columns: defaultColumns,
                actions: defaultAction,
                sortable: true,
                title: mainTitle,
                onReOrderSave: handleReorder,
                sortingOrder: [{
                    field: "createdAt",
                    direction: "desc",
                }],
                ...dataGridOption
            }}
        />
        <WebContentForm
            state={state}
            query={query}
            setState={setState}
            onSave={handleSave}
            formSection={formSection || defaultFormSection}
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
            title={t('global.delete_alert')}
            open={state.deletePopup.open}
            handleClose={handleCloseDeletePopup}
            handleConfirm={handleDelete}>
            {t("global.delete_alert_description")}
            {!_.isEmpty(state.deletePopup.id) && showPopupList(state.deletePopup.id)}
        </ConfirmPopup>
        <ConfirmPopup
            title={t('global.restore_alert')}
            open={state.restorePopup.open}
            handleClose={handleCloseRestorePopup}
            handleConfirm={handleRestore}>
            {t("global.restore_alert_description")}
            {!_.isEmpty(state.restorePopup.id) && showPopupList(state.restorePopup.id)}
        </ConfirmPopup>
    </div>);
};

WebContentPage.displayName = "WebContentPage";

export default WebContentPage;