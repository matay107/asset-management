import {Checkbox, FormControlLabel, Icon, IconButton, Popover, styled, Tooltip} from "@mui/material"
import React, {useContext, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";


const Root = styled("div")(({theme}) => ({
    "&": {
        minWidth: 175,
        padding: theme.spacing(2)
    },
    "& .label": {
        display: "block"
    },
    "& .checkbox": {
        padding: 3
    }
}));


export default function PopOverColumnSelector() {

    const [anchorEl, setAnchorEl] = useState(null);
    const {t} = useTranslation("backstage");
    const {state, setState} = useContext(DataGridContext);

    const handleClick = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);
    const handleChange = (e) => setState(prevState => ({
        ...prevState,
        columns: prevState.columns.map(v => v.field === e.target.name ? {
            ...v,
            hide: !v.hide
        } : v)
    }))

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return <>
        <IconButton onClick={handleClick}>
            <Tooltip title={t("component.data_grid.column_selector")}>
                <Icon>view_column</Icon>
            </Tooltip>
        </IconButton>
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
                {state.columns.map(v =>
                    <FormControlLabel
                        key={v.field}
                        className="label"
                        control={<Checkbox
                            checked={!v.hide}
                            color="primary"
                            onClick={handleChange}
                            className="checkbox"
                            name={v.field}
                            value={v.field}/>}
                        label={t(v.headerName)}/>)}
            </Root>
        </Popover>
    </>
}