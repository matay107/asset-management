import React, {useCallback, useEffect, useState} from "react";
import {Box, Fab, Icon, LinearProgress, styled, Typography} from "@mui/material";
import {useDropzone} from "react-dropzone";
import useTranslation from "next-translate/useTranslation";
import {Prisma} from "@prisma/client";
import {alpha} from "@mui/material/styles";
import path from "path";
import {
    useBulkSaveGallery,
    useDeleteGallery,
    useGetAllGallery,
    usePublishGallery,
    useUploadGallery
} from "@@hooks/service/backstage/galleryService";
import GalleryItem from "@@components/backend/common/gallery/GalleryItem";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import _ from "lodash";
import {fileHelper} from "@@helper/client/fileHelper";
import update from "immutability-helper";
import {useQueryClient} from "react-query";
import qs from "qs";
import {ApiResponseProp, Gallery, WebContent} from "@@types/BaseCMSTypes";

type GalleryState = {
    basePath: string,
    files: Gallery[],
    sortingOrderChanged: boolean,
    webContent: WebContent,
    deletePopup: { open: boolean, id: number[] }
    publishPopup: { open: boolean, id: number[] },
    restorePopup: { open: boolean, id: number[] },
}

export type CustomGalleryProp = {
    typeId: string,
    data?: WebContent,
    width?: number,
    height?: number
}

const Root = styled("div")(({theme}) => ({
    marginTop: 115,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,

    "& .fileArea": {
        minHeight: 500,
        // background: "rgba(0, 0, 0, .4)",
    },
    "& .grid": {
        display: "grid",
        gridTemplateColumns: "repeat( auto-fill, minmax(250px, 1fr))",
        columnGap: theme.spacing(2),
        rowGap: theme.spacing(2),
        padding: theme.spacing(2),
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
        zIndex: 5,
        "& h2": {
            textAlign: "center",
            textShadow: `-2px -2px 0 ${theme.palette.mode === "dark" ? "#000" : "#fff"}, 
                            2px -2px 0 ${theme.palette.mode === "dark" ? "#000" : "#fff"}, 
                            -2px 2px 0 ${theme.palette.mode === "dark" ? "#000" : "#fff"},
                            2px 2px 0 ${theme.palette.mode === "dark" ? "#000" : "#fff"}`,
            "& span": {
                display: "block"
            }
        }
    },
    "& .dropArea": {
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    "& .fab": {
        position: "absolute",
        right: theme.spacing(3),
        bottom: theme.spacing(3),
        display: "flex",
        columnGap: 10,
        zIndex: 10,
    }
}));

export default function CustomGallery(props: CustomGalleryProp) {
    const {t} = useTranslation("backstage");
    const [state, setState] = useState<GalleryState>({
        basePath: null,
        sortingOrderChanged: false,
        files: [],
        webContent: null,
        deletePopup: {open: false, id: null},
        publishPopup: {open: false, id: null},
        restorePopup: {open: false, id: null},
    });
    const queryClient = useQueryClient();
    const queryCondition: Prisma.GalleryFindManyArgs = {
        where: {refId: props.data.id, typeId: props.typeId},
        orderBy: {sOrder: "asc"}
    }

    const query = useGetAllGallery(queryCondition)

    const bulkSaveMutate = useBulkSaveGallery()
    const deleteMutate = useDeleteGallery()
    const publishMutate = usePublishGallery()

    const [progress, setProgress] = useState(100);
    const uploadMutate = useUploadGallery({
        onProgressChange: setProgress
    });

    const {
        isDragActive,
        getRootProps,
        getInputProps,
        isDragReject,
        open
    } = useDropzone({
        accept: "image/jpeg,image/png,image/jpg",
        noClick: true,
        onDrop: async (acceptedFiles) => {
            uploadMutate.mutate({
                acceptedFiles,
                extraData: {
                    folder: path.join(state.basePath, ""),
                    typeId: props.typeId,
                    refId: props.data.id
                }
            }, {
                onSuccess: async () => {
                    await query.refetch();
                }
            })
        }
    })

    const moveRow = useCallback(
        (dragIndex: number, hoverIndex: number) => {
            const dragCard = query.data.result[dragIndex];

            setState(prevState => ({
                ...prevState,
                sortingOrderChanged: true
            }))
            queryClient.setQueryData(`/api/v1/gallery?${qs.stringify(queryCondition)}`, (prev: ApiResponseProp<Gallery[]>) => ({
                ...prev,
                result: update(query.data.result, {
                    $splice: [
                        [dragIndex, 1],
                        [hoverIndex, 0, dragCard],
                    ],
                })
            }))
        },
        [query.data?.result],
    )

    const handleDelete = async () => {
        setState(prevState => ({...prevState, deletePopup: {...prevState.deletePopup, open: false}}))
        deleteMutate.mutate(state.deletePopup.id, {
            onSuccess: async () => {
                await query.refetch();
                setState(prevState => ({
                    ...prevState,
                    deletePopup: {open: false, id: null},
                }))
            }
        })
    }

    const handlePublish = async () => {
        setState(prevState => ({
                ...prevState,
                publishPopup: {...prevState.publishPopup, open: false}
            }
        ))

        publishMutate.mutate(state.publishPopup.id, {
            onSuccess: async () => {
                setState(prevState => ({
                    ...prevState,
                    publishPopup: {open: false, id: null},
                }))
                await query.refetch();
            }
        })
    }

    const handleRestore = async () => {
        setState(prevState => ({
            ...prevState,
            restorePopup: {...prevState.restorePopup, open: false}
        }))
        const sendData = state.restorePopup.id.map(v => ({id: v, markDelete: false}));
        bulkSaveMutate.mutate(sendData, {
            onSuccess: async () => {
                setState(prevState => ({
                    ...prevState,
                    restorePopup: {open: false, id: null},
                }))
                await query.refetch();
            }
        })
    }

    const handleCloseDeletePopup = () => {
        setState(prevState => ({...prevState, deletePopup: {open: false, id: null}}))
    }

    const handleClosePublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: false, id: null}}))
    }

    const handleCloseRestorePopup = () => {
        setState(prevState => ({...prevState, restorePopup: {open: false, id: null}}))
    }

    const handleSaveReorder = async () => {
        bulkSaveMutate.mutate(state.files.map((v, i) => ({id: v.id, sOrder: i})), {
            onSuccess: async () => {
                await query.refetch();
            }
        });
    }

    const showPopupList = (id) => {
        return <ul>{query.data.result.filter(v => id.includes(v.id)).map(v => <li key={v.id}>{
            fileHelper.basename(v.pic)
        }</li>)}</ul>
    }

    useEffect(() => {
        if (props.data?.id) {
            setState(prevState => ({
                ...prevState,
                basePath: path.join(props.typeId, String(props.data.id))
            }))
        }

    }, [props.typeId, props.data?.id])


    return <Root>


        <div className={"fileArea"} {...getRootProps()}>
            {progress != 100 && <Box sx={{width: '100%'}}>
                <LinearProgress color="secondary" variant="determinate" value={progress}/>
            </Box>}

            <div className="dropArea">
                <input {...getInputProps()} />
                {(isDragActive || query?.data?.result?.length === 0) &&
                    <div className="dropOverlay">
                        <Typography variant="h2">
                            {!isDragReject && <> {t("component.uploader.drop_now")}
                                {props.width && props.height && <span>{t('global.recommend_size', {
                                    width: props.width,
                                    height: props.height,
                                })}</span>}

                            </>}
                            {isDragReject && t("component.uploader.wrong_file_type")}
                        </Typography>
                    </div>
                }
                <div className="grid">
                    {query?.data?.result &&
                        query.data.result.map((v, i) => <GalleryItem key={i} index={i}
                                                                     query={query}
                                                                     id={v.id}
                                                                     item={v} setState={setState}
                                                                     moveRow={moveRow}/>)}
                </div>
                <div className={"fab"}>
                    {state.sortingOrderChanged &&
                        <Fab color="secondary" aria-label="save re-order" onClick={handleSaveReorder}>
                            <Icon>low_priority</Icon>
                        </Fab>}
                    <Fab color="primary" aria-label="add" onClick={open}>
                        <Icon>upload</Icon>
                    </Fab>
                </div>

            </div>
        </div>
        <ConfirmPopup
            title={t('global.delete_alert')}
            open={state.deletePopup.open}
            handleClose={handleCloseDeletePopup}
            handleConfirm={handleDelete}>
            {t("global.delete_alert_description")}
            {!_.isEmpty(state.deletePopup.id) && showPopupList(state.deletePopup.id)}
        </ConfirmPopup>
        <ConfirmPopup
            title={t('global.publish_alert')}
            open={state.publishPopup.open}
            handleClose={handleClosePublishPopup}
            handleConfirm={handlePublish}>
            {t("global.publish_alert_description")}
            {!_.isEmpty(state.publishPopup.id) && showPopupList(state.publishPopup.id)}
        </ConfirmPopup>
        <ConfirmPopup
            title={t('global.restore_alert')}
            open={state.restorePopup.open}
            handleClose={handleCloseRestorePopup}
            handleConfirm={handleRestore}>
            {t("global.restore_alert_description")}
            {!_.isEmpty(state.restorePopup.id) && showPopupList(state.restorePopup.id)}
        </ConfirmPopup>

    </Root>
}