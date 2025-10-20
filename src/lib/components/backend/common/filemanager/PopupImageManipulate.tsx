import React, {useContext} from "react";
import dynamic from "next/dynamic";
import {Dialog} from "@mui/material"
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

const DynamicCustomImageEditor = dynamic(
    () => import('@@components/backend/common/imageeditor/CustomImageEditor'),
    {ssr: false}
)

export default function PopupImageManipulate() {

    const {state, setState, query} = useContext(FileManagerContext);
    const handleClose = () => setState(prevState => ({...prevState, imageEditorPath: null}))
    const handleAfterSave = () => {
        query.refetch();
        setState(prevState => ({
            ...prevState,
            imageEditorPath: null
        }))
    }


    return <Dialog open={!!state.imageEditorPath} maxWidth="xl" onClose={handleClose}>
        <DynamicCustomImageEditor
            imgPath={state.imageEditorPath}
            name={query.data.result.find(v => v.url === state.imageEditorPath).name}
            onAfterSave={handleAfterSave}
        />
    </Dialog>
};