import useTranslation from "next-translate/useTranslation";
import React, {useContext, useEffect, useMemo, useState} from "react";
import {
    Autocomplete,
    FormControl,
    Icon,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    styled,
    Switch,
    TextField
} from "@mui/material";
import _ from "lodash";
import {CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import {DataGridContext} from "@@components/backend/common/CustomDataGrid";
import {CustomDateRangePicker} from "@@components/backend/common/form/CustomDateRangePicker";
import {CustomDateTimeRangePicker} from "@@components/backend/common/form/CustomDateTimeRangePicker";


const RootFilterRow = styled("div")(({theme}) => ({
    "&": {
        display: "flex",
        alignItems: "center"
    },
    "& .control": {
        flex: 1,
        marginLeft: theme.spacing(1)
    },
    "& .field": {
        flex: "0 0 150px",
        marginLeft: theme.spacing(1)
    },
    "& .end_date": {

        marginLeft: theme.spacing(1)
    }
}));

type Props<T> = { index: number }

export default function FilterRow({index}: Props<any>) {
    const {t} = useTranslation("backstage");
    const [currentField, setCurrentField] = useState<CustomGridColumnProps>(undefined);
    const {state, setState} = useContext(DataGridContext);
    const handleChange = (e) => {
        if (e.target.name === "field") {
            const current = state.columns.find(v => v.field === e.target.value);
            setCurrentField(current)

            let value: any = ""

            if (["date", "datetime"].includes(current.type)) {
                value = [null, null]
            }

            setState(prevState => ({
                ...prevState,
                page: 0,
                filter: prevState.filter.map((v, i) => i === index ? {
                    ...v,
                    field: e.target.value,
                    value
                } : v)
            }))
        } else {
            setState(prevState => ({
                ...prevState,
                page: 0,
                filter: prevState.filter.map((v, i) => i === index ? {
                    ...v,
                    [e.target.name]: e.target.value
                } : v)
            }))
        }
    }

    const handleSwitchChange = (event) => {
        setState(prevState => ({
            ...prevState,
            page: 0,
            filter: prevState.filter.map((v, i) => i === index ? {...v, value: event.target.checked} : v)
        }))
    }

    const handleDelete = () => {
        setState(prevState => ({
            ...prevState,
            page: 0,
            filter: prevState.filter.filter((v, i) => i !== index)
        }))
    }

    const handleDatePickerChange = (newValue) => {
        setState(prevState => ({
            ...prevState,
            page: 0,
            filter: prevState.filter.map((v, i) => i === index ? {
                ...v,
                value: newValue
            } : v)
        }))
    }

    useEffect(() => {
        if (state.filter[index].field !== "") {
            setCurrentField(state.columns.find(v => v.field === state.filter[index].field))
        }
    }, []);

    const renderControlByType = () => {

        if (!currentField?.type) {
            return null;
        }

        switch (currentField?.type) {

            case "date":
                return <div className={"control"}>
                    <CustomDateRangePicker
                        type={currentField?.type}
                        startText={t("global.start_date")}
                        endText={t("global.end_date")}
                        value={(state.filter[index].value || [null, null])}
                        onChange={handleDatePickerChange}
                    />
                </div>
            case "datetime":
                return <div className={"control"}>
                    <CustomDateTimeRangePicker
                        type={currentField?.type}
                        startText={t("global.start_date")}
                        endText={t("global.end_date")}
                        value={(state.filter[index].value || [null, null])}
                        onChange={handleDatePickerChange}
                    />
                </div>
            case "boolean":
                return <div className={"control"}><Switch
                    checked={!!state.filter[index].value}
                    onChange={handleSwitchChange}
                /></div>
            default :
                return <AutoCompleteFilterRow index={index}/>
        }
    }

    return <RootFilterRow>
        <IconButton onClick={handleDelete}><Icon>close</Icon></IconButton>
        {index > 0 && <FormControl className={"field"}>
            <InputLabel>{t("component.data_grid.condition")}</InputLabel>
            <Select
                name="condition"
                onChange={handleChange}
                value={state.filter[index].condition}>
                <MenuItem value="and">{t("component.data_grid.and")}</MenuItem>
                <MenuItem value="or">{t("component.data_grid.or")}</MenuItem>
            </Select>
        </FormControl>}

        <FormControl className={"field"}>
            <InputLabel>{t("component.data_grid.column")}</InputLabel>
            <Select
                name="field"
                onChange={handleChange}
                value={state.filter[index].field}
            >
                {state.columns.filter(v => !(v?.filterable === false))
                    .map((v, i) => <MenuItem key={i} value={v.field}>{t(v.headerName)}</MenuItem>)}
            </Select>
        </FormControl>

        {currentField?.lookup ?
            <FormControl className={"control"}>
                <InputLabel>{t("component.data_grid.value")}</InputLabel>
                <Select
                    name="value"
                    onChange={handleChange}
                    value={state.filter[index].value}>
                    <MenuItem value="">{t("global.none")}</MenuItem>
                    {currentField.lookup
                        .map((v, i) =>
                            <MenuItem key={i} value={v.value}>{v.text}</MenuItem>)}
                </Select>
            </FormControl> : renderControlByType()}

    </RootFilterRow>
}

function AutoCompleteFilterRow({index}) {
    const {t} = useTranslation("backstage");
    const {state, setState} = useContext(DataGridContext);

    const handleAutoCompleteChange = (event, newValue) => {
        setState(prevState => ({
            ...prevState,
            page: 0,
            filter: prevState.filter.map((v, i) => i === index ? {...v, value: newValue || ""} : v)
        }))
    }

    const autoCompleteOption = useMemo(() => {
        const col = state.columns.find(v => v.field === state.filter[index].field);
        if (col?.renderCell) {
            return _.uniq(state.rows.map(v => col.renderCell(v))).sort() as string[]
        }
        return _.uniq(state.rows.map(v => v[state.filter[index].field])).sort() as string[]
    }, [state.rows, state.filter[index].field]);

    return <Autocomplete
        value={state.filter[index].value}
        onChange={handleAutoCompleteChange}
        className={"control"}
        freeSolo={true}
        options={autoCompleteOption}
        onInputChange={handleAutoCompleteChange}
        inputValue={state.filter[index].value.toString()}
        renderInput={(params) => <TextField
            {...params}
            name="value"
            label={t("component.data_grid.value")}/>}
    />

}