import {styled, Typography} from "@mui/material"
import {default as React, useCallback, useContext} from "react";
import {alpha} from "@mui/material/styles";
import _ from "lodash";
import useTranslation from "next-translate/useTranslation";
import update from "immutability-helper";
import CustomGridRow from "@@components/backend/common/CustomDataGrid/view/CustomGridRow";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";

const Root = styled("div")(({theme}) => ({
    "&": {
        minWidth: "fit-content",
    },
    "& .row": {
        display: "flex",
        position: "relative",
        overflow: "hidden",
        "&:hover .expandable,&:focus .expandable": {
            right: 0,
            left: 0
        },
        "&.publish:before": {
            content: "''",
            position: "absolute",
            inset: 0,
            width: 5,
            backgroundColor: theme.palette.publish.main
        },
        "&.markDelete:before": {
            content: "''",
            position: "absolute",
            inset: 0,
            width: 5,
            backgroundColor: theme.palette.disable.main
        },

        "&:nth-of-type(odd)": {
            backgroundColor: alpha(theme.palette.common.white, 0.1)
        },
        "&:nth-of-type(even)": {},
    },

    "& .checkboxWrapper": {
        borderRight: `1px solid transparent`,
        padding: `0 ${theme.spacing(1)}`,
        display: "flex",
        alignItems: "center"
    },
    "& .checkbox": {
        padding: 0
    },
    "& .header": {
        display: "flex",
    },
    "& .noData": {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 250,
        backgroundColor: alpha(theme.palette.common.white, 0.1),
        borderRadius: theme.shape.borderRadius,

    },
    "& .action": {
        display: "flex",
        alignItems: "center",
    },
    "& .action.expandable": {
        position: "absolute",
        justifyContent: "flex-end",
        right: -200,
        left: "150%",
        top: 0,
        bottom: 0,
        overflow: "hidden",
        background: `linear-gradient(90deg,${alpha(theme.palette.secondary.main, 0)}  ,${alpha(theme.palette.secondary.main, 0.3)} , ${alpha(theme.palette.primary.main, 0.3)} )`,
        transition: theme.transitions.create("all", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        })
    },
    "& .action button": {
        marginRight: theme.spacing(1),
        zIndex: 10
    }
}));

export default function CustomGridBody() {
    const {t} = useTranslation("backstage");
    const {state, setState, data} = useContext(DataGridContext);
    const moveRow = useCallback(
        (dragIndex: number, hoverIndex: number) => {
            const dragCard = state.rows[dragIndex];

            setState(prevState => ({
                ...prevState,
                sortingOrderChanged: true,
                rows: update(state.rows, {
                    $splice: [
                        [dragIndex, 1],
                        [hoverIndex, 0, dragCard],
                    ],
                })
            }))
        },
        [state.rows],
    )

    return <Root>
        {_.isEmpty(data.data) || state.error
            ? <div className="noData">
                <Typography variant="h3">{t(state.error || "component.data_grid.no_data")}</Typography>
            </div>
            : data.data.map((row, i) => <CustomGridRow key={i} row={row} index={i} id={row.id} moveRow={moveRow}/>)
        }
    </Root>
}