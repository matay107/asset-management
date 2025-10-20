import React, { useEffect, useState } from 'react'
import { CKEditor } from 'ckeditor4-react';
import { FormHelperText, styled } from "@mui/material";
import formHelper from "@@helper/client/formHelper";
import useTranslation from "next-translate/useTranslation";
import { useTheme } from '@mui/material/styles';
import { useIntersection, useWindowSize } from "react-use";
import clsx from "clsx";

const Root = styled("div")(({ theme }) => ({
    "& .cke_chrome": {
        border: "none"
    },
    "& .cke_inner": {
        background: "transparent"
    },
    "& .cke_top,& .cke_bottom": {
        background: "rgba(255,255,255,0.5)"
    },
    "& .cke_wysiwyg_frame,& .cke_wysiwyg_div": {
        transition: theme.transitions.create(['all']),
        backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.06)",
        "&:hover,&:focus": {
            backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.13)" : "rgba(0, 0, 0, 0.09)"
        }
    }
}));
const CustomEditor = ({ setFieldValue, ...props }) => {
    const { t } = useTranslation('backstage');
    const { width, height } = useWindowSize();
    const theme = useTheme();
    const intersectionRef = React.useRef(null);
    const intersection = useIntersection(intersectionRef, {
        root: null,
        rootMargin: '0px',
        threshold: 1
    });
    const [state, setState] = useState(false);

    useEffect(() => {

        if (state === false && intersection?.isIntersecting) {
            setState(true);
        }


    }, [intersection])

    return <Root ref={intersectionRef}>
        {state &&
            <CKEditor
                initData={props.value}
                name={props.name}
                type="classic"
                readOnly={!!props.disabled}
                config={{
                    extraPlugins: 'iframe',
                    allowedContent: true,
                    filebrowserImageBrowseUrl: '/backstage/static/ckeditor',
                    contentsCss: [`/ckeditor/content-common.css`, `/ckeditor/content-${theme.palette.mode}.css`],
                    filebrowserWindowWidth: width,
                    filebrowserWindowHeight: height > 768 ? 768 : height
                }}
                onChange={(e) => setFieldValue(props.name, e.editor.getData())}
            />}
        {props?.fieldDescription && <FormHelperText>{t(props.fieldDescription)}</FormHelperText>}
        {props.helperText &&
            <FormHelperText error={props.error}>{props.helperText}</FormHelperText>}
        {props?.counter === true &&
            <FormHelperText style={{ display: "block" }}>
                {t("component.input.total_count", { "count": formHelper.stripTag(props.value).replaceAll("\n", "").length })}
            </FormHelperText>}

        {!!props.revisionData && <div
            className={clsx("revision", (props.value !== props.revisionData) && "changed")}>
            <div dangerouslySetInnerHTML={{ __html: props.revisionData }} />
        </div>}
    </Root>
}


export default CustomEditor