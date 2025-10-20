import React from "react";
import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import {DialogProps} from "@mui/material/Dialog/Dialog";

type Prop = {
    open: boolean,
    handleClose: () => void,
    title: string,
    handleConfirm?: () => void,

} & DialogProps


export default function ConfirmPopup({open, handleClose, title, handleConfirm, children, ...props}: Prop) {
    const {t} = useTranslation("backstage");

    return (
        <Dialog
            open={open}
            keepMounted
            onClose={handleClose}
            {...props}
        >
            <DialogTitle>{title}</DialogTitle>
            <DialogContent style={{minWidth: 400}}>{children}</DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="secondary">{t("global.close")}</Button>
                {handleConfirm !== undefined &&
                <Button onClick={handleConfirm} color="primary">{t("global.yes")}</Button>
                }
            </DialogActions>
        </Dialog>
    )
}
