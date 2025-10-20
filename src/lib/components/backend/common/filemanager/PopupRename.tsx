import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import React, {useContext, useEffect} from "react";
import RenderControl from "@@components/backend/common/form/RenderControl";
import {fileHelper} from "@@helper/client/fileHelper";
import {useActionFileManager} from "@@hooks/service/backstage/fileManagerService";
import path from "path";
import * as yup from "yup";
import useBackstageForm from "@@hooks/useBackstageForm";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

const config = {
    name: {
        fieldProp: {
            label: 'component.file_manager.rename',
        },
        validate: yup.string()
            .max(50, "error_message.too_long")
            .required("error_message.required")
    },
}

export default function PopupRename({showPopupRename, setShowPopupRename}) {
    const {state, query} = useContext(FileManagerContext);
    const {t} = useTranslation('backstage');
    const actionMutate = useActionFileManager();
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
            await actionMutate.mutate({
                action: 'rename',
                oldName: showPopupRename.name,
                newName: path.join(state.currentPath, values.name)
            }, {
                onSuccess: () => {
                    query.refetch();
                },
                onSettled: () => {
                    setShowPopupRename({open: false, item: null})
                }
            })
        }
    });

    useEffect(() => {

        if (showPopupRename.name) {
            setFieldValue("name", fileHelper.basename(showPopupRename.name))
        } else {
            setFieldValue("name", "")
        }

    }, [showPopupRename.name])

    return <Dialog
        open={showPopupRename.open}
        onClose={() => setShowPopupRename({
            open: false,
            name: null
        })}>
        <form onSubmit={handleSubmit} className={"form"}>
            <DialogTitle>{t("component.file_manager.rename")}</DialogTitle>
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
                <Button onClick={() => setShowPopupRename({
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