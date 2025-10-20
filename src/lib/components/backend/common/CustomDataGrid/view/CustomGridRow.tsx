import {Checkbox, Icon} from "@mui/material"
import CustomGridCell from "@@components/backend/common/CustomDataGrid/view/CustomGridCell";
import clsx from "clsx";
import CustomGridAction from "@@components/backend/common/CustomDataGrid/view/CustomGridAction";
import {default as React, useContext, useRef} from "react";
import {DropTargetMonitor, useDrag, useDrop} from "react-dnd";
import {XYCoord} from "dnd-core";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()

interface DragItem {
    index: number
    id: string
    type: string
}

type Props<T> = {
    id: string | number,
    row: T,
    index: number,
    moveRow: (dragIndex: number, hoverIndex: number) => void,
}
export default function CustomGridRow({id, row, index, moveRow}: Props<any>) {

    const ref = useRef<HTMLDivElement>(null)
    const dropRef = useRef<HTMLDivElement>(null)
    const {state, setState} = useContext(DataGridContext);
    const [{handlerId}, drop] = useDrop({
        accept: "row",
        collect: (monitor) => ({handlerId: monitor.getHandlerId()}),
        hover(item: DragItem, monitor: DropTargetMonitor) {
            if (!dropRef.current) {
                return
            }
            const dragIndex = item.index
            const hoverIndex = index
            if (dragIndex === hoverIndex) {
                return
            }

            const hoverBoundingRect = dropRef.current?.getBoundingClientRect()
            const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
            const clientOffset = monitor.getClientOffset()
            const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top
            if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
                return
            }

            if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
                return
            }

            moveRow(dragIndex, hoverIndex)
            item.index = hoverIndex
        }
    })
    const [{opacity}, drag, preview] = useDrag({
        type: "row",
        item: () => {
            return {id, index}
        },
        collect: (monitor: any) => ({
            opacity: monitor.isDragging() ? 0.4 : 1,
        }),
    })
    drag(ref)
    drop(preview(dropRef))

    const handleSelected = () => {
        setState(prevState => ({
            ...prevState,
            selected: prevState.selected.includes(row.id)
                ? [...prevState.selected.filter(i => i !== row.id)]
                : [...prevState.selected, row.id]

        }))
    }

    return <div ref={dropRef}
                className={clsx("row",
                    publicRuntimeConfig.HAS_PUBLISH && row?.markDelete && "markDelete",
                    publicRuntimeConfig.HAS_PUBLISH && row?.publish && "publish",
                    state.rowClassName && state.rowClassName(row))}
                style={{opacity}}
                data-handler-id={handlerId}>

        {(state.checkboxSelection || state.sortable) && <div className={"checkboxWrapper"}>
            {state.sortable &&
                <Icon className="link" ref={ref} style={{cursor: "move", zIndex: 10}}>drag_indicator</Icon>}
            {state.checkboxSelection &&
                <Checkbox
                    checked={state.selected.includes(row.id)}
                    onChange={handleSelected}
                    className="checkbox"
                    inputProps={{'aria-label': 'primary checkbox'}}
                />}
        </div>}

        {state.columns.filter(column => !column.hide).map((column) =>
            <CustomGridCell row={row} column={column} key={column.field}/>)}

        <div className={clsx("action", state.actionExpandable && "expandable")}>
            {state?.actions && state.actions.filter(v => {
                return (v?.position || "row").includes("row")
            }).map((v, i) => <CustomGridAction key={i} {...v} rowData={row}/>)}
        </div>
    </div>
}