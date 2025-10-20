import {default as React, useContext, useRef} from 'react'
import {DropTargetMonitor, useDrag, useDrop} from 'react-dnd'
import {XYCoord} from 'dnd-core'
import {Button, Icon, styled, Tooltip} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import _ from "lodash";
import clsx from "clsx";
import {Rnd} from "react-rnd";
import {textEllipsis} from "@@components/backend/theme";
import ConditionalWrapper from "@@components/backend/common/ConditionalWrapper";
import {CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";

interface DragItem {
    index: number
    id: string
    type: string
}

const TableCellStyled = styled("div")(({theme}) => ({
    "&": {
        position: "relative",
        flexShrink: 0,
    },
    "& .resizeable": {
        position: "static !important",
        borderRight: `1px solid ${theme.palette.primary.contrastText}`,
        padding: `0 ${theme.spacing(1)}`,
        display: "flex !important",
        alignItems: "center",
        overflow: "hidden"
    },
    "& .cell": {
        ...textEllipsis
    },
    "& .link": {
        color: theme.palette.primary.contrastText
    }

}));

type Props = {
    id: string | number,
    index: number,
    moveColumn: (dragIndex: number, hoverIndex: number) => void,
    column: CustomGridColumnProps
}

export function CustomGridHeaderCell({id, index, moveColumn, column}: Props) {

    const ref = useRef<HTMLDivElement>(null)
    const dropRef = useRef<HTMLDivElement>(null)
    const {state, setState} = useContext(DataGridContext);
    const {t} = useTranslation("backstage");
    const [{handlerId}, drop] = useDrop({
        accept: "column",
        collect(monitor) {
            return {
                handlerId: monitor.getHandlerId(),
            }
        },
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

            moveColumn(dragIndex, hoverIndex)
            item.index = hoverIndex
        },
    })
    const [{opacity}, drag, preview] = useDrag({
        type: "column",
        item: () => {
            return {id, index}
        },
        collect: (monitor: any) => ({
            opacity: monitor.isDragging() ? 0.4 : 1,
        }),
    })
    drag(ref)
    drop(preview(dropRef))

    const renderHeader = () => {
        if (column.renderHeader) {
            return column.renderHeader(column)
        }
        if (column.headerName) {
            return t(column.headerName)
        }
        return column.field;
    }

    const renderIcon = () => {
        const field = state.sortingOrder.find(v => v.field === column.field);
        if (field) {
            return <Icon> {field.direction === "asc" ? "south" : "north"} </Icon>
        }
        return null
    }
    const handleSort = (field) => {
        if (_.findIndex(state.sortingOrder, {'field': field}) !== -1) {
            setState(prevState => ({
                ...prevState,
                sortingOrder: prevState.sortingOrder.map(v => v.field === column.field ? {
                    ...v,
                    direction: (v.direction === "asc" ? "desc" : "asc")
                } : v)
            }))


        } else {
            setState(prevState => ({
                ...prevState,
                sortingOrder: [{field: column.field, direction: "asc"}]
            }))
        }
    }

    return (
        <TableCellStyled ref={dropRef} className={clsx(column.headerClassName)}
                         style={{opacity}}
                         data-handler-id={handlerId}>
            <Rnd
                size={{width: column.width || 200, height: "100%"}}
                onResizeStop={(e, direction, ref) => {

                    setState(prevState => ({
                        ...prevState,
                        columns: prevState.columns.map(v => v.field === column.field ? {
                            ...v,
                            width: ref.offsetWidth
                        } : v)
                    }))
                }}
                className="resizeable"
                enableResizing={state.disableColumnResize ? false : {
                    top: false, right: true, bottom: false, left: false,
                    topRight: false, bottomRight: false, bottomLeft: false, topLeft: false
                }}
                disableDragging={true}
                minWidth={column.minWidth}
                style={{justifyContent: column.headerAlign}}>
                {!state.disableColumnReorder &&
                    <Icon className="link" ref={ref} style={{cursor: "move"}}>drag_indicator</Icon>}
                <ConditionalWrapper
                    condition={!state.sortable && column.sortable}
                    wrapper={children =>
                        <Button endIcon={renderIcon()} size="small" className="link"
                                onClick={() => handleSort(column.field)}>
                            {children}
                        </Button>}>
                    <Tooltip title={renderHeader()} arrow placement="top">
                        <span className={"cell"}>{renderHeader()}</span>
                    </Tooltip>
                </ConditionalWrapper>
            </Rnd>
        </TableCellStyled>
    )
}
