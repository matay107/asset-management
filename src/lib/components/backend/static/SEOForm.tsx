import DetailFormRHF from "@@components/backend/static/DetailFormRHF";
import { InputAdornment } from "@mui/material";
import React, { useMemo } from "react";
import _ from "lodash";
import Trans from 'next-translate/Trans'

const defaultConfig = {
    ogImage: {
        fieldProp: {
            type: "image",
            label: <Trans i18nKey="backstage:global.og_image" />,
            width: 1200,
            height: 630,
        }
    },
    friendlyUrl: {
        fieldProp: {
            label: <Trans i18nKey="backstage:static.field.friendly_url" />,
            required: true,
            InputProps: {
                startAdornment: <InputAdornment position="start">/</InputAdornment>,
            }
        }
    },
    pageTitle: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:global.page_title" />,
            counter: true,
        }
    },
    pageKeyword: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:global.page_keyword" />,
        }
    },
    pageDescription: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:global.page_desc" />,
            multiline: true,
            counter: true,
        }
    },
    ogTitle: {
        isLocale: true,
        fieldProp: {
            label: <Trans i18nKey="backstage:global.og_title" />,
            counter: true,
        }
    },
    ogDescription: {
        isLocale: true,
        fieldProp: {
            multiline: true,
            counter: true,
            label: <Trans i18nKey="backstage:global.og_desc" />,
        }
    },
}

export default function SEOForm({ data, onSave, config, action, perm, revisionData, ...props }) {
    // คำนวณ fieldConfig แบบ direct แทน useState + useEffect
    const fieldConfig = useMemo(() => {
        let temp = { ...defaultConfig };

        if (config?.friendlyUrl) {
            temp = _.merge({}, defaultConfig, {
                friendlyUrl: {
                    fieldProp: {
                        InputProps: {
                            startAdornment: <InputAdornment position="start">{config.friendlyUrl}</InputAdornment>,
                        }
                    }
                }
            });
        } else {
            // ลบ friendlyUrl field ออกถ้าไม่มี config
            delete temp.friendlyUrl;
        }

        return temp;
    }, [config?.friendlyUrl]);

    return (
        <DetailFormRHF
            {...{ data, onSave, config: fieldConfig, action, perm, revisionData, ...props }}
            title="static.type.seo"
        />
    );
}