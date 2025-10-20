import {styled} from "@mui/material"
import React, {PropsWithChildren} from "react";
import BaseLayout from "@@components/backend/layout/BaseLayout";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()
const Root = styled('main')(({theme}) => ({
    "& .h1": {
        position: "fixed",
        right: theme.spacing(3),
        bottom: theme.spacing(3),
        color: "#fff",
        fontSize: "3em",
        fontFamily: "signerica, serif",
        textShadow: "-1px 1px 1px #000000, 1px -1px 1px #000000, 1px 1px 1px #000000, -1px -1px 1px #000000",
        textTransform: "capitalize"
    },
}));

export default function BackstageNoHeaderLayout(props: PropsWithChildren<{}>) {
    return (
        <BaseLayout>
            <Root>
                {props.children}
                <h1 className="h1">{publicRuntimeConfig.DOMAIN}</h1>
            </Root>
        </BaseLayout>
    );
}
