import React from "react";
import FileManager from "@@components/backend/common/filemanager/FileManager";
import BaseLayout from "@@components/backend/layout/BaseLayout";
import {styled} from "@mui/material";

const Root = styled("div")(({theme}) => ({
    padding: theme.spacing(2),
    height: "100%"
}));

export default function Page() {

    function getUrlParam(paramName) {
        const reParam = new RegExp('(?:[\?&]|&)' + paramName + '=([^&]+)', 'i');
        const match = window.location.search.match(reParam);

        return (match && match.length > 1) ? match[1] : null;
    }

    // Simulate user action of selecting a file to be returned to CKEditor.
    function returnFileUrl(url) {
        const funcNum = getUrlParam('CKEditorFuncNum');
        window.opener.CKEDITOR.tools.callFunction(funcNum, url);
        window.close();
    }

    return <BaseLayout>
        <Root>
            <FileManager onSelectedFile={returnFileUrl} isCkeditor={true}/>

        </Root>
    </BaseLayout>

}
