import React from "react";
import {BACKSTAGE_ROUTE, WEB_CONTENT} from "@@enum/ProjectEnum";
import WebContentPage from "@@components/backend/webcontent/WebContentPage";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";

const typeId = WEB_CONTENT.demo_category;

const query = {where: {typeId}, orderBy: {sOrder: "asc"}};

export default function Page() {
    return <BackstageLayout>
        <WebContentPage
            listQuery={query}
            typeId={typeId}
            permText={"demo.demo_category"}
            route={BACKSTAGE_ROUTE.demo.sub.demo_category}
        />
    </BackstageLayout>
}