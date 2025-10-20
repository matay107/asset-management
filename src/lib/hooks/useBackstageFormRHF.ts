import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo } from "react";
import * as yup from "yup";
import { useRouter } from "next/router";
import { ControlConfigType } from "@@types/RenderControlType";
import flatten, { unflatten } from "flat";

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
                    locales: { ...obj?.["locales"], [name]: config[k] },
                };
            } else if (arrName.length > 0) {
                obj = {
                    ...obj,
                    [name]: { ...obj[name], [arrName.join(".")]: config[k] },
                };
            } else {
                obj = { ...obj, [name]: config[k] };
            }
        }
    }, {});

    const schema = Object.keys(obj).reduce((temp, k) => {
        if (config[k]?.validate) {
            return { ...temp, [k]: config[k].validate };
        } else if (k === "locales") {
            const localeSchema = calInitSchema(obj[k], locales, false);
            return {
                ...temp,
                locales: yup.object().shape(
                    locales.reduce((tempLocaleSchema, code) => {
                        return { ...tempLocaleSchema, [code]: localeSchema };
                    }, {})
                ),
            };
        } else {
            return { ...temp, [k]: calInitSchema(obj[k], locales, false) };
        }
    }, {});

    return yup.object().shape(schema);
  
}

type BackendFormProp = {
    fieldConfig: { [index: string]: ControlConfigType };
    rawData?: any;
    onSubmit: (values: any) => Promise<void>;
};

export default function useBackstageFormRHF({
    fieldConfig,
    rawData,
    onSubmit,
}: BackendFormProp) {
    const { locales } = useRouter();


    const initialValues = useMemo(() => {
        return calInitValue(fieldConfig || {}, locales || [], rawData);
    }, [fieldConfig, locales, rawData]);

    const validationSchema = useMemo(() => {
        return calInitSchema(fieldConfig || {}, locales || []);
    }, [fieldConfig, locales]);

    const form = useForm({
        defaultValues: initialValues,
        mode: "onChange",
    });

    return {
        initialValues,
        isSubmitting: form.formState.isSubmitting,
        dirty: form.formState.isDirty,
        handleSubmit: form.handleSubmit(onSubmit),
        submitForm: () => form.handleSubmit(onSubmit)(),
        resetForm: ({ values = null } = {}) => form.reset(values || initialValues),
        setFieldValue: form.setValue,
        getFieldValue: form.getValues,
        validateField: form.trigger,
        control: form.control, // สำคัญ!
        register: form.register,
        setValue: form.setValue,
        getValues: form.getValues,
        trigger: form.trigger,
        reset: form.reset,
        watch: form.watch,
    };
}