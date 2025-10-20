import {ButtonGroup, styled, Typography} from "@mui/material"
import RenderControl from "@@components/backend/common/form/RenderControl";
import React, {useEffect, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import CustomButton from "@@components/backend/common/form/CustomButton";
import useBackstageForm from "@@hooks/useBackstageForm";
import {useRouter} from "next/router";
import {alpha} from "@mui/material/styles";


const Root = styled("div")(({theme}) => ({
    "& .flex": {
        columnGap: theme.spacing(2),
        rowGap: theme.spacing(2),
        [theme.breakpoints.up('md')]: {
            display: "grid",
        }
    },
    "& .paper": {
        padding: `${theme.spacing(2)} 0`
    },
    "& .action": {
        padding: ` ${theme.spacing(1)} 0`
    },
    "& .revision": {
        background: "rgba(0,0,0,0.5)",
        padding: theme.spacing(1)
    },
    "& .changed": {
        background: alpha(theme.palette.edit.main, 0.2)
    }
}));

export default function DetailForm({data, onSave, config, title, action, perm, revisionData, ...props}) {
    const {t} = useTranslation("backstage");
    const {locales} = useRouter()

    const [field, setField] = useState<{ nonLocale: string[], locale: string[] }>({nonLocale: [], locale: []})
    const {
        values,
        handleSubmit,
        isSubmitting,
        submitForm,
        dirty,
        resetForm,
        initialValues,
        ...formik
    } = useBackstageForm({
        fieldConfig: config,
        rawData: data,
        onSubmit: async (values) => {
            try {
                await onSave(values)
                resetForm({values})
            } catch (error) {

            }
        }
    });

    useEffect(() => {
        const newState = Object.keys(config)
            .reduce((obj, k) => {
                const fieldType = config[k]?.isLocale !== true ? "nonLocale" : "locale";
                return {...obj, [fieldType]: [...(obj[fieldType]), k]}
            }, {nonLocale: [], locale: []})
        setField(prevState => ({...prevState, ...newState}));
    }, [])

    useEffect(() => {
        resetForm({values: initialValues})
    }, [initialValues])


    return <Root {...props}>
        <form onSubmit={handleSubmit}>
            {field.nonLocale.length > 0 &&
                <div className="paper">
                    {field.nonLocale.map(id => <RenderControl
                        key={id}
                        {...config[id].fieldProp}
                        name={id}
                        formik={formik}
                        disabled={!perm.edit}
                        value={values[id]}
                        revisionData={revisionData?.data?.[id]}
                    />)}
                </div>}
            {locales && field.locale.length > 0 &&
                <div className="flex" style={{gridTemplateColumns: `repeat(${locales.length}, 1fr)`}}>
                    {locales.map(v => <div key={v} className="paper">
                        <Typography variant="h3">{t(`language.${v}`)}</Typography>
                        {field.locale.map(id => <RenderControl
                                key={id}
                                {...config[id].fieldProp}
                                name={`locales.${v}.${id}`}
                                disabled={!perm.edit}
                                formik={formik}
                                value={values?.locales?.[v]?.[id] || ''}
                                revisionData={revisionData?.data?.locales?.[v]?.[id]}
                            />
                        )}
                    </div>)}
                </div>}
            <ButtonGroup className="paper action">
                <CustomButton onClick={submitForm} variant="contained" color="primary"
                              disabled={!dirty || isSubmitting}> {t("global.save")} </CustomButton>
                {action}
            </ButtonGroup>
        </form>
    </Root>
}