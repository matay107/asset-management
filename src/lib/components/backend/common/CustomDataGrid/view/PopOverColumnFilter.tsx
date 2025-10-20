import {Badge, Button, Icon, IconButton, Popover, styled, Tooltip} from "@mui/material"
import React, {useContext, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import FilterRow from "@@components/backend/common/CustomDataGrid/view/FilterRow";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";

const Root = styled("div")(({theme}) => ({
    "&": {
        minWidth: 800,
        padding: theme.spacing(1)
    },

}));

export default function PopOverColumnFilter() {

    const [anchorEl, setAnchorEl] = useState(null);
    const {t} = useTranslation("backstage");
    const {state,setState} = useContext(DataGridContext);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleAddFilter = () => {
        setState(prevState => ({
            ...prevState,
            filter: [...prevState.filter, {
                condition: "and",
                field: "",
                value: ""
            }]
        }))
    }

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return <>
        <IconButton onClick={handleClick}>
            <Tooltip title={t("component.data_grid.filter")}>
                <Badge badgeContent={state.filter.length} color="primary">
                    <Icon>filter_alt</Icon>
                </Badge>
            </Tooltip>
        </IconButton>
        <Popover
            id={id}
            open={open}
            anchorEl={anchorEl}
            onClose={handleClose}
            elevation={24}
            anchorOrigin={{vertical: 'bottom', horizontal: 'center',}}
            transformOrigin={{vertical: 'top', horizontal: 'center',}}>
            <Root>
                {state.filter.map((v, i) =>
                    <FilterRow key={i} index={i}/>)}
                <Button color="secondary"
                        onClick={handleAddFilter}><Icon>add</Icon> {t("component.data_grid.add_filter")}
                </Button>
            </Root>
        </Popover>
    </>
}