import CustomField, { CustomFieldProp } from "@@components/backend/common/form/CustomField";
import React from "react";
import { Controller, Control, FieldError } from "react-hook-form";
import CustomSelect, { CustomSelectProp } from "@@components/backend/common/form/CustomSelect";
import CustomSwitch, { CustomSwitchProp } from "@@components/backend/common/form/CustomSwitch";
import { flatten } from "flat";
import useTranslation from "next-translate/useTranslation";
import CustomEditor from "@@components/backend/common/form/editor/CustomEditor";
import ImagePicker, { ImagePickerProp } from "@@components/backend/common/form/ImagePicker";
import { FormikProps } from "formik/dist/types";
import { CustomDatePicker, CustomDatePickerProp, } from "@@components/backend/common/form/CustomDatePicker";
import { CustomDateTimePicker, CustomDateTimePickerProp } from "@@components/backend/common/form/CustomDateTimePicker";

type ControlType =
    | Partial<CustomFieldProp>
    | Partial<CustomSelectProp>
    | Partial<CustomDatePickerProp>
    | Partial<CustomDateTimePickerProp>
    | Partial<CustomSwitchProp>
    | Partial<ImagePickerProp>;

export type RenderControlProp = {
    type?: string;
    name?: string;
    // React Hook Form props
    control?: Control<any>;
    errors?: Record<string, FieldError>;
    // Formik props (backward compatibility)
    formik?: Partial<FormikProps<unknown>>;
    setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void;
    defaultValue?: any;
    revisionData?: any;
} & ControlType;

export default function RenderControl({
    control,
    errors,
    name,
    formik,
    setFieldValue,
    type = "text",
    ...props
}: RenderControlProp) {
    const { t } = useTranslation("backstage");

    // ใช้ React Hook Form
    if (control && name) {
        return (
            <Controller
                name={name}
                control={control}
                render={({ field, fieldState }) => {
                    // แยก ref ออกจาก field เพื่อป้องกัน warning
                    const { ref, ...fieldWithoutRef } = field;

                    const fieldProps = {
                        ...props,
                        id: name,
                        name: name,
                        type,
                        error: fieldState.invalid,
                        helperText: fieldState.error?.message ? t(fieldState.error.message) : undefined,
                        onBlur: fieldWithoutRef.onBlur,
                    };

                    return renderControl(fieldProps, fieldWithoutRef.onChange, fieldWithoutRef.value, type);
                }}
            />
        );
    }

    // ใช้ Formik (backward compatibility)
    if (formik && name) {
        const errors = flatten(formik.errors);
        const touched = flatten(formik.touched);
        const fieldProp = {
            ...props,
            id: name,
            name,
            type,
            error: touched[name] !== undefined && errors[name] !== undefined,
            helperText: touched[name] && errors[name] && t(errors[name]),
            onChange: formik.handleChange,
            onBlur: formik.handleBlur,
            value: formik.values?.[name] || props.value || '',
        };

        return renderFormikControl(fieldProp, formik);
    }

    return null;
}

// Wrapper components เพื่อป้องกัน ref warning
const ImagePickerWrapper = React.forwardRef((props: any, ref) => (
    <ImagePicker {...props} />
));
ImagePickerWrapper.displayName = 'ImagePickerWrapper';

const CustomEditorWrapper = React.forwardRef((props: any, ref) => (
    <CustomEditor {...props} />
));
CustomEditorWrapper.displayName = 'CustomEditorWrapper';

const CustomSwitchWrapper = React.forwardRef((props: any, ref) => (
    <CustomSwitch {...props} />
));
CustomSwitchWrapper.displayName = 'CustomSwitchWrapper';

const CustomDatePickerWrapper = React.forwardRef((props: any, ref) => (
    <CustomDatePicker {...props} />
));
CustomDatePickerWrapper.displayName = 'CustomDatePickerWrapper';

const CustomDateTimePickerWrapper = React.forwardRef((props: any, ref) => (
    <CustomDateTimePicker {...props} />
));
CustomDateTimePickerWrapper.displayName = 'CustomDateTimePickerWrapper';


function renderControl(fieldProp: any, onChange: (value: any) => void, currentValue: any, type: string) {

    switch (type) {
        case "select":
            return (
                <CustomSelect
                    {...fieldProp}
                    value={currentValue || ''}
                    onChange={(e) => {
                        const value = e?.target?.value !== undefined ? e.target.value : e;
                        onChange(value);
                    }}
                />
            );
        case "switch":
            return (
                <CustomSwitchWrapper
                    {...fieldProp}
                    checked={Boolean(currentValue)}
                    setFieldValue={(name, value) => onChange(value)}
                />
            );
        case "editor":
            // Editor ทำงานได้แล้ว - ใช้ setFieldValue pattern
            return (
                <CustomEditorWrapper
                    {...fieldProp}
                    value={currentValue || ''}
                    setFieldValue={(name, value) => onChange(value)}
                />
            );
        case "image":

            return (
                <ImagePickerWrapper
                    {...fieldProp}
                    value={currentValue || ''}
                    setFieldValue={(name, value) => onChange(value)}
                />
            );
        case "no_control":
            return null;
        case "date":
            return (
                <CustomDatePickerWrapper
                    {...fieldProp}
                    value={currentValue || null}
                    setFieldValue={(name, value) => onChange(value)}
                />
            );
        case "datetime":
            return (
                <CustomDateTimePickerWrapper
                    {...fieldProp}
                    value={currentValue || null}
                    setFieldValue={(name, value) => onChange(value)}
                />
            );
        default:

            const { setFieldValue, ...cleanFieldProp } = fieldProp;

            return (
                <CustomField
                    {...cleanFieldProp}
                    value={currentValue || ''}
                    onChange={(e) => {
                        const value = e?.target?.value !== undefined ? e.target.value : e;
                        onChange(value);
                    }}
                />
            );
    }
}


function renderFormikControl(fieldProp: any, formik: any) {
    switch (fieldProp.type) {
        case "select":
            return <CustomSelect {...(fieldProp as CustomSelectProp)} />;
        case "switch":
            return (
                <CustomSwitch
                    {...(fieldProp as CustomSwitchProp)}
                    setFieldValue={formik.setFieldValue}
                />
            );
        case "editor":
            return (
                <CustomEditor
                    {...fieldProp}
                    setFieldValue={formik.setFieldValue}
                />
            );
        case "image":
            return (
                <ImagePicker
                    {...(fieldProp as ImagePickerProp)}
                    setFieldValue={formik.setFieldValue}
                />
            );
        case "no_control":
            return null;
        case "date":
            return (
                <CustomDatePicker
                    {...(fieldProp as CustomDatePickerProp)}
                    setFieldValue={formik.setFieldValue}
                />
            );
        case "datetime":
            return (
                <CustomDateTimePicker
                    {...(fieldProp as CustomDateTimePickerProp)}
                    setFieldValue={formik.setFieldValue}
                />
            );
        default:
            return <CustomField {...(fieldProp as CustomFieldProp)} />;
    }
}