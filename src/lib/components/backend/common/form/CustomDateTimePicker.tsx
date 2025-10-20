import {DATE_FORMAT} from "@@enum/ProjectEnum";
import React from "react";
import {Typography} from "@mui/material";
import {DatePickerProps, DateTimePicker, DateTimePickerProps} from '@mui/x-date-pickers';

import {Moment} from "moment";
import clsx from "clsx";
import moment from "moment/moment";
import {calOption} from "@@components/backend/common/form/CustomDatePicker";

const dateFormat = DATE_FORMAT.SHORT_DATE_TIME;

export type CustomDateTimePickerProp = {
    type?: string,
    name?: string,
    setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void,
    fieldDescription?: string,
    error?: boolean,
    revisionData?: any;
} & (Partial<DateTimePickerProps<Moment, Moment>>)

export const CustomDateTimePicker = (props: CustomDateTimePickerProp) => {
    const option = calOption(props, dateFormat);
    return <>
        <DateTimePicker {...option as DatePickerProps<Moment, Moment>} />
        {props?.fieldDescription && <Typography>{props?.fieldDescription}</Typography>}
        {!!props.revisionData && <div
            className={clsx("revision", (props.value !== props.revisionData) && "changed")}>
            {moment(props.revisionData).format(dateFormat)}
        </div>}
    </>
}