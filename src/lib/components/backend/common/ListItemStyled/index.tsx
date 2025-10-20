import {ListItemButton, styled} from "@mui/material"
import {default as React} from "react";
import {flatten, unflatten} from "flat";


const ListItemStyled = styled(ListItemButton)(({theme}) => ({
    "&": {
        color: theme.palette.text.primary,
    },
    "&.on": {
        backgroundColor: theme.palette.primary.dark,
    },
    "& .icon": {
        minWidth: 40,
        width: 40,
        marginRight: 10

    }
}));

export default ListItemStyled;