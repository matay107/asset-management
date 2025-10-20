import { ButtonGroup, styled, Typography, Card, CardContent, Grid } from "@mui/material";
import RenderControl from "@@components/backend/common/form/RenderControl";
import React, { useMemo, useCallback } from "react";
import useTranslation from "next-translate/useTranslation";
import CustomButton from "@@components/backend/common/form/CustomButton";
import useBackstageFormRHF from "@@hooks/useBackstageFormRHF";
import { useRouter } from "next/router";
import { productFormConfig } from "../config/productFormConfig";
import {
    useGetAllProductCat
} from "@@hooks/service/backstage/productCatService";

export interface ProductFormData {
    name: string;
    price: number;
    categoryId: string;
    locales?: {
        [locale: string]: {
            description: string;
        };
    };
}

interface ProductFormProps {
    productData?: Partial<ProductFormData>;
    onSubmit: (data: ProductFormData) => Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
}

const Root = styled("div")(({ theme }) => ({
    padding: theme.spacing(3),
    "& .form-section": {
        marginBottom: theme.spacing(3),
    },
    "& .form-actions": {
        position: "sticky",
        bottom: 0,
        background: theme.palette.background.paper,
        padding: theme.spacing(2),
        borderTop: `1px solid ${theme.palette.divider}`,
        marginTop: theme.spacing(3),
    }
}));

export default function ProductForm({
    productData = null,
    onSubmit,
    onCancel,
    isLoading = false
}: ProductFormProps) {
    const { t } = useTranslation("backstage");
    const { locales } = useRouter();

    const { data: queryCatProduct, isLoading: categoriesLoading } = useGetAllProductCat();

    const categoryOptions = useMemo(() => {
        const categoryData = queryCatProduct?.result || queryCatProduct;

        if (!categoryData || !Array.isArray(categoryData)) {
            return [];
        }


        const currentLocale = Array.isArray(locales) ? locales[0] : locales || 'en';

        return categoryData?.map(cat => {

            if (cat.locales && typeof cat.locales === 'object') {

                const localeData = cat.locales[currentLocale] || cat.locales['en'] || cat.locales[Object.keys(cat.locales)[0]];

                return {
                    value: cat.id || localeData?.value,
                    title: localeData?.title || `Category ${cat.id}`
                };
            }


            return {
                value: cat.id,
                title: cat.name || cat.title || `Category ${cat.id}`
            };
        }) || [];
    }, [queryCatProduct, locales]);



    const dynamicFormConfig = useMemo(() => {
        return {
            ...productFormConfig,
            catId: {
                ...productFormConfig.catId,
                fieldProp: {
                    ...productFormConfig.catId.fieldProp,
                    options: categoryOptions,

                    disabled: categoriesLoading
                }
            }
        };
    }, [categoryOptions, categoriesLoading]);

    const fieldCategories = useMemo(() => {
        const categories = {
            basic: [] as string[],
            locale: [] as string[],
        };

        Object.keys(dynamicFormConfig).forEach(key => {
            const config = dynamicFormConfig[key];

            if (config.isLocale) {
                categories.locale.push(key);
            } else {
                categories.basic.push(key);
            }
        });

        return categories;
    }, [dynamicFormConfig]);

    const handleFormSubmit = useCallback(async (values: any) => {
        try {
            await onSubmit(values);
        } catch (error) {
            console.error("Product form submission error:", error);
            throw error;
        }
    }, [onSubmit]);

    const {
        handleSubmit,
        isSubmitting,
        submitForm,
        dirty,
        control,
        getValues,
    } = useBackstageFormRHF({
        fieldConfig: dynamicFormConfig, // ใช้ dynamic config แทน
        rawData: productData,
        onSubmit: handleFormSubmit
    });

    const handleDebug = useCallback(() => {
        console.group('🛍️ PRODUCT FORM DEBUG');
        console.log('Current Values:', getValues());
        console.log('Form State:', { dirty, isSubmitting });
        console.log('Available Fields:', Object.keys(dynamicFormConfig));
        console.log('Category Options:', categoryOptions);
        console.log('Categories Loading:', categoriesLoading);
        console.groupEnd();
    }, [getValues, dirty, isSubmitting, categoryOptions, categoriesLoading, dynamicFormConfig]);

    // Show loading state if categories are still loading
    if (categoriesLoading) {
        return (
            <Root>
                <Typography variant="h4" gutterBottom>
                    Product Form
                </Typography>
                <Card>
                    <CardContent>
                        <Typography>Loading categories...</Typography>
                    </CardContent>
                </Card>
            </Root>
        );
    }

    return (
        <Root>
            <Typography variant="h4" gutterBottom>
                Product Form
            </Typography>

            <form onSubmit={handleSubmit}>

                <Card className="form-section">
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Basic Information
                        </Typography>
                        <Grid container spacing={2}>
                            {fieldCategories.basic.map(fieldId => (
                                <Grid item xs={12} md={6} key={fieldId}>
                                    <RenderControl
                                        {...dynamicFormConfig[fieldId].fieldProp}
                                        name={fieldId}
                                        control={control}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </CardContent>
                </Card>

                {/* ฟิลด์หลายภาษา  */}
                {locales && fieldCategories.locale.length > 0 && (
                    <Card className="form-section">
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Multi-Language Content
                            </Typography>
                            <Grid container spacing={3}>
                                {locales.map(locale => (
                                    <Grid item xs={12} md={6} key={locale}>
                                        <Card variant="outlined">
                                            <CardContent>
                                                <Typography variant="subtitle1" gutterBottom>
                                                    {t(`language.${locale}`)}
                                                </Typography>
                                                {fieldCategories.locale.map(fieldId => (
                                                    <RenderControl
                                                        key={`${locale}-${fieldId}`}
                                                        {...dynamicFormConfig[fieldId].fieldProp}
                                                        name={`locales.${locale}.${fieldId}`}
                                                        control={control}
                                                    />
                                                ))}
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>
                )}

                {/* Form Actions */}
                <div className="form-actions">
                    <ButtonGroup className="paper action">
                        <CustomButton
                            onClick={submitForm}
                            variant="contained"
                            color="primary"
                            disabled={isSubmitting || isLoading || categoriesLoading}
                            size="large"
                        >
                            {isSubmitting ? "Saving..." : "Save Product"}
                        </CustomButton>

                        {onCancel && (
                            <CustomButton
                                onClick={onCancel}
                                variant="outlined"
                                disabled={isSubmitting || isLoading}
                                size="large"
                            >
                                Cancel
                            </CustomButton>
                        )}

                        {process.env.NODE_ENV !== "production" && (
                            <CustomButton
                                onClick={handleDebug}
                                variant="outlined"
                                color="info"
                                size="large"
                            >
                                Debug
                            </CustomButton>
                        )}
                    </ButtonGroup>
                </div>

            </form>
        </Root>
    );
}