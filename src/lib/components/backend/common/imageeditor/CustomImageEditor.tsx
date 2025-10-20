import ImageEditor from "@toast-ui/react-image-editor";
import "tui-image-editor/dist/tui-image-editor.css";
import React, {useContext, useEffect, useRef, useState} from "react";
import {fileHelper} from "@@helper/client/fileHelper";
import {Button, ButtonGroup, styled} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import {useActionFileManager} from "@@hooks/service/backstage/fileManagerService";
import PopupSaveAs from "@@components/backend/common/imageeditor/PopupSaveAs";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

declare global {
    interface Window {
        saveAs: any;
    }
}
const Root = styled("div")(({theme}) => ({
    "& .buttonGroup": {
        display: "flex",
        justifyContent: "center",
        padding: theme.spacing(1)
    }
}));

const theme = {
    "common.bi.image": "",
    "common.bisize.width": "0",
    "common.bisize.height": "0",
    "header.display": "none"
};
const CustomImageEditor = ({imgPath, name, onAfterSave}) => {
    const editorRef = useRef(null);
    const {query} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");
    const [download, setDownload] = useState(false);
    const [showPopupSaveAs, setShowPopupSaveAs] = useState({
        open: false,
        name: null
    });
    const actionMutate = useActionFileManager();
    const handleSave = async (newDestination?: string) => {
        const editorInstance = editorRef.current.getInstance();
        const image = editorInstance.toDataURL();

        setShowPopupSaveAs({
            open: false,
            name: null
        })

        await actionMutate.mutate({
            action: 'createFile',
            file: image,
            destination: newDestination || name
        }, {
            onSuccess: () => {
                query.refetch();
            },
            onSettled: (data) => {
                if (onAfterSave) {
                    onAfterSave(data);
                }
            }
        })
    }

    const handleDownload = () => {
        setDownload(true);
    }

    useEffect(() => {
        if (download) {
            const editorInstance = editorRef.current.getInstance();
            const dataURL = editorInstance.toDataURL();
            let imageName = editorInstance.getImageName();
            let blob, type, w;

            if (fileHelper.isSupportFileApi() && window.saveAs) {
                blob = fileHelper.base64ToBlob(dataURL);
                type = blob.type.split('/')[1];
                if (imageName.split('.').pop() !== type) {
                    imageName += `.${type}`;
                }
                window.saveAs(blob, imageName); // eslint-disable-line
            } else {
                w = window.open();
                w.document.body.innerHTML = `<img src='${dataURL}' alt="">`;
            }
            setDownload(false)
        }


    }, [download])

    return <Root>
        <ImageEditor
            ref={editorRef}
            includeUI={{
                loadImage: {
                    path: imgPath,
                    name: fileHelper.basename(imgPath),
                },
                theme,
                uiSize: {
                    width: '1000px',
                    height: '600px',
                },
                menuBarPosition: 'bottom',
            }}
            cssMaxHeight={500}
            cssMaxWidth={700}
            selectionStyle={{
                cornerSize: 20,
                rotatingPointOffset: 70,
            }}
            usageStatistics={false}
        />
        <div className={"buttonGroup"}>
            <ButtonGroup variant="contained">
                <Button onClick={() => handleSave()}>{t("component.image_editor.save")}</Button>
                <Button onClick={() => setShowPopupSaveAs({
                    open: true,
                    name
                })}>{t("component.image_editor.save_as")}</Button>
                <Button onClick={handleDownload}>{t("component.file_manager.download")}</Button>
            </ButtonGroup>
        </div>
        {showPopupSaveAs.open &&
            <PopupSaveAs
                showPopupSaveAs={showPopupSaveAs}
                setShowPopupSaveAs={setShowPopupSaveAs}
                onSaveAs={async (newDestination) => await handleSave(newDestination)}
            />}

    </Root>
}

export default CustomImageEditor;
