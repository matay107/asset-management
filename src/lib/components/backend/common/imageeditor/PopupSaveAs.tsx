import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import React, {useEffect} from "react";
import RenderControl from "@@components/backend/common/form/RenderControl";
import {fileHelper} from "@@helper/client/fileHelper";
import * as yup from "yup";
import useBackstageForm from "@@hooks/useBackstageForm";

const config = {
    name: {
        fieldProp: {
            label: 'component.image_editor.file_name',
        },
        validate: yup.string()
            .max(50, "error_message.too_long")
            .required("error_message.required"),
    },
}

export default function PopupSaveAs({showPopupSaveAs, setShowPopupSaveAs, onSaveAs}) {
    const {t} = useTranslation('backstage');
    const {
        values,
        handleSubmit,
        isSubmitting,
        submitForm,
        dirty,
        setFieldValue,
        resetForm,
        ...formik
    } = useBackstageForm({
        fieldConfig: config,
        onSubmit: async (values) => {
            onSaveAs(showPopupSaveAs.name.replace(fileHelper.basename(showPopupSaveAs.name), values.name))
        }
    });

    useEffect(() => {

        if (showPopupSaveAs.name) {
            setFieldValue("name", fileHelper.basename(showPopupSaveAs.name))
        } else {
            setFieldValue("name", "")
        }

    }, [showPopupSaveAs.name])

    return <Dialog
        open={showPopupSaveAs.open}
        onClose={() => setShowPopupSaveAs({
            open: false,
            name: null
        })}>
        <form onSubmit={handleSubmit} className={"form"}>
            <DialogTitle>{t("component.image_editor.file_name")}</DialogTitle>
            <DialogContent>
                {Object.keys(config).map(id =>
                    <RenderControl
                        key={id}
                        {...config[id].fieldProp}
                        name={id}
                        formik={formik}
                        value={values[id]}
                    />)}
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setShowPopupSaveAs({
                    open: false,
                    name: null
                })} color="primary">
                    {t("component.file_manager.cancel")}
                </Button>
                <Button onClick={submitForm} color="primary" autoFocus>
                    {t("global.yes")}
                </Button>
            </DialogActions>
        </form>
    </Dialog>
};