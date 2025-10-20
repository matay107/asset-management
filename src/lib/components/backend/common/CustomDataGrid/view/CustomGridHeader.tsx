import {default as React, useCallback, useContext} from "react";
import {Checkbox, Icon, styled} from "@mui/material"
import update from "immutability-helper";
import {CustomGridHeaderCell} from "@@components/backend/common/CustomDataGrid/view/CustomGridHeaderCell";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";

const Root = styled("div")(({theme}) => ({
    "&": {
        display: "flex",
        marginBottom: theme.spacing(1),
        position: "sticky",
        top: 0,
        backgroundColor: theme.palette.secondary.main,
        minWidth: "fit-content",
        zIndex: 15,
        padding: `${theme.spacing(1)} 0`,
    },
    "& .checkboxWrapper": {
        borderRight: `1px solid ${theme.palette.secondary.contrastText}`,
        padding: `0 ${theme.spacing(1)}`,
        display: "flex",
        alignItems: "center"
    },
    "& .checkbox": {
        padding: 0,
        color: theme.palette.secondary.contrastText
    },
    "& .header": {
        display: "flex",
    }
}));

export default function CustomGridHeader() {
    const {state, setState} = useContext(DataGridContext);
    const moveColumn = useCallback((dragIndex: number, hoverIndex: number) => {
        setState(prevState => ({
                ...prevState,
                columns: update(prevState.columns, {
                    $splice: [
                        [dragIndex, 1],
                        [hoverIndex, 0, prevState.columns[dragIndex]],
                    ],
                })
            })
        )
    }, [state.columns])

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setState(prevState => ({...prevState, selected: prevState.rows.map(row => row?.id)}));
        } else {
            setState(prevState => ({...prevState, selected: []}));
        }
    }

    return (<Root>
            {state.checkboxSelection && <div className={"checkboxWrapper"}>
                {state.sortable && <Icon className="link" style={{visibility: "hidden"}}>drag_indicator</Icon>}
                <Checkbox
                    checked={state.rows.length === state.selected.length}
                    onChange={handleSelectAll}
                    className="checkbox"
                    inputProps={{'aria-label': 'primary checkbox'}}
                />
            </div>}
            <div className="header">
                {state.columns.filter(v => !v.hide).map((v, i) =>
                    <CustomGridHeaderCell key={v.field} id={v.field} index={i} column={v} moveColumn={moveColumn}/>)}
            </div>

        </Root>
    )
}


