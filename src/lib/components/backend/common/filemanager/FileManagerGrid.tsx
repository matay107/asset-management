import FileManagerFileItem from "@@components/backend/common/filemanager/FileManagerItem";
import {useContext} from "react";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";
import {styled} from "@mui/material";
import _ from "lodash";


const Root = styled("div")(({theme}) => ({
    display: "grid",
    gridTemplateColumns: "repeat( auto-fit, 160px)",
    gridTemplateRows: "160px",
    columnGap: theme.spacing(1),
    rowGap: theme.spacing(1),
    padding: theme.spacing(1),
}));

export default function FileManagerGrid({tempFiles}) {
    const {state, query} = useContext(FileManagerContext);
    
    return <Root>
        {query?.data?.result && _.orderBy(query.data.result, ['type', "name"], ["desc", "asc"])
            .filter(v => v.name.toString().toLowerCase().indexOf(state.filterValue.toLowerCase()) !== -1)
            .map((v, i) => <FileManagerFileItem key={i} item={v}/>)}

        {tempFiles.length > 0 && tempFiles.map((file, i) =>
            <FileManagerFileItem key={i} item={file} loading={true}/>)}
    </Root>
}