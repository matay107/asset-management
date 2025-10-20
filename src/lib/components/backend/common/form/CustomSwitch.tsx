import React from "react";
import {FormControlLabel, Switch, Typography} from "@mui/material"
import {SwitchProps} from "@mui/material/Switch/Switch";

export type CustomSwitchProp = {
    setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void,
    label: string | number | React.ReactElement;
    fieldDescription?: string,
} & Partial<SwitchProps>

export default function CustomSwitch({setFieldValue, ...props}: CustomSwitchProp) {
    return <> <FormControlLabel
        control={
            <Switch
                id={props.id}
                checked={props.value as boolean}
                color="secondary"
                onChange={() => setFieldValue(props.name, !props.value, false)}
            />
        }
        label={<>{props.label}{(props?.required ? "*" : "")}</>}
    />
        {props?.fieldDescription && <Typography>{props?.fieldDescription}</Typography>}
    </>
}
