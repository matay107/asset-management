import {
    Divider,
    Icon,
    IconButton,
    InputAdornment,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    styled,
    TextField,
    Tooltip
} from "@mui/material"
import React, {useContext, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import PopupCreateFolder from "@@components/backend/common/filemanager/PopupCreateFolder";
import isImage from "is-image";
import PopupRename from "@@components/backend/common/filemanager/PopupRename";
import {useActionFileManager, useDeleteFileManager} from "@@hooks/service/backstage/fileManagerService";
import b64ToBlob from "b64-to-blob";
import moment from "moment";
import fileSaver from "file-saver";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import {fileHelper} from "@@helper/client/fileHelper";
import PopupImageManipulate from "@@components/backend/common/filemanager/PopupImageManipulate";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";
import {FileProp} from "@@types/BaseCMSTypes";

const Root = styled(Paper)(({theme}) => ({
    "&": {
        display: "flex",
        justifyContent: "space-between",
        padding: theme.spacing(1),
        alignItems: "center",
        marginBottom: theme.spacing(2)
    },
    "& .flex": {
        display: "flex",
    },
    "& .buttonGroup": {
        padding: `0 ${theme.spacing(1)}`,
        borderLeft: "1px dotted #fff",
        "&:first-of-type": {
            borderLeft: "none"
        }
    },
}));

const hideContext = {
    mouseX: null,
    mouseY: null,
    item: null
}

const StyleMenu = styled(Menu)(() => ({
    "& .popover": {
        backgroundColor: "transparent",
    }
}));

const isUrl = string => {
    try {
        return Boolean(new URL(string));
    } catch (e) {
        return false;
    }
}

export default function FileManagerToolBar() {
    const {state, setState, query} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");
    const actionMutate = useActionFileManager();
    const deleteMutate = useDeleteFileManager();
    const [showPopupCreateFolder, setShowPopupCreateFolder] = useState(false);
    const [showPopupRename, setShowPopupRename] = useState({
        open: false,
        name: null
    });
    const [showPopupDelete, setShowPopupDelete] = useState({
        open: false,
        files: null
    });

    const handleCloseContextMenu = (e = null) => {
        e?.preventDefault();

        setState(prevState => ({
            ...prevState,
            contextPosition: hideContext
        }))
    };

    const handleClickRename = (name) => {
        setShowPopupRename({
            open: true,
            name
        });
        handleCloseContextMenu()
    }

    const handleClickPreview = (file?: FileProp) => {
        if (file) {
            setState(prevState => ({
                ...prevState,
                preview: file,
                contextPosition: hideContext
            }))
        } else if (state.selected[0]) {
            setState(prevState => ({
                ...prevState,
                preview: query.data.result.find(v => v.name === prevState.selected[0]),
                contextPosition: hideContext
            }))
        }
    }

    const handleClickDownload = async (name?: string) => {
        actionMutate.mutate({
            action: 'download',
            files: name ? [name] : state.selected
        }, {
            onSuccess: (data) => {

                if (isUrl(data.result)) {
                    window.open(data.result as string, '_blank');
                } else {
                    const blob = b64ToBlob(data.result as string, "application/zip");
                    fileSaver.saveAs(blob, `download-${moment().format('x')}.zip`);
                }
            },
            onSettled: () => {
                handleCloseContextMenu()
            }
        })
    }

    const handleClickCopy = async (name?: string) => {

        setState(prevState => ({
            ...prevState,
            copyFiles: name ? [name] : prevState.selected,
            copyOrCut: "copy",
            contextPosition: hideContext
        }))
    }

    const handleClickCut = async (name?: string) => {

        setState(prevState => ({
            ...prevState,
            copyFiles: name ? [name] : prevState.selected,
            copyOrCut: "cut",
            contextPosition: hideContext
        }))
    }

    const handleClickImageManipulate = async (url?: string) => {
        setState(prevState => ({
            ...prevState,
            imageEditorPath: url ? url : query.data.result.find(v => v.name === state.selected[0]).url,
            contextPosition: hideContext
        }))
    }

    const handleClickPaste = async () => {

        actionMutate.mutate({
            action: 'paste',
            copyOrCut: state.copyOrCut,
            copyFiles: state.copyFiles,
            destinationPath: state.currentPath
        }, {
            onSuccess: () => {
                query.refetch();
                setState(prevState => ({
                    ...prevState,
                    selected: [],
                    copyFiles: [],
                    copyOrCut: null,
                    contextPosition: hideContext
                }))
            }
        })
    }

    const handleClickDelete = async (name?: string) => {
        setShowPopupDelete({
            open: true,
            files: name ? [name] : state.selected
        })
        handleCloseContextMenu()
    }

    const handleDelete = async () => {
        deleteMutate.mutate({files: showPopupDelete.files}, {

            onSuccess: () => {
                query.refetch();
                const arrFlat = showPopupDelete.files.map(v => v.replace(state.basePath + "/", "").replaceAll("/", "."))
                setState(prevState => ({
                        ...prevState,
                        selected: [],
                        folderStructure: Object.keys(prevState.folderStructure).reduce((obj, k) => {
                            if (arrFlat.includes(k)) {
                                return obj
                            }
                            return {...obj, [k]: {"__name": prevState.folderStructure[k].__name}}
                        }, {})
                    }
                ))
                setShowPopupDelete({open: false, files: null})
            }
        })
    }

    const handleClickCompress = async (name?: string) => {
        setState(prevState => ({
            ...prevState,
            contextPosition: hideContext
        }))
        actionMutate.mutate({
            action: 'minify',
            files: name ? [name] : state.selected
        }, {
            onSuccess: () => {
                query.refetch();
                setState(prevState => ({...prevState, selected: [],}))
            }
        })
    }

    const changeView = (view) => {
        setState(prevState => ({
            ...prevState,
            view
        }))
    }

    const changeFilter = (e) => {
        setState(prevState => ({
            ...prevState,
            filterValue: e.target.value
        }))
    }

    return <>
        <Root>
            <div className="flex">
                <div className="buttonGroup">
                    <Tooltip title={t("component.file_manager.home")} placement="top">
                        <IconButton onClick={() => state.onChangeCurrentPath(state.basePath)}><Icon
                            fontSize="small">home</Icon></IconButton>
                    </Tooltip>
                </div>
                <div className="buttonGroup">
                    <Tooltip title={t("component.file_manager.create_folder")} placement="top">
                        <IconButton onClick={() => setShowPopupCreateFolder(true)}>
                            <Icon fontSize="small">create_new_folder</Icon></IconButton>
                    </Tooltip>
                    <Tooltip title={t("component.file_manager.upload")} placement="top">
                        <IconButton onClick={state.openFunc}><Icon fontSize="small">upload</Icon></IconButton>
                    </Tooltip>
                    <Tooltip title={t("component.file_manager.refresh")} placement="top">
                        <IconButton onClick={() => query.refetch()}>
                            <Icon fontSize="small">refresh</Icon>
                        </IconButton>
                    </Tooltip>
                </div>
                {state.selected.length > 0 && <>
                    <div className="buttonGroup">
                        {state.selected.length === 1 && <>
                            <Tooltip title={t("component.file_manager.rename")} placement="top">
                                <IconButton onClick={() => handleClickRename(state.selected[0])}>
                                    <Icon fontSize="small">drive_file_rename_outline</Icon>
                                </IconButton>
                            </Tooltip>

                            {isImage(query.data.result.find(v => v.name === state.selected[0])?.name || '') &&
                                <Tooltip title={t("component.file_manager.image_manipulate")} placement="top">
                                    <IconButton onClick={() => handleClickImageManipulate()}>
                                        <Icon fontSize="small">transform</Icon>
                                    </IconButton>
                                </Tooltip>}
                        </>}
                        <Tooltip title={t("global.delete")} placement="top">
                            <IconButton onClick={() => handleClickDelete()}>
                                <Icon fontSize="small">delete_forever</Icon>
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("component.file_manager.download")} placement="top">
                            <IconButton onClick={() => handleClickDownload()}>
                                <Icon fontSize="small">file_download</Icon>
                            </IconButton>
                        </Tooltip>
                    </div>
                </>}

                {(state.selected.length > 0 || state.copyOrCut) && <div className="buttonGroup">
                    <Tooltip title={t("component.file_manager.cut")} placement="top">
                        <IconButton onClick={() => handleClickCut()}
                                    color={state.copyOrCut === "cut" ? "primary" : "default"}>
                            <Icon fontSize="small">content_cut</Icon>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={t("component.file_manager.copy")} placement="top">
                        <IconButton onClick={() => handleClickCopy()}
                                    color={state.copyOrCut === "copy" ? "primary" : "default"}>
                            <Icon fontSize="small">content_copy</Icon>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={t("component.file_manager.compress")} placement="top">
                        <IconButton onClick={() => handleClickCompress()}>
                            <Icon fontSize="small">compress</Icon>
                        </IconButton>
                    </Tooltip>
                    {state.copyOrCut && <Tooltip title={t("component.file_manager.paste")} placement="top">
                        <IconButton onClick={handleClickPaste}>
                            <Icon fontSize="small">content_paste</Icon>
                        </IconButton>
                    </Tooltip>}
                </div>

                }


                <div className="buttonGroup">
                    <Tooltip title={t("component.file_manager.list_view")} placement="top">
                        <IconButton onClick={() => changeView('list')}
                                    color={state.view === "list" ? "primary" : "default"}>
                            <Icon fontSize="small">list</Icon></IconButton>
                    </Tooltip>
                    <Tooltip title={t("component.file_manager.grid_view")} placement="top">
                        <IconButton onClick={() => changeView('grid')}
                                    color={state.view === "grid" ? "primary" : "default"}>
                            <Icon fontSize="small">grid_view</Icon></IconButton>
                    </Tooltip>
                </div>
            </div>
            <div>
                <TextField
                    margin="none"
                    size="small"
                    variant="filled"
                    label={t("component.data_grid.filter")}
                    value={state.filterValue}
                    onChange={changeFilter}
                    InputProps={{
                        endAdornment: <InputAdornment position="end">
                            <Icon>search</Icon>
                        </InputAdornment>
                    }}
                />
            </div>
        </Root>

        <StyleMenu
            keepMounted
            open={state.contextPosition.mouseY !== null}
            onClose={handleCloseContextMenu}
            onContextMenu={handleCloseContextMenu}
            anchorReference="anchorPosition"
            anchorPosition={
                state.contextPosition.mouseY !== null && state.contextPosition.mouseX !== null
                    ? {top: state.contextPosition.mouseY, left: state.contextPosition.mouseX}
                    : undefined
            }>
            <MenuItem onClick={() => handleClickCopy(state.contextPosition.item.name)}>
                <ListItemIcon>
                    <Icon fontSize="small">content_copy</Icon>
                </ListItemIcon>
                <ListItemText>{t("component.file_manager.copy")}</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => handleClickCut(state.contextPosition.item.name)}>
                <ListItemIcon>
                    <Icon fontSize="small">content_cut</Icon>
                </ListItemIcon>
                <ListItemText>{t("component.file_manager.cut")}</ListItemText>
            </MenuItem>
            <Divider/>
            <MenuItem onClick={() => handleClickRename(state.contextPosition.item.name)}>
                <ListItemIcon>
                    <Icon fontSize="small">drive_file_rename_outline</Icon>
                </ListItemIcon>
                <ListItemText>{t("component.file_manager.rename")}</ListItemText>
            </MenuItem>
            {state.contextPosition.item && isImage(state.contextPosition.item.name) && [
                <MenuItem key="transform" onClick={() => handleClickImageManipulate(state.contextPosition.item.url)}>
                    <ListItemIcon>
                        <Icon fontSize="small">transform</Icon>
                    </ListItemIcon>
                    <ListItemText>{t("component.file_manager.image_manipulate")}</ListItemText></MenuItem>,
                <MenuItem key="compress" onClick={() => handleClickCompress(state.contextPosition.item.name)}>
                    <ListItemIcon>
                        <Icon fontSize="small">compress</Icon>
                    </ListItemIcon>
                    <ListItemText>{t("component.file_manager.compress")}</ListItemText></MenuItem>

            ]}
            <MenuItem onClick={() => handleClickDelete(state.contextPosition.item.name)}>
                <ListItemIcon>
                    <Icon fontSize="small">delete_forever</Icon>
                </ListItemIcon>
                <ListItemText>{t("global.delete")}</ListItemText>
            </MenuItem>
            <Divider/>
            <MenuItem onClick={() => handleClickPreview(state.contextPosition.item)}>
                <ListItemIcon>
                    <Icon fontSize="small">preview</Icon>
                </ListItemIcon>
                <ListItemText>{t("component.file_manager.preview")}</ListItemText>
            </MenuItem>
            <Divider/>
            <MenuItem onClick={() => handleClickDownload(state.contextPosition.item.name)}>
                <ListItemIcon>
                    <Icon fontSize="small">file_download</Icon>
                </ListItemIcon>
                <ListItemText>{t("component.file_manager.download")}</ListItemText>
            </MenuItem>
        </StyleMenu>

        {showPopupCreateFolder &&
            <PopupCreateFolder showPopupCreateFolder={showPopupCreateFolder}
                               setShowPopupCreateFolder={setShowPopupCreateFolder}/>}
        {showPopupRename.open &&
            <PopupRename showPopupRename={showPopupRename}
                         setShowPopupRename={setShowPopupRename}/>}
        {showPopupDelete.open &&
            <ConfirmPopup
                title={t("global.delete_alert")}
                open={showPopupDelete.open}
                handleClose={() => setShowPopupDelete({
                    open: false,
                    files: null
                })}
                handleConfirm={handleDelete}>
                <ul>
                    {showPopupDelete.files.map(v => <li key={v}>{fileHelper.basename(v)}</li>)}
                </ul>
            </ConfirmPopup>}
        {state.imageEditorPath && <PopupImageManipulate/>}
    </>
}