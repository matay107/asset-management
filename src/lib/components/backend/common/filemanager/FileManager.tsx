import FileManagerToolBar from "@@components/backend/common/filemanager/FileManagerToolBar";
import {styled} from "@mui/material"
import {createContext, useEffect, useState} from "react";
import FileManagerFileArea from "@@components/backend/common/filemanager/FileManagerFileArea";
import FileManagerPreview from "@@components/backend/common/filemanager/FileManagerPreview";
import FileManagerFolderStructure from "@@components/backend/common/filemanager/FileManagerFolderStructure";
import {useGetFileManager} from "@@hooks/service/backstage/fileManagerService";
import clsx from "clsx";
import getConfig from "next/config";
import {FileProp} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()
const Root = styled("div")(({theme}) => ({
    "& .paper": {
        marginTop: theme.spacing(2),
        display: "flex",
        minHeight: 400,
        columnGap: 20
    },
    "& .fullHeight": {
        height: "calc(100vh - 115px)"
    }


}));

type ContextProp = {
    mouseX: number,
    mouseY: number,
    item: FileProp
}

type Prop = {
    onSelectedFile?: (filePath) => void,
    basePath?: string,
    isCkeditor?: boolean
}

export type FileManagerState = {
    basePath: string,
    contextPosition: ContextProp,
    copyFiles: string[],
    copyOrCut: "copy" | "cut",
    currentPath: string,
    filterValue: string,
    folderStructure: any,
    imageEditorPath: string,
    openContextMenu: boolean,
    openFunc: () => void,
    preview: FileProp,
    selected: string[],
    view: string,
    onSelectedFile: (filePath) => void,
    onChangeCurrentPath: (newPath) => void
};

export const FileManagerContext = createContext(undefined);
export default function FileManager({
                                        onSelectedFile,
                                        basePath = publicRuntimeConfig.ASSET_PATH,
                                        isCkeditor = false
                                    }: Prop) {

    const [state, setState] = useState<FileManagerState>({
        basePath,
        contextPosition: {
            mouseX: null,
            mouseY: null,
            item: null
        },
        copyFiles: [],
        copyOrCut: null,
        currentPath: basePath,
        filterValue: "",
        folderStructure: {},
        imageEditorPath: null,
        openContextMenu: false,
        openFunc: undefined,
        preview: null,
        selected: [],
        view: "grid",
        onSelectedFile,
        onChangeCurrentPath: (newPath) => {
            setState(prevState => ({
                ...prevState,
                currentPath: newPath,
                selected: []
            }))
        }
    })
    const query = useGetFileManager(state.currentPath);

    useEffect(() => {
        setState(prevState => ({...prevState, onSelectedFile}))
    }, [onSelectedFile])
    useEffect(() => {
        setState(prevState => ({...prevState, basePath}))
    }, [basePath])

    useEffect(() => {
        if (query.status === "success") {
            const folders = query.data.result.filter(v => v.type === "folder").reduce((obj, v) => ({
                ...obj,
                [v.name.replace(basePath + "/", "").replaceAll("/", ".")]: {"__name": v.name}
            }), {})

            setState(prevState => ({
                ...prevState,
                folderStructure: {...prevState.folderStructure, ...folders}
            }))
        }
    }, [query.status, query.data])

    return <FileManagerContext.Provider value={{state, setState, query}}>
        <Root>
            <FileManagerToolBar/>
            <div className={clsx("paper", isCkeditor && "fullHeight")}>
                <FileManagerFolderStructure/>
                <FileManagerFileArea/>
                <FileManagerPreview/>
            </div>
        </Root>
    </FileManagerContext.Provider>
}