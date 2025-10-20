import {styled} from "@mui/material";
import React, {DetailedHTMLProps} from "react";
import {CustomGridActionProp, CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import {useGetRevision} from "@@hooks/service/backstage/revisionLogService";
import moment from "moment";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import {RevisionLog} from "@@types/BaseCMSTypes";
import CustomDataGrid from "@@components/backend/common/CustomDataGrid";

const defaultColumns: CustomGridColumnProps[] = [
    {
        field: 'createdAt',
        headerName: 'static.type.revision',
        renderCell: rowData => moment(rowData.createdAt).format(DATE_FORMAT.SHORT_DATE_TIME)
    },
    {
        field: 'adminUser',
        headerName: 'admin_user.main'
    }
]

const Root = styled("div")(({theme}) => ({
    paddingTop: theme.spacing(2),
    "& .MuiPaper-root": {
        background: "transparent"
    },
    "& .selected": {
        background: "green !important"
    }
}));

type RevisionProp = {
    data: any,
    model: string,
    revisionData: RevisionLog,
    setRevisionData: (prevState) => void
} & DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>

export default function RevisionList({data, model, revisionData, setRevisionData, ...props}: RevisionProp) {
    const query = useGetRevision(model, data?.id);
    const defaultAction: CustomGridActionProp<RevisionLog>[] = [{
        position: ['row'],
        icon: 'difference',
        description: "global.show_diff",
        btnRole: "preview",
        hiddenRow: (rowData) => rowData.id === revisionData?.id,
        onRowClickButton: (event, rowData) => {
            setRevisionData(rowData);
        }
    }, {
        position: ['row'],
        icon: 'block',
        description: "global.remove_diff",
        btnRole: "delete",
        hiddenRow: (rowData) => revisionData?.id !== rowData.id,
        onRowClickButton: () => {
            setRevisionData(null);
        }
    },]

    return <Root {...props}>
        {query.status === "success" && <CustomDataGrid
            {...{
                rows: query.data.result,
                onReload: query.refetch,
                columns: defaultColumns,
                actions: defaultAction,
                checkboxSelection: false,
                title: "static.type.revision",
                className: "dataGrid",
                rowClassName: (row: any) => {
                    return row.id === revisionData?.id ? "selected" : "";
                },
                sortingOrder: [{
                    field: "createdAt",
                    direction: "desc",
                }]
            }}
        />}


    </Root>
}