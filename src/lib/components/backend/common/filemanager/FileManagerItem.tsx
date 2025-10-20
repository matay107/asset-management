import {CircularProgress, ClickAwayListener, Icon, styled, TableCell, TableRow} from "@mui/material"
import {textEllipsis} from "@@components/backend/theme";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import moment from "moment";
import {alpha, useTheme} from "@mui/material/styles";

import {fileHelper} from "@@helper/client/fileHelper";
import {FileImageOrIcon} from "@@components/backend/common/filemanager/FileImageOrIcon";
import clsx from "clsx";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";
import {defaultStyles, FileIcon} from 'react-file-icon';
import _ from "lodash";
import {useContext} from "react";
import {FileProp} from "@@types/BaseCMSTypes";

export const ListItem = styled(TableRow)(({theme}) => ({
    "&": {
        backgroundImage: `linear-gradient(90deg,${alpha(theme.palette.secondary.main, 0)}  ,${alpha(theme.palette.secondary.main, 0.3)} , ${alpha(theme.palette.primary.main, 0.3)} )`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right center",
        backgroundSize: "0 100%",
        transition: theme.transitions.create("all", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        })
    },
    "&.selected": {
        backgroundSize: "100% 100%",
    },
    "& td": {
        whiteSpace: "nowrap",
        fontSize: "0.9rem"
    },
    "& .title": {
        ...textEllipsis,
        width: "100%",
        maxWidth: 0
    },
}));

export const GridItem = styled("div")(({theme}) => ({
    "&": {
        position: "relative",
        overflow: "hidden",
        border: "1px solid transparent",
        transition: theme.transitions.create(["all"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        "&:hover .bottom": {
            height: 96,
            background: alpha(theme.palette.primary.main, 0.8),
        },
        "&.selected": {
            borderColor: theme.palette.text.primary,
        }
    },
    "& .holder": {
        width: 160,
        height: 160,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
    },
    "& .bottom": {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        overflow: "hidden",
        background: alpha(theme.palette.primary.main, 0.3),
        padding: 5,
        transition: theme.transitions.create(["all"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    },
    "& span": {
        ...textEllipsis
    },
    "& time,span,cite,em": {
        display: "block"
    },
    "& time,cite,em": {
        fontSize: "0.8rem"
    },
    "& .progress": {
        zIndex: 10,
        position: "absolute"
    }
}));
type FileManagerFileItemGridProp = {
    item: FileProp,
    loading?: boolean
}


export default function FileManagerFileItem({item, loading = false}: FileManagerFileItemGridProp) {
    const {state, setState, query} = useContext(FileManagerContext);
    const theme = useTheme();
    const handleDbClick = () => {
        if (item.type === "folder") {
            state.onChangeCurrentPath(item.name)
        } else {
            if (state.onSelectedFile) {
                state.onSelectedFile(item.url)
            }
        }
    }

    const handleClick = (e) => {
        e.stopPropagation();
        if (e.ctrlKey || e.metaKey) {

            if (state.selected.includes(item.name)) {
                setState(prevState => ({...prevState, selected: state.selected.filter(i => i !== item.name)}))
            } else {
                setState(prevState => ({...prevState, selected: [...state.selected, item.name]}))
            }
        } else if (e.shiftKey) {
            let inRange = false;

            const arr = _.orderBy([
                query.data.result.find(v => state.selected.includes(v.name)),
                query.data.result.find(v => v.name === item.name),
            ], ["type", "name"], ["desc", "asc"])

            const result = query.data.result.reduce((arrSelected: string[], v) => {
                let temp = arrSelected;
                if (v.name === arr[0].name) {
                    inRange = true
                }
                if (inRange) {
                    temp = [...arrSelected, v.name]
                }
                if (v.name === arr[1].name) {
                    inRange = false
                }
                return temp;
            }, [])
            setState(prevState => ({...prevState, selected: result}))
        } else {
            setState(prevState => ({...prevState, selected: [item.name]}))
        }
    }

    const handleContextMenu = (e) => {
        e.preventDefault();
        setState(prevState => ({
            ...prevState,
            contextPosition: {
                mouseX: e.clientX - 2,
                mouseY: e.clientY - 4,
                item
            }
        }))
    }

    const handleClickAway = () => setState(prevState => ({...prevState, selected: []}))

    return <ClickAwayListener onClickAway={handleClickAway}>
        {state.view === 'grid'
            ? <GridItem
                onClick={handleClick}
                onDoubleClick={handleDbClick}
                onContextMenu={handleContextMenu}
                className={clsx(state.selected.includes(item.name) && "selected")}>
                <div className="holder">
                    <FileImageOrIcon item={item}/>
                    {loading && <CircularProgress className="progress" color="inherit"/>}
                </div>
                <div className="bottom">
                    <span>{fileHelper.basename(item.name)}</span>
                    {item.type === "file" && <>
                        {item?.imageProp && <em> {item.imageProp.width}px x {item.imageProp.height}px</em>}
                        <cite>{item.size}</cite>
                        <time>{!_.isEmpty(item.birthtime) && moment(item.birthtime).format(DATE_FORMAT.SHORT_DATE_TIME)}</time>
                    </>}
                </div>
            </GridItem>
            : <ListItem
                onClick={handleClick}
                onDoubleClick={handleDbClick}
                onContextMenu={handleContextMenu}
                className={clsx(state.selected.includes(item.name) && "selected")}>
                <TableCell align="center">
                    {item.type === "folder"
                        ? <Icon sx={{fontSize: 24}}>folder</Icon>
                        : <div style={{width: 20, display: "inline-block"}}>
                            <FileIcon extension={item.ext}
                                      labelColor={theme.palette.secondary.main}
                                      foldColor={theme.palette.secondary.main}
                                      {...defaultStyles[item.ext]}
                            /></div>
                    }
                </TableCell>
                <TableCell className="title"
                           title={fileHelper.basename(item.name)}>{fileHelper.basename(item.name)}</TableCell>
                <TableCell>{item.size}</TableCell>
                <TableCell>{item?.imageProp && <> {item.imageProp.width} x {item.imageProp.height}</>}</TableCell>
                <TableCell>
                    <time>{!_.isEmpty(item.birthtime) && moment(item.birthtime).format(DATE_FORMAT.SHORT_DATE_TIME)}</time>
                </TableCell>
            </ListItem>
        }
    </ClickAwayListener>
}