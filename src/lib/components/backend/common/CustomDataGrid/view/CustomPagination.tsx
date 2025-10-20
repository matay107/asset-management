import {styled, TablePagination, Typography} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import {useContext} from "react";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";

const Root = styled("div")(({theme}) => ({
    "&": {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: `0 ${theme.spacing(2)}`
    },
}));

export default function CustomPagination() {
    const {state, setState, data} = useContext(DataGridContext);
    const {t} = useTranslation("backstage");

    const genLabel = (): { value: number; label: string }[] => state.rowsPerPageOptions.map(v => ({
        value: Number(v),
        label: (v === -1 ? t("component.data_grid.all") : v.toString())
    }))

    const handlePageChange = (event, newPage) => {
        setState(prevState => ({...prevState, page: newPage}))
        if (state.onPageChange) {
            state.onPageChange(newPage)
        }
    }

    const handleRowsPerPageChange = (event) => {
        setState(prevState => ({
            ...prevState,
            page: 0,
            pageSize: parseInt(event.target.value, 10)
        }))

        if (state.onPageSizeChange) {
            state.onPageSizeChange(parseInt(event.target.value, 10))
        }
    }

    const genFilterFrom = () => {
        if (state.dataMode === 'server') {
            if (state.rowCount && state.rowFilterCount && state.rowCount !== state.rowFilterCount) {
                return <Typography
                    color="secondary"> {t("component.data_grid.filter_from", {totalCount: state.rowCount})} </Typography>
            }
        } else {
            if (state.rows && state.rows.length !== data.count) {
                return <Typography
                    color="secondary"> {t("component.data_grid.filter_from", {totalCount: state.rows.length})} </Typography>
            }
        }
        return null;
    }

    return state.pagination ? <Root>
        <div>{genFilterFrom()}</div>
        <TablePagination
            count={state.rowFilterCount || data.count}
            page={state.page}
            onPageChange={handlePageChange}
            rowsPerPage={state.pageSize}
            rowsPerPageOptions={genLabel()}
            component="div"
            onRowsPerPageChange={handleRowsPerPageChange}
        />
    </Root> : null

}