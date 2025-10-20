import {Button, Icon, Popover, styled, Tooltip} from "@mui/material"
import React, {useContext, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import OrderByRow from "@@components/backend/common/CustomDataGrid/view/OrderByRow";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";

const Root = styled("div")(({theme}) => ({
    "&": {
        minWidth: 500,
        padding: theme.spacing(1)
    },

}));

export default function PopOverColumnSorter() {

    const [anchorEl, setAnchorEl] = useState(null);
    const {t} = useTranslation("backstage");
    const {state, setState} = useContext(DataGridContext);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleAddOrderBy = () => {
        setState(prevState => ({
            ...prevState,
            sortingOrder: [...prevState.sortingOrder, {
                field: "",
                direction: "asc"
            }]

        }))
    }

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return <>
        <CustomIconButton onClick={handleClick}>
            <Tooltip title={t("component.data_grid.sort")}>
                <Icon>sort</Icon>
            </Tooltip>
        </CustomIconButton>
        <Popover
            id={id}
            open={open}
            anchorEl={anchorEl}
            onClose={handleClose}
            elevation={24}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'center',
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: 'center',
            }}
        >
            <Root>
                {state.sortingOrder && state.sortingOrder.map((v, i) =>
                    <OrderByRow key={i} index={i}/>)}
                <Button color="secondary"
                        onClick={handleAddOrderBy}><Icon>add</Icon> {t("component.data_grid.add_sorting")}
                </Button>
            </Root>
        </Popover>
    </>
}