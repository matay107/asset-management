import useTranslation from "next-translate/useTranslation";
import {FormControl, Icon, IconButton, InputLabel, MenuItem, Select, styled} from "@mui/material";
import React, {useContext} from "react";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";


const Root = styled("div")(({theme}) => ({
    "&": {
        display: "flex",
        alignItems: "center"
    },
    "& .control": {
        flex: 1,
        marginLeft: theme.spacing(1)
    },
    "& .field": {
        flex: "1 0 200px",
        marginLeft: theme.spacing(1)
    },
    "& .end_date": {

        marginLeft: theme.spacing(1)
    }
}));

type Props<T> = {
    index: number
}

export default function OrderByRow({index}: Props<any>) {

    const {t} = useTranslation("backstage");
    const {state, setState} = useContext(DataGridContext);
    const handleChange = (e) => {
        setState(prevState => ({
            ...prevState,
            sortingOrder: state.sortingOrder.map((v, i) => i === index ? {
                ...v,
                [e.target.name]: e.target.value
            } : v)
        }))
    }

    const handleDelete = () => {
        setState(prevState => ({
            ...prevState,
            sortingOrder: state.sortingOrder.filter((v, i) => i !== index)
        }))
    }

    return <Root>
        {index > 0 && <IconButton onClick={handleDelete}><Icon>close</Icon></IconButton>}
        <FormControl className={"field"}>
            <InputLabel>{t("component.data_grid.column")}</InputLabel>
            <Select
                name="field"
                onChange={handleChange}
                value={state.sortingOrder[index].field}>
                {state.columns.filter(v => v.sortable)
                    .map((v, i) => <MenuItem key={i} disabled={state.sortingOrder.some(v1 => v1.field === v.field)}
                                             value={v.field}>{t(v.headerName)}</MenuItem>)}
            </Select>
        </FormControl>

        <FormControl className={"field"}>
            <InputLabel>{t("component.data_grid.condition")}</InputLabel>
            <Select
                name="direction"
                onChange={handleChange}
                value={state.sortingOrder[index].direction}
            >
                <MenuItem value="asc">{t("component.data_grid.asc")}</MenuItem>
                <MenuItem value="desc">{t("component.data_grid.desc")}</MenuItem>
            </Select>
        </FormControl>
    </Root>

}
