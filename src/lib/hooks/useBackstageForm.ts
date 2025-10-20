import flatten, {unflatten} from "flat";
import {useMemo} from "react";
import * as yup from "yup";
import {useFormik} from "formik";
import {FormikConfig} from "formik/dist/types";
import {useRouter} from "next/router";
import {ControlConfigType} from "@@types/RenderControlType";

function calDefaultValue(fieldProp) {
    switch (fieldProp?.type) {
        case "date":
        case "datetime":
            return null;
        default:
            return "";
    }
}

function calFieldValue(data, key, fieldConfig) {
    return (
        data?.[key] ||
        fieldConfig.fieldProp?.defaultValue ||
        calDefaultValue(fieldConfig.fieldProp)
    );
}

export function calInitValue(config, locales, data = null) {
    if (data) {
        data = flatten(data);
    }

    const value = Object.entries(config).reduce((temp, [k, v]: any) => {
        if (v?.isLocale) {
            return {
                ...temp,
                ...locales.reduce(
                    (tempLocale, code) => ({
                        ...tempLocale,
                        [`locales.${code}.${k}`]: calFieldValue(
                            data,
                            `locales.${code}.${k}`,
                            v
                        ),
                    }),
                    {}
                ),
            };
        } else {
            return {...temp, [k]: calFieldValue(data, k, v)};
        }
    }, {});
    return unflatten(value, {object: true});
}

function calInitSchema(config, locales, checkLocale = true) {
    let obj = {};

    Object.keys(config).map((k) => {
        if (config[k].validate !== undefined) {
            const arrName = k.split(".");
            const name = arrName.shift();
            if (checkLocale && config[k]?.isLocale) {
                obj = {
                    ...obj,
                    locales: {...obj?.["locales"], [name]: config[k]},
                };
            } else if (arrName.length > 0) {
                obj = {
                    ...obj,
                    [name]: {...obj[name], [arrName.join(".")]: config[k]},
                };
            } else {
                obj = {...obj, [name]: config[k]};
            }
        }
    }, {});

    const schema = Object.keys(obj).reduce((temp, k) => {
        if (config[k]?.validate) {
            return {...temp, [k]: config[k].validate};
        } else if (k === "locales") {
            const localeSchema = calInitSchema(obj[k], locales, false);
            return {
                ...temp,
                locales: yup.object().shape(
                    locales.reduce((tempLocaleSchema, code) => {
                        return {...tempLocaleSchema, [code]: localeSchema};
                    }, {})
                ),
            };
        } else {
            return {...temp, [k]: calInitSchema(obj[k], locales, false)};
        }
    }, {});

    return yup.object().shape(schema);
}

type BackendFormProp = Partial<FormikConfig<any>> & {
    fieldConfig: { [index: string]: ControlConfigType };
    rawData?: any;
};

export default function useBackstageForm({
                                             fieldConfig,
                                             rawData,
                                             onSubmit,
                                             ...props
                                         }: BackendFormProp) {
    const {locales} = useRouter();

    const initialValues = useMemo(() => {
        return calInitValue(fieldConfig, locales, rawData);
    }, [fieldConfig, rawData]);

    const validationSchema = useMemo(() => {
        return calInitSchema(fieldConfig, locales);
    }, [fieldConfig]);

    return useFormik({
        ...props,
        initialValues,
        validationSchema,
        onSubmit,
    });
}
