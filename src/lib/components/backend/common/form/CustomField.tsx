import React from "react";
import useTranslation from 'next-translate/useTranslation'
import {TextField, TextFieldProps, Typography} from "@mui/material"
import clsx from "clsx";

export type CustomFieldProp = TextFieldProps & {
    isIframe?: boolean;
    fieldDescription?: string;
    counter?: boolean;
    touched?: boolean;
    revisionData?: any;
};

export default function CustomField({isIframe, helperText, counter, revisionData, ...props}: CustomFieldProp) {

    const {t} = useTranslation('backstage');
    const value: string = props.value as string;

    return <>
        {isIframe && props.value && value.toLowerCase().startsWith('<iframe') &&
            <div style={{marginTop: 16}} dangerouslySetInnerHTML={{__html: value}}/>}
        <TextField
            helperText={<>
                {props?.fieldDescription && <Typography>{t(props.fieldDescription)}</Typography>}
                {helperText && <span style={{display: "block"}}>{helperText}</span>}
                {counter === true &&
                    <span style={{display: "block"}}>
                            {t("component.input.total_count", {"count": value.length})}
                        </span>}
            </>}
            {...props}
        />
        {!!revisionData && <div
            className={clsx("revision", (value !== revisionData) && "changed")}>{revisionData}
        </div>}
    </>
}
