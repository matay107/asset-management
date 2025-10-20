import {DATE_FORMAT} from "@@enum/ProjectEnum";
import React from "react";
import {TextField, Typography} from "@mui/material";
import {DatePicker, DatePickerProps} from '@mui/x-date-pickers';

import {Moment} from "moment";
import _ from "lodash";
import clsx from "clsx";
import moment from "moment/moment";

const dateFormat = DATE_FORMAT.SHORT_DATE;

export type CustomDatePickerProp = {
    type?: string,
    name?: string,
    setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void,
    fieldDescription?: string,
    error?: boolean,
    revisionData?: any;
} & (Partial<DatePickerProps<Moment, Moment>>)

export function calOption(props, dateFormat) {
    return {
        clearable: true,
        inputFormat: dateFormat,
        ampm: false,
        ...props,
        onChange: (date: Moment) => {
            try {
                props.setFieldValue(props.name, date.toDate(), false)
            } catch (e) {
                props.setFieldValue(props.name, null, false)
            }
        },
        mask: dateFormat.replace(/[a-zA-Z]/g, '_'),
        renderInput: (params) => <TextField {...params} error={!!props?.error} fullWidth/>
    };
}

export const CustomDatePicker = (props: CustomDatePickerProp) => {
    const option = calOption(props, dateFormat);
    return <>
        <DatePicker {...option as DatePickerProps<Moment, Moment>} />
        {props?.fieldDescription && <Typography>{props?.fieldDescription}</Typography>}
        {!!props.revisionData && <div
            className={clsx("revision", (props.value !== props.revisionData) && "changed")}>
            {moment(props.revisionData).format(dateFormat)}
        </div>}
    </>
}