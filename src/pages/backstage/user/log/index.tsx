import {useEffect, useState} from "react";
import {BACKSTAGE_ROUTE, DATE_FORMAT} from "@@enum/ProjectEnum";
import moment from "moment";
import {Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import _ from "lodash";

import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import {useExportLog, useGetAllAdminLog} from "@@hooks/service/backstage/adminLogService";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import {AdminLog} from "@@types/BaseCMSTypes";
import CustomDataGrid from "@@components/backend/common/CustomDataGrid";
import {CustomGridActionProp, CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";

const columns: CustomGridColumnProps[] = [
    {
        field: 'createdAt',
        headerName: 'global.action_date',
        type: "datetime",
        format: (row) => moment(row.updatedAt).format(DATE_FORMAT.SHORT_DATE_TIME)
    },
    {field: 'user', headerName: 'profile.name'},
    {field: 'ip', headerName: 'global.ip'},
    {field: 'action', headerName: 'global.action'},
    {field: 'description', headerName: 'global.description',},
];

type UserLogPageState = {
    rows: AdminLog[],
    rowCount: number,
    rowFilterCount: number,
    detailPopup: {
        open: boolean,
        detail: any,
    }
};

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    useBackstagePermission("user.log")
    const {t} = useTranslation("backstage");
    const [param, setParam] = useState(null)
    const {status, data} = useGetAllAdminLog(param);
    const exportMutate = useExportLog();
    const [state, setState] = useState<UserLogPageState>({
        rows: [],
        rowCount: 0,
        rowFilterCount: 0,
        detailPopup: {open: false, detail: null}
    });


    const handleReload = async (query) => {
        setParam(query);
    }

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.user.sub.log);

    }, []);

    useEffect(() => {
        if (status === "success") {
            setState(prevState => ({
                ...prevState,
                rows: data.result.rows,
                rowCount: data.result.rowCount,
                rowFilterCount: data.result.rowFilterCount,
            }))
        }
    }, [status, data]);

    const action: CustomGridActionProp<AdminLog>[] = [
        {
            position: ['row'],
            icon: 'search',
            description: "global.show",
            btnRole: "preview",
            hiddenRow: (rowData) => {
                return rowData.data === null || rowData.data === "" || _.isEmpty(rowData.data)
            },
            onRowClickButton: (event, rowData) => {
                setState(prevState => ({
                    ...prevState,
                    detailPopup: {
                        open: true,
                        detail: <pre>{JSON.stringify(rowData.data, null, '  ')}</pre>
                    }
                }))
            },
        }
    ]

    const handleClose = () => {
        setState(prevState => ({
            ...prevState,
            detailPopup: {
                open: false,
                detail: null
            }
        }))
    }

    return <BackstageLayout>
        <CustomDataGrid
            onReload={handleReload}
            rowCount={state.rowCount}
            rowFilterCount={state.rowFilterCount}
            dataMode="server"
            rows={state.rows}
            columns={columns}
            actions={action}
            title={"admin_user.log.log_table_header"}
            checkboxSelection={false}
            onExport={(query) => exportMutate.mutate(query)}
            sortingOrder={[{
                field: "createdAt",
                direction: "desc",
            }]}
        />
        <Dialog
            open={state.detailPopup.open}
            keepMounted
            onClose={handleClose}>
            <DialogTitle>{t("global.description")}</DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-slide-description" component="div">
                    <pre>{state.detailPopup.detail}</pre>
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary">
                    {t("global.close")}
                </Button>
            </DialogActions>
        </Dialog>
    </BackstageLayout>
}