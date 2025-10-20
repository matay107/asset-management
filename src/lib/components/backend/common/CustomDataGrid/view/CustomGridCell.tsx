import {styled, Tooltip} from "@mui/material"
import {textEllipsis} from "@@components/backend/theme";

const TableCellStyled = styled("div")(({theme}) => ({
    "&": {
        position: "relative",
        flexShrink: 0,
        padding: theme.spacing(1),
        display: "flex",
        zIndex: 10,
        alignItems: "center",
        ...textEllipsis
    },
    "& .cell": {
        display: "flex",
        alignItems: "center",
        ...textEllipsis
    },
}));


export default function CustomGridCell({row, column}) {

    const renderCell = () => {
        if (column?.format) {
            return column.format(row)
        }

        if (column?.renderCell) {
            return column.renderCell(row)
        }

        return row[column.field]
    }

    return <TableCellStyled
        style={{width: column.width || 200, justifyContent: column.align}}>
        <Tooltip title={renderCell() || ""} arrow placement="top">
            <span className={"cell"}> {renderCell()}</span>
        </Tooltip>
    </TableCellStyled>
}