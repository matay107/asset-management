import {Box, Breadcrumbs, Icon, LinearProgress, Link, Paper, styled, Typography} from "@mui/material"
import _ from "lodash";
import {alpha} from "@mui/material/styles";
import {useContext, useEffect, useState} from "react";
import {useDropzone} from "react-dropzone";
import useTranslation from "next-translate/useTranslation";

import {fileHelper} from "@@helper/client/fileHelper";
import {useUploadFileManager} from "@@hooks/service/backstage/fileManagerService";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";
import FileManagerGrid from "@@components/backend/common/filemanager/FileManagerGrid";
import FileManagerTable from "@@components/backend/common/filemanager/FileManagerTable";
import {ApiResponseProp, FileProp} from "@@types/BaseCMSTypes";

const Root = styled(Paper)(({theme}) => ({
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    "& .breadcrumb": {
        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.3)} , ${alpha(theme.palette.primary.main, 0.3)} )`,
        padding: theme.spacing(1),
        minHeight: 55,
        display: "flex",
        alignItems: "center"
    },
    "& .fileArea": {
        position: "relative",
        flex: 1
    },
    "& .dropOverlay": {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: alpha(theme.palette.secondary.main, 0.3),
        zIndex: 5
    },

}));


export default function FileManagerFileArea() {
    const {state, setState, query} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");
    const current = state.currentPath.split("/").filter(v => !(_.isEmpty(v)));
    const [tempFiles, setTempFiles] = useState<FileProp[]>([]);
    const [progress, setProgress] = useState(100);
    const uploadMutate = useUploadFileManager({
        onProgressChange: setProgress
    });

    const {isDragActive, getRootProps, getInputProps, isDragReject, open} = useDropzone({
        accept: "",
        noClick: true,
        onDrop: async (acceptedFiles) => {
            setTempFiles(prevState => ([...prevState, ...(acceptedFiles.map(v => fileHelper.genTempFile(v)))]));
            uploadMutate.mutate({
                acceptedFiles,
                extraData: {folder: state.currentPath}
            }, {
                onSuccess: async (data: ApiResponseProp<FileProp[]>) => {
                    await query.refetch();
                    const arrFilename = data.result.map(v => v.name)
                    setTempFiles(tempFiles.filter(v => !arrFilename.includes(v.name)))
                }
            })
        }
    })

    const handleChangePath = (path) => {
        setState(prevState => ({...prevState, currentPath: path, selected: []}))
    }

    useEffect(() => {
        setState(prevState => ({...prevState, openFunc: open}))
    }, [])


    return <Root>
        {<Breadcrumbs className="breadcrumb">
            {current.length > 0
                ? <Link underline="hover" color="inherit" onClick={() => handleChangePath(state.basePath)}>
                    <Icon>home</Icon>
                </Link>
                : <Typography color="text.primary"><Icon style={{display: "block"}}>home</Icon></Typography>
            }
            {current.map((v, i) => current.length - 1 === i
                ? <Typography key={i} color="text.primary">{v}</Typography>
                : <Link key={i} underline="hover" color="inherit"
                        onClick={() => handleChangePath(current.slice(0, i + 1).join("/"))}>{v}</Link>
            )}
        </Breadcrumbs>}

        <div className={"fileArea"} {...getRootProps()}>
            {progress != 100 && <Box sx={{width: '100%'}}>
                <LinearProgress color="secondary" variant="determinate" value={progress}/>
            </Box>}
            <div className="dropArea">
                <input {...getInputProps()} />
                {isDragActive &&
                    <div className="dropOverlay">
                        <Typography variant="h2">
                            {!isDragReject && t("component.uploader.drop_now")}
                            {isDragReject && t("component.uploader.wrong_file_type")}
                        </Typography>
                    </div>
                }
                {state.view === "grid"
                    ? <FileManagerGrid tempFiles={tempFiles}/>
                    : <FileManagerTable tempFiles={tempFiles}/>}
            </div>
        </div>
    </Root>
}

