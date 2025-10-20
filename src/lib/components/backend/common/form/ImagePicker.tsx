import {Button, ButtonGroup, FormControl, FormHelperText, styled, TextFieldProps, Typography} from "@mui/material"
import {CustomPlaceholder} from 'react-placeholder-image';
import useTranslation from "next-translate/useTranslation";
import PopupFileManager from "@@components/backend/common/form/editor/PopupFilemanager";
import React, {useState} from "react";
import Image from 'next/image'
import _ from "lodash";
import {alpha, rgbToHex, useTheme} from '@mui/material/styles';
import clsx from "clsx";

const RootImage = styled("div")(({theme}) => ({
    position: 'relative',
    backgroundColor: alpha(theme.palette.secondary.main, 0.3),
    maxWidth: "100%"
}));

export type ImagePickerProp = TextFieldProps & {
    setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void,
    width: number,
    height: number,
    fieldDescription?: string;
    revisionData?: any;
};


export default function ImagePicker({setFieldValue, width, height, revisionData, ...props}: ImagePickerProp) {
    const {t} = useTranslation('backstage');
    const theme = useTheme();

    const [showPopupFileManager, setShowPopupFileManager] = useState(false);

    const handleChange = (value) => {
        setFieldValue(props.name, value)
    }

    const handleSelectedFile = (url) => {
        handleChange(url)
        setShowPopupFileManager(false)
    }

    return <div style={{marginTop: 20}}>
        <FormControl error={!!props?.error}>
            <Typography>{props.label}{props?.required && "*"} </Typography>
            <RootImage style={{width, aspectRatio: (width / height).toString()}}>
                {props.value !== ""
                    ? <Image
                        unoptimized={true}
                        src={props.value as string}
                        alt=""
                        layout="fill"
                        objectFit="contain"/>
                    : <CustomPlaceholder
                        width={width}
                        backgroundColor={rgbToHex(theme.palette.secondary.dark)}
                        textColor={theme.palette.secondary.contrastText}
                        height={height}
                        text={width + " x " + height}/>}
            </RootImage>
            <FormHelperText>{props.helperText}</FormHelperText>
        </FormControl>
        {props?.fieldDescription && <Typography>{t(props.fieldDescription)}</Typography>}
        {props.disabled === undefined || !props.disabled && <>
            <div style={{display: "block"}}>
                <ButtonGroup variant="contained" color="primary"
                             aria-label="contained primary button group">
                    <Button variant="contained" color="primary" onClick={() => setShowPopupFileManager(true)}>
                        {t("component.image_picker.browse")}
                    </Button>
                    <Button variant="contained"
                            disabled={_.isEmpty(props.value)}
                            color="secondary"
                            onClick={() => handleChange("")}>
                        {t("global.reset")}
                    </Button>
                </ButtonGroup>
            </div>
            <PopupFileManager
                showPopupFileManager={showPopupFileManager}
                setShowPopupFileManager={setShowPopupFileManager}
                onSelectedFile={handleSelectedFile}
            /></>}

        {!!revisionData && <div
            className={clsx("revision", (props.value !== revisionData) && "changed")}>
            <img src={revisionData} alt="" style={{maxWidth: 200}}/>
        </div>}
    </div>
}