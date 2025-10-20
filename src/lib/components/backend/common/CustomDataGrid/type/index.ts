import {ReactNode} from "react";
import {Moment} from "moment";
import {Property} from "csstype";
import {CustomIconButtonProps} from "@@components/backend/common/form/CustomIconButton";

export type CustomDataGridProp<T> = {

    actions?: CustomGridActionProp<T>[],
    actionExpandable?: boolean,
    columns: CustomGridColumnProps[];
    checkboxSelection?: boolean;
    className?: string;
    dataMode?: "client" | "server",
    disableColumnFilter?: boolean;
    disableColumnReorder?: boolean;
    disableColumnResize?: boolean;
    disableColumnSelector?: boolean;
    disableExportData?: boolean;
    disableMultipleColumnsSorting?: boolean;
    error?: string;
    filter?: CustomGridFilterProp[];
    hideToolbar?: boolean;
    loading?: boolean;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    onReOrderSave?: (reorderID: (string | number)[]) => void;
    onReload?: (query: any) => void;
    onExport?: (query: any) => void;
    page?: number;
    pageSize?: number;
    pagination?: boolean
    rows: T[],
    rowClassName?: (row: T) => string;
    rowCount?: number;
    rowFilterCount?: number;
    rowsPerPageOptions?: number[];
    sortingOrder?: CustomGridSortProps[];
    sortingOrderChanged?: boolean;
    sortable?: boolean
    selected?: (number | string)[],
    title?: string
};

export type CustomGridActionProp<T> = CustomIconButtonProps & {
    icon: string | string[],
    description: string,
    field?: string,
    position: ("row" | "head")[],
    renderAction?: (params) => ReactNode,
    hiddenRow?: (rowData: T) => boolean,
    hiddenHead?: (selected: (number | string)[]) => boolean,
    onRowClickButton?: (event: any, rowData: T) => void,
    onHeadClickButton?: (event: any, selected: (number | string)[]) => void
}

export type CustomGridFilterProp = {
    condition?: "and" | "or",
    field: string,
    value: string | boolean | Array<Moment | null>
}

export type CustomGridSortProps = {
    field: string,
    direction?: boolean | "desc" | "asc"
}

export type CustomGridColumnProps = {
    field: string;
    index?: number;
    align?: Property.JustifyContent;
    cellClassName?: string;
    description?: string;
    editable?: boolean;
    type?: string;
    filterable?: boolean;
    format?: (params) => ReactNode;
    headerAlign?: Property.JustifyContent;
    headerClassName?: string;
    headerName?: string;
    hide?: boolean;
    minWidth?: number;
    renderCell?: (params) => ReactNode;
    renderEditCell?: (params) => ReactNode;
    renderHeader?: (params) => ReactNode;
    resizable?: boolean;
    sortable?: boolean;
    width?: number;
    lookup?: { value: string | number; text: string }[]
}

export type CustomGridRemoteParamType = {
    columns: CustomGridColumnProps[];
    sortingOrder?: CustomGridSortProps[],
    filter?: CustomGridFilterProp[],
    pageSize?: number,
    page?: number
}
