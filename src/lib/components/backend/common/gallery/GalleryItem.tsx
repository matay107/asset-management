import {Card, CardActions, CardContent, CardMedia, Icon, styled} from "@mui/material"
import {textEllipsis} from "@@components/backend/theme";
import React, {useEffect, useRef, useState} from "react";
import i18nConfig from "@@root/i18n";
import {alpha} from "@mui/material/styles";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import useGetImageDimension from "@@hooks/useGetImageDimesion";
import clsx from "clsx";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import CustomField from "@@components/backend/common/form/CustomField";
import {fileHelper} from "@@helper/client/fileHelper";
import useTranslation from "next-translate/useTranslation";
import {useDrag, useDrop} from "react-dnd";
import {useSaveGallery} from "@@hooks/service/backstage/galleryService";
import getConfig from "next/config";
import {Gallery} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()
const {locales} = i18nConfig

interface DragItem {
    index: number
    id: string
    type: string
}

export const GridItem = styled(Card)(({theme}) => ({
    "& span": {
        ...textEllipsis,
        display: "block",
        fontWeight: 500
    },
    "& .action": {
        justifyContent: "center"
    },
    "& .changed .MuiFilledInput-root": {
        background: alpha(theme.palette.edit.main, 0.2)
    },
    "& .handle": {
        position: "absolute",
        top: 5,
        left: 5,
        textShadow: "1px 1px rgba(0,0,0,.5)"
    }
}));
type Prop = {
    setState: (prevState) => void,
    moveRow: any,
    index: number,
    id: number,
    query: any,
    item: Partial<Gallery>
}


export default function GalleryItem({index, id, item, query, setState, moveRow}: Prop) {

    const [dimension] = useGetImageDimension(item.url)
    const [perm] = useBackstagePermission(item.typeId)
    const [value, setValue] = useState({});
    const {t} = useTranslation("backstage");
    const ref = useRef<HTMLDivElement>(null)
    const dropRef = useRef<HTMLDivElement>(null)
    const saveMutate = useSaveGallery(id)
    const [{handlerId}, drop] = useDrop({
        accept: "row",
        collect: (monitor) => ({handlerId: monitor.getHandlerId()}),
        hover(item: DragItem) {
            if (!dropRef.current) {
                return
            }

            const dragIndex = item.index
            const hoverIndex = index
            if (dragIndex === hoverIndex) {
                return
            }

            moveRow(dragIndex, hoverIndex)
            item.index = hoverIndex
        }
    })
    const [{opacity}, drag, preview] = useDrag({
        type: "row",
        item: () => ({id, index}),
        collect: (monitor: any) => ({opacity: monitor.isDragging() ? 0.4 : 1,}),
    })
    drag(ref)
    drop(preview(dropRef))

    const handleEnable = async () => {
        saveMutate.mutate({enable: !item.enable}, {
            onSuccess: async () => {
                await query.refetch();
            }
        })
    }

    const handleSave = async () => {
        saveMutate.mutate({alt: value,}, {
            onSuccess: async () => {
                await query.refetch();
            }
        })
    }

    const handleChange = (e) => {
        setValue(prevState => ({...prevState, [e.target.name]: e.target.value}))
    }

    const openDeletePopup = () => {
        setState(prevState => ({...prevState, deletePopup: {open: true, id: [item.id]}}))
    }

    const openRestorePopup = () => {
        setState(prevState => ({...prevState, restorePopup: {open: true, id: [item.id]}}))
    }

    const openPublishPopup = () => {
        setState(prevState => ({...prevState, publishPopup: {open: true, id: [item.id]}}))
    }

    useEffect(() => {
        setValue(item.alt);
    }, [item.alt])

    return <GridItem ref={dropRef} style={{opacity}} data-handler-id={handlerId}
                     className="row">
        <Icon className="handle" ref={ref} style={{cursor: "move", zIndex: 10}}>drag_indicator</Icon>

        <CardMedia component="img" height="140" image={item.url} alt=""/>
        <CardContent>
            <span>{fileHelper.basename(item.pic)}</span>
            <em> {dimension.width}px x {dimension.height}px</em>
            {locales.map(v => <div key={v}>
                <CustomField onChange={handleChange} name={v} value={value?.[v] || ""} label={t(`language.${v}`)}
                             className={clsx(value?.[v] !== item.alt?.[v] && "changed")}/>
            </div>)}
        </CardContent>

        <CardActions className={"action"}>
            <CustomIconButton btnRole={"edit"} onClick={handleSave}>
                <Icon>save</Icon>
            </CustomIconButton>
            <CustomIconButton btnRole={item.enable ? "enable" : "disable"} onClick={handleEnable}>
                <Icon>visibility</Icon>
            </CustomIconButton>
            {perm.delete && !item.markDelete &&
                <CustomIconButton btnRole="delete" onClick={openDeletePopup}>
                    <Icon>delete</Icon></CustomIconButton>
            }
            {publicRuntimeConfig.HAS_PUBLISH && perm.delete && item.markDelete &&
                <CustomIconButton btnRole="restore" onClick={openRestorePopup}>
                    <Icon>restore</Icon></CustomIconButton>
            }
            {publicRuntimeConfig.HAS_PUBLISH && perm.publish && !item.publish &&
                <CustomIconButton btnRole="publish" onClick={openPublishPopup}>
                    <Icon>publish</Icon></CustomIconButton>
            }
        </CardActions>
    </GridItem>

}