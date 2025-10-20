import {Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import React, {useContext} from "react";
import RenderControl from "@@components/backend/common/form/RenderControl";
import {useActionFileManager} from "@@hooks/service/backstage/fileManagerService";
import path from "path";
import useBackstageForm from "@@hooks/useBackstageForm";
import Trans from "next-translate/Trans";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

const config = {
    name: {
        fieldProp: {
            label: <Trans i18nKey="backstage:component.file_manager.folder_name"/>,
        }
    },
}

export default function PopupCreateFolder({showPopupCreateFolder, setShowPopupCreateFolder}) {
    const {state, query} = useContext(FileManagerContext);
    const {t} = useTranslation('backstage');
    const actionMutate = useActionFileManager();
    const {
        values,
        handleSubmit,
        isSubmitting,
        submitForm,
        dirty,
        resetForm,
        initialValues,
        ...formik
    } = useBackstageForm({
        fieldConfig: config,
        onSubmit: async (values) => {
            await actionMutate.mutate({
                action: 'createFolder',
                dir: path.join(state.currentPath, values.name),
            }, {
                onSuccess: () => {
                    query.refetch();
                },
                onSettled: () => {
                    setShowPopupCreateFolder(false);
                }
            })
        }
    });

    return <Dialog
        open={showPopupCreateFolder}
        onClose={() => setShowPopupCreateFolder(false)}>
        <form onSubmit={handleSubmit} className={"form"}>
            <DialogTitle>{t("component.file_manager.create_folder")}</DialogTitle>
            <DialogContent>
                {Object.keys(config).map(id =>
                    <RenderControl
                        key={id}
                        {...config[id].fieldProp}
                        autoFocus
                        name={id}
                        formik={formik}
                        value={values[id]}
                    />)}
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setShowPopupCreateFolder(false)} color="primary">
                    {t("component.file_manager.cancel")}
                </Button>
                <Button onClick={submitForm} color="primary" autoFocus>
                    {t("global.yes")}
                </Button>
            </DialogActions>
        </form>
    </Dialog>
};