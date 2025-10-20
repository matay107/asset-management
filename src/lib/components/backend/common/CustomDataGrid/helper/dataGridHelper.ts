import _ from "lodash";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import {
    CustomDataGridProp,
    CustomGridColumnProps,
    CustomGridRemoteParamType
} from "@@components/backend/common/CustomDataGrid/type";
import moment from "moment";


const defaultDataGridState: CustomDataGridProp<any> = {
    actions: [],
    actionExpandable: true,
    columns: [],
    rows: [],
    checkboxSelection: true,
    className: "",
    disableColumnFilter: false,
    disableColumnReorder: false,
    disableColumnResize: false,
    disableColumnSelector: false,
    disableExportData: false,
    disableMultipleColumnsSorting: false,
    error: "",
    filter: [],
    hideToolbar: false,
    loading: false,
    onPageChange: undefined,
    onPageSizeChange: undefined,
    onReOrderSave: undefined,
    page: 0,
    pageSize: 10,
    pagination: true,
    rowCount: undefined,
    rowsPerPageOptions: [10, 25, 50, 100, -1],
    sortingOrder: undefined,
    sortingOrderChanged: false,
    sortable: false,
    selected: [],
    title: ""
};
const defaultColumnOption: CustomGridColumnProps = {
    align: "center",
    cellClassName: undefined,
    description: "",
    editable: true,
    field: undefined,
    type: "text",
    filterable: true,
    headerAlign: "center",
    headerClassName: undefined,
    headerName: undefined,
    hide: false,
    minWidth: 20,
    renderCell: undefined,
    renderEditCell: undefined,
    renderHeader: undefined,
    resizable: true,
    sortable: true,
    width: undefined,
}


const initData = (payload) => {
    const renderCell = payload.columns.filter(v => v.renderCell).map(v => {
        return {field: v.field, renderCell: v.renderCell}
    }, {})

    if (!(_.isEmpty(renderCell))) {
        return payload.rows
            .map(v => ({
                    ...v,
                    ...(renderCell.reduce((obj, r) => ({...obj, [r.field]: r.renderCell(v)}), {}))
                })
            )
    }

    return payload.rows
}

const initSortingOrder = (payload) => {

    if (payload.sortable) {
        return [];
    }
    return payload.sortingOrder || [{
        field: payload.columns[0].field,
        direction: 'asc'
    }]
}


const initColumn = (payload) => {
    return payload.columns.map(v => ({...defaultColumnOption, ...v}))
}

const initGrid = (props) => {
    return {
        ...defaultDataGridState,
        ...props,
        columns: initColumn(props),// action.payload.columns.map(v => ({...defaultColumnOption, ...v})),
        rows: initData(props),
        sortingOrder: initSortingOrder(props)
    }
}


const genDbFilterByType = (objColumn, v) => {
    switch (objColumn[v.field]?.type) {
        case "date": {
            if (!v.value[0] && !v.value[1]) return {}
            let obj = {};
            if (v.value[0]) {
                obj = {...obj, gte: moment(v.value[0]).set('hour', 0).set('minute', 0).set('second', 0).toDate()}
            }
            if (v.value[1]) {
                obj = {...obj, lte: moment(v.value[1]).set('hour', 23).set('minute', 59).set('second', 59).toDate()}
            }
            return {[v.field]: obj};
        }
        case "datetime": {
            if (!v.value[0] && !v.value[1]) return {}
            let obj = {};
            if (v.value[0]) {
                obj = {...obj, gte: v.value[0]}
            }
            if (v.value[1]) {
                obj = {...obj, lte: v.value[1]}
            }
            return {[v.field]: obj};
        }
        case "boolean":
            return {[v.field]: v.value}
        default:
            return {[v.field]: {contains: v.value}}
    }
}

const gridQueryToDbQuery = ({columns, sortingOrder, filter, pageSize, page}: CustomGridRemoteParamType) => {
    const objColumn = columns.reduce((obj, v) => ({...obj, [v.field]: v}), {});
    let query: {
        where?: any,
        orderBy?: { [name: string]: boolean | 'asc' | 'desc' } [],
        skip?: number,
        take?: number
    } = {}

    if (pageSize != -1) {
        query = {
            ...query,
            skip: page * pageSize,
            take: Number(pageSize)
        }
    }
    if (filter) {
        const where = filter.filter(v => {
            if (Array.isArray(v.value)) {
                if (v.value.some(v1 => v1 !== null)) {
                    return true;
                }
            } else if (!_.isEmpty(v.value)) {
                return true;
            }
            return false
        }).reduce((obj, v) => {
            if (v.condition === 'and') {
                return {...obj, ...genDbFilterByType(objColumn, v)}
            } else if (v.condition === 'or') {
                // @ts-ignore
                if (obj.OR) {
                    // @ts-ignore
                    return {...obj, OR: [...obj.OR, genDbFilterByType(objColumn, v)]}
                } else {
                    return {...obj, OR: [genDbFilterByType(objColumn, v)]}
                }
            }
            return {...obj}

        }, {})


        query = {...query, where}
    }

    if (sortingOrder) {
        query = {
            ...query,
            orderBy: sortingOrder.filter(v => v.field !== "").map(v => ({[v.field]: v.direction}))
        }
    }
    return query
}

const filterData = (data, columns, filter) => {
    let filterRenderCell = {};
    const objColumn = columns.reduce((obj, v) => ({...obj, [v.field]: v}), {});
    const conditions = filter.filter(v => !(_.isEmpty(v.field)) && v.value !== "").map((v, i) => {
        let oper = (i !== 0) ? v.condition === "and" ? ' && ' : ' || ' : "";

        if (objColumn[v.field]?.renderCell && !objColumn[v.field]?.lookup) {
            filterRenderCell = {...filterRenderCell, [v.field]: objColumn[v.field]?.renderCell}
            return `${oper}  ({{${v.field}}.toLowerCase().indexOf("${v.value.toString().toLowerCase()}") !== -1) `
        }

        switch (objColumn[v.field]?.type) {
            case "date":
            case "datetime":
                let arrDate = [];

                if (v.value[0]) {
                    arrDate.push(` new Date("${v.value[0].format(DATE_FORMAT.SHORT_LOG_DATE)} 00:00:00") <= new Date(v.${v.field})`)
                }

                if (v.value[1]) {
                    arrDate.push(` new Date("${v.value[1].format(DATE_FORMAT.SHORT_LOG_DATE)} 23:59:59") >= new Date(v.${v.field})`)
                }

                if (_.isEmpty(arrDate)) {
                    return;
                }
                return `${oper}  (${arrDate.join(" && ")}) `
            case "boolean":
                return `${oper}  (v.${v.field} === ${v.value ? 1 : 0}) `
            default:
                return `${oper}  (v.${v.field}.toString().toLowerCase().indexOf("${v.value.toString().toLowerCase()}") !== -1) `
        }
    });

    if (_.isEmpty(conditions)) {
        return data;
    }
    let conditionTemplate = conditions.join(" ");

    return data.filter(v => {
        let str = conditionTemplate
        if (!_.isEmpty(filterRenderCell)) {
            Object.keys(filterRenderCell).map(k => str = str.replaceAll(`{{${k}}`, `"${filterRenderCell[k](v)}"`))
        }
        return eval(str)
    })
}

const dataGridHelper = {
    defaultDataGridState,
    filterData,
    initGrid,
    gridQueryToDbQuery
}

export default dataGridHelper;