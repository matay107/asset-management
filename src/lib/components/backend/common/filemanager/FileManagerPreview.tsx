import {
    Icon,
    IconButton,
    Paper,
    styled,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Tooltip,
    Typography
} from "@mui/material"
import {alpha} from "@mui/material/styles";
import useTranslation from "next-translate/useTranslation";
import {FileImageOrIcon} from "@@components/backend/common/filemanager/FileImageOrIcon";
import {fileHelper} from "@@helper/client/fileHelper";
import moment from "moment";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import _ from "lodash";
import React, {useContext} from "react";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

const Root = styled(Paper)(({theme}) => ({
    flexBasis: "30vw",
    overflow: "hidden",
    "& .paperHead": {
        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.3)} , ${alpha(theme.palette.primary.main, 0.3)} )`,
        padding: theme.spacing(1),
        display: "flex",
        alignItems: "center",
        minHeight: 55,
        justifyContent: "space-between",
        "> div": {
            display: "flex",
            alignItems: "center",
        },
        "& .text": {
            paddingLeft: theme.spacing(1)
        }
    },
    '& .paperBody': {
        padding: theme.spacing(2),
    },
    '& .img': {
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: theme.spacing(2),
    },
    "& th": {
        fontWeight: "bold"
    }
}));

export default function FileManagerPreview() {
    const {state, setState} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");

    const showValue = (k) => {
        switch (k) {
            case "imageProp":
                return `${state.preview[k].width}px x ${state.preview[k].height}px`;
            case "name":
                return fileHelper.basename(state.preview[k])
            case "ctime":
            case "birthtime":
                return moment(state.preview[k]).format(DATE_FORMAT.SHORT_DATE_TIME)
            default:
                return state.preview[k]
        }
    }

    const handleClose = () => setState(prevState => ({...prevState, preview: null}));


    return state.preview ? <Root>
        <div className="paperHead">
            <div>
                <Icon>preview</Icon>
                <Typography className="text"> {t("component.file_manager.preview")}</Typography>
            </div>
            <Tooltip title={t("global.close")} placement="top">
                <IconButton onClick={handleClose}>
                    <Icon fontSize="small">close</Icon>
                </IconButton>
            </Tooltip>
        </div>
        <div className="paperBody">
            <div className="img">
                <FileImageOrIcon item={state.preview}/>
            </div>
            <Table size="small" aria-label="a dense table">
                <TableBody>
                    {Object.keys(state.preview).filter(k => !_.isEmpty(state.preview[k])).map((k) => (
                        <TableRow key={k} sx={{'&:last-child td, &:last-child th': {border: 0}}}>
                            <TableCell component="th" scope="row">{k}</TableCell>
                            <TableCell>{showValue(k)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    </Root> : null
}