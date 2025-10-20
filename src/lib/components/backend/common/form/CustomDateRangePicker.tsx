import React, {useEffect, useState} from "react";
import {styled} from "@mui/material";
import {CustomDatePicker, CustomDatePickerProp} from "@@components/backend/common/form/CustomDatePicker";
import moment, {Moment} from "moment";


export type CustomDateRangePickerProp = {
    startText?: string;
    endText?: string;
    onChange: (newValue) => void
    value: StateProp
} & (Partial<CustomDatePickerProp>)


type StateProp = Array<Moment | null>


const Root = styled("div")(({theme}) => ({
    "&": {display: "grid", gridTemplateColumns: "1fr 1fr", gap: theme.spacing(1)},

}));

export const CustomDateRangePicker = ({startText, endText, value, onChange, ...props}: CustomDateRangePickerProp) => {

    const [state, setState] = useState<StateProp>(value || [null, null])

    const handleChange = (name, value) => {
        setState(prev => (name === 'start') ? [value, prev[1]] : [prev[0], value]);
    }
    
    useEffect(() => {
        onChange(state);
    }, [state])

    return <Root>
        <CustomDatePicker label={startText} maxDate={moment(state[1])} value={state[0]} name="start"
                          setFieldValue={handleChange} {...props} />
        <CustomDatePicker label={endText} minDate={moment(state[0])} value={state[1]} name="end"
                          setFieldValue={handleChange} {...props}/>
    </Root>
}

