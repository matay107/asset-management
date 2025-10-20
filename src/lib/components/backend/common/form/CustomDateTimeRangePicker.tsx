import React, {useEffect, useState} from "react";
import {styled} from "@mui/material";
import {Moment} from "moment";
import {CustomDateTimePicker, CustomDateTimePickerProp} from "@@components/backend/common/form/CustomDateTimePicker";
import moment from "moment/moment";


export type CustomDateTimeRangePickerProp = {
    startText?: string;
    endText?: string;
    onChange: (newValue) => void
    value: StateProp
} & (Partial<CustomDateTimePickerProp>)


type StateProp = Array<Moment | null>


const Root = styled("div")(({theme}) => ({
    "&": {display: "grid", gridTemplateColumns: "1fr 1fr", gap: theme.spacing(1)},

}));

export const CustomDateTimeRangePicker = ({
                                              startText,
                                              endText,
                                              value,
                                              onChange,
                                              ...props
                                          }: CustomDateTimeRangePickerProp) => {

    const [state, setState] = useState<StateProp>(value || [null, null])

    const handleChange = (name, value) => {
        setState(prev => (name === 'start') ? [value, prev[1]] : [prev[0], value]);
    }


    useEffect(() => {
        onChange(state);
    }, [state])

    return <Root>
        <CustomDateTimePicker label={startText} maxDate={moment(state[1])} value={state[0]} name="start"
                              setFieldValue={handleChange} {...props} />
        <CustomDateTimePicker label={endText} minDate={moment(state[0])} value={state[1]} name="end"
                              setFieldValue={handleChange} {...props}/>
    </Root>
}

