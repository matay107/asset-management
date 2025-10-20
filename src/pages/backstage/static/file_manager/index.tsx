import {styled} from "@mui/material"
import React, {useEffect} from "react";
import FileManager from "@@components/backend/common/filemanager/FileManager";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import {useBackStageContext} from "@@hooks/context/BackstageContext";

const Root = styled("div")(({theme}) => ({
    "&": {
        marginBottom: theme.spacing(4)
    },
}));

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    useBackstagePermission("configuration.file_manager")
    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.static.sub.file_manager);

    }, [])

    return <BackstageLayout>
        <Root>
            <FileManager/>
        </Root>
    </BackstageLayout>
}
