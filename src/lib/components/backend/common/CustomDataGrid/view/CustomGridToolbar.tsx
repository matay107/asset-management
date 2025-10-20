import {default as React, useContext} from "react";
import {Icon, styled, Tooltip} from "@mui/material"

import PopOverColumnSelector from "@@components/backend/common/CustomDataGrid/view/PopOverColumnSelector";
import PopOverColumnFilter from "@@components/backend/common/CustomDataGrid/view/PopOverColumnFilter";
import PopOverColumnSorter from "@@components/backend/common/CustomDataGrid/view/PopOverColumnSorter";
import useTranslation from "next-translate/useTranslation";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";
import {ExportToCsv} from "export-to-csv";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import dataGridHelper from "@@components/backend/common/CustomDataGrid/helper/dataGridHelper";


const Root = styled("div")(({theme}) => ({
    display: "flex",
    justifyContent: "flex-end",
    "& .buttonGroup": {
        display: "flex",
        columnGap: theme.spacing(2),
        paddingRight: theme.spacing(1),
    }
}));

export default function CustomGridToolbar() {
    const {t} = useTranslation("backstage");
    const {state, data} = useContext(DataGridContext);
    const handleExport = () => {

        if (state.onExport) {
            let query = dataGridHelper.gridQueryToDbQuery({
                columns: state.columns,
                sortingOrder: state.sortingOrder,
                filter: state.filter,
                pageSize: -1
            });
            state.onExport(query)
        } else {
            const options = {
                showLabels: true,
                useKeysAsHeaders: true,
            };
            const csvExporter = new ExportToCsv(options);
            const result = dataGridHelper.filterData(state.rows, state.columns, state.filter);
            if (result) {
                csvExporter.generateCsv(result)
            }
        }
    }

    const handleReload = () => {
        state.onReload({
            sortingOrder: state.sortingOrder,
            filter: state.filter, pageSize: state.pageSize, page: state.page
        })
    }

    const handleClick = async (e, onHeadClickButton) => {
        if (onHeadClickButton) {
            await onHeadClickButton(e, state.selected);
        }
    }

    return (<Root>

        {state?.actions && state.actions
            .filter(v => (v?.position || ["row"]).includes("head"))
            .map(({hiddenRow, icon, description, hiddenHead, onRowClickButton, onHeadClickButton, ...v}, i) => {
                if (hiddenHead && hiddenHead(state.selected)) {
                    return null;
                }
                return <CustomIconButton key={i} color="inherit" {...v}
                                         onClick={(e) => handleClick(e, onHeadClickButton)}>
                    <Tooltip title={t(description)}>
                        <Icon>{icon}</Icon>
                    </Tooltip>
                </CustomIconButton>
            })
        }

        {state.onReload && <CustomIconButton onClick={handleReload}>
            <Tooltip title={t("component.data_grid.reload")}>
                <Icon>refresh</Icon>
            </Tooltip>
        </CustomIconButton>}
        {!state.disableColumnSelector &&
            <PopOverColumnSelector/>}
        {!state.disableColumnFilter && <PopOverColumnFilter/>}
        {!state.sortable && !state.disableMultipleColumnsSorting &&
            <PopOverColumnSorter/>}
        {!state.disableExportData && data.count > 0 &&
            <CustomIconButton onClick={handleExport}>
                <Tooltip title={t("component.data_grid.download")}>
                    <Icon>file_download</Icon>
                </Tooltip>
            </CustomIconButton>}
    </Root>);
}


