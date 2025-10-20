import {Table, TableBody, TableCell, TableHead, TableRow} from "@mui/material";
import FileManagerFileItem from "@@components/backend/common/filemanager/FileManagerItem";
import {useContext} from "react";
import {FileManagerContext} from "@@components/backend/common/filemanager/FileManager";
import useTranslation from "next-translate/useTranslation";
import _ from "lodash";

export default function FileManagerTable({tempFiles}) {
    const {state, query} = useContext(FileManagerContext);
    const {t} = useTranslation("backstage");
    return <Table size="small">
        <TableHead>
            <TableRow>
                <TableCell/>
                <TableCell style={{fontWeight: "bold"}}>{t("component.file_manager.name")}</TableCell>
                <TableCell style={{fontWeight: "bold"}}>{t("component.file_manager.size")}</TableCell>
                <TableCell
                    style={{fontWeight: "bold"}}>{t("component.file_manager.imageProp")}</TableCell>
                <TableCell style={{fontWeight: "bold"}}>{t("component.file_manager.ctime")}</TableCell>
            </TableRow>
        </TableHead>
        <TableBody>
            {query?.data?.result && _.orderBy(query.data.result, ['type', "name"], ["desc", "asc"])
                .filter(v => v.name.toString().toLowerCase().indexOf(state.filterValue.toLowerCase()) !== -1)
                .map((v, i) =>
                    <FileManagerFileItem key={i} item={v}/>)}
            {tempFiles.length > 0 && tempFiles.map((file, i) =>
                <FileManagerFileItem key={i} item={file} loading={true}/>)}
        </TableBody>
    </Table>
}