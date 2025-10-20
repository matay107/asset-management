import {CardHeader, Drawer, Icon, styled, Typography} from "@mui/material";
import React, {DetailedHTMLProps} from "react";
import useTranslation from "next-translate/useTranslation";
import {drawerCollapseWidth} from "@@components/backend/theme";
import {useGetRevision} from "@@hooks/service/backstage/revisionLogService";
import {CustomGridColumnProps} from "@@components/backend/common/CustomDataGrid/type";
import CustomDataGrid from "@@components/backend/common/CustomDataGrid";

const Root = styled(Drawer)(({theme}) => ({
    "& .tab": {
        background: "rgba(0,0,0,0.5)"
    },
    "& .drawer": {
        width: `calc(100% - ${drawerCollapseWidth}px)`
    },
    "& .cardHeader": {
        position: "sticky",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.palette.secondary.main,
        zIndex: theme.zIndex.tooltip
    },
    "& .section": {
        padding: theme.spacing(2),
        "& .MuiPaper-root": {
            background: "transparent"
        },
    },
}));

type RevisionProp = {
    revisionPopup: {
        id: string,
        open: boolean
    },
    revisionColumns: CustomGridColumnProps[],
    setState: (prevState) => void,
    model: string,
    refId: any,

} & DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>


export default function RevisionList({revisionPopup, setState, model, refId, ...props}: RevisionProp) {
    const {t} = useTranslation("backstage");
    const query = useGetRevision(model, refId);

    const handleClose = () => {
        setState(prevState => ({...prevState, revisionPopup: {id: null, open: false}}))
    }

    return <Root
        anchor="right"
        open={revisionPopup.open}
        onClose={handleClose}
        PaperProps={{style: {left: 140}}}>
        <CardHeader
            className={"cardHeader"}
            avatar={<Icon>article</Icon>}
            title={<Typography variant="h3">{t("static.type.revision")}</Typography>}
        />

        {query.status === "success" && query.data.result && <div className="section">
            <CustomDataGrid
                {...{
                    rows: query.data.result,
                    checkboxSelection: false,
                    onReload: query.refetch,
                    columns: props.revisionColumns,
                    title: "static.type.revision",
                    className: "dataGrid",
                    sortingOrder: [{
                        field: "createdAt",
                        direction: "desc",
                    }]
                }}
            />
        </div>}
    </Root>
}