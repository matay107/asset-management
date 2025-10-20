import {PropsWithChildren} from "react";
import BaseLayout from "@@components/front/layout/BaseLayout";
import {layoutDataProp} from "@@helper/server/layoutHelper";

export type MainLayoutProp = PropsWithChildren<{
    layoutData: layoutDataProp
}>

export default function MainLayout(props: MainLayoutProp) {
    return <BaseLayout {...props}>
        {props.children}
    </BaseLayout>
}

