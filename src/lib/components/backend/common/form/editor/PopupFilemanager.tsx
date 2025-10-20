import {Dialog, DialogContent} from "@mui/material"
import React from "react";
import FileManager from "@@components/backend/common/filemanager/FileManager";


export default function PopupFileManager({showPopupFileManager, setShowPopupFileManager, onSelectedFile}) {
    const handleSelectedFile = (url) => {
        onSelectedFile(url);
        setShowPopupFileManager(false)
    }

    return <Dialog
        open={showPopupFileManager}
        onClose={() => setShowPopupFileManager(false)}
        fullWidth={true}
        maxWidth="xl"
    >
        <DialogContent>
            <FileManager onSelectedFile={handleSelectedFile}/>
        </DialogContent>

    </Dialog>


};