import useTranslation from "next-translate/useTranslation";
import {FormControl, FormHelperText, InputLabel, MenuItem, Select, Typography} from "@mui/material"
import React from "react";
import {SelectProps} from "@mui/material/Select/Select";
import _ from "lodash";
import clsx from "clsx";

export type CustomSelectProp = SelectProps & {
    fieldDescription?: string;
    options?: { value: string | number, title: string }[],
    helperText?: React.ReactNode,
    touched?: boolean;
    revisionData?: any;
}


export default function CustomSelect({touched, error, helperText, options, revisionData, ...props}: CustomSelectProp) {
    const {t} = useTranslation('backstage');


    return <>
        <FormControl
            className={props?.className}
            error={error}>
            <InputLabel id={props.id}>{props.label}{(props?.required ? "*" : "")} </InputLabel>
            <Select
                labelId={props.id}
                {...props}>
                <MenuItem value=""> <em>{t('global.none')}</em> </MenuItem>
                {options && options.map((v, i) => <MenuItem key={i} value={v.value}>{v.title}</MenuItem>)}
            </Select>
            <FormHelperText>{helperText || ''}</FormHelperText>
        </FormControl>
        {props?.fieldDescription && <Typography>{props?.fieldDescription}</Typography>}

        {!!revisionData && !_.isEmpty(options) && <div
            className={clsx("revision", (props.value !== revisionData) && "changed")}>
            {options.find(v => v.value === revisionData)?.title}
        </div>}
    </>
}
