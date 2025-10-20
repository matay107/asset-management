import {Icon, Paper, styled, Typography} from "@mui/material"
import {alpha} from "@mui/material/styles";
import useTranslation from "next-translate/useTranslation";
import React, {useContext} from "react";
import {TreeItem, TreeView} from "@mui/lab";
import {unflatten} from 'flat';
import _ from "lodash";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";

const Root = styled(Paper)(({theme}) => ({
    flexBasis: "20vw",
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


function TreeLeaves({data}) {
    const list = Object.keys(data).filter(k => k !== "__name");
    return <>
        {!_.isEmpty(list) && list.map(k => <React.Fragment key={k}>

            {Object.keys(data[k]).filter(k1 => k1 !== "__name").length > 0
                ? <TreeItem key={k}
                            nodeId={data[k].__name}
                            label={k}>
                    <TreeLeaves data={data[k]}/>
                </TreeItem>
                : <TreeItem key={k} nodeId={data[k].__name} label={k}/>}
        </React.Fragment>)}
    </>
}


export default function FileManagerFolderStructure() {
    const {state, setState} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");
    const [expanded, setExpanded] = React.useState([]);
    const [selected, setSelected] = React.useState([]);
    const handleToggle = (event, nodeIds) => {
        setExpanded(nodeIds);
    };

    const handleSelect = (event, nodeIds) => {
        setState(prevState => ({
            ...prevState,
            currentPath: nodeIds
        }))
        setSelected(nodeIds);
    };

    return <Root>
        <div className="paperHead">
            <div>
                <Icon>account_tree</Icon>
                <Typography className="text"> {t("component.file_manager.folder_name")}</Typography>
            </div>
        </div>

        <div className="paperBody">
            <TreeView
                aria-label="controlled"
                defaultCollapseIcon={<Icon>expand_more</Icon>}
                defaultExpandIcon={<Icon>chevron_right</Icon>}
                expanded={expanded}
                selected={selected}
                onNodeToggle={handleToggle}
                onNodeSelect={handleSelect}>
                <TreeItem nodeId={state.basePath} label="Home"/>
                <TreeLeaves data={unflatten(state.folderStructure)}/>
            </TreeView>
        </div>
    </Root>
}