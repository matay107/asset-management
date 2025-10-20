import {Box, CircularProgress, LinearProgress, styled} from "@mui/material"
import {useDropzone} from "react-dropzone";
import useTranslation from "next-translate/useTranslation";
import {useEffect, useState} from "react";
import {useUploadFileManager} from "@@hooks/service/backstage/fileManagerService";
import {textEllipsis} from "@@components/backend/theme";
import {fileHelper} from "@@helper/client/fileHelper";
import {FileImageOrIcon} from "@@components/backend/common/filemanager/FileImageOrIcon";
import {ApiResponseProp, FileProp} from "@@types/BaseCMSTypes";

const Root = styled("div")(({theme}) => ({
    "& .dropArea": {
        height: 100,
        backgroundColor: theme.palette.primary.dark,
        color: theme.palette.primary.contrastText,
        position: "relative"
    },
    "& .dropOverlay": {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,.3)"
    },
    "& .preview": {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        margin: theme.spacing(2),
        "& div.holder": {
            width: 100,
            marginRight: theme.spacing(1),
            position: "relative",
            "& div": {
                width: 100,
                height: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                "&:before": {
                    content: "''",
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(0,0,0,.3)",
                    zIndex: 5
                }
            },
        },
        "& figcaption": {
            ...textEllipsis
        },
        "& .progress": {
            zIndex: 10,
            position: "absolute"
        }
    }
}));

export default function Uploader({accept = "", uploadPath = ""}) {
    const {t} = useTranslation("backstage");
    const [files, setFiles] = useState<FileProp[]>([]);
    const [progress, setProgress] = useState(100);
    const uploadMutate = useUploadFileManager({
        onProgressChange: setProgress
    });
    const {isDragActive, getRootProps, getInputProps, isDragReject,} = useDropzone({
        accept,
        onDrop: async (acceptedFiles) => {
            setFiles(prevState => ([...prevState, ...(acceptedFiles.map(v => fileHelper.genTempFile(v)))]));
            uploadMutate.mutate({
                acceptedFiles,
                extraData: {folder: uploadPath}
            }, {
                onSuccess: async (data: ApiResponseProp<FileProp[]>) => {
                    const arrFilename = data.result.map(v => v.name)
                    setFiles(files.filter(v => !arrFilename.includes(v.name)))
                }
            })
        }
    })

    useEffect(() => {
        return () => {
            files.forEach(file => URL.revokeObjectURL(file.preview));
        }
    }, [files]);

    return (
        <Root {...getRootProps()}>
            <div className="dropArea">
                <input {...getInputProps()} />
                {isDragActive
                    ? <>
                        <div className="dropOverlay">
                            {!isDragReject && t("component.uploader.drop_now")}
                            {isDragReject && t("component.uploader.wrong_file_type")}
                        </div>
                    </>
                    : <div className="dropOverlay">{t('component.uploader.drop_file')}</div>}
            </div>
            {progress != 100 && <Box sx={{width: '100%'}}>
                <LinearProgress color="secondary" variant="determinate" value={progress}/>
            </Box>
            }
            {files.length > 0 && <div className="preview">
                {files.map((file, i) => <div key={i} className="holder">
                        <figure>
                            <div className="relative">
                                <FileImageOrIcon item={file}/>
                                <CircularProgress className="progress" color="inherit"/>
                            </div>
                            <figcaption>{file.name}</figcaption>
                        </figure>
                    </div>
                )}
            </div>}
        </Root>
    );
}