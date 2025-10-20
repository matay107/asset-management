import {Alert, AlertColor, Collapse, styled} from "@mui/material"
import React from "react";

import useTranslation from "next-translate/useTranslation";
import {useBackStageContext} from "@@hooks/context/BackstageContext";

const Root = styled('div')(({theme}) => ({
    "&": {
        position: "fixed",
        top: 80,
        right: 10,
        zIndex: theme.zIndex.snackbar
    },
    "& .alert": {
        marginTop: 10,
        color: theme.palette.text.primary
    }
}));
export type AlertStatusProp = {
    id?: string,
    severity?: AlertColor;
    text: string;
    open?: boolean;
}
export default function AlertStatus() {
    const {t} = useTranslation("backstage");
    const {showAlert, closeAlert} = useBackStageContext()
    const handleClose = (closeItem) => {
        closeAlert(closeItem.id)
    }

    return <Root>
        {showAlert.map(v =>
            <Collapse key={v.id} in={v.open}>
                <Alert className="alert" onClose={() => handleClose(v)} severity={v.severity}>
                    {t(v.text)}
                </Alert>
            </Collapse>
        )}
    </Root>


}