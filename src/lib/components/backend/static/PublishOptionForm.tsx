import DetailFormRHF from "@@components/backend/static/DetailFormRHF";
import Trans from 'next-translate/Trans'
import React from "react";

const config = {
    startDate: {
        fieldProp: {
            type: "datetime",
            label: <Trans i18nKey="backstage:global.start_date" />
        }
    },
    endDate: {
        fieldProp: {
            type: "datetime",
            label: <Trans i18nKey="backstage:global.end_date" />
        }
    },
}

export default function PublishOptionForm({ data, onSave, action, perm, revisionData, ...props }) {
    return <DetailFormRHF  {...{ data, onSave, config, action, perm, revisionData, ...props }}
        title="static.type.publish_option" />
}